#!/usr/bin/env python3
"""
scripts/generate_ks1_edge_audio.py

Reusable British Microsoft Edge Neural TTS generator ($0.00 API cost) for ANY KS1 unit.
Usage:
  python scripts/generate_ks1_edge_audio.py <unit_id>

Synthesizes:
  - public/audio/lessons/<unit_id>/<lesson.id>_{prologue|b1..b4|task|plenary}.mp3 + timings.json + audio_hashes.json
  - public/audio/sources/<unit_id>/<lesson.id>_s{A|B}.mp3 + audio_hashes.json
  - public/audio/vocab/<unit_id>/vocab_<slug>.mp3 + audio_hashes.json
  - public/audio/people/<unit_id>/person_<id>.mp3 + audio_hashes.json
  - public/audio/quiz/<unit_id>/<lesson.id>_q<1..6>.mp3 + audio_hashes.json
"""

import asyncio
import hashlib
import html
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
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


def load_prev_hashes(folder: Path) -> dict:
    p = folder / "audio_hashes.json"
    if not p.exists():
        return {}
    try:
        raw = json.loads(p.read_text(encoding="utf-8"))
        return raw.get("hashes", {}) if isinstance(raw, dict) else {}
    except Exception:
        return {}


def load_prev_timings(folder: Path) -> dict:
    p = folder / "timings.json"
    if not p.exists():
        return {}
    try:
        raw = json.loads(p.read_text(encoding="utf-8"))
        return raw if isinstance(raw, dict) else {}
    except Exception:
        return {}


