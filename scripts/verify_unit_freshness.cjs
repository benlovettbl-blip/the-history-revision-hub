/**
 * scripts/verify_unit_freshness.cjs
 *
 * Whole-Platform Artifact Freshness & Single-Source-of-Truth Gate.
 *
 * Verifies for every curriculum unit in `data/*.json` (with `lessons`):
 *   1. `public/data/<unit>.json` matches `data/<unit>.json` (either byte-identical OR exact
 *      canonical JSON match after `build_database.cjs` merges `data/videos/<unit>.json` + `edition`).
 *   2. `database.json` & `public/database.json` match `data/<unit>.json` across lesson count,
 *      `narrative_blocks.length`, all narrative block content hashes, stage questions, quiz count,
 *      and `visual_story_sheet` card content.
 *   3. Sidecar mirrors `public/data/mindmaps/<unit>.json` & `public/data/timelines/<unit>.json`
 *      match `data/mindmaps/<unit>.json` & `data/timelines/<unit>.json`.
 *   4. `public/units/<unit>/visual_sheets/*.html` exist on disk for every `infographics_manifest.json`
 *      `visual_story_sheet` entry, match `units/<unit>/visual_sheets/*.html` when present, and contain
 *      the live `lesson.visual_story_sheet` title & card headings from `data/<unit>.json`.
 *   5. All registered Master Textbook PDFs exist (and are non-empty) in `public/pdfs/`.
 *
 * Exits `1` on any stale artifact or drift!
 *
 * Usage:
 *   node scripts/verify_unit_freshness.cjs
 *   node scripts/verify_unit_freshness.cjs <unit_id> [<unit_id_2> ...]
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');
const { GCSE_TEXTBOOK_REGISTRY } = require('./components/gcse_textbook_registry.cjs');

function parseDataJsObject(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  let i = 0;
  const n = raw.length;
  let firstBrace = -1;
  while (i < n) {
    if (raw[i] === '/' && raw[i + 1] === '/') {
      while (i < n && raw[i] !== '\n') i++;
      continue;
    }
    if (raw[i] === '/' && raw[i + 1] === '*') {
      i += 2;
      while (i < n && !(raw[i] === '*' && raw[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (raw[i] === '{') {
      firstBrace = i;
      break;
    }
    i++;
  }
  if (firstBrace === -1) throw new Error('No opening { in ' + filePath);
  let depth = 0;
  let inStr = null;
  let closeBrace = -1;
  for (let j = firstBrace; j < n; j++) {
    const ch = raw[j];
    if (inStr) {
      if (ch === '\\') {
        j++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        closeBrace = j;
        break;
      }
    }
  }
  if (closeBrace === -1) throw new Error('Unbalanced braces in ' + filePath);
  const sandbox = { window: {}, globalThis: {} };
  vm.createContext(sandbox);
  return vm.runInContext('(' + raw.slice(firstBrace, closeBrace + 1) + ')', sandbox);
}

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const PUBLIC_DATA_DIR = path.join(ROOT, 'public', 'data');
const ROOT_DB_PATH = path.join(ROOT, 'database.json');
const PUB_DB_PATH = path.join(ROOT, 'public', 'database.json');
const MANIFEST_PATH = path.join(PUBLIC_DATA_DIR, 'infographics_manifest.json');
const PDFS_DIR = path.join(ROOT, 'public', 'pdfs');
const R2_PDFS_MANIFEST_PATH = path.join(DATA_DIR, 'r2_pdfs_sync_manifest.json');
const r2PdfFiles = new Set();
if (fs.existsSync(R2_PDFS_MANIFEST_PATH)) {
  try {
    const m = JSON.parse(fs.readFileSync(R2_PDFS_MANIFEST_PATH, 'utf8'));
    Object.keys(m.files || {}).forEach((k) => r2PdfFiles.add(k.replace(/^\/+/, '')));
  } catch (_) {}
}

function sha1Short(val) {
  return crypto.createHash('sha1').update(String(val || ''), 'utf8').digest('hex').slice(0, 12);
}

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeUnitForComparison(rawObj) {
  const clone = JSON.parse(JSON.stringify((rawObj && rawObj.data) || rawObj || {}));
  delete clone.edition;
  delete clone.unit_videos;
  if (Array.isArray(clone.lessons)) {
    clone.lessons.forEach((l) => {
      if (l && typeof l === 'object') {
        delete l.extra_videos;
      }
    });
  }
  return stableStringify(clone);
}

function stableStringify(val) {
  if (val === null || typeof val !== 'object') return JSON.stringify(val);
  if (Array.isArray(val)) return '[' + val.map(stableStringify).join(',') + ']';
  const keys = Object.keys(val).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + stableStringify(val[k])).join(',') + '}';
}

function lessonFingerprint(lesson) {
  if (!lesson || typeof lesson !== 'object') return 'null';
  const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
  const firstBlockHash = blocks[0] ? sha1Short(blocks[0].content || blocks[0].text || '') : 'none';
  const allBlocksHash = sha1Short(blocks.map((b) => b.content || b.text || '').join('||'));
  const stageQs = Array.isArray(lesson.workbook_stages)
    ? lesson.workbook_stages.map((s) => s && (s.question || s.questionHeading || '')).join('||')
    : '';
  const quizHash = Array.isArray(lesson.quiz)
    ? sha1Short(JSON.stringify(lesson.quiz))
    : 'noquiz';
  const doNowHash = lesson.do_now ? sha1Short(JSON.stringify(lesson.do_now)) : 'nodonow';
  const vocabHash = Array.isArray(lesson.vocab)
    ? sha1Short(JSON.stringify({ vocab: lesson.vocab, cloze: lesson.vocab_cloze_text || '' }))
    : 'novocab';
  const vssHash = lesson.visual_story_sheet
    ? sha1Short(JSON.stringify(lesson.visual_story_sheet))
    : 'novss';
  return `${blocks.length}:${firstBlockHash}:${allBlocksHash}:${sha1Short(stageQs)}:${quizHash}:${doNowHash}:${vocabHash}:${vssHash}`;
}

function main() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('-'));

  console.log('\n============================================================');
  console.log('🛡️  UNIT FRESHNESS & SINGLE-SOURCE-OF-TRUTH AUDIT');
  console.log('============================================================\n');

  const driftErrors = [];

  if (!fs.existsSync(ROOT_DB_PATH)) {
    driftErrors.push('Missing root database.json');
  }
  if (!fs.existsSync(PUB_DB_PATH)) {
    driftErrors.push('Missing public/database.json');
  }
  if (!fs.existsSync(MANIFEST_PATH)) {
    driftErrors.push('Missing public/data/infographics_manifest.json');
  }

  const rootDb = fs.existsSync(ROOT_DB_PATH) ? JSON.parse(fs.readFileSync(ROOT_DB_PATH, 'utf8')) : {};
  const pubDb = fs.existsSync(PUB_DB_PATH) ? JSON.parse(fs.readFileSync(PUB_DB_PATH, 'utf8')) : {};
  const manifest = fs.existsSync(MANIFEST_PATH) ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) : {};

  const NON_UNIT_FILES = new Set([
    'database.json',
    'curriculum_facts_manifest.json',
    'temp_water_backup.json',
    'banner_captions_patch.json',
  ]);
  let unitFiles = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json') && !NON_UNIT_FILES.has(f))
    .filter((f) => {
      const d = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
      return Array.isArray((d.data || d).lessons);
    });

  if (args.length > 0) {
    const want = new Set(args.map((u) => `${u}.json`));
    unitFiles = unitFiles.filter((f) => want.has(f));
    if (unitFiles.length === 0) {
      console.error(`❌ No matching unit(s) with lessons found for: ${args.join(', ')}`);
      process.exit(1);
    }
  }

  let checkedUnits = 0;

  for (const f of unitFiles.sort()) {
    const unitId = f.replace(/\.json$/, '');
    if (unitId === 'trip_ypres') continue;
    checkedUnits++;

    const srcPath = path.join(DATA_DIR, f);
    const pubPath = path.join(PUBLIC_DATA_DIR, f);
    const rawSrc = fs.readFileSync(srcPath, 'utf8');
    const srcJson = JSON.parse(rawSrc);
    const srcPayload = srcJson.data || srcJson;
    const srcLessons = Array.isArray(srcPayload.lessons) ? srcPayload.lessons : [];

    // 1. Check public/data/<unit>.json matches data/<unit>.json
    if (!fs.existsSync(pubPath)) {
      driftErrors.push(`[${unitId}] Missing public/data/${f}`);
    } else {
      const rawPub = fs.readFileSync(pubPath, 'utf8');
      if (rawSrc !== rawPub) {
        let pubJson;
        try {
          pubJson = JSON.parse(rawPub);
        } catch (e) {
          driftErrors.push(`[${unitId}] Invalid JSON in public/data/${f}: ${e.message}`);
        }
        if (pubJson) {
          if (normalizeUnitForComparison(srcPayload) !== normalizeUnitForComparison(pubJson)) {
            driftErrors.push(
              `[${unitId}] Drift between data/${f} and public/data/${f} (run build_database.cjs or sync mirror)`
            );
          }
        }
      }
    }

    // 2. Check database.json & public/database.json match data/<unit>.json
    for (const [dbLabel, dbObj] of [
      ['database.json', rootDb],
      ['public/database.json', pubDb],
    ]) {
      const dbEntry = dbObj[unitId] && (dbObj[unitId].data || dbObj[unitId]);
      if (!dbEntry || !Array.isArray(dbEntry.lessons)) {
        driftErrors.push(`[${unitId}] Missing unit entry in ${dbLabel}`);
        continue;
      }
      if (dbEntry.lessons.length !== srcLessons.length) {
        driftErrors.push(
          `[${unitId}] Lesson count mismatch in ${dbLabel} (data/${f}=${srcLessons.length} vs ${dbLabel}=${dbEntry.lessons.length})`
        );
        continue;
      }
      for (let i = 0; i < srcLessons.length; i++) {
        const srcL = srcLessons[i];
        const dbL = dbEntry.lessons[i];
        const srcBlocks = Array.isArray(srcL.narrative_blocks) ? srcL.narrative_blocks : [];
        const dbBlocks = Array.isArray(dbL.narrative_blocks) ? dbL.narrative_blocks : [];
        if (srcBlocks.length !== dbBlocks.length) {
          driftErrors.push(
            `[${unitId}] L${i + 1} narrative_blocks.length mismatch in ${dbLabel} (${srcBlocks.length} vs ${dbBlocks.length})`
          );
          break;
        }
        if (lessonFingerprint(srcL) !== lessonFingerprint(dbL)) {
          driftErrors.push(
            `[${unitId}] L${i + 1} (${srcL.id || i + 1}) content hash drift between data/${f} and ${dbLabel} (run node scripts/build_database.cjs)`
          );
          break;
        }
      }
    }

    // 2b. Check units/<unit>/data.js, public/units/<unit>/data.js & public/units/<unit>/data.json mirrors
    for (const [jsLabel, jsPath] of [
      [`units/${unitId}/data.js`, path.join(ROOT, 'units', unitId, 'data.js')],
      [`public/units/${unitId}/data.js`, path.join(ROOT, 'public', 'units', unitId, 'data.js')],
    ]) {
      if (!fs.existsSync(jsPath)) continue;
      try {
        const jsObj = parseDataJsObject(jsPath);
        if (normalizeUnitForComparison(srcPayload) !== normalizeUnitForComparison(jsObj)) {
          driftErrors.push(`[${unitId}] Drift between data/${f} and ${jsLabel}`);
        }
      } catch (e) {
        driftErrors.push(`[${unitId}] Failed to parse ${jsLabel}: ${e.message}`);
      }
    }
    const pubLegacyDataJson = path.join(ROOT, 'public', 'units', unitId, 'data.json');
    if (fs.existsSync(pubLegacyDataJson)) {
      try {
        const legObj = JSON.parse(fs.readFileSync(pubLegacyDataJson, 'utf8'));
        if (Array.isArray((legObj.data || legObj).lessons)) {
          if (normalizeUnitForComparison(srcPayload) !== normalizeUnitForComparison(legObj)) {
            driftErrors.push(`[${unitId}] Drift between data/${f} and public/units/${unitId}/data.json`);
          }
        }
      } catch (e) {
        driftErrors.push(`[${unitId}] Invalid JSON in public/units/${unitId}/data.json: ${e.message}`);
      }
    }

    // 3. Sidecar freshness: mindmaps & timelines
    for (const sideDir of ['mindmaps', 'timelines', 'spec_trees']) {
      const sSrc = path.join(DATA_DIR, sideDir, f);
      const sPub = path.join(PUBLIC_DATA_DIR, sideDir, f);
      if (fs.existsSync(sSrc) && fs.existsSync(path.join(PUBLIC_DATA_DIR, sideDir))) {
        if (!fs.existsSync(sPub)) {
          driftErrors.push(`[${unitId}] Missing sidecar mirror public/data/${sideDir}/${f}`);
        } else {
          try {
            const a = stableStringify(JSON.parse(fs.readFileSync(sSrc, 'utf8')));
            const b = stableStringify(JSON.parse(fs.readFileSync(sPub, 'utf8')));
            if (a !== b) {
              driftErrors.push(`[${unitId}] Sidecar drift between data/${sideDir}/${f} and public/data/${sideDir}/${f}`);
            }
          } catch (e) {
            driftErrors.push(`[${unitId}] Invalid sidecar JSON in ${sideDir}/${f}: ${e.message}`);
          }
        }
      }
    }

    // 4. Visual Story Sheets HTML existence + content freshness vs infographics_manifest.json & data/<unit>.json
    const unitManifestItems = Array.isArray(manifest[unitId]) ? manifest[unitId] : [];
    for (const item of unitManifestItems) {
      if (!item || item.type !== 'visual_story_sheet') continue;
      const relHtml = String(item.interactiveUrl || '').replace(/^\//, '');
      const pubHtmlPath = path.join(ROOT, 'public', relHtml);
      if (!relHtml || !fs.existsSync(pubHtmlPath)) {
        driftErrors.push(`[${unitId}] Missing Visual Story Sheet HTML for ${item.slug}: public/${relHtml}`);
        continue;
      }
      const htmlContent = fs.readFileSync(pubHtmlPath, 'utf8');
      const srcHtmlPath = path.join(ROOT, relHtml);
      if (fs.existsSync(path.dirname(srcHtmlPath))) {
        if (!fs.existsSync(srcHtmlPath)) {
          driftErrors.push(`[${unitId}] Missing Visual Story Sheet source mirror: ${relHtml}`);
        } else if (fs.readFileSync(srcHtmlPath, 'utf8') !== htmlContent) {
          driftErrors.push(`[${unitId}] Visual Story Sheet mirror drift: public/${relHtml} != ${relHtml}`);
        }
      }

      const matchedLesson = srcLessons.find((l) => l && l.id === item.lessonId);
      if (
        matchedLesson &&
        matchedLesson.visual_story_sheet &&
        Array.isArray(matchedLesson.visual_story_sheet.cards) &&
        htmlContent.includes('id="visual-story-sheet"')
      ) {
        const vss = matchedLesson.visual_story_sheet;
        const vssImgs = vss.cards.map((c) => (c && c.img) || '').filter(Boolean);
        if (new Set(vssImgs).size < vss.cards.length) {
          driftErrors.push(
            `[${unitId}] Duplicate card.img in canonical data/${unitId}.json (${matchedLesson.id}) visual_story_sheet.cards`
          );
        }
        const matMatch = htmlContent.match(/const MAT_CARDS = (\[[\s\S]*?\]);\s*\n/);
        if (matMatch) {
          try {
            const matCards = JSON.parse(matMatch[1].replace(/<\\\//g, '</'));
            const matImgs = matCards.map((c) => (c && c.img) || '').filter(Boolean);
            if (new Set(matImgs).size < matCards.length) {
              driftErrors.push(
                `[${unitId}] Duplicate MAT_CARDS img in public/${relHtml} (run node scripts/sync_visual_story_sheets.cjs ${unitId})`
              );
            }
          } catch (_) {}
        }
        if (vss.title && !htmlContent.includes(escHtml(vss.title))) {
          driftErrors.push(
            `[${unitId}] Stale Visual Story Sheet HTML title in public/${relHtml} (run node scripts/sync_visual_story_sheets.cjs ${unitId})`
          );
        } else if (vss.takeaway && !htmlContent.includes(escHtml(vss.takeaway))) {
          driftErrors.push(
            `[${unitId}] Stale Visual Story Sheet takeaway in public/${relHtml} (run node scripts/sync_visual_story_sheets.cjs ${unitId})`
          );
        } else {
          for (let cIdx = 0; cIdx < vss.cards.length; cIdx++) {
            const c = vss.cards[cIdx];
            const jsonSafeCardHtml = c && c.html ? JSON.stringify(c.html).slice(1, -1).replace(/<\//g, '<\\/') : '';
            if (c && c.html && !htmlContent.includes(c.html) && !htmlContent.includes(jsonSafeCardHtml)) {
              driftErrors.push(
                `[${unitId}] Stale Visual Story Sheet card ${cIdx + 1} prose in public/${relHtml} (run node scripts/sync_visual_story_sheets.cjs ${unitId})`
              );
              break;
            }
          }
        }
      }
    }

    // 5. Registered Master Textbook PDFs exist in public/pdfs/
    const expectedPdfs = new Set();
    for (const reg of [TEXTBOOK_UNIT_REGISTRY, GCSE_TEXTBOOK_REGISTRY]) {
      for (const [key, cfg] of Object.entries(reg || {})) {
        const targetUnit = cfg.unitId || key;
        if (targetUnit === unitId) {
          expectedPdfs.add(cfg.pdfName || `${targetUnit}_textbook.pdf`);
        }
      }
    }
    if (unitId.startsWith('ks2_') || unitId.startsWith('ocr_') || ['eee', 'weimar_nazi_germany', 'usa', 'cme_new'].includes(unitId)) {
      expectedPdfs.add(`${unitId}_textbook.pdf`);
    }

    for (const pdfName of expectedPdfs) {
      const pdfPath = path.join(PDFS_DIR, pdfName);
      const existsLocal = fs.existsSync(pdfPath) && fs.statSync(pdfPath).size >= 5000;
      const existsR2 = r2PdfFiles.has(`pdfs/${pdfName.replace(/^\/+/, '')}`);
      if (!existsLocal && !existsR2) {
        driftErrors.push(`[${unitId}] Missing or empty registered Master Textbook PDF (local & R2): public/pdfs/${pdfName}`);
      }
    }

    // 6. Concept / Visual Organiser `prose_hash` drift lock (when stamped)
    const stripProse = (s) =>
      String(s || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\*\*/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    srcLessons.forEach((lesson, lIdx) => {
      const blks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
      const fullLessonHash = sha1Short(blks.map((b) => stripProse(b && (b.text || b.content))).join('\n'));
      blks.forEach((blk, bIdx) => {
        const cw = blk && blk.concept_widget;
        if (!cw || typeof cw !== 'object' || !cw.prose_hash) return;
        const expected =
          cw.placement === 'post_stage_5'
            ? fullLessonHash
            : sha1Short(stripProse(blk.text || blk.content));
        if (cw.prose_hash !== expected) {
          driftErrors.push(
            `[${unitId}] L${lIdx + 1}.S${bIdx + 1} Visual Organiser prose_hash is stale (${cw.prose_hash} != ${expected}) — co-adapt organiser with edited narrative`
          );
        }
      });
      (lesson.concept_organisers || []).forEach((org, oIdx) => {
        if (!org || typeof org !== 'object' || !org.prose_hash) return;
        if (org.prose_hash !== fullLessonHash) {
          driftErrors.push(
            `[${unitId}] L${lIdx + 1} Big-Picture Visual Organiser #${oIdx + 1} prose_hash is stale (${org.prose_hash} != ${fullLessonHash}) — co-adapt organiser with edited narrative`
          );
        }
      });
    });
  }

  if (driftErrors.length === 0) {
    console.log(
      `✅ 100% FRESH: Verified ${checkedUnits} unit(s) — public/data/*.json, database.json, public/database.json, sidecars, Visual Story Sheet HTMLs, and Master Textbook PDFs have 0 stale artifacts!\n`
    );
    return;
  }

  console.error(`❌ FRESHNESS DRIFT DETECTED (${driftErrors.length} issue(s) across ${checkedUnits} unit(s)):`);
  driftErrors.forEach((err) => console.error(`   - ${err}`));
  console.error('');
  process.exit(1);
}

main();
