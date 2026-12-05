"""
Cinema Quick Story v2 — Sequential Maker + Independent QA Reviewer Pipeline
===========================================================================
Run via Antigravity `run_workflow(ScriptPath=..., Args=...)` so you can roll out
entire phases hands-free with ZERO context rot, ZERO file/git collisions, and
ZERO quality erosion.

Usage from a fresh chat (recommended: Orchestrator Gemini 4 Neon High + /goal):
  "Run scripts/workflows/cinema_v2_pipeline.py with Args={'phase': 'phase1'}"

Available `phase` presets (auto-skips any unit already marked [x] in
`.agents/CINEMA_V2_ROLLOUT_TRACKER.md` unless `skip_already_done: False`):
  - phase1    : cme_new, migrants_britain (finishes 100% Edexcel GCSE)
  - phase2    : aqa_conflict_interwar, aqa_germany, aqa_elizabethan_england, aqa_health_people
  - phase3    : ocr_alexander, ocr_cleopatra, ocr_foundations_of_rome, ocr_persian_empire
  - phase4_a  : first_british_empire, second_british_empire, medieval_england,
                monarchy_religion_power, industrialisation_and_empire, water_and_sanitation
  - phase4_b  : great_war, great_war_part2, the_shoah, cold_war, post_war_britain, australia
  - phase5_a  : ks2_stone_to_iron_age, ks2_ancient_egypt, ks2_ancient_greece,
                ks2_romans, ks2_anglo_saxons_vikings, ks2_early_islamic_baghdad
  - phase5_b  : ks2_maya_civilisation, ks2_kingdom_of_benin, ks2_crime_and_punishment,
                ks2_victorian_britain, ks2_ww2, ks2_local_history_detective

Optional `Args` keys:
  - phase (str)             : Preset name above (default: "phase1")
  - units (list[str])       : Explicit unit IDs overriding `phase`
  - skip_already_done (bool): Skip units already [x] in tracker (default: True)
  - max_fix_rounds (int)    : QA fix iterations before halting unit (default: 2)
  - stop_on_failure (bool)  : Halt pipeline if a unit fails QA/deploy (default: True)
  - dry_run (bool)          : Preview resolved unit queue without running agents
"""

import json
import pathlib
import re

PHASE_PRESETS = {
    "phase1": [
        "cme_new",
        "migrants_britain",
    ],
    "phase2": [
        "aqa_conflict_interwar",
        "aqa_germany",
        "aqa_elizabethan_england",
        "aqa_health_people",
    ],
    "phase3": [
        "ocr_alexander",
        "ocr_cleopatra",
        "ocr_foundations_of_rome",
        "ocr_persian_empire",
    ],
    "phase4_a": [
        "first_british_empire",
        "second_british_empire",
        "medieval_england",
        "monarchy_religion_power",
        "industrialisation_and_empire",
        "water_and_sanitation",
    ],
    "phase4_b": [
        "great_war",
        "great_war_part2",
        "the_shoah",
        "cold_war",
        "post_war_britain",
        "australia",
    ],
    "phase5_a": [
        "ks2_stone_to_iron_age",
        "ks2_ancient_egypt",
        "ks2_ancient_greece",
        "ks2_romans",
        "ks2_anglo_saxons_vikings",
        "ks2_early_islamic_baghdad",
    ],
    "phase5_b": [
        "ks2_maya_civilisation",
        "ks2_kingdom_of_benin",
        "ks2_crime_and_punishment",
        "ks2_victorian_britain",
        "ks2_ww2",
        "ks2_local_history_detective",
    ],
}