async def main():
    unit_id = sys.argv[1] if len(sys.argv) > 1 else "ks1_great_fire_of_london"
    data_path = ROOT / "data" / f"{unit_id}.json"
    if not data_path.exists():
        raise FileNotFoundError(f"Missing unit JSON: {data_path}")
    data = json.loads(data_path.read_text(encoding="utf-8"))

    lesson_dir = ROOT / "public" / "audio" / "lessons" / unit_id
    source_dir = ROOT / "public" / "audio" / "sources" / unit_id
    vocab_dir = ROOT / "public" / "audio" / "vocab" / unit_id
    people_dir = ROOT / "public" / "audio" / "people" / unit_id
    quiz_dir = ROOT / "public" / "audio" / "quiz" / unit_id
    for d in (lesson_dir, source_dir, vocab_dir, people_dir, quiz_dir):
        d.mkdir(parents=True, exist_ok=True)

    prev_hashes = {
        "lesson": load_prev_hashes(lesson_dir),
        "source": load_prev_hashes(source_dir),
        "vocab": load_prev_hashes(vocab_dir),
        "people": load_prev_hashes(people_dir),
        "quiz": load_prev_hashes(quiz_dir),
    }
    timings = load_prev_timings(lesson_dir)

    sem = asyncio.Semaphore(3)
    hashes = {"lesson": {}, "source": {}, "vocab": {}, "people": {}, "quiz": {}}
    jobs = []
    skipped = 0

    def enqueue(kind: str, out_mp3: Path, text: str, voice: str, rate: str):
        nonlocal skipped
        h = sha16(clean_tts(text))
        hashes[kind][out_mp3.name] = h
        if prev_hashes[kind].get(out_mp3.name) == h and out_mp3.exists() and out_mp3.stat().st_size >= 1500:
            skipped += 1
            return
        jobs.append((kind, out_mp3.name, text, voice, rate, out_mp3))

    for lesson in data["lessons"]:
        lid = lesson["id"]
        enqueue("lesson", lesson_dir / f"{lid}_prologue.mp3", lesson["prologue"], VOICE_FEMALE, "-8%")

        for idx, b in enumerate(lesson["narrative_blocks"], start=1):
            enqueue("lesson", lesson_dir / f"{lid}_b{idx}.mp3", b["text"], VOICE_FEMALE, "-8%")

        kp = lesson.get("ks1_pack", {})
        task_txt = (
            f"Table and book time. {kp.get('glue_in_family', '')}. "
            f"{kp.get('glue_in_prompt', '')} "
            f"Remember to talk first, and ask a grown-up to write your spoken words if you need help."
        )
        enqueue("lesson", lesson_dir / f"{lid}_task.mp3", task_txt, VOICE_FEMALE, "-8%")

        checks = kp.get("plenary_checks", [])
        check_lines = " ".join(f"Check {ci}. {c.get('q', '')}" for ci, c in enumerate(checks, start=1))
        plenary_txt = f"Quick picture check! Listen carefully. {check_lines} Add today's card to our working wall!"
        enqueue("lesson", lesson_dir / f"{lid}_plenary.mp3", plenary_txt, VOICE_FEMALE, "-8%")

        for s in lesson["sources"]:
            let = s["letter"]
            s_txt = f"{s['title']}. {s['question']}"
            voice = VOICE_MALE if let == "A" else VOICE_FEMALE
            enqueue("source", source_dir / f"{lid}_s{let}.mp3", s_txt, voice, "-6%")

        for qi, q in enumerate(lesson.get("quiz", []), start=1):
            q_txt = f"Question {qi}. {q.get('question', q.get('q', ''))}"
            enqueue("quiz", quiz_dir / f"{lid}_q{qi}.mp3", q_txt, VOICE_FEMALE, "-8%")

    for v in data.get("glossary", []):
        term = str(v["term"]).strip()
        slug = re.sub(r"[^a-z0-9]+", "_", term.lower()).strip("_")
        v_txt = f"{term}. {v['definition']}"
        enqueue("vocab", vocab_dir / f"vocab_{slug}.mp3", v_txt, VOICE_FEMALE, "-10%")

    for pi, p in enumerate(data.get("key_individuals", [])):
        pid = str(p["id"]).strip()
        p_txt = f"{p['name']}, {p['role']}. {p['summary']} Cool clue: {p['cool_clue']}"
        voice = VOICE_MALE if pi % 2 == 0 else VOICE_FEMALE
        enqueue("people", people_dir / f"person_{pid}.mp3", p_txt, voice, "-6%")

    total_expected = sum(len(d) for d in hashes.values())
    print(f"KS1 Audio Plan for {unit_id}: {len(jobs)} to synthesise, {skipped} unchanged/skipped ({total_expected} total MP3s).")

    async def run_job(kind, name, txt, voice, rate, path):
        dur, sents = await synth(sem, txt, voice, rate, path)
        print(f"  OK {kind}/{name} ({dur:.1f}s, {path.stat().st_size // 1024} KB)")
        if kind == "lesson":
            timings[name] = {"duration": dur, "sentences": sents}

    if jobs:
        await asyncio.gather(*(run_job(*j) for j in jobs))

    now = datetime.now(timezone.utc).isoformat()
    (lesson_dir / "timings.json").write_text(json.dumps(timings, indent=2) + "\n", encoding="utf-8")
    (lesson_dir / "audio_hashes.json").write_text(
        json.dumps({"unit_id": unit_id, "engine": "edge-tts", "voice": VOICE_FEMALE, "rate": "-8%", "updated_at": now, "hashes": hashes["lesson"]}, indent=2) + "\n",
        encoding="utf-8",
    )
    (source_dir / "audio_hashes.json").write_text(
        json.dumps({"unit_id": unit_id, "engine": "edge-tts", "voices": [VOICE_MALE, VOICE_FEMALE], "updated_at": now, "hashes": hashes["source"]}, indent=2) + "\n",
        encoding="utf-8",
    )
    (vocab_dir / "audio_hashes.json").write_text(
        json.dumps({"unit_id": unit_id, "engine": "edge-tts", "voice": VOICE_FEMALE, "rate": "-10%", "updated_at": now, "hashes": hashes["vocab"]}, indent=2) + "\n",
        encoding="utf-8",
    )
    (people_dir / "audio_hashes.json").write_text(
        json.dumps({"unit_id": unit_id, "engine": "edge-tts", "voices": [VOICE_MALE, VOICE_FEMALE], "updated_at": now, "hashes": hashes["people"]}, indent=2) + "\n",
        encoding="utf-8",
    )
    (quiz_dir / "audio_hashes.json").write_text(
        json.dumps({"unit_id": unit_id, "engine": "edge-tts", "voice": VOICE_FEMALE, "rate": "-8%", "updated_at": now, "hashes": hashes["quiz"]}, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"DONE: {total_expected} total MP3s ready across lessons, sources, vocab, people & quiz for {unit_id}!")


if __name__ == "__main__":
    asyncio.run(main())
