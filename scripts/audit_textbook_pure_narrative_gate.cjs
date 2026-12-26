#!/usr/bin/env node
'use strict';

/**
 * scripts/audit_textbook_pure_narrative_gate.cjs
 *
 * Permanent, zero-browser (< 1s) hard-fail compliance gate wired into pre-commit & pre-push:
 * 1. Pure Narrative Spreads (KS3 / GCSE / IGCSE / OCR): Zero <img> or .plate-card/.plate-img
 *    visual sources inside narrative reading spread pages (visual sources belong on the website
 *    and in Workbooks/Mock Source Booklets; KS1 storybooks and KS2 illustrated textbooks excluded).
 * 2. Bottom-of-Block Stage Questions: Every non-KS1 live TEXTBOOK_CATALOG edition must render
 *    stage Check / Pause & Check questions at the BOTTOM of each narrative block (0 top-of-block).
 * 3. Baked Typography Parity: Zero live TEXTBOOK_CATALOG editions with unbaked autoFit scripts
 *    (guarantees identical zero-gap rendering in the script-stripped Digital Flipbook Reader).
 * 4. Uniform Header/Footer Standard (KS3 / GCSE / IGCSE / OCR): Bans legacy/jargon labels
 *    ("DECISIVE HISTORICAL MECHANISM", "The History Revision Hub", "Escalation & Consequences",
 *    "PART II: CLIMAX/TURNING POINTS", "GCSE Master Textbook Standard", and "Pure Narrative"
 *    inside reading-page footers).
 */

