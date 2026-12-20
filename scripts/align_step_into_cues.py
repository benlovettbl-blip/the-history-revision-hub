#!/usr/bin/env python3
r"""
scripts/align_step_into_cues.py

Offline word-level timestamp aligner & short-chunk caption generator for
HistoryStep: Step Into v3.0 ("Documentary Mode").

Uses local `faster-whisper` with `word_timestamps=True` ($0.00 cost, zero cloud calls):
  - Matches every visual cue declaring `triggerPhrase` sequentially inside its beat MP3
    and writes exact `atSec` (and updated `atPct`) + `durationSec`.
  - Optionally splits `beat.text` into clean 1-2 line documentary `captionChunks[]`
    (`8-16 words` preferring sentence/clause breaks) aligned to Whisper word times.

Usage:
  .\.venv\Scripts\python.exe scripts/align_step_into_cues.py divided_berlin --dry-run --beat s00_b1
  .\.venv\Scripts\python.exe scripts/align_step_into_cues.py divided_berlin --overwrite-chunks
"""

from __future__ import annotations

import argparse
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent

# Light number/word normalization so spoken numerals align reliably with script text
NUM_WORDS = {
    "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five",
    "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten",
    "11": "eleven", "12": "twelve", "13": "thirteen", "14": "fourteen", "15": "fifteen",
    "16": "sixteen", "17": "seventeen", "18": "eighteen", "19": "nineteen", "20": "twenty",
}


def norm_tokens(text: str) -> list[str]:
    """Normalize text into comparable lowercase alphanumeric tokens."""
    cleaned = str(text or "").lower()
    cleaned = cleaned.replace("ß", "ss").replace("straße", "strasse").replace("str.", "strasse")
    cleaned = re.sub(r"[-–—/'’]", " ", cleaned)
    cleaned = re.sub(r"[^a-z0-9\s]", "", cleaned)
    out: list[str] = []
    for tok in cleaned.split():
        if not tok:
            continue
        out.append(NUM_WORDS.get(tok, tok))
    return out


def split_script_into_chunks(text: str, min_words: int = 8, max_words: int = 16) -> list[str]:
    """Split clean author prose into crisp 1-2 line documentary subtitle chunks."""
    raw = re.sub(r"\s+", " ", str(text or "").strip())
    if not raw:
        return []
    words = raw.split(" ")
    if len(words) <= max_words:
        return [raw]

    chunks: list[str] = []
    start = 0
    total = len(words)

    while start < total:
        remaining = total - start
        if remaining <= max_words:
            chunks.append(" ".join(words[start:total]))
            break

        window_end = min(total, start + max_words)
        # Prefer strong punctuation first, then soft clause breaks inside [min_words, max_words]
        strong_break = None
        soft_break = None
        for idx in range(window_end - 1, start + min_words - 2, -1):
            w = words[idx]
            if re.search(r"[.!?]['\"\u201d\u2019)]*$", w):
                strong_break = idx + 1
                break
            if soft_break is None and re.search(r"[,;:—–]$", w):
                soft_break = idx + 1

        # Avoid leaving a tiny orphan (< 4 words) on the final chunk
        cut = strong_break or soft_break or window_end
        if total - cut < 4 and total - start > min_words + 3:
            cut = max(start + min_words, total - 5)

        chunks.append(" ".join(words[start:cut]).strip())
        start = cut

    return [c for c in chunks if c]


def find_trigger_start(
    phrase: str,
    whisper_words: list[dict[str, Any]],
    cursor: int,
    min_score: float = 0.72,
) -> tuple[int, float, float] | None:
    """Find best sequential window match for `phrase` starting at `cursor`."""
    p_toks = norm_tokens(phrase)
    if not p_toks or not whisper_words:
        return None
    p_joined = " ".join(p_toks)
    n_p = len(p_toks)
    n_w = len(whisper_words)

    best: tuple[float, int, float] | None = None
    # Search window sizes around len(p_toks) to absorb split hyphens / compound words
    win_sizes = sorted({max(1, n_p - 1), n_p, n_p + 1, n_p + 2})

    for i in range(cursor, n_w):
        for wlen in win_sizes:
            j = i + wlen
            if j > n_w:
                continue
            cand_toks = [t for item in whisper_words[i:j] for t in item["toks"]]
            if not cand_toks:
                continue
            cand_joined = " ".join(cand_toks)
            if cand_joined == p_joined:
                return (i, float(whisper_words[i]["start"]), 1.0)
            score = difflib.SequenceMatcher(None, p_joined, cand_joined).ratio()
            # Slight bonus for exact first-word match
            if cand_toks[0] == p_toks[0]:
                score += 0.04
            if best is None or score > best[0]:
                best = (score, i, float(whisper_words[i]["start"]))

    if best and best[0] >= min_score:
        return (best[1], best[2], min(1.0, best[0]))
    return None


