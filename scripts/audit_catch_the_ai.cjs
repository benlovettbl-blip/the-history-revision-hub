#!/usr/bin/env node
/**
 * Audit & Auto-Wire "Catch the AI" Cases (`public/data/catch_the_ai_cases.json`)
 *
 * 1. Verifies every `sourceUids` and `validSourceUids` entry exists in
 *    `public/data/cross_archive_index.json` (catching any deleted/re-lettered sources).
 * 2. Auto-generates `src/data/catch_the_ai_lesson_map.js` exporting
 *    `CATCH_THE_AI_LESSON_MAP` and `CATCH_THE_AI_UNIT_IDS`.
 * 3. Runs Closed-Dossier Grounding & Metadata Linter against the exact source fields
 *    rendered to pupils by `src/catch_the_ai_modal.js`.
 *
 * Usage:
 *   node scripts/audit_catch_the_ai.cjs [optional_unit_id] [--grounding] [--strict-grounding] [--json-report <path>]
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(ROOT, 'public', 'data', 'cross_archive_index.json');
const CASES_PATH = path.join(ROOT, 'public', 'data', 'catch_the_ai_cases.json');
const MAP_OUT_PATH = path.join(ROOT, 'src', 'data', 'catch_the_ai_lesson_map.js');

// Parse CLI args cleanly while keeping positional `unitId` backwards-compatible
const argv = process.argv.slice(2);
let filterUnit = '';
let showGrounding = false;
let strictGrounding = false;
let jsonReportPath = '';

for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === '--grounding') {
    showGrounding = true;
  } else if (arg === '--strict-grounding') {
    showGrounding = true;
    strictGrounding = true;
  } else if (arg === '--json-report') {
    jsonReportPath = argv[i + 1] || '';
    i++;
  } else if (!arg.startsWith('--') && !filterUnit) {
    filterUnit = arg;
  }
}

if (!fs.existsSync(INDEX_PATH) || !fs.existsSync(CASES_PATH)) {
  console.log('ℹ️  Cross-Archive index or Catch the AI cases file missing — skipping audit.');
  process.exit(0);
}

const idx = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
const casesData = JSON.parse(fs.readFileSync(CASES_PATH, 'utf8'));
const validUids = new Set((idx.sources || []).map((s) => s.uid));

const unitJsonCache = new Map();
function loadUnitJson(unitId) {
  if (!unitId) return null;
  if (unitJsonCache.has(unitId)) return unitJsonCache.get(unitId);
  const unitPath = path.join(ROOT, 'public', 'data', `${unitId}.json`);
  if (!fs.existsSync(unitPath)) {
    unitJsonCache.set(unitId, null);
    return null;
  }
  const parsed = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
  unitJsonCache.set(unitId, parsed);
  return parsed;
}

// Mirrors `findSourceInUnitData` and `resolveCaseSources` in `src/catch_the_ai_modal.js`
function resolveDossierSource(uid) {
  const [uId, liStr, ltr] = String(uid).split('::');
  const unitData = loadUnitJson(uId);
  if (!unitData || !Array.isArray(unitData.lessons)) return null;
  const lesson = unitData.lessons[Number(liStr)];
  if (!lesson) return null;
  const upper = String(ltr || '').toUpperCase();
  const sources = Array.isArray(lesson.sources) ? lesson.sources : [];
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

  let match = sources.find(
    (s) =>
      (s.letter && String(s.letter).toUpperCase() === upper) ||
      (s.title && new RegExp(`^(?:Set\\s+)?Source\\s+${upper}\\b`, 'i').test(s.title)),
  );
  if (!match) {
    const idxPos = letters.indexOf(upper);
    if (idxPos >= 0 && sources[idxPos]) match = sources[idxPos];
  }
  if (!match) return null;

  const rawTitle = match.title || `Source ${upper}`;
  const cleanTitle = rawTitle.replace(/^(?:Set\s+)?Source\s+[A-G]\s*[:\-–—]?\s*/i, '').trim() || rawTitle;
  const pp = match.perspective_pair;
  const ppText = pp
    ? [
        pp.framing_note,
        pp.side_a?.actor_badge,
        pp.side_a?.title,
        pp.side_a?.date,
        pp.side_a?.text,
        pp.side_a?.provenance,
        pp.side_b?.actor_badge,
        pp.side_b?.title,
        pp.side_b?.date,
        pp.side_b?.text,
        pp.side_b?.provenance,
      ]
        .filter(Boolean)
        .join(' ')
    : '';
  const baseText = match.text || match.content || match.quote || match.extract || '';
  const combinedText = [baseText, ppText].filter(Boolean).join(' ').trim();
  return {
    uid,
    unitId: uId,
    lessonIndex: Number(liStr),
    letter: upper,
    title: cleanTitle,
    text: combinedText,
    caption: match.caption || match.image_caption || match.context || '',
    rawCaption: match.caption || match.image_caption || '',
    citation: match.citation || match.provenance || '',
    image: match.image || match.image_url || '',
  };
}

