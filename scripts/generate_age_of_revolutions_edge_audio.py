#!/usr/bin/env python3
"""
scripts/generate_age_of_revolutions_edge_audio.py

Synthesizes all British Microsoft Edge Neural TTS audio ($0.00 API cost) for `age_of_revolutions`:
  1. 42 Lesson Prologue + Narrative Block MP3s + `timings.json` + `audio_hashes.json`
     -> public/audio/lessons/age_of_revolutions/<lesson.id>_{prologue|b1..b5}.mp3
  2. 35 Primary Source MP3s + `audio_hashes.json` + updates `studio_audio` in data/age_of_revolutions.json
     -> public/audio/sources/age_of_revolutions/<lesson.id>_s{A..E}.mp3
  3. 6 New Guided Source Tour MP3s (preserving the 3 existing Studio-voiced Masterpiece tours verbatim)
     + `public/data/source_tours/age_of_revolutions.json`
  4. 70 Cinema Quick Story beats -> 7 stitched MP3s + `public/data/quick_story_cinema/age_of_revolutions.json`
     -> public/audio/visual_sheets/age_of_revolutions/l01_cinema.mp3..l07_cinema.mp3
"""

import asyncio
import copy
import hashlib
import html
import json
import re
import shutil
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
UNIT_ID = "age_of_revolutions"
VOICE_MALE = "en-GB-RyanNeural"
VOICE_FEMALE = "en-GB-SoniaNeural"

BANNED_WORDS = re.compile(r"\b(?:meon" + r"cross|gcse\s*pod)\b", re.I)
PRESERVED_TOUR_IDS = {"aor_enq2_marat", "aor_enq3_goya", "aor_enq4_liberty"}


def strip_html_for_tts(raw: str) -> str:
    txt = html.unescape(str(raw or ""))
    txt = re.sub(r"<(?:short|medium|long)\s+pause>", ", ", txt, flags=re.I)
    txt = re.sub(r"<[^>]+>", " ", txt)
    txt = re.sub(r"\*\*([^*]+)\*\*", r"\1", txt)
    txt = re.sub(r"\s+", " ", txt).strip()
    return txt


def sha16(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]