def align_chunks_to_words(
    chunks: list[str],
    whisper_words: list[dict[str, Any]],
    duration: float,
) -> list[dict[str, Any]]:
    """Map script subtitle chunks onto exact monotonic Whisper word timestamps."""
    if not chunks:
        return []
    if not whisper_words:
        # Proportional fallback if Whisper yielded no word tokens
        total_w = sum(max(1, len(c.split())) for c in chunks)
        t = 0.0
        out = []
        for c in chunks:
            span = (max(1, len(c.split())) / total_w) * duration
            out.append({"startSec": round(t, 2), "endSec": round(t + span, 2), "text": c})
            t += span
        return out

    # Flatten script tokens with chunk index map
    script_toks: list[str] = []
    chunk_tok_ranges: list[tuple[int, int]] = []
    for c in chunks:
        s_idx = len(script_toks)
        toks = norm_tokens(c)
        if not toks:
            toks = ["x"]
        script_toks.extend(toks)
        chunk_tok_ranges.append((s_idx, len(script_toks)))

    # Flatten whisper tokens with word timestamp index map
    w_toks: list[str] = []
    w_starts: list[float] = []
    w_ends: list[float] = []
    for item in whisper_words:
        toks = item["toks"] or ["x"]
        for t in toks:
            w_toks.append(t)
            w_starts.append(float(item["start"]))
            w_ends.append(float(item["end"]))

    # Map every script token index to a whisper token index via SequenceMatcher
    sm = difflib.SequenceMatcher(None, script_toks, w_toks, autojunk=False)
    s_to_w: list[int | None] = [None] * len(script_toks)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                s_to_w[i1 + k] = j1 + k
        elif tag == "replace" and (j2 - j1) > 0:
            for k in range(i2 - i1):
                rel = int((k / max(1, i2 - i1)) * (j2 - j1))
                s_to_w[i1 + k] = min(j2 - 1, j1 + rel)

    # Interpolate any unmapped indices
    last_known = 0
    for i in range(len(s_to_w)):
        if s_to_w[i] is not None:
            last_known = s_to_w[i]  # type: ignore[assignment]
        else:
            s_to_w[i] = last_known

    out_chunks: list[dict[str, Any]] = []
    prev_end = 0.0
    for idx, (c_text, (s1, s2)) in enumerate(zip(chunks, chunk_tok_ranges)):
        w1 = max(0, min(len(w_toks) - 1, s_to_w[s1] or 0))
        w2 = max(w1, min(len(w_toks) - 1, s_to_w[s2 - 1] or w1))
        st = 0.0 if idx == 0 else max(prev_end, w_starts[w1])
        en = round(duration, 2) if idx == len(chunks) - 1 else max(st + 0.4, w_ends[w2])
        en = min(round(duration, 2), round(en, 2))
        st = min(en, round(st, 2))
        out_chunks.append({"startSec": st, "endSec": en, "text": c_text})
        prev_end = en

    return out_chunks


def resolve_mp3_path(audio_src: str) -> Path:
    rel = str(audio_src or "").split("?")[0].lstrip("/")
    return ROOT / "public" / rel


def decode_mp3_to_pcm16k(mp3_path: Path) -> np.ndarray:
    """Decode any MP3 to 16kHz mono float32 PCM via ffmpeg (bypasses PyAV metadata_errors mismatch)."""
    cmd = [
        "ffmpeg", "-nostdin", "-threads", "0", "-i", str(mp3_path),
        "-f", "s16le", "-ac", "1", "-acodec", "pcm_s16le", "-ar", "16000", "-",
    ]
    out = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(out.stdout, np.int16).flatten().astype(np.float32) / 32768.0