const ARCHIVE_PATTERNS = [
  { key: 'bnf', label: 'Bibliothèque nationale / Agence Rol', re: /biblioth[eè]que nationale|agence rol/i },
  { key: 'loc', label: 'Library of Congress', re: /library of congress/i },
  { key: 'iwm', label: 'Imperial War Museum', re: /imperial war museum/i },
  { key: 'tna', label: 'National Archives', re: /national archives/i },
  { key: 'wikimedia', label: 'Wikimedia', re: /wikimedia/i },
  { key: 'bundesarchiv', label: 'Bundesarchiv', re: /bundesarchiv/i },
];

function detectArchives(str) {
  const s = String(str || '');
  return ARCHIVE_PATTERNS.filter((p) => p.re.test(s)).map((p) => p.key);
}

function extractYears(str) {
  const matches = String(str || '').match(/\b(?:1\d{3}|20[0-2]\d)\b/g);
  return matches ? Array.from(new Set(matches)) : [];
}

const errors = [];
const groundingWarnings = [];
const lessonMap = {};
const unitIdsSet = new Set();

for (const c of casesData.cases || []) {
  if (c.unitId) unitIdsSet.add(c.unitId);
  const shouldAudit = !filterUnit || c.unitId === filterUnit;

  const lessonIndices = new Set([Number(c.lessonIndex)]);
  const dossierByUid = new Map();

  for (const uid of c.sourceUids || []) {
    const parts = String(uid).split('::');
    if (parts[0] === c.unitId && parts[1] !== undefined) {
      lessonIndices.add(Number(parts[1]));
    }
    if (shouldAudit && !validUids.has(uid)) {
      errors.push(`[${c.id}] Missing source UID "${uid}" (deleted or re-lettered in ${c.unitId})`);
    }
    if (shouldAudit) {
      const resolved = resolveDossierSource(uid);
      if (resolved) {
        dossierByUid.set(uid, resolved);
        if (!resolved.text && !resolved.caption && !resolved.image) {
          groundingWarnings.push({
            code: 'EMPTY_DOSSIER_SOURCE',
            caseId: c.id,
            unitId: c.unitId,
            sentenceId: null,
            sourceUid: uid,
            message: `Source "${uid}" renders empty (no text, caption, or image).`,
          });
        }
        // Check caption vs citation archive clash
        const capArchives = detectArchives(resolved.caption);
        const citArchives = detectArchives(resolved.citation);
        if (
          capArchives.length > 0 &&
          citArchives.length > 0 &&
          !capArchives.some((a) => citArchives.includes(a))
        ) {
          groundingWarnings.push({
            code: 'CAPTION_CITATION_ARCHIVE_CLASH',
            caseId: c.id,
            unitId: c.unitId,
            sentenceId: null,
            sourceUid: uid,
            message: `Archive mismatch on ${uid}: caption cites [${capArchives.join(', ')}] while citation cites [${citArchives.join(', ')}].`,
          });
        }
        // Check title (YYYY) vs genuine caption date conflict (ignore `context` fallback & secondary reference/publication years)
        const titleYearMatch = resolved.title.match(/\((1\d{3}|20[0-2]\d)\)/);
        if (titleYearMatch && resolved.rawCaption) {
          const titleYear = titleYearMatch[1];
          const capWithoutPubRef = resolved.rawCaption
            .replace(/\bpublished in(?: his)?\s+(?:1\d{3}|20[0-2]\d)\b/gi, '')
            .replace(/\bnewly signed\s+(?:1\d{3}|20[0-2]\d)\b/gi, '')
            .replace(/\bdescribing\b[^.)]{0,120}?\b(?:1\d{3}|20[0-2]\d)\b/gi, '');
          const capYears = extractYears(capWithoutPubRef);
          if (capYears.length === 1 && capYears[0] !== titleYear) {
            groundingWarnings.push({
              code: 'CAPTION_CITATION_ARCHIVE_CLASH',
              caseId: c.id,
              unitId: c.unitId,
              sentenceId: null,
              sourceUid: uid,
              message: `Year mismatch on ${uid}: title states (${titleYear}) while caption states (${capYears[0]}).`,
            });
          }
        }
      }
    }
  }

  for (const s of c.sentences || []) {
    for (const uid of s.validSourceUids || []) {
      if (shouldAudit && !validUids.has(uid)) {
        errors.push(`[${c.id}/${s.id}] Missing validSourceUid "${uid}"`);
      }
      if (shouldAudit && !(c.sourceUids || []).includes(uid)) {
        errors.push(`[${c.id}/${s.id}] validSourceUid "${uid}" is not listed in case.sourceUids`);
      }
    }

    if (!shouldAudit) continue;

    const targetUids =
      Array.isArray(s.validSourceUids) && s.validSourceUids.length > 0
        ? s.validSourceUids
        : c.sourceUids || [];
    const citedSources = targetUids
      .map((uid) => dossierByUid.get(uid) || resolveDossierSource(uid))
      .filter(Boolean);

    const renderedDossierText = citedSources
      .map((src) => [src.title, src.text, src.caption, src.citation].filter(Boolean).join(' '))
      .join(' ');
    const dossierYears = new Set(extractYears(renderedDossierText));
    const claimYears = new Set(extractYears(s.text));
    const feedbackYears = extractYears(`${s.historianNote || ''} ${s.correctedSentence || ''}`);
    const ungroundedYears = feedbackYears.filter(
      (yr) => !dossierYears.has(yr) && !claimYears.has(yr),
    );
    if (ungroundedYears.length > 0) {
      groundingWarnings.push({
        code: 'UNGROUNDED_YEAR',
        caseId: c.id,
        unitId: c.unitId,
        sentenceId: s.id,
        sourceUid: targetUids.join(', '),
        years: ungroundedYears,
        message: `Feedback cites year(s) [${ungroundedYears.join(', ')}] absent from cited dossier card(s) and claim text.`,
      });
    }

    if (citedSources.length > 0 && citedSources.every((src) => !src.text)) {
      const noteLen = (s.historianNote || '').length;
      if (noteLen > 180) {
        groundingWarnings.push({
          code: 'VISUAL_ONLY_LONG_FEEDBACK',
          caseId: c.id,
          unitId: c.unitId,
          sentenceId: s.id,
          sourceUid: targetUids.join(', '),
          noteLength: noteLen,
          message: `Visual-only cited source(s) paired with long historianNote (${noteLen} chars > 180).`,
        });
      }
    }

    if (
      s.expectedTag === 'missing_voice' &&
      Array.isArray(s.acceptedTags) &&
      s.acceptedTags.includes('fact_slip')
    ) {
      groundingWarnings.push({
        code: 'MISSING_VOICE_FACT_SLIP_OVERLAP',
        caseId: c.id,
        unitId: c.unitId,
        sentenceId: s.id,
        sourceUid: targetUids.join(', '),
        message: `expectedTag is "missing_voice" while acceptedTags includes "fact_slip".`,
      });
    }
  }

  for (const li of lessonIndices) {
    if (!Number.isNaN(li)) {
      lessonMap[`${c.unitId}::${li}`] = {
        id: c.id,
        label: `Evidence Audit: ${c.title}`,
      };
    }
  }
}