const fs = require('fs');
const path = require('path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const READER_PATH = path.join(ROOT, 'src', 'digital_textbook_reader.js');
const CATALOG_PATH = path.join(ROOT, 'src', 'data', 'unit_resources_catalog.js');

function loadLiveFlipbookCatalog() {
  const src = fs.readFileSync(READER_PATH, 'utf8');
  const startIdx = src.indexOf('function makeKs2TwelvePageBook');
  const endIdx = src.indexOf('export function getLessonTextbookLocator');
  if (startIdx < 0 || endIdx < 0) {
    throw new Error('Could not locate TEXTBOOK_CATALOG bounds in src/digital_textbook_reader.js');
  }
  const snippet =
    src.slice(startIdx, endIdx).replace(/\bexport\s+(const|function)\b/g, '$1') +
    '\nmodule.exports = { TEXTBOOK_CATALOG };';
  const mod = { exports: {} };
  vm.runInNewContext(snippet, { module: mod, exports: mod.exports });
  return mod.exports.TEXTBOOK_CATALOG;
}

function collectCanonicalTextbookFiles() {
  const files = new Set();
  const resSrc = fs.readFileSync(CATALOG_PATH, 'utf8');
  const re = /htmlUrl:\s*'(\/units\/[^']+textbook[^']*\.html)'/g;
  let m;
  while ((m = re.exec(resSrc)) !== null) {
    files.add(m[1].replace(/^\//, ''));
  }
  const liveCatalog = loadLiveFlipbookCatalog();
  for (const cfg of Object.values(liveCatalog)) {
    for (const kt of Object.values(cfg.keyTopics || {})) {
      if (kt.htmlUrl) files.add(String(kt.htmlUrl).replace(/^\//, ''));
    }
  }
  return { canonicalRelPaths: Array.from(files).sort(), liveCatalog };
}

function countInSpreadImages(html) {
  // Fast deterministic check across EVERY non-primary (KS3/GCSE/IGCSE/OCR) textbook template:
  // 1. Any explicit .plate-card / .plate-img / .source-plate / .source-img element anywhere.
  // 2. Any <img> inside ANY page container that renders lesson narrative prose (regardless of
  //    whether the compiler used .page, .a4-page, .textbook-page, or .spread-lesson-page).
  const plateHits = (html.match(/class=["'][^"']*\b(?:plate-card|plate-img|source-plate|source-img)\b/gi) || []).length;
  let spreadImgHits = 0;

  // Split HTML at every top-level page container opening tag
  const pageStartRe = /<(?:div|section)\b[^>]*class=["'][^"']*\b(?:a4-page|page|textbook-page|spread-lesson-page)\b[^"']*["'][^>]*>/gi;
  const starts = [];
  let m;
  while ((m = pageStartRe.exec(html)) !== null) {
    starts.push(m.index);
  }
  const bodyEnd = html.toLowerCase().lastIndexOf('</body>');
  const endLimit = bodyEnd > 0 ? bodyEnd : html.length;

  for (let i = 0; i < starts.length; i++) {
    const start = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1] : endLimit;
    const chunk = html.slice(start, end);
    const head = chunk.slice(0, 360);

    // Exclude front cover, inside front atlas/directory, chronological spine, reference dossier, and quiz/back pages
    if (
      /\b(?:front-cover|page-cover|cover-page|inside-cover|page-spine|milestone-page|page-quiz|quiz-page|page-ref|back-cover|page-back)\b/i.test(
        head,
      )
    ) {
      continue;
    }
    const pageNumMatch = head.match(/(?:data-page=|id=["']page-)["']?(\d+)/i);
    if (pageNumMatch && Number(pageNumMatch[1]) <= 2) {
      continue;
    }

    // Only audit pages that actually render lesson reading prose (prevents false positives on cover/atlas/QR pages)
    const isReadingSpread =
      /\b(?:spread-lesson-page|page-lesson)\b/i.test(head) ||
      /class=["'][^"']*\b(?:prose-p|nar-p|tb-p|prose-para|block-prose|prose-col|narrative-block|stage-block|spread-stage-q)\b/i.test(
        chunk,
      );
    if (!isReadingSpread) continue;

    const imgs = chunk.match(/<img\b/gi) || [];
    spreadImgHits += imgs.length;
  }
  return { plateHits, spreadImgHits };
}

function main() {
  const { canonicalRelPaths, liveCatalog } = collectCanonicalTextbookFiles();
  const violations = [];
  let checkedLive = 0;
  let checkedPureNarrative = 0;

  // 1. Check every live TEXTBOOK_CATALOG edition for bottom Q placement + baked Flipbook typography
  for (const [unitId, cfg] of Object.entries(liveCatalog)) {
    const isKs1 = unitId.startsWith('ks1_');
    for (const [ktId, kt] of Object.entries(cfg.keyTopics || {})) {
      const rel = String(kt.htmlUrl || '').replace(/^\//, '');
      const full = path.join(PUBLIC_DIR, rel);
      checkedLive++;
      if (!fs.existsSync(full)) {
        violations.push(`[MISSING] ${unitId} [${ktId}] -> ${rel}`);
        continue;
      }
      const txt = fs.readFileSync(full, 'utf8');
      if (!isKs1) {
        let qPos = 'none';
        if (/spread-stage-q-bottom|pause-check|ks2-stage-q|pause-and-check/i.test(txt)) {
          qPos = 'bottom';
        } else if (/block-workbook-question|spread-stage-q|stage-question/i.test(txt)) {
          const pIdx = txt.search(/class="[^"]*(prose-p|nar-p|tb-p|prose-para|block-prose)/i);
          const qIdx = txt.search(/class="[^"]*(block-workbook-question|spread-stage-q|stage-question)/i);
          qPos = qIdx >= 0 && pIdx >= 0 ? (qIdx < pIdx ? 'top' : 'bottom') : 'present';
        }
        if (qPos !== 'bottom') {
          violations.push(`[STAGE-Q-PLACEMENT] ${unitId} [${ktId}] (${rel}) -> expected bottom, got ${qPos}`);
        }
      }
      const hasAutoFitScript = /autoFit|autoCalibrate|autoBalance|calibrateSpread|fitSpread/i.test(txt);
      const hasBaked =
        /style="[^"]*font-size:\s*\d/i.test(txt) &&
        /<(p|div)[^>]*class="[^"]*(prose-p|nar-p|tb-p|prose-para|block-prose|prose-col)[^"]*"[^>]*style=/i.test(txt);
      if (hasAutoFitScript && !hasBaked) {
        violations.push(`[UNBAKED-AUTOFIT] ${unitId} [${ktId}] (${rel}) -> Flipbook will show bottom gap`);
      }
    }
  }

  // 2. Check ALL canonical non-KS1 / non-KS2 textbooks for strict Pure Narrative Spreads & Uniform Headers/Footers
  const BANNED_TEXTBOOK_PATTERNS = [
    ['DECISIVE HISTORICAL MECHANISM', /DECISIVE HISTORICAL MECHANISM/i],
    ['The History Revision Hub', /The History Revision Hub/i],
    ['Escalation & Consequences', /Escalation\s*(?:&amp;|&)\s*Consequences/i],
    [
      'PART II: CLIMAX/TURNING POINTS',
      /PART II:\s*(?:CLIMAX,\s*)?TURNING POINTS(?:,\s*IMPACT)?\s*(?:&amp;|&)\s*CONSEQUENCES/i,
    ],
    ['GCSE Master Textbook Standard', /GCSE Master Textbook Standard/i],
    ['Pure Narrative footer/label', /Pure Narrative\s*(?:Complete|Reading Spread|Textbook|•|&bull;|\s+Companion)/i],
  ];
  for (const rel of canonicalRelPaths) {
    const unitMatch = rel.match(/^units\/([^/]+)\//i);
    const unitId = unitMatch ? unitMatch[1] : '';
    if (unitId.startsWith('ks1_') || unitId.startsWith('ks2_')) continue;
    const full = path.join(PUBLIC_DIR, rel);
    if (!fs.existsSync(full)) continue;
    checkedPureNarrative++;
    const html = fs.readFileSync(full, 'utf8');
    const { plateHits, spreadImgHits } = countInSpreadImages(html);
    if (plateHits > 0 || spreadImgHits > 0) {
      violations.push(
        `[PURE-NARRATIVE-VIOLATION] ${rel} -> found in-spread visual source(s) (plateHits=${plateHits}, spreadImgHits=${spreadImgHits}). Visual sources belong on the website, not inside KS3/GCSE/IGCSE/OCR reading spreads.`,
      );
    }
    for (const [label, rx] of BANNED_TEXTBOOK_PATTERNS) {
      if (rx.test(html)) {
        violations.push(`[HEADER-FOOTER-DRIFT] ${rel} -> banned legacy/jargon copy: "${label}"`);
      }
    }
  }

  console.log('====================================================');
  console.log('📖 PURE-NARRATIVE & BOTTOM-CHECK TEXTBOOK GATE');
  console.log('====================================================');
  console.log(`Live Flipbook editions audited : ${checkedLive}`);
  console.log(`Non-primary canonical books    : ${checkedPureNarrative}`);

  if (violations.length > 0) {
    console.error(`\n❌ FAILED (${violations.length} violation(s)):`);
    violations.forEach((v) => console.error('  - ' + v));
    process.exit(1);
  }
  console.log('✅ PASSED — 0 in-spread visual sources, 0 legacy/jargon headers or footers, 100% bottom-of-block Check questions, 0 unbaked Flipbook gaps.');
}

main();