def main() -> int:
    parser = argparse.ArgumentParser(description="Align Step Into visual cues & subtitles via faster-whisper")
    parser.add_argument("slug", nargs="?", default="divided_berlin", help="Tour slug under public/data/step_into/")
    parser.add_argument("--model", default="base.en", help="faster-whisper model name (default: base.en)")
    parser.add_argument("--beat", default="", help="Optional single beat filter (e.g. s00_b1)")
    parser.add_argument("--dry-run", action="store_true", help="Print alignment report without modifying JSON")
    parser.add_argument("--overwrite-chunks", action="store_true", help="Generate/overwrite beat.captionChunks[]")
    args = parser.parse_args()

    json_path = ROOT / "public" / "data" / "step_into" / f"{args.slug}.json"
    if not json_path.exists():
        print(f"ERROR: Missing tour JSON: {json_path}", file=sys.stderr)
        return 1

    data = json.loads(json_path.read_text(encoding="utf-8"))
    print(f"Loading faster-whisper model '{args.model}' (CPU int8, offline)...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    unmatched: list[str] = []
    aligned_beats = 0

    for stand in data.get("stands", []):
        s_ord = stand.get("order", 0)
        for b_idx, beat in enumerate(stand.get("audio", {}).get("beats", []), start=1):
            audio_src = beat.get("audioSrc", "")
            beat_id = f"s{s_ord:02d}_b{b_idx}"
            beat_filters = [x.strip() for x in str(args.beat or "").split(",") if x.strip()]
            if beat_filters and not any(f in audio_src or f == beat_id for f in beat_filters):
                continue
            mp3_path = resolve_mp3_path(audio_src)
            if not mp3_path.exists():
                print(f"WARN [{beat_id}]: MP3 missing: {mp3_path}")
                continue

            beat_text = beat.get("caption") or beat.get("text") or ""
            audio_np = decode_mp3_to_pcm16k(mp3_path)
            segments, info = model.transcribe(
                audio_np,
                word_timestamps=True,
                vad_filter=False,
                initial_prompt=beat_text,
                condition_on_previous_text=False,
            )
            duration = float(info.duration or 0.0)
            whisper_words: list[dict[str, Any]] = []
            for seg in segments:
                for w in (seg.words or []):
                    toks = norm_tokens(w.word)
                    whisper_words.append({
                        "word": w.word.strip(),
                        "toks": toks,
                        "start": float(w.start),
                        "end": float(w.end),
                    })

            aligned_beats += 1
            print(f"\n=== {beat_id} ({mp3_path.name}) | dur={duration:.2f}s | words={len(whisper_words)} ===")

            if not args.dry_run:
                beat["durationSec"] = round(duration, 2)

            # Match visual cue triggerPhrases
            cursor = 0
            for c_idx, cue in enumerate(beat.get("visualCues", [])):
                trig = str(cue.get("triggerPhrase") or "").strip()
                if not trig:
                    continue
                hit = find_trigger_start(trig, whisper_words, cursor)
                if not hit:
                    msg = f"{beat_id} cue#{c_idx}: triggerPhrase not found -> {trig!r}"
                    unmatched.append(msg)
                    print(f"  ✗ UNMATCHED cue#{c_idx}: {trig!r}")
                    continue
                match_idx, raw_start, score = hit
                cursor = match_idx
                offset = float(cue.get("triggerOffsetSec", -0.12))
                at_sec = round(max(0.0, min(duration - 0.1, raw_start + offset)), 2)
                at_pct = round((at_sec / duration) * 100.0, 1) if duration > 0 else 0.0
                print(f"  ✓ cue#{c_idx}: {trig!r} -> atSec={at_sec:.2f}s ({at_pct}%) [score={score:.2f}]")
                if not args.dry_run:
                    cue["atSec"] = at_sec
                    cue["atPct"] = at_pct

            # Generate short-chunk subtitles aligned to Whisper word timestamps
            raw_chunks = split_script_into_chunks(beat_text)
            timed_chunks = align_chunks_to_words(raw_chunks, whisper_words, duration)
            print(f"  Caption chunks ({len(timed_chunks)}):")
            for ch in timed_chunks:
                print(f"    [{ch['startSec']:5.2f}s – {ch['endSec']:5.2f}s] {ch['text']}")

            if not args.dry_run and (args.overwrite_chunks or not beat.get("captionChunks")):
                beat["captionChunks"] = timed_chunks

    if aligned_beats == 0:
        print(f"ERROR: No matching beats found (filter={args.beat!r})", file=sys.stderr)
        return 1

    if unmatched and not args.dry_run:
        print(f"\nERROR: {len(unmatched)} triggerPhrase(s) failed to match. JSON was NOT saved.", file=sys.stderr)
        for u in unmatched:
            print(f"  - {u}", file=sys.stderr)
        return 1

    if not args.dry_run:
        json_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"\n✅ Saved aligned cues/captions to {json_path}")
    else:
        print(f"\n✅ Dry run complete ({aligned_beats} beat(s) inspected, 0 files modified).")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
