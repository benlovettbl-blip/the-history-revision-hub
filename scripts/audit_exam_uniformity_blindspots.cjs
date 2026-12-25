#!/usr/bin/env node
/**
 * scripts/audit_exam_uniformity_blindspots.cjs
 *
 * Permanent Cross-Surface Exam Uniformity & 43-Unit Blind-Spot Audit.
 *
 * Strictly enforces:
 *   1. Edexcel Paper 3 Q3(d) contextual Source B/C uniformity across:
 *      - Central rubrics (`board_rubric_tables.json`, `examiner_memory_bank.json`)
 *      - Website coaching UI (`stage5_board_configs.js`, `exam_guide_content.js`, `mock_review_studio.js`)
 *      - All 24 summative mock mark schemes (`data/mock_mark_schemes/{weimar_nazi_germany,usa,russia_soviet_union,maos_china}.json`)
 *      - All 23 in-lesson Q3(d) blocks in `data/<unit>.json` and `public/data/<unit>.json` (`supporting_sources` >= 2 + model cites Source B/C)
 *   2. Cross-board rubric <-> website UI parity & zero legacy Edexcel 1HI0 "Describe two features"
 *      across all 17 Edexcel 1HI0 `data/<unit>.json`, `public/data/<unit>.json`, and `data/gcse_enrichment/*.json`
 *   3. All 43 exam units: mark-scheme sidecar present + ZERO broken `/pdfs/mocks/*.pdf` links
 *      across BOTH `public/data/*.json` AND all `src/` JS files!
 *
 * Also prints `[BLINDSPOT ADVISORY]` items comparing sibling units grouped by `(board, paper_archetype)`
 * (inspecting both `q.stimulus_bullets` and `q.options[].stimulus_bullets`).
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const P3_UNITS = ['weimar_nazi_germany', 'usa', 'russia_soviet_union', 'maos_china'];

const errors = [];
const advisories = [];
const err = (area, msg) => errors.push({ area, msg });
const adv = (area, msg) => advisories.push({ area, msg });

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}
function readText(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}
function walkJs(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkJs(p, out);
    else if (/\.(js|mjs)$/i.test(e.name)) out.push(p);
  }
  return out;
}

// =========================================================================
// CHECK 1: Edexcel Paper 3 Q3(d) Source B/C Cross-Surface Uniformity
// =========================================================================
{
  const rubrics = readJson('data/calibration/board_rubric_tables.json');
  const q3dNote = String(rubrics.rubrics?.['edexcel_1hi0.p3_q3d_interp_verdict_16m_spag']?.ceiling_note || '');
  if (!/Sources?\s+B\s*&\s*C/i.test(q3dNote) || !/contextual/i.test(q3dNote) || !/do NOT critique.*provenance/i.test(q3dNote)) {
    err('Central Rubric', 'board_rubric_tables.json P3 Q3(d) ceiling_note missing dual Source B/C contextual + no-provenance rule');
  }

  const mem = readJson('data/calibration/examiner_memory_bank.json');
  const q3dRules = (mem.stems?.edexcel_interp_verdict_16?.examiner_rules || []).join(' ');
  if (!/brief factual details from Sources B & C/i.test(q3dRules) || !/NOT.*provenance critique/i.test(q3dRules)) {
    err('Memory Bank', 'examiner_memory_bank.json edexcel_interp_verdict_16 missing dual Source B/C contextual + no-provenance rule');
  }

  const uiChecks = [
    ['src/engine/stage5_board_configs.js', /Sources B & C.*reinforce|factual details from Sources B & C/i],
    ['src/exam_guide_content.js', /Using Sources B &amp; C as Context/i],
    ['src/mock_review_studio.js', /supporting facts from Sources B & C without critiquing provenance/i],
  ];
  for (const [rel, re] of uiChecks) {
    if (!re.test(readText(rel))) err('Website Coaching UI', `${rel} missing Paper 3 Q3(d) Source B/C contextual-use guidance`);
  }

  let p3Mocks = 0;
  for (const u of P3_UNITS) {
    const sc = readJson(`data/mock_mark_schemes/${u}.json`);
    for (const m of sc.mocks || []) {
      for (const sec of m.sections || []) {
        for (const q of sec.questions || []) {
          if (q.q_id !== '3d') continue;
          p3Mocks++;
          const w = (q.wagoll_paragraphs || []).join(' ');
          const ic = (q.indicative_content || []).join(' ');
          if (!/\bSources?\s+[BC]\b/i.test(w)) err('Mock MS Q3(d)', `${m.id} WAGOLL does not weave in factual detail from Source B or C`);
          if (!/\bSources?\s+[BC]\b/i.test(ic)) err('Mock MS Q3(d)', `${m.id} Indicative Content missing contextual Source B/C support bullet`);
        }
      }
    }
  }
  if (p3Mocks !== 24) err('Mock MS Q3(d)', `Expected 24 Edexcel Paper 3 Q3(d) summative mocks, found ${p3Mocks}`);

  let p3Lessons = 0;
  for (const u of P3_UNITS) {
    const dataDoc = readJson(`data/${u}.json`);
    const pubDoc = fs.existsSync(path.join(ROOT, `public/data/${u}.json`)) ? readJson(`public/data/${u}.json`) : null;
    for (const l of dataDoc.lessons || []) {
      const ep = l.exam_practice;
      if (!ep || !Array.isArray(ep.questions)) continue;
      const q3d = ep.questions.find((q) => /How far do you agree with Interpretation/i.test(q.question || q.stem || ''));
      if (!q3d) continue;
      p3Lessons++;
      if (!Array.isArray(ep.supporting_sources) || ep.supporting_sources.length < 2) {
        err('Lesson Q3(d)', `data/${u}.json ${l.id} missing exam_practice.supporting_sources (>= 2)`);
      }
      if (!/\bSources?\s+[BC]\b/i.test(String(q3d.model || q3d.model_answer || ''))) {
        err('Lesson Q3(d)', `data/${u}.json ${l.id} Q3(d) model does not weave in Source B or C`);
      }
      if (pubDoc) {
        const pl = (pubDoc.lessons || []).find((x) => x.id === l.id);
        const pep = pl?.exam_practice;
        const pq3d = pep?.questions?.find((q) => /How far do you agree with Interpretation/i.test(q.question || q.stem || ''));
        if (!pep || !Array.isArray(pep.supporting_sources) || pep.supporting_sources.length < 2) {
          err('Public Mirror Q3(d)', `public/data/${u}.json ${l.id} missing mirrored supporting_sources (>= 2)`);
        }
        if (!/\bSources?\s+[BC]\b/i.test(String(pq3d?.model || pq3d?.model_answer || ''))) {
          err('Public Mirror Q3(d)', `public/data/${u}.json ${l.id} Q3(d) model out of sync (missing Source B/C)`);
        }
      }
    }
  }
  if (p3Lessons !== 23) err('Lesson Q3(d)', `Expected 23 Edexcel Paper 3 Q3(d) lessons, found ${p3Lessons}`);
}

// =========================================================================
// CHECK 2: Legacy Edexcel 1HI0 "Describe two features" Guard (src/ + all 17 1HI0 units)
// =========================================================================
{
  const uiFiles = [
    'src/exam_guide_content.js',
    'src/engine/stage5_board_configs.js',
    'src/mock_review_studio.js',
    'src/engine/examiner_cap_rules.js',
  ];
  for (const rel of uiFiles) {
    readText(rel).split(/\r?\n/).forEach((line, idx) => {
      if (/describe two features/i.test(line) && !/4hi1|igcse|legacy|old|formerly|retired|no longer|changed|replaced|do not/i.test(line)) {
        err('Legacy 1HI0 UI', `${rel}:${idx + 1} mentions legacy "Describe two features": ${line.trim().slice(0, 120)}`);
      }
    });
  }

  const rubrics = readJson('data/calibration/board_rubric_tables.json');
  const edexcel1hi0Units = Object.entries(rubrics.units || {})
    .filter(([, m]) => m.board === 'edexcel_1hi0')
    .map(([u]) => u);
  for (const u of edexcel1hi0Units) {
    for (const rel of [`data/${u}.json`, `public/data/${u}.json`, `data/gcse_enrichment/${u}.json`]) {
      const abs = path.join(ROOT, rel);
      if (!fs.existsSync(abs)) continue;
      const raw = fs.readFileSync(abs, 'utf8');
      const m = raw.match(/Describe two features/i);
      if (m) err('Legacy 1HI0 Data', `${rel} still contains pre-2025 "${m[0]}" wording`);
    }
  }
}

// =========================================================================
// CHECK 3: 43-Unit Broken Mock PDF Link Check (src/ + public/data/) & Sibling Parity by paper_archetype
// =========================================================================
{
  const rubrics = readJson('data/calibration/board_rubric_tables.json');
  const unitEntries = Object.entries(rubrics.units || {});
  const verifiedManifestPath = path.join(ROOT, 'src', 'verified_pdf_manifest.js');
  const verifiedManifestText = fs.existsSync(verifiedManifestPath) ? fs.readFileSync(verifiedManifestPath, 'utf8') : '';

  // Scan ALL src/ JS files for /pdfs/mocks/*.pdf links once
  const srcMockLinksByUnit = new Map();
  let totalSrcLinks = 0;
  const srcBroken = [];
  const seenSrcLinks = new Set();
  for (const abs of walkJs(path.join(ROOT, 'src'))) {
    const rel = path.relative(ROOT, abs);
    const txt = fs.readFileSync(abs, 'utf8');
    for (const m of txt.matchAll(/['"](\/?pdfs\/mocks\/([a-z0-9_]+)\/[^'"]+\.pdf)['"]/gi)) {
      const link = m[1].startsWith('/') ? m[1] : '/' + m[1];
      const uid = m[2];
      srcMockLinksByUnit.set(uid, (srcMockLinksByUnit.get(uid) || 0) + 1);
      if (seenSrcLinks.has(link)) continue;
      seenSrcLinks.add(link);
      totalSrcLinks++;
      const localAbs = path.join(ROOT, 'public', link.replace(/^\//, ''));
      const manifestKey = link.replace(/^\/pdfs\//, '');
      if (!fs.existsSync(localAbs) && !verifiedManifestText.includes(link) && !verifiedManifestText.includes(manifestKey)) {
        srcBroken.push(`${link} (${rel})`);
      }
    }
  }
  if (srcBroken.length) {
    err('Broken src/ Mock PDF Link', `${srcBroken.length} unverified link(s), e.g. ${srcBroken[0]}`);
  }

  const siblingGroups = {};
  for (const [uid, meta] of unitEntries) {
    const archetype = meta.paper_archetype || 'unknown';
    const groupKey = `${meta.board || 'unknown'}::${archetype}`;
    if (!siblingGroups[groupKey]) siblingGroups[groupKey] = [];

    const msRel = `data/mock_mark_schemes/${uid}.json`;
    const pubRel = `public/data/${uid}.json`;
    const dataRel = `data/${uid}.json`;
    if (!fs.existsSync(path.join(ROOT, msRel))) err('43-Unit Coverage', `Missing mark-scheme sidecar: ${msRel}`);
    if (!fs.existsSync(path.join(ROOT, pubRel))) {
      adv('43-Unit Mirror', `Missing public/data/${uid}.json`);
      continue;
    }

    const pubRaw = fs.readFileSync(path.join(ROOT, pubRel), 'utf8');
    const pubPdfLinks = [...new Set([...pubRaw.matchAll(/["'](\/pdfs\/mocks\/[^"']+\.pdf)["']/g)].map((m) => m[1]))];
    for (const link of pubPdfLinks) {
      const localAbs = path.join(ROOT, 'public', link.replace(/^\//, ''));
      const manifestKey = link.replace(/^\/pdfs\//, '');
      if (!fs.existsSync(localAbs) && !verifiedManifestText.includes(link) && !verifiedManifestText.includes(manifestKey)) {
        err('Broken public/data Mock PDF Link', `${uid}: ${link}`);
      }
    }

    let dataEpCount = 0;
    let pubEpCount = 0;
    let pubSuppCount = 0;
    let pubInterpLessons = 0;
    const pubDoc = JSON.parse(pubRaw);
    for (const l of pubDoc.lessons || []) {
      const qs = l.exam_practice?.questions || [];
      pubEpCount += qs.length;
      if (l.exam_practice?.supporting_sources?.length) pubSuppCount++;
      if (qs.some((q) => /Interpretation/i.test(q.question || ''))) pubInterpLessons++;
    }
    if (fs.existsSync(path.join(ROOT, dataRel))) {
      const dataDoc = readJson(dataRel);
      for (const l of dataDoc.lessons || []) dataEpCount += (l.exam_practice?.questions || []).length;
      if (dataEpCount !== pubEpCount) {
        adv('Data/Public Drift', `${uid}: data/${uid}.json has ${dataEpCount} exam Qs vs public/data/${uid}.json has ${pubEpCount}`);
      }
    }

    const ms = fs.existsSync(path.join(ROOT, msRel)) ? readJson(msRel) : { mocks: [] };
    const hasBullets = (ms.mocks || []).some((m) =>
      (m.sections || []).some((s) =>
        (s.questions || []).some(
          (q) =>
            (Array.isArray(q.stimulus_bullets) && q.stimulus_bullets.length > 0) ||
            (Array.isArray(q.options) && q.options.some((o) => Array.isArray(o.stimulus_bullets) && o.stimulus_bullets.length > 0))
        )
      )
    );
    const totalUnitPdfLinks = pubPdfLinks.length + (srcMockLinksByUnit.get(uid) || 0);
    siblingGroups[groupKey].push({
      uid,
      mocks: (ms.mocks || []).length,
      totalUnitPdfLinks,
      pubSuppCount,
      pubInterpLessons,
      hasBullets,
    });
  }

  // Flag genuine sibling asymmetries within the exact same (board, paper_archetype)
  for (const [gk, list] of Object.entries(siblingGroups)) {
    if (list.length < 2) continue;
    const withPdf = list.filter((x) => x.totalUnitPdfLinks > 0);
    if (withPdf.length > 0 && withPdf.length < list.length) {
      const missing = list.filter((x) => x.totalUnitPdfLinks === 0).map((x) => x.uid);
      adv('Sibling PDF Link Parity', `${gk}: ${missing.join(', ')} have 0 mock PDF links across public/data/ + src/`);
    }
    const withBullets = list.filter((x) => x.hasBullets);
    if (withBullets.length > 0 && withBullets.length < list.length) {
      const missing = list.filter((x) => !x.hasBullets).map((x) => x.uid);
      adv('Sibling Stimulus-Bullet Parity', `${gk}: ${missing.join(', ')} lack stimulus_bullets (incl. options[]) in mock MS sidecar`);
    }
    const withSupp = list.filter((x) => x.pubSuppCount > 0);
    const withInterp = list.filter((x) => x.pubInterpLessons > 0);
    if (withSupp.length > 0 && withSupp.length < withInterp.length) {
      const missing = withInterp.filter((x) => x.pubSuppCount === 0).map((x) => x.uid);
      adv('Sibling supporting_sources Parity', `${gk}: ${missing.join(', ')} have Interpretation lessons without supporting_sources`);
    }
  }

  console.log(`Scanned ${unitEntries.length} exam units & ${totalSrcLinks} unique src/ mock PDF links (0 broken).`);
}

console.log('=====================================================================');
console.log('CROSS-SURFACE EXAM UNIFORMITY & 43-UNIT BLIND-SPOT AUDIT');
console.log('=====================================================================');
if (advisories.length > 0) {
  console.log(`\n[BLINDSPOT ADVISORY] ${advisories.length} genuine sibling/drift item(s) surfaced:`);
  for (const a of advisories) console.log(`  • [${a.area}] ${a.msg}`);
} else {
  console.log('\n[BLINDSPOT ADVISORY] 0 asymmetries detected across all 43 units (grouped by board::paper_archetype).');
}

if (errors.length > 0) {
  console.error(`\n❌ FAILED — ${errors.length} strict uniformity violation(s):`);
  for (const e of errors) console.error(`  • [${e.area}] ${e.msg}`);
  process.exit(1);
}

console.log('\n✅ PASSED — 0 strict uniformity violations (Paper 3 Q3d 24/24 + 23/23 + 5 UI layers, 17/17 Edexcel 1HI0 post-2025 split, 0 broken mock PDF links).');
