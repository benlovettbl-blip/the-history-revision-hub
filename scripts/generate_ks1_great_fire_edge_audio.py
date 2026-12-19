#!/usr/bin/env python3
"""
scripts/generate_ks1_great_fire_edge_audio.py

Synthesizes warm British Microsoft Edge Neural TTS audio ($0.00 API cost) for KS1 Pilot Unit 1:
`ks1_great_fire_of_london` (Year 2, Ages 6–7):
  - Narrator: en-GB-SoniaNeural at rate="-8%" (~120 wpm gentle infant storytelling pace)
  - Source A (Eyewitness / Clue Reader): en-GB-RyanNeural at rate="-6%"
  - Source B (Clue Reader): en-GB-SoniaNeural at rate="-6%"

Outputs:
  - public/audio/lessons/ks1_great_fire_of_london/<lesson.id>_{prologue|b1..b4}.mp3 + timings.json + audio_hashes.json
  - public/audio/sources/ks1_great_fire_of_london/<lesson.id>_s{A|B}.mp3 + audio_hashes.json
"""

import asyncio
import hashlib
import html
import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
UNIT_ID = "ks1_great_fire_of_london"
VOICE_FEMALE = "en-GB-SoniaNeural"
VOICE_MALE = "en-GB-RyanNeural"

BANNED = re.compile(r"\b(?:meon" + r"cross|gcse\s*pod)\b", re.I)


def clean_tts(raw: str) -> str:
    txt = html.unescape(str(raw or ""))
    txt = re.sub(r"\*\*([^*]+)\*\*", r"\1", txt)
    txt = re.sub(r"\*([^*]+)\*", r"\1", txt)
    txt = re.sub(r"<[^>]+>", " ", txt)
    txt = txt.replace("—", ", ").replace("–", " to ")
    txt = re.sub(r"\s+", " ", txt).strip()
    return txt


def sha16(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]


def ffprobe_dur(p: Path) -> float:
    try:
        out = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(p)],
            text=True,
        ).strip()
        return round(float(out), 2)
    except Exception:
        return 0.0


async def synth(sem: asyncio.Semaphore, text: str, voice: str, rate: str, out_mp3: Path):
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    clean = clean_tts(text)
    if BANNED.search(clean):
        raise RuntimeError(f"Banned wording: {clean[:80]}")
    async with sem:
        last_err = None
        for attempt in range(1, 5):
            try:
                comm = edge_tts.Communicate(clean, voice=voice, rate=rate, boundary="SentenceBoundary")
                buf = bytearray()
                sentences = []
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        buf.extend(chunk["data"])
                    elif chunk["type"] == "SentenceBoundary":
                        o = chunk["offset"] / 10_000_000.0
                        d = chunk["duration"] / 10_000_000.0
                        sentences.append([round(o, 2), round(o + d, 2)])
                out_mp3.write_bytes(bytes(buf))
                if out_mp3.stat().st_size < 1500:
                    raise RuntimeError(f"Tiny MP3: {out_mp3.stat().st_size}")
                dur = ffprobe_dur(out_mp3)
                return dur, sentences
            except Exception as exc:
                last_err = exc
                await asyncio.sleep(1.5 * attempt)
        raise RuntimeError(f"Failed {out_mp3.name}: {last_err}")


async def main():
    data = json.loads((ROOT / "data" / f"{UNIT_ID}.json").read_text(encoding="utf-8"))
    lesson_dir = ROOT / "public" / "audio" / "lessons" / UNIT_ID
    source_dir = ROOT / "public" / "audio" / "sources" / UNIT_ID
    lesson_dir.mkdir(parents=True, exist_ok=True)
    source_dir.mkdir(parents=True, exist_ok=True)

    sem = asyncio.Semaphore(3)
    lesson_hashes = {}
    source_hashes = {}
    timings = {}
    jobs = []

    for lesson in data["lessons"]:
        lid = lesson["id"]
        # Prologue
        p_file = lesson_dir / f"{lid}_prologue.mp3"
        p_txt = lesson["prologue"]
        lesson_hashes[p_file.name] = sha16(clean_tts(p_txt))
        jobs.append(("lesson", p_file.name, p_txt, VOICE_FEMALE, "-8%", p_file))

        # 4 story beats
        for idx, b in enumerate(lesson["narrative_blocks"], start=1):
            b_file = lesson_dir / f"{lid}_b{idx}.mp3"
            b_txt = b["text"]
            lesson_hashes[b_file.name] = sha16(clean_tts(b_txt))
            jobs.append(("lesson", b_file.name, b_txt, VOICE_FEMALE, "-8%", b_file))

        # Sources A & B
        for s in lesson["sources"]:
            let = s["letter"]
            s_file = source_dir / f"{lid}_s{let}.mp3"
            s_txt = f"{s['title']}. {s['question']}"
            source_hashes[s_file.name] = sha16(clean_tts(s_txt))
            voice = VOICE_MALE if let == "A" else VOICE_FEMALE
            jobs.append(("source", s_file.name, s_txt, voice, "-6%", s_file))

    print(f"Synthesising {len(jobs)} warm British Edge Neural MP3s for {UNIT_ID}...")

    async def run_job(kind, name, txt, voice, rate, path):
        dur, sents = await synth(sem, txt, voice, rate, path)
        print(f"  OK {kind}/{name} ({dur:.1f}s, {path.stat().st_size // 1024} KB)")
        if kind == "lesson":
            timings[name] = {"duration": dur, "sentences": sents}

    await asyncio.gather(*(run_job(*j) for j in jobs))

    now = datetime.now(timezone.utc).isoformat()
    (lesson_dir / "timings.json").write_text(json.dumps(timings, indent=2) + "\n", encoding="utf-8")
    (lesson_dir / "audio_hashes.json").write_text(
        json.dumps({"unit_id": UNIT_ID, "engine": "edge-tts", "voice": VOICE_FEMALE, "rate": "-8%", "updated_at": now, "hashes": lesson_hashes}, indent=2) + "\n",
        encoding="utf-8",
    )
    (source_dir / "audio_hashes.json").write_text(
        json.dumps({"unit_id": UNIT_ID, "engine": "edge-tts", "voices": [VOICE_MALE, VOICE_FEMALE], "updated_at": now, "hashes": source_hashes}, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"DONE: {len(jobs)} MP3s saved to public/audio/lessons/{UNIT_ID} & public/audio/sources/{UNIT_ID}")


if __name__ == "__main__":
    asyncio.run(main())
