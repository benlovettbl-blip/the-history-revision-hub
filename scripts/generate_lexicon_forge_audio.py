#!/usr/bin/env python3
"""
Generate free British English neural MP3 audio packs for Lexicon Forge / Word Builder
using Microsoft Edge Neural TTS (`en-GB-RyanNeural` via `edge-tts`) at $0.00 API cost.

Usage:
  .venv/Scripts/python.exe scripts/generate_lexicon_forge_audio.py anglo_saxon_norman
  .venv/Scripts/python.exe scripts/generate_lexicon_forge_audio.py anglo_saxon_norman --voice=en-GB-SoniaNeural
"""

import argparse
import asyncio
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
AUDIO_BASE = ROOT / "public" / "audio" / "arcade" / "lexicon_forge"
MANIFEST_DIR = ROOT / "public" / "data" / "lexicon_audio"

DEFAULT_VOICE = "en-GB-RyanNeural"

# Historical British English pronunciation overrides for tricky Old English,
# Norman French, Latin, and proper-noun terms (applied to words, sentences & definitions).
PRONUNCIATION_MAP = {
    "Witan": "Witten",
    "Thegns": "Thanes",
    "Thegn": "Thane",
    "Ceorls": "Churls",
    "Ceorl": "Churl",
    "Wergild": "Were-gild",
    "Burhs": "Burrs",
    "Burh": "Burr",
    "Aethling": "Atheling",
    "Sub-regulus": "Sub reg-yoo-lus",
    "Novissima verba": "No-viss-ima verba",
    "Select fyrd": "Select fird",
    "General fyrd": "General fird",
    "Fyrd": "Fird",
    "Housecarls": "House-karls",
    "Housecarl": "House-karl",
    "Cinque Ports": "Sink Ports",
    "Berkhamsted": "Burkhamstead",
    "Rougemont Castle": "Roozh-mont Castle",
    "Rougemont": "Roozh-mont",
    "Sweyn Estrithson": "Swain Estrith-son",
    "Hereward the Wake": "Herry-ward the Wake",
    "Hereward": "Herry-ward",
    "Isle of Ely": "Isle of Eely",
    "Abbot Turold": "Abbot Turrold",
    "Aldreth Causeway": "All-dreth Causeway",
    "Wasta": "Wahsta",
    "Ralph de Gael": "Ralph de Gale",
    "Roger de Breteuil": "Roger de Bre-toy",
    "Earl Waltheof": "Earl Wal-thee-off",
    "Waltheof": "Wal-thee-off",
    "Bishop Wulfstan": "Bishop Wolf-stan",
    "Prince Cnut": "Prince Canute",
    "Cnut": "Canute",
    "Royal demesne": "Royal de-main",
    "Demesne": "De-main",
    "Murdrum fine": "Murdram fine",
    "Murdrum": "Murdram",
    "Simony": "Sigh-money",
    "Domesday Book": "Doomsday Book",
    "Little Domesday": "Little Doomsday",
    "Domesday": "Doomsday",
    "Clamores": "Clam-or-eez",
    "Robert Curthose": "Robert Curt-hose",
    "Mantes": "Mont",
    "Nithing": "Neething",
    "Saint-Étienne": "San Eh-tyenn",
    "Subinfeudation": "Sub-in-fyoo-day-shun",
    "Primogeniture": "Prime-oh-jen-ih-chur",
    # Weimar & Nazi Germany / Shoah
    "Reichstag": "Rikes-tahg",
    "Putsch": "Pooch",
    "Kapp Putsch": "Kap Pooch",
    "Freikorps": "Fry-kor",
    "Diktat": "Dik-taht",
    "Gleichschaltung": "Glikes-shahl-tung",
    "Kristallnacht": "Kris-tahl-nakht",
    "Lebensraum": "Lay-bens-rowm",
    "Führer": "Fyoor-er",
    "Anschluss": "Ahn-shluss",
    "Volksgemeinschaft": "Folks-ge-mine-shaft",
    "Einsatzgruppen": "Ine-sahts-groopen",
    "Shoah": "Shoh-ah",
    "Reichswehr": "Rikes-vair",
    "Wehrmacht": "Vair-makht",
    "Gestapo": "Ge-stah-poh",
    "Luftwaffe": "Looft-vah-fuh",
    "Sonderweg": "Zon-der-vayg",
    # Russia & Soviet Union
    "Tsar": "Zar",
    "Duma": "Doo-mah",
    "Kulaks": "Koo-laks",
    "Cheka": "Chek-ah",
    "Bolsheviks": "Bol-shuh-viks",
    "Mensheviks": "Men-shuh-viks",
    "Kolkhoz": "Kol-khoz",
    "Sovkhoz": "Sov-khoz",
    "Gulag": "Goo-lag",
    "Gosplan": "Goss-plan",
    "Glasnost": "Glaz-nost",
    "Perestroika": "Per-eh-stroy-kah",
    "Proletariat": "Proh-leh-tair-ee-at",
    "Bourgeoisie": "Boor-zhwah-zee",
    # Medicine & Health Through Time
    "Miasma": "My-az-mah",
    "Phlebotomy": "Fleh-bot-uh-mee",
    "Apothecary": "Uh-poth-uh-kuh-ree",
    "Variolation": "Vair-ee-oh-lay-shun",
    "Aseptic": "Ay-sep-tik",
    "Salvarsan": "Sal-var-san",
    "Prontosil": "Pron-toh-sil",
    "Trephining": "Treh-fy-ning",
    "Theriac": "Theer-ee-ak",
    "Galen": "Gay-len",
    "Hippocrates": "Hih-pok-ruh-teez",
    "Vesalius": "Veh-say-lee-us",
    "Paré": "Pah-ray",
    "Pasteur": "Pass-tur",
    "Koch": "Kokh",
    "Lister": "Liss-ter",
    "Ehrlich": "Air-likh",
    # Conflict in the Middle East
    "Nakba": "Nak-bah",
    "Intifada": "In-tih-fah-dah",
    "Fedayeen": "Fed-ah-yeen",
    "Kibbutz": "Kih-boots",
    "Haganah": "Hah-gah-nah",
    "Irgun": "Eer-goon",
    "Yom Kippur": "Yom Kip-oor",
    "Fatah": "Fah-tah",
    "Hamas": "Hah-mahs",
    "Oslo Accords": "Oz-loh Accords",
    "Balfour": "Bal-for",
    "Suez": "Soo-ez",
    # Classical, Ancient & KS2
    "Pharaoh": "Fair-oh",
    "Hieroglyphs": "Hy-ruh-glifs",
    "Hoplites": "Hop-lites",
    "Phalanx": "Fay-lanks",
    "Satrapy": "Say-trap-ee",
    "Satrap": "Say-trap",
    "Darius": "Duh-ry-us",
    "Xerxes": "Zerk-seez",
    "Cyrus": "Sy-rus",
    "Persepolis": "Per-sep-oh-liss",
    "Ptolemy": "Tol-uh-mee",
    "Cleopatra": "Klee-oh-pat-rah",
    "Octavian": "Ok-tay-vee-un",
    "Cicero": "Siss-uh-roh",
    "Patrician": "Puh-trish-un",
    "Plebeian": "Pleh-bee-un",
    "Tribune": "Trib-yoon",
    "Quaestor": "Kwee-stor",
    "Aedile": "Ee-dile",
    "Consul": "Kon-sul",
    "Etruscan": "Eh-truss-kan",
    "Ziggurat": "Zig-oo-rat",
    "Caliphate": "Kal-ih-fate",
    "Caliph": "Kal-if",
    "Oba": "Oh-bah",
    "Benin": "Beh-neen",
    "Chichen Itza": "Chee-chen Eet-sah",
    "Cacao": "Kah-kow",
    "Boudicca": "Boo-dik-ah",
    "Hadrian": "Hay-dree-un",
    "Danelaw": "Dane-law",
    "Sutton Hoo": "Sut-ton Hoo",
    # Medieval, Tudor, Empire & American West
    "Excommunication": "Ex-com-yoo-nih-kay-shun",
    "Interdict": "In-ter-dikt",
    "Scutage": "Skyoo-tij",
    "Taille": "Tie-yuh",
    "Praemunire": "Preh-myoo-ny-ree",
    "Recusants": "Rek-yoo-zants",
    "Puritans": "Pyoor-ih-tans",
    "Armada": "Ar-mah-dah",
    "Habsburg": "Haps-burg",
    "Valois": "Val-wah",
    "Huguenots": "Hyoo-guh-nots",
    "Sepoy": "See-poy",
    "Nawab": "Nah-wahb",
    "Zamindar": "Zah-min-dar",
    "Mughal": "Moo-gal",
    "Satyagraha": "Sut-yah-grah-hah",
    "Swaraj": "Swah-rahj",
    "Apartheid": "Uh-part-hite",
    "Lakota": "Lah-koh-tah",
    "Sioux": "Soo",
    "Cheyenne": "Shy-ann",
    "Tipi": "Tee-pee",
    "Paha Sapa": "Pah-hah Sah-pah",
    "Wounded Knee": "Woon-ded Knee",
    # Age of Revolutions, Interwar, Medieval World, Mao's China, Conflict in Asia & Migration
    "Estates-General": "Es-tates Gen-er-al",
    "Sans-culottes": "Sahn kyoo-lot",
    "Bastille": "Bas-teel",
    "Guillotine": "Gill-uh-teen",
    "Jacobin": "Jak-uh-bin",
    "Robespierre": "Rohbz-pyair",
    "Toussaint": "Too-sahn",
    "Guerrilla": "Geh-ril-uh",
    "Peterloo": "Pee-ter-loo",
    "Pankhurst": "Pank-hurst",
    "Jiu-jitsu": "Joo jit-soo",
    "Suffragette": "Suf-ruh-jet",
    "Suffragist": "Suf-ruh-jist",
    "Anschluss": "Ahn-shluss",
    "Sudetenland": "Soo-day-ten-land",
    "Blitzkrieg": "Blits-kreeg",
    "Appeasement": "Uh-peez-ment",
    "Al-Andalus": "Al An-dah-loos",
    "Dar al-Islam": "Dar al Iz-lahm",
    "Astrolabe": "As-truh-layb",
    "Genizah": "Geh-nee-zah",
    "Caravanserai": "Kar-uh-van-seh-rye",
    "Pax Mongolica": "Paks Mon-gol-ih-kah",
    "Paiza": "Pie-zah",
    "Celadon": "Sel-uh-don",
    "Timbuktu": "Tim-buk-too",
    "Mansa Musa": "Mahn-sah Moo-sah",
    "Guomindang": "Gwoh-min-dang",
    "Kuomintang": "Kwoh-min-tang",
    "Politburo": "Pol-it-byoor-oh",
    "Danwei": "Dahn-way",
    "Hukou": "Hoo-koh",
    "Qingshan": "Ching-shahn",
    "Pyongyang": "Pyung-yang",
    "Seoul": "Sohl",
    "Inchon": "In-chon",
    "MacArthur": "Mak-Ar-thur",
    "Syngman Rhee": "Sing-man Ree",
    "Peng Dehuai": "Pung Duh-hwy",
    "Dien Bien Phu": "Dyen Byen Foo",
    "Viet Minh": "Vyet Min",
    "Viet Cong": "Vyet Kong",
    "Jorvik": "Yor-vik",
    "Danegeld": "Dayn-geld",
    "Angevin": "An-juh-vin",
    "Motte-and-bailey": "Mot and bay-lee",
}

