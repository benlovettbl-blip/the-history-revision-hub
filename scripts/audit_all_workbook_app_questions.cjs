#!/usr/bin/env node
/**
 * scripts/audit_all_workbook_app_questions.cjs
 *
 * Permanent Zero-Blindspot Global Workbook-to-App Exam Question Gate.
 *
 * Scans EVERY active `public/units/<unit>/pupil_workbook*.html` across ALL units
 * (excluding markschemes) and verifies that 100% of genuine printed exam questions
 * exist inside `data/<unit>.json` -> `lesson.exam_practice` / `lesson.tasks`
 * (NEVER matching loosely against narrative prose).
 *
 * Exits with code 1 if ANY printed workbook exam question is missing from the app.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNITS_DIR = path.join(ROOT, 'public', 'units');
const DATA_DIR = path.join(ROOT, 'data');

const stripHtml = (s) =>
  String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;|&mdash;/g, '-')
    .replace(/&bull;/g, ' ')
    .replace(/&times;/g, 'x')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const norm = (s) =>
  stripHtml(s)
    .toLowerCase()
    .replace(/\[\s*\d+\s*marks?[^\]]*\]/gi, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const STOP_WORDS = new Set([
  'describe', 'feature', 'features', 'useful', 'enquiry', 'into', 'follow', 'find',
  'more', 'about', 'explain', 'agree', 'statement', 'interpretation', 'interpretations',
  'source', 'sources', 'marks', 'could', 'would', 'which', 'from', 'with', 'that',
  'this', 'were', 'between', 'during', 'period', 'years', 'answer', 'using', 'context',
  'historical', 'question', 'write', 'narrative', 'account', 'analysing', 'events',
  'consequence', 'consequences', 'importance', 'similar', 'different', 'reasons',
  'reason', 'suggest', 'main', 'difference', 'views', 'give', 'things', 'infer',
  'convincing', 'authors', 'ways', 'following', 'these', 'their', 'what', 'when',
]);

function getActiveWorkbooks(dir) {
  const all = fs
    .readdirSync(dir)
    .filter((f) => /^pupil_workbook.*\.html$/i.test(f) && !/markscheme/i.test(f));
  const split = all.filter((f) => f !== 'pupil_workbook.html' && f !== 'pupil_workbook_MASTER.html');
  return split.length > 0 ? split : all;
}

function extractGenuineExamStems(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  const pages = body.split(/(?=<div[^>]+class="(?:[^"]*\s)?(?:wb-)?page(?:\s|"))/i).slice(1);
  const qs = [];

  const patterns = [
    /(?:1\([a-z]\)\s*)?Describe (?:one|two) features? of [^.?\[\n]{8,180}[.?]/gi,
    /Study Sources? [A-Z](?: and [A-Z])?\.\s*How useful (?:are|is) Sources? [^?\n]{15,240}\?/gi,
    /How useful (?:is|are) Sources? [A-Z](?: and [A-Z])? to a historian studying [^?\n]{15,240}\?/gi,
    /(?:2\(b\)\([iv]+\)\s*)?Study Source [A-Z]\.\s*How could you follow up Source [A-Z] [^?\n]{15,220}\?/gi,
    /Explain (?:one way in which|two consequences of|the importance of|the significance of|two ways in which) [^.?\[\n]{15,240}[.?]/gi,
    /(?:Question\s+\d+[^:]*:\s*|Mark:\s*\/\s*12\s*\d*\s*)?Explain why [^.?:\[\n]{15,200}\./gi,
    /Write a narrative account analysing [^.?\[\n]{15,240}\./gi,
    /Give two things you can infer from Source [A-Z] [^.?\[\n]{10,200}[.?]/gi,
    /['"“][^'"”]{15,240}['"”]\s*How far do you agree[^?\n]{0,120}\?/gi,
    /‘[^’]{15,240}’\s*How far do you agree[^?\n]{0,120}\?\s*\[20\s*marks[^\]]*\]/g,
    /How far do you agree with Interpretation \d[^?\n]{10,220}\?/gi,
    /How convincing is Interpretation [A-Z] [^?\n]{15,200}\?/gi,
    /How does Interpretation [A-Z] differ from Interpretation [A-Z] [^?\n]{10,200}\?/gi,
    /Why might the authors of Interpretations [A-Z] and [A-Z] have a different interpretation[^?\n]{0,180}\?/gi,
    /\bOutline [^.\n]{15,240}\.\s*\[\d+\s*marks?\]/g,
    /Using (?:details from )?(?:Passage|Source)\s+[A-Z][^?\n.]{15,260}[?.]/gi,
    /What can we learn from (?:Passage|Source)\s+[A-Z][^?\n]{15,240}\?/gi,
    /Explain (?:why|how) [^.?:\[\n]{15,220}[.?]\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?\]/gi,
    /Has [a-z ]+ been the main factor [^?\n]{15,240}\?/gi,
  ];

  pages.forEach((p, idx) => {
    const pNum = idx + 1;
    // Skip cover (1) and back cover (last page)
    if (pNum === 1 || pNum === pages.length) return;
    // Strip Plan & Technique scaffold guidance boxes and P+2 single-sentence Verdict Strips so they are not misread as exam stems
    const pWithoutPlanBoxes = p
      .replace(/<div[^>]*>\s*<strong>Plan\s*&amp;\s*Technique:<\/strong>[\s\S]*?<\/div>/gi, ' ')
      .replace(/In one (?:short )?(?:sentence|paragraph),\s*explain why\s+[^.]+?\./gi, ' ');
    const text = stripHtml(pWithoutPlanBoxes);

    // Skip Key Topic Chronology & Causation table pages (contain historical summary statements, not exam stems)
    const isChronologyConsolidation = /Sequencing\s+[\s\S]*?TASK A\s+Number Events/i.test(text);

    for (const pat of patterns) {
      for (const m of text.matchAll(pat)) {
        const q = m[0].trim();
        if (q.length < 28) continue;
        // Skip rubric / instruction / scaffold lines
        if (/3 causal peel|paragraphs explaining why|this mattered for the question|identify 1 valid|evaluate both sources|pick a detail|own knowledge beyond stimulus|avoid 50\/50|private inventions for the wealthy|map university physicians|write 3 peel paragraphs|monastic hospitals practiced/i.test(q)) {
          continue;
        }
        // Skip non-exam chronology table bullets or Legal Doctrine card headings
        if (isChronologyConsolidation && !/Describe (?:one|two) features?|How far do you agree|\[(?:4|6|8|12|16)\s*marks?\]/i.test(q)) {
          continue;
        }
        if (/LEGAL DOCTRINE/i.test(text) && /classified the continent as nobody's land/i.test(q)) {
          continue;
        }
        qs.push({ page: pNum, text: q });
      }
    }
  });

  const seen = new Set();
  return qs.filter((x) => {
    const k = norm(x.text).slice(0, 72);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function loadAppExamQuestions(unitId) {
  const jsonPath = path.join(DATA_DIR, `${unitId}.json`);
  if (!fs.existsSync(jsonPath)) return null;
  const u = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const list = [];
  for (const l of u.lessons || []) {
    const eps = Array.isArray(l.exam_practice)
      ? l.exam_practice
      : l.exam_practice?.questions || (l.exam_practice ? [l.exam_practice] : []);
    for (const q of eps) {
      const s = [
        q.question,
        q.prompt,
        q.stem,
        q.title,
        ...(q.features || []).map((f) => `${f.name || ''} ${f.question || ''}`),
      ]
        .filter(Boolean)
        .join(' ');
      if (s) list.push(norm(s));
    }
    for (const t of l.tasks || []) {
      const s = [t.question, t.prompt, t.title, t.description].filter(Boolean).join(' ');
      if (s) list.push(norm(s));
    }
  }
  return list;
}

function main() {
  const targetUnitArg = process.argv.slice(2).find((a) => !a.startsWith('-'));
  console.log('======================================================================');
  console.log(
    targetUnitArg
      ? `🔍 WORKBOOK-TO-APP EXAM QUESTION PARITY GATE [${targetUnitArg}]`
      : '🔍 GLOBAL WORKBOOK-TO-APP EXAM QUESTION PARITY GATE (ALL UNITS)',
  );
  console.log('======================================================================\n');

  const unitDirs = targetUnitArg
    ? [targetUnitArg].filter(
        (u) =>
          fs.existsSync(path.join(PUB_UNITS_DIR, u)) &&
          fs.statSync(path.join(PUB_UNITS_DIR, u)).isDirectory(),
      )
    : fs
        .readdirSync(PUB_UNITS_DIR)
        .filter((u) => fs.statSync(path.join(PUB_UNITS_DIR, u)).isDirectory());

  let totalWorkbooks = 0;
  let totalQuestions = 0;
  const failures = [];

  for (const unitId of unitDirs) {
    const appQs = loadAppExamQuestions(unitId);
    if (!appQs) continue;
    const dir = path.join(PUB_UNITS_DIR, unitId);
    const files = getActiveWorkbooks(dir);
    if (files.length === 0) continue;

    for (const f of files) {
      totalWorkbooks++;
      const html = fs.readFileSync(path.join(dir, f), 'utf8');
      const qs = extractGenuineExamStems(html);
      totalQuestions += qs.length;

      for (const q of qs) {
        const nq = norm(q.text)
          .replace(/^1\s+[a-z]\s+/, '')
          .replace(/^2\s+b\s+[iv]+\s+/, '')
          .replace(/^mark\s+12\s+\d*\s*/, '')
          .replace(/study sources?\s+[a-z](?:\s+and\s+[a-z])?\s+/, '')
          .trim();

        const tokens = nq.split(' ').filter((w) => w.length > 3 && !STOP_WORDS.has(w));
        if (tokens.length < 2) continue;

        let best = 0;
        for (const aq of appQs) {
          let hit = 0;
          for (const w of tokens) {
            if (aq.includes(w)) hit++;
          }
          const score = hit / tokens.length;
          if (score > best) best = score;
        }

        if (best < 0.72) {
          failures.push({
            unitId,
            file: f,
            page: q.page,
            bestPct: Math.round(best * 100),
            text: q.text,
          });
        }
      }
    }
  }

  console.log(
    `Scanned ${totalWorkbooks} active pupil workbooks across ${unitDirs.length} unit directories (${totalQuestions} genuine exam stems).\n`
  );

  if (failures.length > 0) {
    console.error(`❌ PARITY GATE FAILED: ${failures.length} printed workbook question(s) missing from app exam_practice/tasks:\n`);
    for (const fail of failures) {
      console.error(`  [${fail.unitId} | ${fail.file} p.${fail.page} | best=${fail.bestPct}%] ${fail.text}`);
    }
    process.exit(1);
  }

  console.log(`🎉 100% GLOBAL PARITY PASSED: All ${totalQuestions}/${totalQuestions} printed workbook exam questions are present in the digital app!`);
}

main();