if (errors.length > 0) {
  console.error(`\n❌ Catch the AI Integrity Gate FAILED (${errors.length} broken source link(s)):`);
  errors.forEach((e) => console.error(`   - ${e}`));
  console.error('   Fix the sourceUids in public/data/catch_the_ai_cases.json before publishing.\n');
  process.exit(1);
}

const unitIds = Array.from(unitIdsSet).sort();
const bannerJs = `// AUTO-GENERATED by scripts/audit_catch_the_ai.cjs — DO NOT HAND-EDIT
export const CATCH_THE_AI_UNIT_IDS = ${JSON.stringify(unitIds, null, 2)};

export const CATCH_THE_AI_LESSON_MAP = ${JSON.stringify(lessonMap, null, 2)};
`;
fs.writeFileSync(MAP_OUT_PATH, bannerJs, 'utf8');

console.log(
  `✅ Catch the AI Integrity Gate PASSED: ${(casesData.cases || []).length} cases across ${unitIds.length} units (` +
    `${Object.keys(lessonMap).length} lesson banners synced to src/data/catch_the_ai_lesson_map.js).`,
);

if (filterUnit && !filterUnit.startsWith('ks2_') && filterUnit !== 'trip_ypres') {
  const unitCaseCount = (casesData.cases || []).filter((c) => c.unitId === filterUnit).length;
  if (unitCaseCount === 0) {
    console.warn(
      `⚠️  [UNIT PARITY REMINDER] "${filterUnit}" currently has 0 Catch the AI cases in public/data/catch_the_ai_cases.json!\n` +
        `   Before marking "${filterUnit}" complete, author 2–4 verified cases.`,
    );
  }
} else if (!filterUnit && idx.units) {
  const uncovered = Object.keys(idx.units).filter(
    (u) => !u.startsWith('ks2_') && u !== 'trip_ypres' && !unitIdsSet.has(u),
  );
  if (uncovered.length > 0) {
    console.log(`ℹ️  Remaining queued units for Catch the AI (${uncovered.length}): ${uncovered.join(', ')}`);
  }
}