# Sort longest keys first so multi-word phrases replace before single words
SORTED_PRON_PATTERNS = [
    (re.compile(r"\b" + re.escape(k) + r"\b", re.IGNORECASE), v)
    for k, v in sorted(PRONUNCIATION_MAP.items(), key=lambda kv: -len(kv[0]))
]


def strip_clean_text(raw: str) -> str:
    if not raw:
        return ""
    text = re.sub(r"<[^>]+>", " ", str(raw))
    text = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)
    text = re.sub(r"\*([^*]+)\*", r"\1", text)
    text = text.replace("&amp;", "&").replace("&nbsp;", " ")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def apply_pronunciation(text: str) -> str:
    out = strip_clean_text(text)
    for pattern, replacement in SORTED_PRON_PATTERNS:
        out = pattern.sub(replacement, out)
    return out


def slugify_term(term: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "_", term.lower()).strip("_")
    if not base:
        base = "term"
    if len(base) > 42:
        digest = hashlib.md5(term.lower().encode("utf-8")).hexdigest()[:6]
        base = f"{base[:35]}_{digest}"
    return base


def split_sentences_clean(raw_text: str) -> list[str]:
    cleaned = strip_clean_text(raw_text)
    cleaned = re.sub(r"(\d)\.(\d)", r"\1_DOT_\2", cleaned)
    parts = re.split(r"(?<=[.!?])\s+", cleaned)
    return [p.replace("_DOT_", ".").strip() for p in parts if p.strip()]


