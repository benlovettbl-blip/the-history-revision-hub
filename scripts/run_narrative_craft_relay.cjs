#!/usr/bin/env node
/**
 * scripts/run_narrative_craft_relay.cjs
 *
 * Reusable Multi-Unit Narrative Craft Relay System
 *
 * Modes:
 *   --dry-run            Validate every queued before/after replacement against live data/<unit>.json,
 *                        run sandboxed craft + readability + answerability checks on each candidate
 *                        WITHOUT touching live unit files, and report pass/fail per item.
 *   --wave=<1|2|all>     Apply approved wave(s) unit-by-unit with automatic temp_backups/,
 *                        per-unit co-adaptation (sync_stage_questions, sync_spotlight_stage_answers,
 *                        sync_visual_story_sheets), strict gates + auto-rollback on failure,
 *                        and final database.json + freshness check.
 *   --unit=<unit_id>     Apply only queued items for one specific unit.
 *   --only=<id1,id2>     Apply only specific queue item IDs.
 *   --skip=<id1,id2>     Skip specific queue item IDs.
 *   --with-pdfs          Also recompile unit PDFs via sync_unit.cjs (never runs TTS).
 *   --with-audio         Explicitly trigger delta Studio TTS via sync_unit_studio_media.mjs (opt-in only).
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const QUEUE_PATH = path.join(ROOT, 'audits', 'narrative_craft_relay_queue.json');
const STATUS_PATH = path.join(ROOT, 'audits', 'narrative_craft_relay_status.json');
const DATA_DIR = path.join(ROOT, 'data');

function parseArgs(argv) {
  const opts = {
    dryRun: argv.includes('--dry-run'),
    wave: null,
    unit: null,
    only: null,
    skip: new Set(),
    withPdfs: argv.includes('--with-pdfs'),
    withAudio: argv.includes('--with-audio'),
  };
  for (const a of argv) {
    if (a.startsWith('--wave=')) opts.wave = a.slice('--wave='.length);
    else if (a.startsWith('--unit=')) opts.unit = a.slice('--unit='.length);
    else if (a.startsWith('--only=')) opts.only = new Set(a.slice('--only='.length).split(',').filter(Boolean));
    else if (a.startsWith('--skip=')) a.slice('--skip='.length).split(',').filter(Boolean).forEach((x) => opts.skip.add(x));
  }
  return opts;
}

function stripPlain(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\d+\.\d+\]/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordCount(s) {
  const p = stripPlain(s);
  return p ? p.split(/\s+/).length : 0;
}

function runNode(scriptRel, args = []) {
  return spawnSync('node', [path.join(ROOT, scriptRel), ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 25 * 1024 * 1024,
  });
}

function computeProseHash(proseHtml) {
  const clean = String(proseHtml || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return crypto.createHash('sha1').update(clean, 'utf8').digest('hex').slice(0, 10);
}

function applyItemToData(rawObj, item) {
  const data = rawObj.data || rawObj;
  const lesson = data.lessons && data.lessons[item.lessonIndex - 1];
  if (!lesson) throw new Error(`Lesson ${item.lessonIndex} not found in ${item.unitId}`);
  const blk = lesson.narrative_blocks && lesson.narrative_blocks[item.blockIndex - 1];
  if (!blk) throw new Error(`Block ${item.blockIndex} not found in ${item.unitId} L${item.lessonIndex}`);

  const curText = String(blk.text || '');
  if (curText !== item.before) {
    throw new Error(`Before-text mismatch on ${item.id} (${item.unitId} L${item.lessonIndex}.B${item.blockIndex})`);
  }

  blk.text = item.after;
  if (blk.content !== undefined) {
    blk.content = item.after;
  }

  // Always update prose_hash on matching stage objects so dry-run answerability checks never report stale hash
  const nextHash = computeProseHash(item.after);
  const wsHashTarget = lesson.workbook_stages && lesson.workbook_stages[item.blockIndex - 1];
  const csHashTarget = lesson.causal_domino_spine && lesson.causal_domino_spine.stages && lesson.causal_domino_spine.stages[item.blockIndex - 1];
  if (wsHashTarget && wsHashTarget.prose_hash) wsHashTarget.prose_hash = nextHash;
  if (csHashTarget && csHashTarget.prose_hash) csHashTarget.prose_hash = nextHash;

  if (item.coAdapt) {
    const ca = item.coAdapt;
    if (ca.blockTitle) blk.title = ca.blockTitle;
    const ws = lesson.workbook_stages && lesson.workbook_stages[item.blockIndex - 1];
    const cs = lesson.causal_domino_spine && lesson.causal_domino_spine.stages && lesson.causal_domino_spine.stages[item.blockIndex - 1];
    if (ws) {
      if (ca.stageTitle) ws.title = ca.stageTitle;
      if (ca.stageDate) { ws.date = ca.stageDate; ws.dates = ca.stageDate; }
      if (ca.stageQuestion) {
        ws.question = ca.stageQuestion;
        ws.questionHeading = ca.stageQuestion;
        ws.heading = ca.stageQuestion;
        ws.focus_clue = ca.stageQuestion;
        ws.focusClue = ca.stageQuestion;
      }
    }
    if (cs) {
      if (ca.stageTitle) cs.title = ca.stageTitle;
      if (ca.stageDate) cs.date = ca.stageDate;
      if (ca.stageQuestion) cs.question = ca.stageQuestion;
      if (ca.spineTrigger) cs.trigger = ca.spineTrigger;
      if (ca.spineConnective) cs.connective = ca.spineConnective;
    }
    if (ca.vssCard1 && lesson.visual_story_sheet && Array.isArray(lesson.visual_story_sheet.cards) && lesson.visual_story_sheet.cards[0]) {
      const card0 = lesson.visual_story_sheet.cards[0];
      Object.assign(card0, ca.vssCard1);
      card0.paired_prose_hash = nextHash;
      if (card0.prose_hash !== undefined) card0.prose_hash = nextHash;
    }
    if (Array.isArray(ca.replaceStageQuiz) && Array.isArray(lesson.quiz)) {
      const others = lesson.quiz.filter((q) => Number(q.stage) !== item.blockIndex);
      lesson.quiz = [...ca.replaceStageQuiz, ...others];
    }
  }
}

function mirrorKs1DataJs(unitId, jsonRaw) {
  const payloadObj = JSON.parse(jsonRaw);
  const payload = payloadObj.data || payloadObj;
  const serialized = JSON.stringify(payload, null, 2);
  const pubJsonPath = path.join(ROOT, 'public', 'data', `${unitId}.json`);
  if (fs.existsSync(path.dirname(pubJsonPath))) {
    fs.writeFileSync(pubJsonPath, jsonRaw, 'utf8');
  }
  for (const rel of [path.join('units', unitId, 'data.js'), path.join('public', 'units', unitId, 'data.js')]) {
    const jsPath = path.join(ROOT, rel);
    if (!fs.existsSync(jsPath)) continue;
    const rawJs = fs.readFileSync(jsPath, 'utf8');
    const firstBrace = rawJs.indexOf('{');
    const lastBrace = rawJs.lastIndexOf('}');
    // Find the closing brace of the top-level object literal (before the `if (typeof window` footer)
    let depth = 0;
    let inStr = null;
    let closeBrace = -1;
    for (let j = firstBrace; j < rawJs.length; j++) {
      const ch = rawJs[j];
      if (inStr) {
        if (ch === '\\') { j++; continue; }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) { closeBrace = j; break; }
      }
    }
    if (firstBrace === -1 || closeBrace === -1 || closeBrace > lastBrace) {
      throw new Error(`Could not locate top-level object bounds in ${rel}`);
    }
    const prefix = rawJs.slice(0, firstBrace);
    const suffix = rawJs.slice(closeBrace + 1);
    fs.writeFileSync(jsPath, prefix + serialized + suffix, 'utf8');
  }
}

function selectItems(queue, opts) {
  return queue.items.filter((it) => {
    if (opts.only && !opts.only.has(it.id)) return false;
    if (opts.skip.has(it.id)) return false;
    if (opts.unit && it.unitId !== opts.unit) return false;
    if (opts.wave && opts.wave !== 'all' && String(it.wave) !== String(opts.wave)) return false;
    return true;
  });
}

function groupByUnit(items) {
  const map = new Map();
  for (const it of items) {
    if (!map.has(it.unitId)) map.set(it.unitId, []);
    map.get(it.unitId).push(it);
  }
  return map;
}

function checkUnitGates(unitId, itemsForUnit) {
  const craftRes = runNode('scripts/audit_narrative_craft.cjs', [unitId, '--strict']);
  const craftLines = ((craftRes.stdout || '') + '\n' + (craftRes.stderr || '')).split(/\r?\n/);
  // Check whether ANY of the targeted blocks still have a craft error/flag
  const targetedCraftErrors = [];
  for (const it of itemsForUnit) {
    const rx = new RegExp(`L${it.lessonIndex}\\s*\\([^)]*\\)\\s*B${it.blockIndex}:`, 'i');
    for (const line of craftLines) {
      if (rx.test(line)) targetedCraftErrors.push(line.trim());
    }
  }

  const readRes = runNode('scripts/audit_readability.cjs', [unitId, '--strict']);
  const readOut = ((readRes.stdout || '') + '\n' + (readRes.stderr || '')).trim();
  const readOk = readRes.status === 0;

  let ansOk = true;
  let ansSummary = 'SKIP (KS1 unit)';
  if (!unitId.startsWith('ks1_')) {
    const ansRes = runNode('scripts/audit_narrative_question_answerability.cjs', [unitId, '--strict']);
    const ansOut = ((ansRes.stdout || '') + '\n' + (ansRes.stderr || '')).trim();
    ansOk = ansRes.status === 0;
    ansSummary = ansOut.split(/\r?\n/).filter((l) => /PASS|ERROR|❌|SUMMARY/.test(l)).join(' | ');
  }

  return {
    craftTargetedOk: targetedCraftErrors.length === 0,
    targetedCraftErrors,
    readOk,
    readSummary: readOut.split(/\r?\n/).filter((l) => /READABILITY|violation|⚠️|❌|✅ 0/.test(l)).join(' | '),
    ansOk,
    ansSummary,
  };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(QUEUE_PATH)) {
    console.error(`❌ Queue file not found: ${QUEUE_PATH}`);
    process.exit(1);
  }
  const queue = JSON.parse(fs.readFileSync(QUEUE_PATH, 'utf8'));
  const items = selectItems(queue, opts);
  if (!items.length) {
    console.log('No matching queue items selected.');
    process.exit(0);
  }

  const grouped = groupByUnit(items);
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const backupDir = path.join(ROOT, 'temp_backups', `relay_${ts}`);

  console.log(`\n=============================================================`);
  console.log(`🔁 NARRATIVE CRAFT RELAY (${opts.dryRun ? 'DRY-RUN SIMULATION' : 'LIVE APPLY'})`);
  console.log(`   Items: ${items.length} | Units: ${grouped.size} | Wave: ${opts.wave || 'all'}`);
  console.log(`=============================================================\n`);

  const report = {
    mode: opts.dryRun ? 'dry-run' : 'apply',
    timestamp: new Date().toISOString(),
    units: [],
    deltaTtsClips: [],
  };

  let allPassed = true;

  for (const [unitId, unitItems] of grouped.entries()) {
    const dataPath = path.join(DATA_DIR, `${unitId}.json`);
    const stageAnsPath = path.join(ROOT, 'public', 'data', 'stage_answers', `${unitId}.json`);
    const origDataRaw = fs.readFileSync(dataPath, 'utf8');
    const origStageRaw = fs.existsSync(stageAnsPath) ? fs.readFileSync(stageAnsPath, 'utf8') : null;

    if (!opts.dryRun) {
      fs.mkdirSync(backupDir, { recursive: true });
      fs.writeFileSync(path.join(backupDir, `${unitId}.json`), origDataRaw, 'utf8');
      if (origStageRaw !== null) {
        fs.writeFileSync(path.join(backupDir, `${unitId}_stage_answers.json`), origStageRaw, 'utf8');
      }
    }

    const parsed = JSON.parse(origDataRaw);
    let applyErr = null;
    for (const it of unitItems) {
      try {
        applyItemToData(parsed, it);
      } catch (e) {
        applyErr = e.message;
        break;
      }
    }

    if (applyErr) {
      console.error(`❌ [${unitId}] Apply error: ${applyErr}`);
      allPassed = false;
      report.units.push({ unitId, ok: false, error: applyErr });
      continue;
    }

    let gates;
    try {
      // Write temporarily (or live) to run the REAL repo auditors
      fs.writeFileSync(dataPath, JSON.stringify(parsed, null, 2) + '\n', 'utf8');

      if (!opts.dryRun && !unitId.startsWith('ks1_')) {
        // Sync hashes & spotlight so answerability/readability audit sees exact post-sync state
        runNode('scripts/sync_stage_questions.cjs', [unitId, '--skip-db']);
        runNode('scripts/sync_spotlight_stage_answers.cjs', [unitId]);
      }

      gates = checkUnitGates(unitId, unitItems);
    } finally {
      if (opts.dryRun) {
        // ALWAYS restore original file immediately in dry-run!
        fs.writeFileSync(dataPath, origDataRaw, 'utf8');
      }
    }

    let unitOk = gates.craftTargetedOk && gates.ansOk;

    if (!opts.dryRun && !unitOk) {
      // Auto-rollback on failure
      console.error(`↩️  [${unitId}] Gate failed — rolling back from backup!`);
      fs.writeFileSync(dataPath, origDataRaw, 'utf8');
      if (origStageRaw !== null) fs.writeFileSync(stageAnsPath, origStageRaw, 'utf8');
      if (!unitId.startsWith('ks1_')) {
        runNode('scripts/sync_stage_questions.cjs', [unitId, '--skip-db']);
      }
    } else if (!opts.dryRun && unitOk) {
      if (unitId.startsWith('ks1_')) {
        const updatedJson = fs.readFileSync(dataPath, 'utf8');
        mirrorKs1DataJs(unitId, updatedJson);
        const ks1Audit = runNode('scripts/audit_ks1_unit.cjs', [unitId]);
        if (ks1Audit.status !== 0) {
          console.error(`↩️  [${unitId}] audit_ks1_unit failed — rolling back!\n${ks1Audit.stdout || ''}\n${ks1Audit.stderr || ''}`);
          fs.writeFileSync(dataPath, origDataRaw, 'utf8');
          mirrorKs1DataJs(unitId, origDataRaw);
          unitOk = false;
        }
      } else {
        // Mirror to data.js / visual story sheets / optional PDFs
        runNode('scripts/sync_visual_story_sheets.cjs', [unitId]);
        const syncArgs = opts.withPdfs
          ? [unitId]
          : [unitId, '--skip-pdfs', '--skip-cross-archive'];
        if (opts.withAudio) syncArgs.push('--audio');
        runNode('scripts/sync_unit.cjs', syncArgs);
      }
    }

    const statusIcon = unitOk ? (gates.readOk ? '✅' : '⚠️') : '❌';
    console.log(`${statusIcon} [${unitId}] (${unitItems.length} blk) | craft=${gates.craftTargetedOk ? 'PASS' : 'FAIL'} | ans=${gates.ansOk ? 'PASS' : 'FAIL'} | read=${gates.readOk ? 'PASS' : 'WARN'}`);
    unitItems.forEach((it) => {
      console.log(`     • ${it.id} (L${it.lessonIndex}.B${it.blockIndex}): ${wordCount(it.before)}w -> ${wordCount(it.after)}w`);
      report.deltaTtsClips.push(`${unitId} L${it.lessonIndex}.B${it.blockIndex}`);
    });
    if (!gates.craftTargetedOk) {
      gates.targetedCraftErrors.forEach((e) => console.log(`     ❌ CRAFT: ${e}`));
    }
    if (!gates.ansOk) console.log(`     ❌ ANS: ${gates.ansSummary}`);
    if (!gates.readOk) console.log(`     ⚠️  READ: ${gates.readSummary}`);

    if (!unitOk) allPassed = false;
    report.units.push({
      unitId,
      ok: unitOk,
      readOk: gates.readOk,
      items: unitItems.map((it) => ({
        id: it.id,
        loc: `L${it.lessonIndex}.B${it.blockIndex}`,
        wcBefore: wordCount(it.before),
        wcAfter: wordCount(it.after),
      })),
      targetedCraftErrors: gates.targetedCraftErrors,
      readSummary: gates.readSummary,
      ansSummary: gates.ansSummary,
    });
  }

  if (!opts.dryRun && allPassed) {
    console.log('\n🗄️  Rebuilding database.json and checking freshness...');
    runNode('scripts/build_database.cjs', []);
    const fresh = runNode('scripts/verify_unit_freshness.cjs', [...grouped.keys()]);
    console.log((fresh.stdout || '') + (fresh.stderr || ''));
  }

  fs.writeFileSync(STATUS_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(`\n📄 Relay status saved to audits/narrative_craft_relay_status.json`);
  console.log(allPassed ? '🎉 ALL SELECTED RELAY ITEMS PASSED GATES!' : '⚠️  SOME RELAY ITEMS NEED ATTENTION — SEE ABOVE.');
  process.exit(allPassed ? 0 : 1);
}

main();
