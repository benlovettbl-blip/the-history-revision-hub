#!/usr/bin/env python3
"""
Generate free British English neural MP3 audio for Unit Home-Tab Hooks ("What We Will Discover")
using Microsoft Edge Neural TTS (`en-GB-SoniaNeural` via `edge-tts`) at $0.00 API cost.

Usage:
  .venv/Scripts/python.exe scripts/generate_home_hook_audio.py ks2_ww2
  .venv/Scripts/python.exe scripts/generate_home_hook_audio.py --all-ks2
  .venv/Scripts/python.exe scripts/generate_home_hook_audio.py ks2_ww2 --voice=en-GB-RyanNeural
"""

import argparse
import asyncio
import re
import sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
SYNOPSES_FILE = ROOT / "src" / "unit_synopses.js"
OUT_DIR = ROOT / "public" / "audio" / "home_hooks"
DEFAULT_VOICE = "en-GB-SoniaNeural"


def extract_home_hooks() -> dict[str, str]:
    """Parse UNIT_HOME_HOOKS entries from src/unit_synopses.js."""
    src = SYNOPSES_FILE.read_text(encoding="utf-8")
    m = re.search(r"export const UNIT_HOME_HOOKS\s*=\s*\{(.*?)\n\};", src, re.S)
    if not m:
        raise RuntimeError("Could not locate UNIT_HOME_HOOKS in src/unit_synopses.js")
    body = m.group(1)
    hooks: dict[str, str] = {}
    # Match: unit_id:\n    "text", OR unit_id:\n    'text',
    pattern = re.compile(
        r"^\s*([a-z0-9_]+)\s*:\s*\n?\s*([\"'])(.*?)\2\s*,",
        re.M | re.S,
    )
    for match in pattern.finditer(body):
        uid = match.group(1).strip()
        raw = match.group(3)
        # Unescape JS string escapes and strip markdown italics/HTML
        text = (
            raw.replace("\\'", "'")
            .replace('\\"', '"')
            .replace("\\n", " ")
        )
        text = re.sub(r"<[^>]+>", "", text)
        text = re.sub(r"\*([^*]+)\*", r"\1", text)
        text = re.sub(r"\s+", " ", text).strip()
        hooks[uid] = text
    return hooks


async def synthesize_one(unit_id: str, text: str, voice: str, rate: str) -> Path:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUT_DIR / f"{unit_id}.mp3"
    communicate = edge_tts.Communicate(text, voice=voice, rate=rate)
    await communicate.save(str(out_path))
    return out_path


async def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Edge Neural TTS MP3s for unit home hooks.")
    parser.add_argument("unit_ids", nargs="*", help="One or more unit IDs (e.g. ks2_ww2)")
    parser.add_argument("--all-ks2", action="store_true", help="Generate for all ks2_* units")
    parser.add_argument("--voice", default=DEFAULT_VOICE, help=f"Edge Neural voice (default: {DEFAULT_VOICE})")
    parser.add_argument("--rate", default="-3%", help="Speech rate adjustment (default: -3%%)")
    args = parser.parse_args()

    hooks = extract_home_hooks()
    targets = list(args.unit_ids)
    if args.all_ks2:
        targets = [uid for uid in hooks if uid.startswith("ks2_")]

    if not targets:
        print("Specify at least one unit_id (e.g. ks2_ww2) or --all-ks2", file=sys.stderr)
        return 1

    for uid in targets:
        if uid not in hooks:
            print(f"[ERROR] Unit '{uid}' not found in UNIT_HOME_HOOKS", file=sys.stderr)
            return 1
        text = hooks[uid]
        out_path = await synthesize_one(uid, text, args.voice, args.rate)
        size_kb = out_path.stat().st_size / 1024
        print(f"[OK] {uid} -> {out_path.relative_to(ROOT)} ({size_kb:.1f} KB, voice={args.voice})")

    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
