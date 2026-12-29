#!/usr/bin/env python3
"""
scripts/synth_align_chirp3.py

Batched 2-voice Google Cloud Chirp 3: HD TTS synthesizer + sub-frame CTC forced aligner
for V4 High-Retention YouTube Shorts (1080x1920).

- Synthesizes all uncached beats in one process using GCP Cloud Text-to-Speech
  (`en-GB-Chirp3-HD-Orus` teacher + `en-GB-Chirp3-HD-Kore` examiner).
- Aligns every WAV using `onnx-asr` (`nemo-parakeet-ctc-0.6b`, int8) `.with_timestamps()`
  projected onto exact canonical script tokens via normalized SequenceMatcher.
- Refines leading/trailing speech bounds and `loop_pair` split points using 10ms
  acoustic RMS energy valleys + exact zero-crossing sample snapping.

Usage:
  .venv/Scripts/python.exe scripts/synth_align_chirp3.py <batch_manifest.json>
"""

from __future__ import annotations

import base64
import difflib
import json
import os
import re
import subprocess
import sys
import urllib.request
import wave
from pathlib import Path

os.environ["HF_HUB_DISABLE_XET"] = "1"
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

import numpy as np
import onnx_asr

# ---------------------------------------------------------------------------
# CANONICAL TEXT & NUMBER NORMALIZATION FOR 1-TO-1 SCRIPT ALIGNMENT
# ---------------------------------------------------------------------------

ONES = {
    0: "zero", 1: "one", 2: "two", 3: "three", 4: "four",
    5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine",
    10: "ten", 11: "eleven", 12: "twelve", 13: "thirteen", 14: "fourteen",
    15: "fifteen", 16: "sixteen", 17: "seventeen", 18: "eighteen", 19: "nineteen",
}
TENS = {
    20: "twenty", 30: "thirty", 40: "forty", 50: "fifty",
    60: "sixty", 70: "seventy", 80: "eighty", 90: "ninety",
}


def int_to_words(n: int) -> list[str]:
    if n < 20:
        return [ONES[n]]
    if n < 100:
        t, r = divmod(n, 10)
        return [TENS[t * 10]] if r == 0 else [TENS[t * 10], ONES[r]]
    if n < 1000:
        h, r = divmod(n, 100)
        parts = [ONES[h], "hundred"]
        if r:
            parts.extend(["and"] + int_to_words(r))
        return parts
    if 1000 <= n <= 2099:
        hi, lo = divmod(n, 100)
        if lo == 0:
            return [ONES[hi], "hundred"] if hi < 20 else int_to_words(hi) + ["hundred"]
        hi_w = int_to_words(hi)
        lo_w = ["oh", ONES[lo]] if lo < 10 else int_to_words(lo)
        return hi_w + lo_w
    th, rem = divmod(n, 1000)
    parts = int_to_words(th) + ["thousand"]
    if rem:
        parts.extend(int_to_words(rem))
    return parts


def norm_word(w: str) -> str:
    s = w.lower().replace("’", "'").replace("‘", "'")
    s = re.sub(r"[^a-z0-9']", "", s)
    return s


def expand_canonical_tokens(text: str) -> tuple[list[str], list[str], list[int]]:
    """
    Returns:
      - display_words: original whitespace-separated words (e.g. ["Grade", "4", "writes:", ...])
      - flat_norm: spoken-normalized tokens for SequenceMatcher
      - flat_to_disp_idx: maps each flat_norm index back to its display_words index
    """
    display_words = [w for w in text.strip().split() if w]
    flat_norm: list[str] = []
    flat_to_disp: list[int] = []

    for idx, dw in enumerate(display_words):
        clean = dw.replace("’", "'").replace("‘", "'")
        # Handle hyphenated words like sixty-two or 4-wheeled
        parts = re.split(r"[-–—/]+", clean)
        emitted_any = False
        for part in parts:
            p_stripped = re.sub(r"[^a-zA-Z0-9']", "", part)
            if not p_stripped:
                continue
            if p_stripped.isdigit():
                num = int(p_stripped)
                for nw in int_to_words(num):
                    flat_norm.append(nw)
                    flat_to_disp.append(idx)
                    emitted_any = True
            else:
                nw = norm_word(p_stripped)
                if nw:
                    flat_norm.append(nw)
                    flat_to_disp.append(idx)
                    emitted_any = True
        if not emitted_any:
            flat_norm.append(norm_word(clean) or clean.lower())
            flat_to_disp.append(idx)

    return display_words, flat_norm, flat_to_disp


