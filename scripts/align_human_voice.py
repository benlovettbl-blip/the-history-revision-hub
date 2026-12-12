#!/usr/bin/env python3
"""
scripts/align_human_voice.py

Broadcast-clean + sub-frame CTC forced aligner for continuous human voice recordings
in V4 High-Retention YouTube Shorts (1080x1920).

- Pre-cleans the full human recording in ONE continuous pass (highpass, afftdn, EQ, compression, limiter)
  to 48kHz stereo PCM WAV (`outMasterWav`).
- Runs `onnx-asr` (`nemo-parakeet-ctc-0.6b`, int8) `.with_timestamps()` on the cleaned audio
  and projects across all canonical beats in recording order via SequenceMatcher.
- Refines inter-beat and seamless loop boundaries via 10ms RMS energy valleys + exact zero-crossing
  sample snapping to eliminate inter-beat inhales without clipping speech.

Usage:
  .venv/Scripts/python.exe scripts/align_human_voice.py <manifest.json>
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from pathlib import Path

os.environ["HF_HUB_DISABLE_XET"] = "1"
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import numpy as np
import onnx_asr

from synth_align_chirp3 import (
    expand_canonical_tokens,
    load_pcm_mono_f32,
    norm_word,
    project_to_canonical,
    reconstruct_ctc_words,
)

PRECLEAN_VERSION = 2

VOICE_CLEAN_ONLY_FILTER = (
    "aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
    "highpass=f=85,"
    "afftdn=nf=-25:tn=1"
)


def snap_zero_crossing(pcm: np.ndarray, sr: int, target_t: float, win_sec: float = 0.008) -> float:
    if len(pcm) < 4:
        return max(0.0, target_t)
    center_idx = max(1, min(len(pcm) - 2, int(round(target_t * sr))))
    win = max(1, int(win_sec * sr))
    s0 = max(1, center_idx - win)
    s1 = min(len(pcm) - 1, center_idx + win)
    seg = pcm[s0 - 1 : s1 + 1]
    crossings = np.where(((seg[:-1] <= 0) & (seg[1:] > 0)) | ((seg[:-1] >= 0) & (seg[1:] < 0)))[0]
    if len(crossings):
        abs_cross = s0 + crossings
        best = abs_cross[int(np.argmin(np.abs(abs_cross - center_idx)))]
        return float(best) / sr
    return float(target_t)


def find_rms_valley(rms: np.ndarray, lo_sec: float, hi_sec: float, fallback_sec: float) -> float:
    n_frames = len(rms)
    if n_frames == 0 or hi_sec <= lo_sec:
        return fallback_sec
    lo_f = max(0, min(n_frames - 1, int(lo_sec / 0.010)))
    hi_f = max(0, min(n_frames - 1, int(hi_sec / 0.010)))
    if hi_f < lo_f:
        return fallback_sec
    valley_f = lo_f + int(np.argmin(rms[lo_f : hi_f + 1]))
    return (valley_f + 0.5) * 0.010


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: align_human_voice.py <manifest.json>", file=sys.stderr)
        sys.exit(1)

    manifest = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    voice_file = Path(manifest["voiceFile"])
    out_master_wav = Path(manifest["outMasterWav"])
    out_json = Path(manifest["outJson"])
    split_word = manifest.get("splitWord", "why")
    beats = manifest.get("beats", [])

    if not voice_file.exists():
        raise FileNotFoundError(f"Voice recording not found: {voice_file}")

    st = voice_file.stat()
    voice_meta = {
        "path": str(voice_file.resolve()),
        "size": int(st.st_size),
        "mtimeNs": int(st.st_mtime_ns),
    }
    beat_texts = [{"id": b["id"], "text": b["text"], "role": b.get("role", "middle")} for b in beats]

    if out_master_wav.exists() and out_json.exists():
        try:
            cached = json.loads(out_json.read_text(encoding="utf-8"))
            if (
                cached.get("engine") == "human_ctc"
                and cached.get("precleanVersion") == PRECLEAN_VERSION
                and cached.get("splitWord") == split_word
                and cached.get("voiceFileMeta") == voice_meta
                and cached.get("beatTexts") == beat_texts
            ):
                print("   ⚡ Human voice master & CTC alignment served from cache.")
                return
        except Exception:
            pass

    out_master_wav.parent.mkdir(parents=True, exist_ok=True)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    tmp_clean_wav = str(out_master_wav).replace(".wav", ".preclean.tmp.wav")
    tmp_16k = str(out_master_wav).replace(".wav", ".16k.wav")

    print(f"   🎙️  Pre-cleaning human voice recording ({voice_file.name}) -> -16 LUFS broadcast master...")
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", str(voice_file),
                "-af", VOICE_CLEAN_ONLY_FILTER,
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                tmp_clean_wav,
            ],
            check=True,
        )

        p1 = subprocess.run(
            [
                "ffmpeg", "-y",
                "-i", tmp_clean_wav,
                "-af", "loudnorm=I=-16:TP=-2.0:LRA=7:print_format=json",
                "-f", "null", "-",
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        m_ln = re.search(r'\{[\s\S]*"input_i"[\s\S]*\}', p1.stderr or "")
        if not m_ln:
            raise RuntimeError(f"Human voice loudnorm Pass 1 JSON parse failed:\n{(p1.stderr or '')[-400:]}")
        ln = json.loads(m_ln.group(0))

        pass2_filter = (
            f"loudnorm=I=-16:TP=-2.0:LRA=7:"
            f"measured_I={ln['input_i']}:measured_TP={ln['input_tp']}:"
            f"measured_LRA={ln['input_lra']}:measured_thresh={ln['input_thresh']}:"
            f"offset={ln['target_offset']}:linear=true,"
            f"equalizer=f=220:t=q:w=1.0:g=1.5,"
            f"equalizer=f=3200:t=q:w=1.2:g=2.5,"
            f"acompressor=threshold=-18dB:ratio=3:attack=10:release=120,"
            f"alimiter=limit=0.95"
        )
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", tmp_clean_wav,
                "-af", pass2_filter,
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
                str(out_master_wav),
            ],
            check=True,
        )
    finally:
        if os.path.exists(tmp_clean_wav):
            os.unlink(tmp_clean_wav)

    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", str(out_master_wav),
            "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le",
            tmp_16k,
        ],
        check=True,
    )

    try:
        pcm16, sr16 = load_pcm_mono_f32(tmp_16k)
    finally:
        if os.path.exists(tmp_16k):
            os.unlink(tmp_16k)

    audio_f32 = pcm16 / 32768.0
    total_dur_16k = len(audio_f32) / sr16

    print("   🧠 Running nemo-parakeet-ctc-0.6b forced alignment across continuous recording...")
    ctc_model = onnx_asr.load_model("nemo-parakeet-ctc-0.6b", quantization="int8").with_timestamps()
    res = ctc_model.recognize(audio_f32, sample_rate=sr16)
    asr_words = reconstruct_ctc_words(res)

    all_disp: list[str] = []
    all_flat_norm: list[str] = []
    all_flat_to_disp: list[int] = []
    beat_ranges: list[tuple[int, int]] = []

    for b in beats:
        disp, f_norm, f_to_disp = expand_canonical_tokens(b["text"])
        disp_offset = len(all_disp)
        all_disp.extend(disp)
        all_flat_norm.extend(f_norm)
        all_flat_to_disp.extend(disp_offset + i for i in f_to_disp)
        beat_ranges.append((disp_offset, disp_offset + len(disp)))

    aligned_all = project_to_canonical(all_disp, all_flat_norm, all_flat_to_disp, asr_words, total_dur_16k)

    pcm48, sr48 = load_pcm_mono_f32(str(out_master_wav))
    total_dur = len(pcm48) / sr48
    hop = max(1, int(0.010 * sr48))
    n_frames = max(1, len(pcm48) // hop)
    frames = pcm48[: n_frames * hop].reshape(n_frames, hop)
    rms = np.sqrt(np.mean(frames ** 2, axis=1))

    per_beat_words: list[list[dict]] = []
    for lo_idx, hi_idx in beat_ranges:
        bw = []
        for w in aligned_all[lo_idx:hi_idx]:
            cleaned_txt = re.sub(r'^[,.:;!?]+|[,.:;!?]+$', '', w["text"]).strip() or w["text"]
            bw.append({
                "text": cleaned_txt,
                "start": float(w["start"]),
                "end": float(w["end"]),
            })
        per_beat_words.append(bw)

    # Locate loop_start and loop_end beats
    loop_start_idx = next((i for i, b in enumerate(beats) if b.get("role") == "loop_start"), -1)
    loop_end_idx = next((i for i, b in enumerate(beats) if b.get("role") == "loop_end"), -1)
    if loop_start_idx < 0 or loop_end_idx < 0 or loop_end_idx != loop_start_idx + 1:
        raise RuntimeError("Recording-order beats must place role='loop_start' immediately before role='loop_end'.")

    ls_words = per_beat_words[loop_start_idx]
    le_words = per_beat_words[loop_end_idx]
    if not ls_words or not le_words:
        raise RuntimeError("Loop boundary beats contain zero words.")

    target_split = norm_word(split_word)
    if norm_word(le_words[0]["text"]) != target_split:
        raise RuntimeError(f"Expected loop_end first word '{split_word}', got '{le_words[0]['text']}'")

    prev_start = ls_words[-1]["start"]
    next_start = le_words[0]["start"]
    lo_sec = max(prev_start + 0.04, next_start - 0.070)
    hi_sec = next_start + 0.045
    valley_t = find_rms_valley(rms, lo_sec, hi_sec, next_start)
    loop_split_sec = snap_zero_crossing(pcm48, sr48, valley_t)

    le_words[0]["start"] = loop_split_sec
    le_words[0]["end"] = max(loop_split_sec + 0.06, le_words[0]["end"])
    ls_words[-1]["end"] = min(ls_words[-1]["end"], loop_split_sec)

    beats_out: dict[str, dict] = {}
    for idx, b in enumerate(beats):
        bw = per_beat_words[idx]
        if not bw:
            raise RuntimeError(f"Beat '{b['id']}' has zero aligned words.")

        # Determine sliceStart
        if idx == loop_end_idx:
            slice_start = loop_split_sec
        else:
            prev_end = 0.0 if idx == 0 else per_beat_words[idx - 1][-1]["end"] + 0.025
            w0_start = bw[0]["start"]
            lo_s = max(prev_end, w0_start - 0.070)
            hi_s = max(prev_end, w0_start - 0.015)
            fallback_s = max(0.0, w0_start - 0.035)
            cand_s = find_rms_valley(rms, lo_s, hi_s, fallback_s)
            cand_s = min(cand_s, max(0.0, w0_start - 0.015))
            cand_s = max(prev_end if idx > 0 else 0.0, min(cand_s, w0_start))
            slice_start = snap_zero_crossing(pcm48, sr48, cand_s)
            slice_start = max(0.0, min(slice_start, w0_start))

        # Determine sliceEnd
        if idx == loop_start_idx:
            slice_end = loop_split_sec
        else:
            next_start = total_dur if idx == len(beats) - 1 else per_beat_words[idx + 1][0]["start"] - 0.040
            wn_end = bw[-1]["end"]
            lo_e = wn_end + 0.030
            hi_e = min(next_start, wn_end + 0.140)
            fallback_e = min(total_dur, max(wn_end + 0.040, min(next_start, wn_end + 0.080)))
            cand_e = find_rms_valley(rms, lo_e, hi_e, fallback_e)
            cand_e = max(wn_end + 0.010, min(total_dur, cand_e))
            slice_end = snap_zero_crossing(pcm48, sr48, cand_e)
            slice_end = max(wn_end, min(total_dur, slice_end))
            if idx < len(beats) - 1:
                slice_end = min(slice_end, max(wn_end + 0.010, next_start + 0.015))

        if slice_end <= slice_start + 0.15:
            slice_end = min(total_dur, slice_start + 0.20)

        # Clamp monotonic word timings strictly within [slice_start, slice_end]
        prev_w_end = slice_start
        clamped_words: list[dict] = []
        for wi, w in enumerate(bw):
            st_w = max(slice_start, prev_w_end if wi > 0 and w["start"] < prev_w_end else w["start"])
            st_w = min(st_w, max(slice_start, slice_end - 0.04))
            en_w = min(slice_end, max(st_w + 0.04, w["end"]))
            clamped_words.append({
                "text": w["text"],
                "start": round(st_w, 4),
                "end": round(en_w, 4),
            })
            prev_w_end = en_w

        beats_out[b["id"]] = {
            "sliceStart": round(slice_start, 5),
            "sliceEnd": round(slice_end, 5),
            "dur": round(slice_end - slice_start, 4),
            "words": clamped_words,
        }
        print(
            f"      ✓ {b['id']:<22} | "
            f"{slice_start:6.3f}s -> {slice_end:6.3f}s ({slice_end - slice_start:4.2f}s) | {len(clamped_words)}w"
        )

    payload = {
        "engine": "human_ctc",
        "precleanVersion": PRECLEAN_VERSION,
        "masterWav": str(out_master_wav.resolve()),
        "rawDur": round(total_dur, 4),
        "ctcText": getattr(res, "text", ""),
        "splitWord": split_word,
        "loopSplitSec": round(loop_split_sec, 5),
        "voiceFileMeta": voice_meta,
        "beatTexts": beat_texts,
        "beats": beats_out,
    }
    out_json.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"   ✅ Human voice alignment saved -> {out_json.name} (loopSplitSec={loop_split_sec:.3f}s)")


if __name__ == "__main__":
    main()