SPECIAL_UNIT_NOTES = {
    "migrants_britain": (
        "20-lesson unit: author and validate in two clean 10-lesson halves before final "
        "assembly so every beat keeps crisp pacing and zero image bloat."
    ),
    "aqa_health_people": (
        "16-lesson unit: author and validate in two clean 8-lesson halves before final assembly."
    ),
    "the_shoah": (
        "MANDATORY SOLEMN REGISTER: dignified, historically grounded documentary tone; "
        "zero sensationalism, zero celebratory ticks/emojis, slate/blue/crimson palette only."
    ),
    "ks2_ww2": (
        "MANDATORY KS2 PRIMARY + SOLEMN REGISTER: ages 7-11 accessible concrete sentences, "
        "dignified tone, zero sensationalism, zero celebratory ticks, zero GCSE cross-links."
    ),
    "monarchy_religion_power": (
        "CLASSROOM DESK-COPY FREEZE ACTIVE UNTIL 24 DEC 2026: DO NOT alter lesson narrative prose, "
        "narrative audio, or printed textbooks/workbooks. Upgrade ONLY the Cinema Quick Story JSON, "
        "Cinema MP3 audio, and visual story sheet HTML."
    ),
}

BUILD_SCHEMA = {
    "type": "object",
    "properties": {
        "unit_id": {"type": "string"},
        "lessons_count": {"type": "integer"},
        "beats_synthesized": {"type": "integer"},
        "audio_paths": {"type": "array", "items": {"type": "string"}},
        "screenshot_paths": {"type": "array", "items": {"type": "string"}},
        "audio_hashes": {"type": "object"},
        "staged_candidate_files": {"type": "array", "items": {"type": "string"}},
        "summary": {"type": "string"},
    },
    "required": [
        "unit_id",
        "lessons_count",
        "beats_synthesized",
        "audio_paths",
        "screenshot_paths",
        "staged_candidate_files",
        "summary",
    ],
}

REVIEW_SCHEMA = {
    "type": "object",
    "properties": {
        "approved": {"type": "boolean"},
        "checked_audio_count": {"type": "integer"},
        "checked_screenshot_count": {"type": "integer"},
        "blocking_issues": {"type": "array", "items": {"type": "string"}},
        "summary": {"type": "string"},
    },
    "required": [
        "approved",
        "checked_audio_count",
        "checked_screenshot_count",
        "blocking_issues",
        "summary",
    ],
}

DEPLOY_SCHEMA = {
    "type": "object",
    "properties": {
        "unit_id": {"type": "string"},
        "commit_hash": {"type": "string"},
        "live_verified": {"type": "boolean"},
        "live_sample_urls": {"type": "array", "items": {"type": "string"}},
        "summary": {"type": "string"},
    },
    "required": ["unit_id", "commit_hash", "live_verified", "live_sample_urls", "summary"],
}


def get_done_units(repo_root: pathlib.Path) -> set:
    tracker = repo_root / ".agents" / "CINEMA_V2_ROLLOUT_TRACKER.md"
    if not tracker.exists():
        return set()
    text = tracker.read_text(encoding="utf-8")
    return set(re.findall(r"^- \[x\] `([a-z0-9_]+)`", text, flags=re.MULTILINE))


def unit_special_guidance(unit_id: str) -> str:
    notes = []
    if unit_id in SPECIAL_UNIT_NOTES:
        notes.append(SPECIAL_UNIT_NOTES[unit_id])
    if unit_id.startswith("ks2_") and unit_id != "ks2_ww2":
        notes.append(
            "KS2 PRIMARY TIER (Ages 7-11): short concrete sentences, child-friendly Detective "
            "English headings, zero GCSE/atrocity cross-links, and 100% commercially cleared imagery."
        )
    return "\n".join(f"- {n}" for n in notes) if notes else "- Standard Medicine-parity v2 GCSE/KS3 rules apply."