def reconstruct_ctc_words(res) -> list[dict]:
    """Combine subword CTC tokens into full word spans."""
    tokens = list(getattr(res, "tokens", []) or [])
    starts = list(getattr(res, "timestamps", []) or [])
    ends = list(getattr(res, "end_timestamps", []) or [])

    words: list[dict] = []
    cur_text = ""
    cur_start = 0.0
    cur_end = 0.0

    for tok, st, en in zip(tokens, starts, ends):
        if tok.startswith(" ") or not cur_text:
            if cur_text.strip():
                words.append({"text": cur_text.strip(), "start": float(cur_start), "end": float(cur_end)})
            cur_text = tok.lstrip()
            cur_start = float(st)
            cur_end = float(en)
        else:
            cur_text += tok
            cur_end = float(en)

    if cur_text.strip():
        words.append({"text": cur_text.strip(), "start": float(cur_start), "end": float(cur_end)})

    return words


def project_to_canonical(display_words: list[str], flat_norm: list[str], flat_to_disp: list[int], asr_words: list[dict], total_dur: float) -> list[dict]:
    """
    Aligns CTC ASR words against expanded canonical tokens via SequenceMatcher,
    then collapses back to exact display_words with interpolated fallbacks for any unmatched gap.
    """
    if not display_words:
        return []
    if not asr_words:
        step = total_dur / len(display_words)
        return [{"text": w, "start": round(i * step, 4), "end": round((i + 1) * step, 4)} for i, w in enumerate(display_words)]

    asr_norm = [norm_word(w["text"]) for w in asr_words]
    sm = difflib.SequenceMatcher(None, flat_norm, asr_norm, autojunk=False)

    flat_times: list[tuple[float, float] | None] = [None] * len(flat_norm)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                aw = asr_words[j1 + k]
                flat_times[i1 + k] = (aw["start"], aw["end"])
        elif tag == "replace" and (i2 - i1) > 0 and (j2 - j1) > 0:
            span_start = asr_words[j1]["start"]
            span_end = asr_words[j2 - 1]["end"]
            count = i2 - i1
            dt = max(0.04, span_end - span_start) / count
            for k in range(count):
                flat_times[i1 + k] = (span_start + k * dt, span_start + (k + 1) * dt)

    # Interpolate any remaining None gaps smoothly between neighbors
    i = 0
    while i < len(flat_times):
        if flat_times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(flat_times) and flat_times[j] is None:
            j += 1
        left_t = flat_times[i - 1][1] if i > 0 else max(0.0, asr_words[0]["start"] - 0.15)
        right_t = flat_times[j][0] if j < len(flat_times) else min(total_dur, asr_words[-1]["end"] + 0.15)
        if right_t <= left_t:
            right_t = left_t + 0.08 * (j - i)
        dt = (right_t - left_t) / (j - i)
        for k in range(j - i):
            flat_times[i + k] = (left_t + k * dt, left_t + (k + 1) * dt)
        i = j

    # Collapse expanded flat tokens back into display_words
    disp_spans: list[tuple[float, float] | None] = [None] * len(display_words)
    for f_idx, d_idx in enumerate(flat_to_disp):
        st, en = flat_times[f_idx]
        if disp_spans[d_idx] is None:
            disp_spans[d_idx] = (st, en)
        else:
            prev_st, prev_en = disp_spans[d_idx]
            disp_spans[d_idx] = (min(prev_st, st), max(prev_en, en))

    out: list[dict] = []
    prev_end = 0.0
    for d_idx, dw in enumerate(display_words):
        st, en = disp_spans[d_idx] or (prev_end, prev_end + 0.12)
        st = max(prev_end, st) if d_idx > 0 and st < prev_end - 0.01 else max(0.0, st)
        en = max(st + 0.04, en)
        out.append({"text": dw, "start": float(st), "end": float(en)})
        prev_end = en
    return out


# ---------------------------------------------------------------------------
# ACOUSTIC RMS ONSET & ZERO-CROSSING REFINEMENT
# ---------------------------------------------------------------------------

def load_pcm_mono_f32(wav_path: str) -> tuple[np.ndarray, int]:
    with wave.open(wav_path, "rb") as wf:
        sr = wf.getframerate()
        ch = wf.getnchannels()
        n = wf.getnframes()
        raw = np.frombuffer(wf.readframes(n), dtype=np.int16).astype(np.float32)
        if ch > 1:
            raw = raw.reshape(-1, ch).mean(axis=1)
        return raw, sr


