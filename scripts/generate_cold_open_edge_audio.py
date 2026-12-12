#!/usr/bin/env python3
"""
Parallel Edge Neural TTS synthesizer for Lesson Cold-Open Ledes (`en-GB-RyanNeural` / `en-GB-SoniaNeural`)
at $0.00 API cost.

Reads a JSON job manifest:
[
  { "unitId": "...", "clipId": "...", "voice": "en-GB-RyanNeural", "text": "...", "outMp3Path": "..." },
  ...
]
"""

import asyncio
import json
import sys
from pathlib import Path
import edge_tts


async def synth_one(sem: asyncio.Semaphore, job: dict, idx: int, total: int) -> dict:
    out_path = Path(job["outMp3Path"])
    out_path.parent.mkdir(parents=True, exist_ok=True)
    voice = job.get("voice", "en-GB-RyanNeural")
    rate = job.get("rate", "-3%")
    text = job["text"]

    async with sem:
        last_err = None
        for attempt in range(1, 4):
            try:
                communicate = edge_tts.Communicate(text, voice=voice, rate=rate)
                await communicate.save(str(out_path))
                size = out_path.stat().st_size if out_path.exists() else 0
                if size < 1800:
                    raise RuntimeError(f"MP3 too small ({size} bytes)")
                if idx % 25 == 0 or idx == total:
                    print(f"  [Edge TTS {idx}/{total}] {job['unitId']}/{job['clipId']} ({size // 1024} KB, {voice})")
                return {"ok": True, "unitId": job["unitId"], "clipId": job["clipId"], "bytes": size}
            except Exception as exc:
                last_err = exc
                await asyncio.sleep(0.8 * attempt)
        raise RuntimeError(f"Failed {job['unitId']}/{job['clipId']} after 3 attempts: {last_err}")


async def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: generate_cold_open_edge_audio.py <jobs_manifest.json>", file=sys.stderr)
        return 1

    manifest_path = Path(sys.argv[1])
    jobs = json.loads(manifest_path.read_text(encoding="utf-8"))
    if not jobs:
        print("No Edge TTS jobs to synthesize.")
        return 0

    print(f"🎙️ Synthesizing {len(jobs)} Cold-Open Edge Neural clips (concurrency=6)...")
    sem = asyncio.Semaphore(6)
    tasks = [synth_one(sem, j, i + 1, len(jobs)) for i, j in enumerate(jobs)]
    await asyncio.gather(*tasks)
    print(f"✅ Completed {len(jobs)} Cold-Open Edge Neural clips.")
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