def find_context_sentence(lesson: dict, raw_term: str) -> str:
    core = re.sub(r"\s*\([^)]*\)", "", raw_term).strip()
    candidates = [core]
    if " " in core:
        candidates.extend([w for w in core.split() if len(w) >= 4])
    if raw_term != core:
        candidates.append(raw_term)

    patterns = [
        re.compile(r"\b" + re.escape(w) + r"(?:s|es)?\b", re.IGNORECASE)
        for w in candidates
        if w
    ]

    if lesson.get("vocab_cloze_text"):
        for s in split_sentences_clean(lesson["vocab_cloze_text"]):
            unbracketed = re.sub(r"[\[\]]", "", s)
            if 24 <= len(unbracketed) <= 280 and any(p.search(unbracketed) for p in patterns):
                return unbracketed

    for blk in lesson.get("narrative_blocks") or []:
        plain = strip_clean_text(blk.get("text", ""))
        if not plain:
            continue
        for s in split_sentences_clean(plain):
            if 24 <= len(s) <= 280 and any(p.search(s) for p in patterns):
                return s

    return f"In this topic, historians use the key term {core}."


async def synth_one(
    sem: asyncio.Semaphore,
    text: str,
    out_path: Path,
    voice: str,
    rate: str,
    force: bool = False,
) -> bool:
    if not force and out_path.exists() and out_path.stat().st_size > 800:
        return True

    spoken = apply_pronunciation(text)
    if not spoken:
        return False

    backoff = [0.8, 1.8, 3.2, 5.0]
    for attempt in range(4):
        async with sem:
            try:
                tmp_path = out_path.with_suffix(".tmp.mp3")
                communicate = edge_tts.Communicate(spoken, voice=voice, rate=rate)
                await asyncio.wait_for(communicate.save(str(tmp_path)), timeout=45.0)
                if tmp_path.exists() and tmp_path.stat().st_size > 400:
                    tmp_path.replace(out_path)
                    return True
            except Exception as exc:
                if attempt == 3:
                    print(f"  [WARN] Failed {out_path.name}: {exc}", file=sys.stderr)
        await asyncio.sleep(backoff[attempt])
    return False