def make_builder_standing_prompt(unit_id: str) -> str:
    return f"""You are the Cinema Quick Story v2 Author & Builder for unit `{unit_id}` on The History Revision Hub.

MANDATORY RULES:
1. Read `.agents/skills/cinema-quick-story-engine/SKILL.md` and `.agents/AGENTS.md` before editing anything.
2. Strict School Anonymity: NEVER use any school name or banned identifier.
3. Zero AI images. Every new image MUST be commercially cleared (Public Domain, CC0, CC BY, CC BY-SA, or OGL v3.0), saved locally under `public/images/{unit_id}/cinema/`, visually inspected with `read_file` BEFORE captioning (Eyes-First Protocol), and registered in `scripts/master_rights_database.json` (`commercial_use_permitted: true`).
4. Medicine-parity v2 Cinema standard:
   - 10 beats (`b0`..`b9`) per lesson, chapter labels `1.`..`10.`, alternating `Close Eye` (`female_historian`) / `Historian` (`male_historian`), `b0`+`b1` `Close Eye`, `graphicIdx: [0,0,1,2,3,4,5,6,7,7]`.
   - `b0` MUST be an orienting 18-28 word lesson opener introducing the era, enquiry, and hero visual (NEVER start with "Source A").
   - `b1` MUST zoom onto a verified visual detail (`originX`/`originY` confirmed via `read_file`) with `<short pause>`.
   - Every beat <= 45 words; unit average <= 40.0 words. Spell out TTS-stumble acronyms/symbols in spoken prose.
   - Graphics strictly from the 6 Medicine archetypes (`pair`, `clash`, `hero_actions`, `hero_bullets`, `strip3`, `verdict3`). Zero `**` markdown in `clash.top.sub` or `hero_actions.sub`.
   - Varied top-level `quickCheck[3]` answer indices across lessons.
   - Sync 6-Card Study Sheet `visual_story_sheet.cards[].img` in `data/{unit_id}.json` + consumer mirrors (`public/data/{unit_id}.json`, `units/{unit_id}/data.js`, `public/units/{unit_id}/data.js`).
5. Never touch unrelated units or run `git add -A`. Never commit `.mp3` files (they sync to Cloudflare R2).
6. Special unit constraints for `{unit_id}`:
{unit_special_guidance(unit_id)}
"""