const byCode = {};
for (const w of groundingWarnings) {
  byCode[w.code] = (byCode[w.code] || 0) + 1;
}

if (jsonReportPath) {
  const resolvedOut = path.resolve(jsonReportPath);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
  fs.writeFileSync(
    resolvedOut,
    JSON.stringify(
      {
        filterUnit: filterUnit || null,
        totalWarnings: groundingWarnings.length,
        countsByCode: byCode,
        warnings: groundingWarnings,
      },
      null,
      2,
    ),
    'utf8',
  );
  console.log(`📝 Wrote JSON grounding report to ${resolvedOut}`);
}

if (showGrounding) {
  console.log(
    `\n🔍 Closed-Dossier Grounding & Metadata Scan (${groundingWarnings.length} warning(s)):`,
  );
  if (groundingWarnings.length === 0) {
    console.log('   ✅ 0 grounding or metadata warnings!');
  } else {
    console.log(`   Breakdown: ${JSON.stringify(byCode)}`);
    for (const w of groundingWarnings) {
      const loc = w.sentenceId ? `${w.caseId}/${w.sentenceId}` : `${w.caseId} [${w.sourceUid}]`;
      console.log(`   - [${w.code}] ${loc} (${w.unitId}): ${w.message}`);
    }
  }
  if (strictGrounding && groundingWarnings.length > 0) {
    console.error(`\n❌ Strict grounding gate failed (${groundingWarnings.length} warning(s)).`);
    process.exit(1);
  }
} else {
  console.log(
    `ℹ️  Closed-Dossier Grounding Scan: ${groundingWarnings.length} warnings (run with --grounding for details)`,
  );
}