def export_js_pool_terms(unit_id: str) -> list[dict]:
    exporter = ROOT / "scripts" / "export_lexicon_forge_terms.mjs"
    proc = subprocess.run(
        ["node", str(exporter), unit_id],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(proc.stdout)


async def generate_unit(unit_id: str, voice: str, concurrency: int, force: bool) -> None:
    unit_path = DATA_DIR / f"{unit_id}.json"
    if not unit_path.exists():
        raise FileNotFoundError(f"Unit JSON not found: {unit_path}")

    out_dir = AUDIO_BASE / unit_id
    out_dir.mkdir(parents=True, exist_ok=True)
    MANIFEST_DIR.mkdir(parents=True, exist_ok=True)

    resolved_items = export_js_pool_terms(unit_id)
    seen = set()
    entries = []
    for item in resolved_items:
        raw_term = strip_clean_text(item.get("term") or "")
        if not raw_term:
            continue
        low = raw_term.lower()
        if low in seen:
            continue
        seen.add(low)
        sentence = strip_clean_text(item.get("sentence") or "")
        definition = strip_clean_text(item.get("definition") or "")
        entries.append(
            {
                "term": raw_term,
                "low": low,
                "core_low": low,
                "slug": slugify_term(raw_term),
                "sentence": sentence or f"In this topic, historians use the key term {raw_term}.",
                "definition": definition or f"Key historical term: {raw_term}.",
            }
        )

    print(f"[Lexicon Forge Audio] Unit: {unit_id} | Terms: {len(entries)} | Voice: {voice}")
    sem = asyncio.Semaphore(concurrency)
    tasks = []
    job_meta = []

    for e in entries:
        slug = e["slug"]
        word_file = out_dir / f"{slug}_word.mp3"
        slow_file = out_dir / f"{slug}_slow.mp3"
        sent_file = out_dir / f"{slug}_sent.mp3"
        def_file = out_dir / f"{slug}_def.mp3"

        tasks.append(synth_one(sem, e["term"], word_file, voice, "-6%", force))
        job_meta.append((e, "word_url", word_file))

        tasks.append(synth_one(sem, e["term"], slow_file, voice, "-32%", force))
        job_meta.append((e, "slow_url", slow_file))

        tasks.append(synth_one(sem, e["sentence"], sent_file, voice, "-4%", force))
        job_meta.append((e, "sentence_url", sent_file))

        tasks.append(synth_one(sem, e["definition"], def_file, voice, "-4%", force))
        job_meta.append((e, "def_url", def_file))

    results = await asyncio.gather(*tasks)
    manifest_path = MANIFEST_DIR / f"{unit_id}.json"
    manifest_terms = {}
    if manifest_path.exists():
        try:
            existing = json.loads(manifest_path.read_text(encoding="utf-8"))
            if isinstance(existing.get("terms"), dict):
                manifest_terms = existing["terms"]
        except Exception:
            manifest_terms = {}

    ok_count = 0
    for (entry, key, file_path), ok in zip(job_meta, results):
        if ok:
            ok_count += 1
            rel_url = f"/audio/arcade/lexicon_forge/{unit_id}/{file_path.name}"
            bucket = manifest_terms.setdefault(entry["low"], {})
            bucket[key] = rel_url

    manifest = {
        "unitId": unit_id,
        "voice": voice,
        "generatedCount": len(entries),
        "terms": manifest_terms,
    }
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    total_bytes = sum(f.stat().st_size for f in out_dir.glob("*.mp3"))
    print(
        f"[Lexicon Forge Audio] Done! {ok_count}/{len(results)} clips ready "
        f"({total_bytes / (1024 * 1024):.2f} MB) -> {manifest_path.relative_to(ROOT)}"
    )


async def run_units(unit_ids: list[str], voice: str, concurrency: int, force: bool) -> None:
    for uid in unit_ids:
        try:
            await generate_unit(uid, voice, concurrency, force)
        except Exception as exc:
            print(f"[Lexicon Forge Audio] ERROR on {uid}: {exc}", file=sys.stderr)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("unit_ids", nargs="+", help="One or more canonical unit ids")
    parser.add_argument("--voice", default=DEFAULT_VOICE)
    parser.add_argument("--concurrency", type=int, default=12)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    asyncio.run(run_units(args.unit_ids, args.voice, args.concurrency, args.force))


if __name__ == "__main__":
    main()