async def run_unit(unit_id: str, max_fix_rounds: int) -> dict:
    phase(f"Unit: {unit_id}")
    log(f"Starting Cinema v2 Maker + QA pipeline for `{unit_id}`")

    builder = agent(
        make_builder_standing_prompt(unit_id),
        role=f"Builder: {unit_id}",
        model="inherit",
    )

    build_prompt = f"""Execute the full Cinema Quick Story v2 build for `{unit_id}` (DO NOT git commit or push yet — an independent QA Reviewer will inspect your output first):

1. Back up `data/{unit_id}.json` and `data/quick_story_cinema/{unit_id}.json` (if present) into `temp_backups/`.
2. Inspect the unit's specification (`public/data/specifications/`), existing lessons in `data/{unit_id}.json`, and all candidate images via `read_file` (Eyes-First). Replace any portrait/anachronistic/low-relevance plates with verified, commercially cleared Wikimedia/archival plates saved under `public/images/{unit_id}/cinema/`, sync `scripts/master_rights_database.json`, and run `node scripts/generate_rights_register_pdf.cjs --unit={unit_id}` (verifying `public/pdfs/master_provenance_copyright_register.pdf` stays `< 25 MiB`).
3. Author/upgrade `data/quick_story_cinema/{unit_id}.json` for all lessons in `{unit_id}`, validate zero errors (word counts, archetypes, zero raw `**`, zero banned/duplicate images, 100% rights clearance), and sync 6-Card images in `data/{unit_id}.json` + mirrors (`public/data/{unit_id}.json`, `units/{unit_id}/data.js`, `public/units/{unit_id}/data.js`).
4. Run `node scripts/compile_quick_story_cinema.mjs {unit_id} --strict-visuals` (synthesizes only uncached beats + delta-uploads to Cloudflare R2) and `node scripts/sync_visual_story_sheets.cjs {unit_id}`.
5. Capture Puppeteer PNG screenshots covering at least: 2 covers, 4 `b1` zooms, 2 mid-beats, 2 `b7` strip3s, 1 `b9` verdict3, 1 `quickCheck` modal, 2 `6-Card Sheets`, and 2 `390px` mobile views into a local scratch folder, asserting `0` broken HTTP, `0` rail overflow, and `0` broken `naturalWidth` images.
6. Call `finish` returning exact paths to the compiled MP3s, captured PNG screenshots, `?v=` audio hashes, and the exact scoped file list ready to stage after QA approval."""

    build_res = await builder(build_prompt, BUILD_SCHEMA)
    log(
        f"[{unit_id}] Build complete: {build_res['lessons_count']} lessons, "
        f"{build_res['beats_synthesized']} beats synthesized, "
        f"{len(build_res['screenshot_paths'])} screenshots captured."
    )

    approved = False
    last_review = None

    for round_idx in range(1, max_fix_rounds + 2):
        review_prompt = f"""You are an independent, strict Cinema Quick Story v2 QA Reviewer auditing `{unit_id}` (Review Round {round_idx}).
You did NOT author this unit. Your job is to prevent ANY quality erosion before anything is pushed to production.

1. Read `.agents/skills/cinema-quick-story-engine/SKILL.md`.
2. Audit `data/quick_story_cinema/{unit_id}.json` programmatically:
   - Every lesson has 10 beats (`b0`..`b9`), labels `1.`..`10.`, alternating `Close Eye`/`Historian`, `b0` 18-28 words with zero "Source A" opening, every beat <= 45 words, unit average <= 40.0 words.
   - Only the 6 Medicine graphic archetypes (`pair`, `clash`, `hero_actions`, `hero_bullets`, `strip3`, `verdict3`); zero raw `**` in `clash.top.sub` or `hero_actions.sub`.
   - Top-level `quickCheck[3]` exists on every lesson with varied answer keys.
   - Every image exists on disk and has `commercial_use_permitted: true` in `scripts/master_rights_database.json`.
3. Listen to at least 4 representative compiled MP3s (first, middle, and last lessons) from this list using `read_file`:
   {json.dumps(build_res["audio_paths"][:4] + build_res["audio_paths"][-1:], indent=2)}
   Verify natural BBC Radio 4 pacing, orienting `b0` openings, zero "Source A" openings, and clean pronunciations.
4. Visually inspect EVERY screenshot below via `read_file`:
   {json.dumps(build_res["screenshot_paths"], indent=2)}
   Verify Eyes-First `b1` zoom framing actually lands on the described detail, zero blank/black image frames, zero text clipping, zero raw `**`, and clean 6-Card Sheet + mobile layout.
5. Call `finish` with `approved: true` ONLY if there are zero blocking issues; otherwise set `approved: false` and list every exact concrete fix required in `blocking_issues`."""

        last_review = await agent(
            review_prompt,
            REVIEW_SCHEMA,
            role=f"QA Reviewer: {unit_id} (R{round_idx})",
            model="inherit",
        )
        log(
            f"[{unit_id}] QA Round {round_idx}: approved={last_review['approved']} "
            f"(audio={last_review['checked_audio_count']}, shots={last_review['checked_screenshot_count']})"
        )

        if last_review["approved"]:
            approved = True
            break

        log(f"[{unit_id}] Blocking issues: {last_review['blocking_issues']}")
        if round_idx > max_fix_rounds:
            break

        fix_prompt = f"""The independent QA Reviewer rejected `{unit_id}` with these blocking issues:
{json.dumps(last_review["blocking_issues"], indent=2)}

Fix EVERY listed issue cleanly:
- Preserve `$0.00` TTS on unchanged beats (only re-synthesize beats whose spoken text actually changed).
- Re-run `compile_quick_story_cinema.mjs {unit_id} --strict-visuals` (if audio/spec changed), `sync_visual_story_sheets.cjs {unit_id}`, and re-capture affected Puppeteer screenshots.
- Call `finish` with updated `audio_paths`, `screenshot_paths`, `audio_hashes`, and `staged_candidate_files`."""

        build_res = await builder(fix_prompt, BUILD_SCHEMA)

    if not approved:
        del builder
        return {
            "unit_id": unit_id,
            "status": "FAILED_QA",
            "blocking_issues": last_review["blocking_issues"] if last_review else ["Unknown QA failure"],
        }

    deploy_prompt = f"""QA APPROVED `{unit_id}`! Complete the production release gate and live verification now:

1. Run `node scripts/verify_images.cjs` (`0` issues) and `node scripts/verify_sanitization.cjs` (`0` issues).
2. Confirm no concurrent `vite build` or `generate_rights_register_pdf` process is active, then run `npm run build` (must exit `0` with `0` files `>= 25 MiB` under `[cloudflare-pages-guard]`).
3. Update `.agents/CINEMA_V2_ROLLOUT_TRACKER.md`: mark `{unit_id}` as `[x]` `✅ DONE` with today's date and updated progress counts.
4. Stage ONLY the scoped files for `{unit_id}` + updated Rights Register files + `.agents/CINEMA_V2_ROLLOUT_TRACKER.md` via explicit `git add -- ...` (NEVER `git add -A`, NEVER stage `.mp3` files or unrelated dirty files). Verify `git diff --cached --stat`, commit with `feat(cinema): upgrade {unit_id} to v2 Cinema Quick Story standard`, and push `git push origin main` (if non-fast-forward because another commit landed on main, fetch and safely rebase only your clean commit without touching unrelated files).
5. Verify Cloudflare R2 `HEAD` `HTTP 200` for `{unit_id}`'s versioned `?v=` MP3 URLs.
6. Monitor Cloudflare Worker CI (`a75369564e1a4ad69d5e250510d1eda3`) via `cloudflare_cloudflare` `execute` + `schedule` timers (`~180s`, zero polling loops) until `outcome: "success"`, then verify live `https://historyrevisionhub.co.uk/units/{unit_id}/visual_sheets/lesson_01_visual_story.html` (and last lesson) return `HTTP 200` with matching `?v=` hashes.
7. Call `finish` with the commit hash and verified live URLs."""

    deploy_res = await builder(deploy_prompt, DEPLOY_SCHEMA)
    del builder

    log(f"[{unit_id}] LIVE DEPLOYED: commit={deploy_res['commit_hash']} verified={deploy_res['live_verified']}")
    return {
        "unit_id": unit_id,
        "status": "DONE" if deploy_res["live_verified"] else "DEPLOY_UNVERIFIED",
        "commit_hash": deploy_res["commit_hash"],
        "live_sample_urls": deploy_res["live_sample_urls"],
        "summary": deploy_res["summary"],
    }


