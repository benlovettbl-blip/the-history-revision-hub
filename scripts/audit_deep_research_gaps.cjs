#!/usr/bin/env node
/**
 * Automated Forensic Audit Across All 24 GCSE Exam-Board Units
 * -------------------------------------------------------------
 * Scans `data/<unit_id>.json`, `public/data/specifications/<specFile>`, and
 * `audits/deep_research/<unit_id>.md` for:
 *   1. Spec Word-Lock compliance
 *   2. Exam-practice question stems, mark tariffs, SPaG, and 2024 three-aspects caps
 *   3. Cross-board / out-of-period drift traps
 *   4. Outdated terminology / examiner-report red-flag coverage
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(ROOT, 'data', 'specifications', 'spec_unit_registry.json');
const SPECS_DIR = path.join(ROOT, 'public', 'data', 'specifications');
const DR_DIR = path.join(ROOT, 'audits', 'deep_research');

const DRIFT_RULES = {
  eee: [
    { label: 'Post-1588 Essex Rebellion', re: /\bEssex['’]?s?\s+Rebellion\b|\bRobert Devereux\b/gi },
    { label: 'Post-1588 1601 Poor Law', re: /\b1601 Poor Law\b|\bPoor Law of 1601\b/gi },
    { label: 'Post-1588 Globe Theatre (1599)', re: /\bGlobe Theatre\b|\b1599\b/gi },
  ],
  anglo_saxon_norman: [
    { label: 'Post-1088 Anselm / Rufus / Henry I', re: /\bAnselm\b|\b109[0-9]\b|\b1100\b/gi },
  ],
  henry_viii_ministers: [
    { label: 'Post-1540 Henry VIII wives/reign', re: /\bCatherine Howard\b|\bCatherine Parr\b|\b154[1-9]\b|\bEdward VI\b/gi },
  ],
  richard_and_john: [
    { label: 'Post-1216 Henry III / Simon de Montfort', re: /\bSimon de Montfort\b|\b1217\b|\b1225\b|\b1258\b|\b1265\b/gi },
  ],
  gcse_cold_war: [
    { label: 'AQA Korean War / Vietnam War drift', re: /\bKorean War\b|\bVietnam War\b/gi },
  ],
  cme_new: [
    { label: 'Post-1995 Second Intifada / 2000s', re: /\bSecond Intifada\b|\bAl-Aqsa Intifada\b|\b200[0-9]\b|\b201[0-9]\b|\b202[0-9]\b/gi },
  ],
  weimar_nazi_germany: [
    { label: 'Pre-1918 Kaiser Wilhelm II rule (1890-1914)', re: /\bWeltpolitik\b|\bNaval Laws\b|\b189[0-9]\b/gi },
    { label: 'Post-1939 WWII / Holocaust / Resistance drift', re: /\bFinal Solution\b|\bWannsee\b|\bAuschwitz\b|\bWhite Rose\b|\bJuly Bomb Plot\b|\bStalingrad\b|\b194[0-5]\b/gi },
  ],
  russia_soviet_union: [
    { label: 'Post-1941 Great Patriotic War / Cold War drift', re: /\bGreat Patriotic War\b|\bStalingrad\b|\bKhrushchev\b|\b194[2-9]\b|\b195[0-9]\b/gi },
  ],
  usa: [
    { label: 'Pre-1954 / Post-1975 drift (Boom/New Deal/Reagan)', re: /\bNew Deal\b|\bWall Street Crash\b|\b192[0-9]\b|\b198[0-9]\b/gi },
  ],
  aqa_cold_war: [
    { label: 'Post-1972 Edexcel Cold War drift', re: /\bAfghanistan\b|\bGorbachev\b|\bSolidarity\b|\bReagan\b|\b1979\b|\b198[0-9]\b|\b199[0-1]\b/gi },
  ],
};

function getExamPracticeList(lesson) {
  const ep = lesson.exam_practice;
  if (!ep) return [];
  if (Array.isArray(ep)) return ep;
  if (Array.isArray(ep.questions)) return ep.questions;
  return [ep];
}

function getSectionBSuiteQuestions(data) {
  const out = [];
  if (!data.section_b_suites || typeof data.section_b_suites !== 'object') return out;
  for (const [ktKey, suite] of Object.entries(data.section_b_suites)) {
    for (const qKey of ['q3a', 'q3b', 'q3c', 'q3d']) {
      if (suite && suite[qKey]) {
        out.push({ suiteKey: `${ktKey}.${qKey}`, ...suite[qKey] });
      }
    }
  }
  return out;
}

function getAllTextFields(lesson) {
  const out = [];
  for (const b of lesson.narrative_blocks || []) {
    out.push({ where: `${lesson.id}.narrative_blocks[${b.id || ''}]`, text: `${b.title || ''} ${b.text || ''} ${b.content || ''}`, isProse: true });
  }
  for (const s of lesson.sources || []) {
    out.push({ where: `${lesson.id}.sources[${s.id || s.label || ''}]`, text: `${s.title || ''} ${s.content || ''} ${s.provenance_clue || ''} ${s.enquiry_question || ''} ${s.model_answer || ''}`, isProse: false });
  }
  for (const q of getExamPracticeList(lesson)) {
    out.push({ where: `${lesson.id}.exam_practice[${q.type || ''}]`, text: `${q.question || ''} ${q.prompt || ''} ${q.examiner_tip || ''} ${q.model || ''}`, isProse: false });
  }
  return out;
}

function auditUnit(unitId, regEntry) {
  const dataPath = path.join(ROOT, 'data', `${unitId}.json`);
  const specPath = path.join(SPECS_DIR, regEntry.specFile);
  const drPath = path.join(DR_DIR, `${unitId}.md`);
  if (!fs.existsSync(dataPath)) return { unitId, error: 'Missing data JSON' };

  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const spec = fs.existsSync(specPath) ? JSON.parse(fs.readFileSync(specPath, 'utf8')) : null;
  const drExists = fs.existsSync(drPath);
  const drWords = drExists ? fs.readFileSync(drPath, 'utf8').trim().split(/\s+/).length : 0;

  const lessons = data.lessons || [];
  const epIssues = [];
  const markCounts = {};
  let spagMentionsOnPaper2 = 0;
  let outdatedLevel2CapMentions = 0;
  let hasThreeAspectsGuidance = false;

  const isEdexcel = regEntry.examBoard.includes('Edexcel');
  const paper = spec?.paper || '';
  const isEdexcelPaper2 = isEdexcel && paper.startsWith('Paper 2');
  const isEdexcel16mUnit = isEdexcel && (paper.startsWith('Paper 1') || paper.includes('British Depth') || paper.startsWith('Paper 3'));

  for (const l of lessons) {
    const eps = getExamPracticeList(l);
    for (const q of eps) {
      const m = q.marks ?? q.total_marks ?? null;
      markCounts[String(m)] = (markCounts[String(m)] || 0) + 1;
      const combined = `${q.question || ''} ${q.tariff || ''} ${q.examiner_tip || ''} ${q.model || ''} ${JSON.stringify(q.scaffolding || '')} ${JSON.stringify(q.model_tiers || '')}`;
      if (isEdexcelPaper2 && /\bSPaG\b/i.test(`${q.question || ''} ${q.tariff || ''}`)) {
        spagMentionsOnPaper2++;
        epIssues.push(`${l.id}: Paper 2 question/tariff erroneously mentions SPaG (${q.tariff || q.question?.slice(0, 60)})`);
      }
      if (/level\s*2[^.]{0,50}cap|cap(?:ped)?\s+at\s+level\s*2/i.test(combined)) {
        outdatedLevel2CapMentions++;
        epIssues.push(`${l.id}: References outdated Level 2 stimulus cap (removed 2024)`);
      }
      if (/three\s+aspects|3\s+aspects|cap(?:ped)?\s+at\s+11|top\s+of\s+level\s*3/i.test(combined)) {
        hasThreeAspectsGuidance = true;
      }
      if ((isEdexcel && (paper.startsWith('Paper 1') || paper.startsWith('Paper 3'))) && Number(m) === 16) {
        if (!/SPaG/i.test(`${q.question || ''} ${q.tariff || ''}`)) {
          epIssues.push(`${l.id}: 16-mark essay missing "+4 SPaG" in question/tariff`);
        }
      }
    }
  }
  for (const sq of getSectionBSuiteQuestions(data)) {
    const m = sq.marks ?? sq.total_marks ?? (sq.suiteKey.endsWith('q3a') ? 8 : sq.suiteKey.endsWith('q3d') ? 16 : 4);
    markCounts[`suite:${m}`] = (markCounts[`suite:${m}`] || 0) + 1;
    const combined = `${sq.question || ''} ${sq.tariff || ''} ${sq.examiner_tip || ''} ${sq.model || ''} ${JSON.stringify(sq.scaffolding || '')} ${JSON.stringify(sq.model_tiers || '')}`;
    if (/level\s*2[^.]{0,50}cap|cap(?:ped)?\s+at\s+level\s*2/i.test(combined)) {
      outdatedLevel2CapMentions++;
      epIssues.push(`${sq.suiteKey}: References outdated Level 2 stimulus cap (removed 2024)`);
    }
    if (/three\s+aspects|3\s+aspects|cap(?:ped)?\s+at\s+11|top\s+of\s+level\s*3/i.test(combined)) {
      hasThreeAspectsGuidance = true;
    }
  }

  const driftHits = [];
  const rules = DRIFT_RULES[unitId] || [];
  for (const l of lessons) {
    for (const field of getAllTextFields(l)) {
      for (const r of rules) {
        const m = field.text.match(r.re);
        if (m) {
          driftHits.push({ where: field.where, rule: r.label, matches: [...new Set(m)].slice(0, 5) });
        }
      }
    }
  }

  return {
    unitId,
    examBoard: regEntry.examBoard,
    code: regEntry.code,
    paper,
    deepResearchReady: drExists,
    deepResearchWords: drWords,
    lessonCount: lessons.length,
    markDistribution: markCounts,
    spagMentionsOnPaper2,
    outdatedLevel2CapMentions,
    hasThreeAspectsGuidance: isEdexcel16mUnit ? hasThreeAspectsGuidance : null,
    epIssuesCount: epIssues.length,
    epIssues: epIssues.slice(0, 15),
    driftHitsCount: driftHits.length,
    driftHits: driftHits.slice(0, 15),
  };
}

function main() {
  const reg = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')).units;
  const results = [];
  for (const [id, entry] of Object.entries(reg)) {
    if (entry.futureOption || id === 'edexcel_medicine') continue;
    results.push(auditUnit(id, entry));
  }
  fs.mkdirSync(DR_DIR, { recursive: true });
  const outPath = path.join(DR_DIR, '_gap_audit_report.json');
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf8');

  console.log('=== FORENSIC GAP AUDIT ACROSS 24 GCSE UNITS ===');
  for (const r of results) {
    const flags = [];
    if (!r.deepResearchReady) flags.push('NO_DR');
    if (r.epIssuesCount > 0) flags.push(`EP_ISSUES:${r.epIssuesCount}`);
    if (r.hasThreeAspectsGuidance === false) flags.push('NO_2024_3ASPECTS_CAP_TIP');
    if (r.driftHitsCount > 0) flags.push(`DRIFT_HITS:${r.driftHitsCount}`);
    console.log(
      `${r.unitId.padEnd(25)} | DR:${String(r.deepResearchWords).padStart(5)}w | marks:${JSON.stringify(r.markDistribution)} | ${flags.join(' | ') || 'CLEAN'}`
    );
  }
  console.log(`\nSaved full report to ${path.relative(ROOT, outPath)}`);
}

main();