def ffprobe_dur(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return round(float(out), 2)


def split_sentences_fallback(text: str, total_dur: float):
    parts = [
        p.strip()
        for p in re.split(r"(?<=[.!?])\s+(?=[A-Z0-9“\"‘'])", strip_html_for_tts(text))
        if p.strip()
    ]
    if not parts:
        return [[0.0, round(total_dur, 2)]]
    words = [max(1, len(p.split())) for p in parts]
    total_w = sum(words)
    res = []
    cur = 0.0
    for idx, w in enumerate(words):
        seg_dur = total_dur * (w / total_w)
        end = total_dur if idx == len(words) - 1 else min(total_dur, cur + seg_dur)
        res.append([round(cur, 2), round(end, 2)])
        cur = end
    return res


async def synth_with_timings(sem: asyncio.Semaphore, text: str, voice: str, rate: str, out_mp3: Path):
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    clean_text = strip_html_for_tts(text)
    if BANNED_WORDS.search(clean_text):
        raise RuntimeError(f"Banned wording in speech text: {clean_text[:80]}")

    async with sem:
        last_err = None
        for attempt in range(1, 5):
            try:
                comm = edge_tts.Communicate(
                    clean_text,
                    voice=voice,
                    rate=rate,
                    boundary="SentenceBoundary",
                )
                audio_chunks = bytearray()
                sentences = []
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        audio_chunks.extend(chunk["data"])
                    elif chunk["type"] == "SentenceBoundary":
                        offset_s = chunk["offset"] / 10_000_000.0
                        dur_s = chunk["duration"] / 10_000_000.0
                        sentences.append([round(offset_s, 2), round(offset_s + dur_s, 2)])

                out_mp3.write_bytes(bytes(audio_chunks))
                if out_mp3.stat().st_size < 1800:
                    raise RuntimeError(f"MP3 too small: {out_mp3.stat().st_size} bytes")

                dur = ffprobe_dur(out_mp3)
                if not sentences:
                    sentences = split_sentences_fallback(clean_text, dur)
                return dur, sentences
            except Exception as exc:
                last_err = exc
                await asyncio.sleep(0.9 * attempt)
        raise RuntimeError(f"Failed TTS for {out_mp3.name}: {last_err}")


async def synth_simple_wav(sem: asyncio.Semaphore, text: str, voice: str, rate: str, out_wav: Path):
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    tmp_mp3 = out_wav.with_suffix(".tmp.mp3")
    await synth_with_timings(sem, text, voice, rate, tmp_mp3)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(tmp_mp3),
            "-ar",
            "24000",
            "-ac",
            "1",
            "-codec:a",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    tmp_mp3.unlink(missing_ok=True)
    return out_wav


async def build_lessons_and_sources(sem: asyncio.Semaphore):
    unit_json_path = ROOT / "data" / f"{UNIT_ID}.json"
    unit_data = json.loads(unit_json_path.read_text(encoding="utf-8"))
    lessons_dir = ROOT / "public" / "audio" / "lessons" / UNIT_ID
    sources_dir = ROOT / "public" / "audio" / "sources" / UNIT_ID
    lessons_dir.mkdir(parents=True, exist_ok=True)
    sources_dir.mkdir(parents=True, exist_ok=True)

    timings = {}
    lesson_hashes = {"unitId": UNIT_ID, "voiceKey": "edge_neural_mixed", "blocks": {}}
    source_hashes = {"version": 1, "clips": {}}
    now_iso = datetime.now(timezone.utc).isoformat()

    lesson_tasks = []
    source_tasks = []

    for l_idx, lesson in enumerate(unit_data.get("lessons", [])):
        lid = lesson["id"]
        is_solemn = l_idx in (1, 5)  # Terror & Militancy/Martyrdom
        voice = VOICE_MALE if l_idx % 2 == 0 else VOICE_FEMALE
        rate = "-5%" if is_solemn else "-3%"

        if lesson.get("prologue"):
            clip_id = f"{lid}_prologue"
            out_mp3 = lessons_dir / f"{clip_id}.mp3"
            lesson_tasks.append((clip_id, lesson["prologue"], voice, rate, out_mp3))

        for b_idx, blk in enumerate(lesson.get("narrative_blocks", [])):
            clip_id = f"{lid}_b{b_idx + 1}"
            txt = blk.get("text") or blk.get("content") or ""
            out_mp3 = lessons_dir / f"{clip_id}.mp3"
            lesson_tasks.append((clip_id, txt, voice, rate, out_mp3))

        for s_idx, src in enumerate(lesson.get("sources", [])):
            letter = str(src.get("letter") or chr(65 + s_idx)).strip().upper()
            src_txt = src.get("text") or src.get("caption") or src.get("title") or ""
            if not strip_html_for_tts(src_txt):
                continue
            clip_id = f"{lid}_s{letter}"
            s_voice = VOICE_FEMALE if (l_idx + s_idx) % 2 == 0 else VOICE_MALE
            out_mp3 = sources_dir / f"{clip_id}.mp3"
            src["studio_audio"] = f"/audio/sources/{UNIT_ID}/{clip_id}.mp3"
            source_tasks.append((clip_id, src_txt, s_voice, rate, out_mp3, src.get("title", "")))

    print(f"🎙️ Synthesizing {len(lesson_tasks)} lesson/prologue clips & {len(source_tasks)} source clips...")

    async def run_lesson_job(job):
        clip_id, txt, voice, rate, out_mp3 = job
        dur, sents = await synth_with_timings(sem, txt, voice, rate, out_mp3)
        timings[clip_id] = {"dur": dur, "sentences": sents}
        lesson_hashes["blocks"][clip_id] = {
            "hash": sha16(strip_html_for_tts(txt)),
            "bytes": out_mp3.stat().st_size,
            "words": len(strip_html_for_tts(txt).split()),
            "voice": voice,
            "updatedAt": now_iso,
        }

    async def run_source_job(job):
        clip_id, txt, voice, rate, out_mp3, badge = job
        await synth_with_timings(sem, txt, voice, rate, out_mp3)
        source_hashes["clips"][clip_id] = {
            "hash": sha16(strip_html_for_tts(txt)),
            "bytes": out_mp3.stat().st_size,
            "voiceKey": "female_historian" if voice == VOICE_FEMALE else "male_historian",
            "badge": str(badge)[:48],
            "updatedAt": now_iso,
        }

    await asyncio.gather(
        *[run_lesson_job(j) for j in lesson_tasks],
        *[run_source_job(j) for j in source_tasks],
    )

    (lessons_dir / "timings.json").write_text(json.dumps(timings, indent=2) + "\n", encoding="utf-8")
    (lessons_dir / "audio_hashes.json").write_text(json.dumps(lesson_hashes, indent=2) + "\n", encoding="utf-8")
    (sources_dir / "audio_hashes.json").write_text(json.dumps(source_hashes, indent=2) + "\n", encoding="utf-8")
    unit_json_path.write_text(json.dumps(unit_data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"✅ Wrote {len(lesson_tasks)} lesson clips + timings.json + {len(source_tasks)} source clips.")


async def build_source_tours(sem: asyncio.Semaphore):
    spec_path = ROOT / "data" / "source_tours_specs" / f"{UNIT_ID}.json"
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    tours_audio_dir = ROOT / "public" / "audio" / "source_tours"
    tours_audio_dir.mkdir(parents=True, exist_ok=True)
    compiled_tours = {}

    tmp_root = Path(tempfile.mkdtemp(prefix="aor_tours_"))
    try:
        for tid, tour in spec["tours"].items():
            if tid in PRESERVED_TOUR_IDS or "masterpiece_" in str(tour.get("audio", "")):
                compiled_tours[tid] = copy.deepcopy(tour)
                continue

            voice = VOICE_FEMALE if "Female" in str(tour.get("voice", "")) else VOICE_MALE
            rate = "-5%" if tid in ("aor_enq6_cat_mouse",) else "-4%"
            beat_wavs = []
            beat_durs = []
            for idx, b in enumerate(tour["beats"]):
                narration_txt = b.get("text") or b.get("subtitle") or ""
                raw_wav = tmp_root / f"{tid}_{idx}_raw.wav"
                norm_wav = tmp_root / f"{tid}_{idx}_norm.wav"
                await synth_simple_wav(sem, narration_txt, voice, rate, raw_wav)
                trail = 0.85 if idx == len(tour["beats"]) - 1 else 0.35
                subprocess.run(
                    [
                        "ffmpeg",
                        "-y",
                        "-i",
                        str(raw_wav),
                        "-af",
                        f"silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,apad=pad_dur={trail}",
                        "-ar",
                        "24000",
                        "-ac",
                        "1",
                        str(norm_wav),
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                beat_wavs.append(norm_wav)
                beat_durs.append(ffprobe_dur(norm_wav))

            concat_txt = tmp_root / f"{tid}_concat.txt"
            concat_txt.write_text(
                "\n".join(f"file '{p.as_posix()}'" for p in beat_wavs) + "\n",
                encoding="utf-8",
            )
            out_mp3 = tours_audio_dir / f"{tid}.mp3"
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-f",
                    "concat",
                    "-safe",
                    "0",
                    "-i",
                    str(concat_txt),
                    "-codec:a",
                    "libmp3lame",
                    "-ar",
                    "24000",
                    "-ac",
                    "1",
                    "-b:a",
                    "64k",
                    str(out_mp3),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )

            cursor = 0.0
            compiled_beats = []
            for idx, b in enumerate(tour["beats"]):
                narration_txt = b.get("text") or b.get("subtitle") or ""
                beat_obj = copy.deepcopy(b)
                beat_obj["startSec"] = round(cursor, 2)
                beat_obj["subtitle"] = strip_html_for_tts(narration_txt)
                compiled_beats.append(beat_obj)
                cursor += beat_durs[idx]

            tour_obj = copy.deepcopy(tour)
            tour_obj["voice"] = "British Female Historian" if voice == VOICE_FEMALE else "British Male Historian"
            tour_obj["audio"] = f"/audio/source_tours/{tid}.mp3"
            tour_obj["durationSec"] = round(ffprobe_dur(out_mp3), 2)
            tour_obj["beats"] = compiled_beats
            compiled_tours[tid] = tour_obj
    finally:
        shutil.rmtree(tmp_root, ignore_errors=True)

    out_json = ROOT / "public" / "data" / "source_tours" / f"{UNIT_ID}.json"
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(
        json.dumps({"unitId": UNIT_ID, "version": spec.get("version", 1), "tours": compiled_tours}, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"✅ Compiled {len(compiled_tours)} source tours ({len(PRESERVED_TOUR_IDS)} preserved Studio + {len(compiled_tours) - len(PRESERVED_TOUR_IDS)} new Edge Neural) -> {out_json}")


async def build_cinema_stories(sem: asyncio.Semaphore):
    spec_path = ROOT / "data" / "quick_story_cinema" / f"{UNIT_ID}.json"
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    cinema_audio_dir = ROOT / "public" / "audio" / "visual_sheets" / UNIT_ID
    cinema_audio_dir.mkdir(parents=True, exist_ok=True)

    tmp_root = Path(tempfile.mkdtemp(prefix="aor_cinema_"))
    compiled_lessons = []
    try:
        for l_idx, lesson in enumerate(spec["lessons"]):
            num_str = str(lesson["num"]).zfill(2)
            out_mp3 = cinema_audio_dir / f"l{num_str}_cinema.mp3"
            rate = "-5%" if l_idx in (1, 5) else "-3%"

            beat_wavs = []
            beat_durs = []
            for idx, b in enumerate(lesson["beats"]):
                voice = VOICE_FEMALE if b["voiceKey"] == "female_historian" else VOICE_MALE
                raw_txt = b.get("ttsText") or b.get("text") or b.get("subtitle") or ""
                raw_wav = tmp_root / f"{lesson['lessonId']}_{idx}_raw.wav"
                norm_wav = tmp_root / f"{lesson['lessonId']}_{idx}_norm.wav"
                await synth_simple_wav(sem, raw_txt, voice, rate, raw_wav)

                lead_s = float(b.get("pauseBeforeSec") or 0)
                is_last = idx == len(lesson["beats"]) - 1
                trail_s = float(b.get("pauseAfterSec") or (1.85 if is_last else 0.20))
                filters = ["silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB"]
                if lead_s > 0:
                    filters.append(f"adelay={round(lead_s * 1000)}:all=1")
                filters.append(f"apad=pad_dur={trail_s}")

                subprocess.run(
                    ["ffmpeg", "-y", "-i", str(raw_wav), "-af", ",".join(filters), "-ar", "24000", "-ac", "1", str(norm_wav)],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                beat_wavs.append(norm_wav)
                beat_durs.append(ffprobe_dur(norm_wav))

            concat_txt = tmp_root / f"{lesson['lessonId']}_concat.txt"
            concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in beat_wavs) + "\n", encoding="utf-8")
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-f",
                    "concat",
                    "-safe",
                    "0",
                    "-i",
                    str(concat_txt),
                    "-codec:a",
                    "libmp3lame",
                    "-ar",
                    "24000",
                    "-ac",
                    "1",
                    "-b:a",
                    "64k",
                    str(out_mp3),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )

            cursor = 0.0
            compiled_beats = []
            for idx, b in enumerate(lesson["beats"]):
                dur_sec = round(beat_durs[idx], 2)
                start_sec = round(cursor, 2)
                cursor += beat_durs[idx]
                raw_txt = b.get("ttsText") or b.get("text") or b.get("subtitle") or ""
                item = {
                    **b,
                    "speaker": b.get("speaker") or ("Historian" if b["voiceKey"] == "male_historian" else "Close Eye"),
                    "startSec": start_sec,
                    "durSec": dur_sec,
                    "isPullBack": bool(b.get("isPullBack")),
                    "scale": b.get("scale", 1.0),
                    "originX": b.get("originX", 50),
                    "originY": b.get("originY", 50),
                    "subtitle": strip_html_for_tts(raw_txt),
                }
                compiled_beats.append(item)

            ver = hashlib.sha256(out_mp3.read_bytes()).hexdigest()[:8]
            compiled_lessons.append(
                {
                    **lesson,
                    "audio": f"/audio/visual_sheets/{UNIT_ID}/l{num_str}_cinema.mp3?v={ver}",
                    "durationSec": round(ffprobe_dur(out_mp3), 1),
                    "beats": compiled_beats,
                }
            )
    finally:
        shutil.rmtree(tmp_root, ignore_errors=True)

    out_json = ROOT / "public" / "data" / "quick_story_cinema" / f"{UNIT_ID}.json"
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(
        json.dumps({"unitId": UNIT_ID, "version": spec.get("version", 2), "lessons": compiled_lessons}, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"✅ Compiled {len(compiled_lessons)} Cinema Quick Stories ({sum(len(l['beats']) for l in compiled_lessons)} beats) -> {out_json}")


async def build_literary_companions(sem: asyncio.Semaphore):
    lc_path = ROOT / "data" / "literary_companions" / f"{UNIT_ID}.json"
    items = json.loads(lc_path.read_text(encoding="utf-8"))
    reading_dir = ROOT / "public" / "audio" / "reading" / UNIT_ID
    reading_dir.mkdir(parents=True, exist_ok=True)

    timings = {}
    reading_hashes = {"unitId": UNIT_ID, "clips": {}}
    now_iso = datetime.now(timezone.utc).isoformat()
    jobs = []

    for idx, item in enumerate(items):
        clip_id = f"r{idx}"
        label = str(item.get("studio_voice_label") or "")
        voice = VOICE_FEMALE if ("Female" in label or idx % 2 == 0 and "Male" not in label) else VOICE_MALE
        rate = "-5%" if idx in (1, 5) else "-4%"
        out_mp3 = reading_dir / f"{clip_id}.mp3"
        text_for_tts = f"{item.get('book_title', '')}. {item.get('extract', '')}"
        jobs.append((clip_id, text_for_tts, voice, rate, out_mp3, label))

    print(f"📖 Synthesizing {len(jobs)} Literary Companion read-aloud clips...")

    async def run_reading_job(job):
        clip_id, txt, voice, rate, out_mp3, label = job
        dur, sents = await synth_with_timings(sem, txt, voice, rate, out_mp3)
        timings[clip_id] = {"dur": dur, "sentences": sents}
        reading_hashes["clips"][clip_id] = {
            "hash": sha16(strip_html_for_tts(txt)),
            "bytes": out_mp3.stat().st_size,
            "voiceKey": "female_historian" if voice == VOICE_FEMALE else "male_historian",
            "badge": label or ("British Female Historian" if voice == VOICE_FEMALE else "British Male Historian"),
            "words": len(strip_html_for_tts(txt).split()),
            "updatedAt": now_iso,
        }

    await asyncio.gather(*[run_reading_job(j) for j in jobs])
    (reading_dir / "timings.json").write_text(json.dumps(timings, indent=2) + "\n", encoding="utf-8")
    (reading_dir / "audio_hashes.json").write_text(json.dumps(reading_hashes, indent=2) + "\n", encoding="utf-8")
    print(f"✅ Wrote {len(jobs)} Literary Companion clips + timings.json -> {reading_dir}")


async def main():
    import sys
    sem = asyncio.Semaphore(5)
    if "--reading-only" in sys.argv:
        await build_literary_companions(sem)
        print("🏁 Literary Companion Edge Neural TTS synthesis complete ($0.00 cost)!")
        return
    await build_lessons_and_sources(sem)
    await build_source_tours(sem)
    await build_cinema_stories(sem)
    await build_literary_companions(sem)
    print("🏁 All age_of_revolutions Edge Neural TTS synthesis complete ($0.00 cost)!")


if __name__ == "__main__":
    asyncio.run(main())