async def main():
    repo_root = pathlib.Path(WORKSPACES[0]) if WORKSPACES else pathlib.Path.cwd()
    preset = args.get("phase", "phase1")
    explicit_units = args.get("units")
    skip_done = args.get("skip_already_done", True)
    max_fix_rounds = int(args.get("max_fix_rounds", 2))
    stop_on_failure = args.get("stop_on_failure", True)
    dry_run = args.get("dry_run", False)

    if explicit_units:
        raw_units = list(explicit_units)
    else:
        if preset not in PHASE_PRESETS:
            raise ValueError(f"Unknown phase '{preset}'. Valid presets: {list(PHASE_PRESETS.keys())}")
        raw_units = list(PHASE_PRESETS[preset])

    done_set = get_done_units(repo_root) if skip_done else set()
    queue = [u for u in raw_units if u not in done_set]
    skipped = [u for u in raw_units if u in done_set]

    phase("Queue Resolution")
    log(f"Preset: {preset} | Queue ({len(queue)}): {queue} | Skipped already done: {skipped}")

    if dry_run:
        print(json.dumps({"dry_run": True, "queue": queue, "skipped": skipped}, indent=2))
        return

    if not queue:
        log("All units in this phase are already marked DONE in CINEMA_V2_ROLLOUT_TRACKER.md.")
        print(json.dumps({"completed": [], "skipped": skipped}, indent=2))
        return

    results = []
    for unit_id in queue:
        res = await run_unit(unit_id, max_fix_rounds)
        results.append(res)
        if res["status"] != "DONE" and stop_on_failure:
            log(f"Halting pipeline on `{unit_id}` ({res['status']}) to preserve quality.")
            break

    phase("Summary")
    done_now = [r["unit_id"] for r in results if r["status"] == "DONE"]
    failed = [r for r in results if r["status"] != "DONE"]
    log(f"Pipeline finished: {len(done_now)}/{len(queue)} units LIVE; {len(failed)} halted/failed.")
    print(json.dumps({"done": done_now, "failed": failed, "skipped": skipped, "results": results}, indent=2))


await main()