def refine_bounds_and_loop(words: list[dict], pcm: np.ndarray, sr: int, is_loop_pair: bool, split_word: str) -> tuple[list[dict], float | None]:
    if not words:
        return words, None

    hop = max(1, int(0.010 * sr))  # 10ms RMS frame
    n_frames = max(1, len(pcm) // hop)
    frames = pcm[: n_frames * hop].reshape(n_frames, hop)
    rms = np.sqrt(np.mean(frames ** 2, axis=1))
    peak = float(np.max(rms)) if len(rms) else 1.0

    # Snap first word start to actual speech onset (first 10ms frame above noise floor)
    lead_thresh = max(180.0, 0.04 * peak)
    above = np.where(rms > lead_thresh)[0]
    if len(above):
        onset_sec = max(0.0, float(above[0]) * 0.010 - 0.015)
        if words[0]["start"] < onset_sec or abs(words[0]["start"] - onset_sec) <= 0.12:
            max_start = (words[1]["start"] - 0.04) if len(words) > 1 else (len(pcm) / sr - 0.05)
            words[0]["start"] = min(onset_sec, max(0.0, max_start))
            words[0]["end"] = max(words[0]["start"] + 0.05, words[0]["end"])

    # Snap final word end to actual speech offset
    trail_thresh = max(150.0, 0.03 * peak)
    above_end = np.where(rms > trail_thresh)[0]
    if len(above_end):
        offset_sec = min(len(pcm) / sr, float(above_end[-1] + 1) * 0.010 + 0.030)
        if words[-1]["end"] > offset_sec + 0.08 or words[-1]["end"] < offset_sec - 0.05:
            words[-1]["end"] = max(words[-1]["start"] + 0.06, offset_sec)

    # Ensure monotonic boundaries
    for i in range(1, len(words)):
        if words[i]["start"] < words[i - 1]["end"] - 0.015:
            mid = 0.5 * (words[i]["start"] + words[i - 1]["end"])
            words[i - 1]["end"] = max(words[i - 1]["start"] + 0.04, mid)
            words[i]["start"] = mid
        words[i]["end"] = max(words[i]["start"] + 0.04, words[i]["end"])

    loop_split_sec: float | None = None
    if is_loop_pair:
        target = norm_word(split_word or "why")
        split_idx = -1
        for i in range(5, len(words)):
            if norm_word(words[i]["text"]) == target:
                split_idx = i
                break
        if split_idx < 0:
            raise RuntimeError(f"Could not locate loop splitWord '{split_word}' in {[w['text'] for w in words]}")

        # Search +-70ms around predicted split word start for quietest 10ms RMS valley
        # strictly between previous word midpoint and split word + 40ms
        pred_t = words[split_idx]["start"]
        lo_f = max(0, int((max(words[split_idx - 1]["start"] + 0.04, pred_t - 0.070)) / 0.010))
        hi_f = min(n_frames - 1, int((pred_t + 0.045) / 0.010))
        if hi_f >= lo_f:
            valley_f = lo_f + int(np.argmin(rms[lo_f : hi_f + 1]))
            valley_t = (valley_f + 0.5) * 0.010
        else:
            valley_t = pred_t

        # Snap to exact nearest zero-crossing sample within +-8ms for click-free splice
        center_idx = max(1, min(len(pcm) - 2, int(valley_t * sr)))
        win = int(0.008 * sr)
        s0 = max(1, center_idx - win)
        s1 = min(len(pcm) - 1, center_idx + win)
        seg = pcm[s0 - 1 : s1 + 1]
        crossings = np.where((seg[:-1] <= 0) & (seg[1:] > 0) | (seg[:-1] >= 0) & (seg[1:] < 0))[0]
        if len(crossings):
            abs_cross = s0 + crossings
            best = abs_cross[int(np.argmin(np.abs(abs_cross - center_idx)))]
            loop_split_sec = float(best) / sr
        else:
            loop_split_sec = float(valley_t)

        # Anchor word boundary cleanly at loop_split_sec
        words[split_idx]["start"] = loop_split_sec
        words[split_idx]["end"] = max(loop_split_sec + 0.06, words[split_idx]["end"])
        words[split_idx - 1]["end"] = min(words[split_idx - 1]["end"], loop_split_sec)

    for w in words:
        w["text"] = re.sub(r'^[,.:;!?]+|[,.:;!?]+$', '', w["text"]).strip() or w["text"]
        w["start"] = round(w["start"], 4)
        w["end"] = round(w["end"], 4)

    return words, (round(loop_split_sec, 5) if loop_split_sec is not None else None)


# ---------------------------------------------------------------------------
# GCP SYNTHESIS & BATCH RUNNER
# ---------------------------------------------------------------------------

def get_gcloud_token() -> str:
    return subprocess.check_output(["gcloud", "auth", "print-access-token"], text=True, shell=True).strip()


def synth_gcp_linear16(token: str, project_id: str, text: str, voice_name: str, rate: float, out_24k_wav: str) -> None:
    body = {
        "input": {"text": text},
        "voice": {"languageCode": "en-GB", "name": voice_name},
        "audioConfig": {
            "audioEncoding": "LINEAR16",
            "speakingRate": rate,
            "sampleRateHertz": 24000,
        },
    }
    req = urllib.request.Request(
        "https://texttospeech.googleapis.com/v1/text:synthesize",
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {token}",
            "X-Goog-User-Project": project_id,
            "Content-Type": "application/json; charset=utf-8",
        },
    )
    import time
    last_err = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
            with open(out_24k_wav, "wb") as f:
                f.write(base64.b64decode(payload["audioContent"]))
            return
        except Exception as err:
            last_err = err
            if attempt < 2:
                time.sleep(1.5 * (attempt + 1))
    raise last_err


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: synth_align_chirp3.py <batch_manifest.json>", file=sys.stderr)
        sys.exit(1)

    manifest = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    project_id = manifest.get("projectId", "gen-lang-client-0414196479")
    items = manifest.get("items", [])

    pending = []
    for item in items:
        out_wav = Path(item["outWav"])
        out_json = Path(item["outJson"])
        out_meta = Path(str(out_json).replace(".json", ".meta.json"))
        tts_text = item.get("ttsText") or item["text"]
        if out_wav.exists() and out_json.exists() and out_meta.exists():
            try:
                meta = json.loads(out_meta.read_text(encoding="utf-8"))
                cached_tts = meta.get("ttsText", meta.get("text"))
                if (
                    meta.get("engine") == "gcp_chirp3_ctc"
                    and meta.get("text") == item["text"]
                    and cached_tts == tts_text
                    and meta.get("voice") == item["voice"]
                    and abs(float(meta.get("rate", 0)) - float(item["rate"])) < 1e-4
                ):
                    continue
            except Exception:
                pass
        pending.append(item)

    if not pending:
        print("   ⚡ All Chirp 3: HD + CTC beat timings served from cache.")
        return

    print(f"   🎙️  Synthesizing & CTC-aligning {len(pending)} beats via GCP Chirp 3: HD + nemo-parakeet-ctc-0.6b...")
    token = get_gcloud_token()
    ctc_model = onnx_asr.load_model("nemo-parakeet-ctc-0.6b", quantization="int8").with_timestamps()

    for item in pending:
        out_wav = Path(item["outWav"])
        out_json = Path(item["outJson"])
        out_meta = Path(str(out_json).replace(".json", ".meta.json"))
        out_wav.parent.mkdir(parents=True, exist_ok=True)

        raw24 = str(out_wav).replace(".wav", ".24k.wav")
        raw16 = str(out_wav).replace(".wav", ".16k.wav")

        tts_text = item.get("ttsText") or item["text"]
        synth_gcp_linear16(token, project_id, tts_text, item["voice"], float(item["rate"]), raw24)

        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", raw24, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)],
            check=True,
        )
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", raw24, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", raw16],
            check=True,
        )

        pcm16, sr16 = load_pcm_mono_f32(raw16)
        audio_f32 = pcm16 / 32768.0
        total_dur = len(audio_f32) / sr16

        res = ctc_model.recognize(audio_f32, sample_rate=sr16)
        asr_words = reconstruct_ctc_words(res)
        disp_words, flat_norm, flat_to_disp = expand_canonical_tokens(item["text"])
        aligned = project_to_canonical(disp_words, flat_norm, flat_to_disp, asr_words, total_dur)

        pcm24, sr24 = load_pcm_mono_f32(raw24)
        refined, loop_split_sec = refine_bounds_and_loop(
            aligned,
            pcm24,
            sr24,
            bool(item.get("isLoopPair")),
            item.get("splitWord", "why"),
        )

        for tmp_f in (raw24, raw16):
            if os.path.exists(tmp_f):
                os.unlink(tmp_f)

        out_json.write_text(json.dumps(refined, indent=2), encoding="utf-8")
        meta_obj = {
            "engine": "gcp_chirp3_ctc",
            "text": item["text"],
            "ttsText": tts_text,
            "voice": item["voice"],
            "rate": float(item["rate"]),
            "ctcText": getattr(res, "text", ""),
            "loopSplitSec": loop_split_sec,
        }
        out_meta.write_text(json.dumps(meta_obj, indent=2), encoding="utf-8")
        print(f"      ✓ {item['id']} ({item['voice']} @ {item['rate']}x) -> {len(refined)} canonical words | CTC=\"{meta_obj['ctcText']}\"")


if __name__ == "__main__":
    main()
