/**
 * scripts/audit_writeup_grounding.cjs
 *
 * Automated Single-Source-of-Truth & Pedagogical Grounding Audit for
 * Right-Hand Write-Ups & Exam Practice Word Banks across KS2, KS3, and GCSE.
 *
 * Enforces 3 invariants:
 *   1. Zero Future-Lesson Spoilers: A word-bank chip on Lesson N must NEVER rely on
 *      content taught only in later Lessons (N+1..M).
 *   2. Zero Orphaned Split-Lesson / Untaught Chips: Every word-bank chip on Lesson N
 *      must either appear in Lesson N's own corpus (narrative blocks, sources, vocab,
 *      or visible task stimulus/interpretations) OR be a genuine synoptic callback
 *      taught in Lessons 1..(N-1) AND actively used in that question's model answer.
 *   3. Printed Workbook Parity (when pupil_workbook.html exists for KS3 units):
 *      Verifies that canonical extended-writing questions in `data/<unitId>.json`
 *      appear inside the compiled `units/<unitId>/pupil_workbook.html` (catching stale
 *      hardcoded workbook compilers).
 *
 * Usage:
 *   node scripts/audit_writeup_grounding.cjs                  # Scan all units (report mode)
 *   node scripts/audit_writeup_grounding.cjs <unit_id>        # Scan one unit (report mode)
 *   node scripts/audit_writeup_grounding.cjs <unit_id> --strict  # Exit 1 if any drift found
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');

const STOPWORDS = new Set([
  'from', 'with', 'that', 'this', 'into', 'over', 'under', 'their', 'them', 'were',
  'been', 'have', 'about', 'during', 'after', 'before', 'first', 'second', 'third',
  'policy', 'speech', 'treaty', 'crisis', 'laws', 'years', 'period', 'system',
  'act', 'war', 'world', 'great', 'british', 'britain', 'empire', 'government',
  'state', 'people', 'power', 'group', 'movement', 'support', 'opposition',
  'impact', 'change', 'changes', 'continuity', 'causes', 'consequences', 'events',
  'between', 'against', 'through', 'across', 'within', 'modern', 'traditional',
  'view', 'historians', 'debate', 'interpretation', 'interpretations', 'source',
  'sources', 'evidence', 'example', 'factor', 'factors', 'role', 'importance',
]);

function stripHtml(str) {
  return String(str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&bull;/gi, ' ')
    .replace(/&ldquo;|&rdquo;|&#8220;|&#8221;/gi, '"')
    .replace(/&lsquo;|&rsquo;|&#8216;|&#8217;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeForMatch(str) {
  return stripHtml(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function extractDistinctiveTokens(chip) {
  const withoutParens = String(chip || '').replace(/\([^)]*\)/g, ' ');
  const norm = normalizeForMatch(withoutParens);
  const tokens = norm
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w) && !/^\d+$/.test(w));
  if (tokens.length > 0) return tokens;
  // Fallback: include parenthetical or shorter tokens if main phrase was all stopwords/acronyms
  return normalizeForMatch(chip)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

function matchesCorpus(tokens, corpus) {
  if (!tokens || tokens.length === 0) return true;
  return tokens.some((tok) => {
    if (corpus.includes(tok)) return true;
    // Allow simple plural/singular stem match (e.g. U-boats / U-boat)
    if (tok.length >= 5 && tok.endsWith('s') && corpus.includes(tok.slice(0, -1))) return true;
    // Allow simple stem match (e.g. industrial / industrialisation, conform / conformity)
    if (tok.length >= 6 && corpus.includes(tok.slice(0, tok.length - 2))) return true;
    return false;
  });
}

function buildLessonCorpus(lesson) {
  const parts = [];
  (lesson.narrative_blocks || []).forEach((b) => {
    parts.push(b.heading || '', b.theme || '', b.title || '', b.text || '', b.content || '', b.caption || '');
  });
  (lesson.sources || []).forEach((s) => {
    parts.push(
      s.title || '',
      s.text || '',
      s.content || '',
      s.context || '',
      s.source_context || '',
      s.caption || '',
      s.provenance || '',
      s.citation || '',
    );
    if (s.perspective_pair) {
      parts.push(JSON.stringify(s.perspective_pair));
    }
  });
  (lesson.vocab || lesson.vocabulary || []).forEach((v) => {
    if (typeof v === 'string') parts.push(v);
    else if (v) parts.push(v.term || '', v.word || '', v.definition || '', v.def || '');
  });
  (lesson.key_figures || lesson.key_individuals || []).forEach((kf) => {
    parts.push(kf.name || '', kf.role || '', kf.bio || '', kf.summary || '');
  });
  return normalizeForMatch(parts.join(' '));
}

function extractTaskStimulusAndModel(item, lesson) {
  const stimParts = [];
  if (item.question) stimParts.push(item.question);
  if (Array.isArray(item.stimulus)) stimParts.push(item.stimulus.join(' '));
  else if (typeof item.stimulus === 'string') stimParts.push(item.stimulus);
  if (item.stimulus_text) stimParts.push(item.stimulus_text);
  if (item.source_text) stimParts.push(item.source_text);
  if (item.extract) stimParts.push(item.extract);
  if (item.interpretation_1) stimParts.push(JSON.stringify(item.interpretation_1));
  if (item.interpretation_2) stimParts.push(JSON.stringify(item.interpretation_2));
  if (item.interpretations) stimParts.push(JSON.stringify(item.interpretations));
  if (item.sources) stimParts.push(JSON.stringify(item.sources));
  // Also include lesson-level interpretations if present
  if (lesson.interpretations) stimParts.push(JSON.stringify(lesson.interpretations));
  if (lesson.exam_practice && lesson.exam_practice.interpretations) {
    stimParts.push(JSON.stringify(lesson.exam_practice.interpretations));
  }
  if (lesson.exam_practice && lesson.exam_practice.sources) {
    stimParts.push(JSON.stringify(lesson.exam_practice.sources));
  }

  const modelParts = [
    item.model_answer || '',
    item.model || '',
    item.model_tiers ? JSON.stringify(item.model_tiers) : '',
  ];

  return {
    stimCorpus: normalizeForMatch(stimParts.join(' ')),
    modelCorpus: normalizeForMatch(modelParts.join(' ')),
  };
}

function auditUnit(unitId) {
  const jsonPath = path.join(DATA_DIR, `${unitId}.json`);
  if (!fs.existsSync(jsonPath)) return null;
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  } catch {
    return null;
  }
  const unit = raw.data || raw;
  if (!Array.isArray(unit.lessons)) return null;

  const lessonCorpora = unit.lessons.map((l) => buildLessonCorpus(l));
  const issues = [];
  let checkedBanks = 0;

  unit.lessons.forEach((lesson, lIdx) => {
    const currentCorpus = lessonCorpora[lIdx];
    const priorCorpus = lessonCorpora.slice(0, lIdx).join(' ');
    const futureCorpus = lessonCorpora.slice(lIdx + 1).join(' ');

    const candidates = [];
    (lesson.tasks || []).forEach((t, ti) => {
      const wb = (t.scaffolding && (t.scaffolding.word_bank || t.scaffolding.vocab_bank)) || t.word_bank || [];
      if (Array.isArray(wb) && wb.length > 0) {
        candidates.push({ label: `task[${ti}]`, q: t.question || t.title || '', wb, raw: t });
      }
    });
    const epQs =
      (lesson.exam_practice && lesson.exam_practice.questions) ||
      (Array.isArray(lesson.exam_practice) ? lesson.exam_practice : []);
    epQs.forEach((q, qi) => {
      const sc = q.scaffolding || {};
      const wb = sc.vocab_bank || sc.word_bank || q.vocab_bank || q.word_bank || [];
      if (Array.isArray(wb) && wb.length > 0) {
        candidates.push({ label: `exam_practice[${qi}]`, q: q.question || '', wb, raw: q });
      }
    });
    if (lesson.extended && Array.isArray(lesson.extended.word_bank) && lesson.extended.word_bank.length > 0) {
      candidates.push({
        label: 'extended',
        q: lesson.extended.question || '',
        wb: lesson.extended.word_bank,
        raw: lesson.extended,
      });
    }

    for (const c of candidates) {
      checkedBanks++;
      const { stimCorpus, modelCorpus } = extractTaskStimulusAndModel(c.raw, lesson);
      const localCorpus = `${currentCorpus} ${stimCorpus}`;
      const badChips = [];

      for (const entry of c.wb) {
        const chip = typeof entry === 'string' ? entry : entry?.term || entry?.word || '';
        if (!chip) continue;
        const tokens = extractDistinctiveTokens(chip);
        if (matchesCorpus(tokens, localCorpus)) continue;

        // Check if it is a genuine synoptic callback (taught in Lessons 1..N-1 AND used in model answer)
        if (lIdx > 0 && matchesCorpus(tokens, priorCorpus) && matchesCorpus(tokens, modelCorpus)) {
          continue;
        }

        const reason =
          lIdx > 0 && matchesCorpus(tokens, priorCorpus) && !matchesCorpus(tokens, modelCorpus)
            ? 'split-lesson leftover (in prior lesson, unused in model)'
            : matchesCorpus(tokens, futureCorpus)
              ? 'future-lesson spoiler (only taught in later lesson)'
              : 'untaught term (absent from lesson prose & sources)';

        badChips.push({ chip, reason });
      }

      if (badChips.length > 0) {
        issues.push({
          type: 'WORD_BANK_DRIFT',
          lessonNum: lIdx + 1,
          lessonTitle: lesson.title || lesson.id || `Lesson ${lIdx + 1}`,
          where: c.label,
          question: c.q,
          badChips,
        });
      }
    }
  });

  // Check printed KS3 pupil_workbook.html parity if present (for lessons included in the printed booklet)
  const wbHtmlPath = path.join(ROOT_DIR, 'units', unitId, 'pupil_workbook.html');
  if (fs.existsSync(wbHtmlPath)) {
    const wbHtmlNorm = normalizeForMatch(fs.readFileSync(wbHtmlPath, 'utf8'));
    unit.lessons.forEach((lesson, lIdx) => {
      const lTitleNorm = normalizeForMatch(lesson.title || '');
      const titleProbe = lTitleNorm.slice(0, Math.min(28, lTitleNorm.length)).trim();
      const lessonInWorkbook =
        wbHtmlNorm.includes(`enquiry ${lIdx + 1}`) ||
        wbHtmlNorm.includes(`lesson ${lIdx + 1}`) ||
        (titleProbe.length >= 12 && wbHtmlNorm.includes(titleProbe));
      if (!lessonInWorkbook || /summative/i.test(lesson.title || '')) return;

      (lesson.tasks || []).forEach((t, ti) => {
        if (t.type !== 'extended_writing' || t.inWorkbook === false) return;
        const qClean = normalizeForMatch(String(t.question || '').replace(/\[\s*\d+\s*marks?\]/gi, ''));
        // Check a distinctive 35-char substring of the question stem
        const probe = qClean.slice(0, Math.min(48, qClean.length)).trim();
        if (probe.length >= 20 && !wbHtmlNorm.includes(probe)) {
          issues.push({
            type: 'WORKBOOK_HTML_MISMATCH',
            lessonNum: lIdx + 1,
            lessonTitle: lesson.title || lesson.id || `Lesson ${lIdx + 1}`,
            where: `task[${ti}]`,
            question: t.question,
            badChips: [{ chip: 'pupil_workbook.html', reason: 'compiled workbook HTML has stale/different question stem' }],
          });
        }
      });
    });

    // 4. Clean KS3 Print Extended Writing Guard (Zero Print Word Banks, Structure Strips, or Graphic-Mismatched Connectives)
    const CLEAN_PRINT_KS3_UNITS = new Set([
      'first_british_empire',
      'second_british_empire',
      'industrialisation_and_empire',
      'australia',
      'water_and_sanitation',
      'great_war',
      'cold_war',
      'post_war_britain',
    ]);
    if (CLEAN_PRINT_KS3_UNITS.has(unitId)) {
      const wbHtmlRaw = fs.readFileSync(wbHtmlPath, 'utf8');
      const pages = wbHtmlRaw.split(/<div class="page page-container\b/i).slice(1);
      pages.forEach((pgHtml, pIdx) => {
        if (!pgHtml.includes('recto-task-stem')) return;
        const pageNumMatch = pgHtml.match(/id="page-(\d+)"/i);
        const pageNum = pageNumMatch ? Number(pageNumMatch[1]) : pIdx + 1;
        const pageLabel = `Workbook Page ${pageNum}`;
        const giveaways = [
          [/Word Bank:/i, 'printed Word Bank:'],
          [/Grounded Key Terms:/i, 'printed Grounded Key Terms:'],
          [/PEEL PARAGRAPH 1:/i, 'printed PEEL PARAGRAPH 1: scaffold'],
          [/You May Use Stimulus Point/i, 'printed Stimulus Point scaffold'],
          [/class="wb-word-chip"/i, 'printed word chip (.wb-word-chip)'],
        ];
        const foundGiveaways = giveaways
          .filter(([rx]) => rx.test(pgHtml))
          .map(([, label]) => label);
        if (foundGiveaways.length > 0) {
          issues.push({
            type: 'PRINT_SCAFFOLD_GIVEAWAY',
            lessonNum: pageNum,
            lessonTitle: pageLabel,
            where: pageLabel,
            question: 'Extended Writing Recto should keep Word Banks & Structure Strips in the App, not print',
            badChips: foundGiveaways.map((g) => ({ chip: g, reason: 'print giveaway on clean Extended Writing Recto' })),
          });
        }
        const connBlock = (pgHtml.match(/class="kew-connectives">([\s\S]*?)<\/div>/i) || [])[1] || pgHtml;
        const badConnectives = [
          [/largest slice/i, 'Causal Pie connective ("largest slice") on essay page'],
          [/peak of my pyramid/i, 'Priority Pyramid connective ("peak of my pyramid") on essay page'],
          [/peaked most dangerously at stage/i, 'Living Graph connective ("peaked most dangerously at stage") on essay page'],
        ];
        const foundConn = badConnectives.filter(([rx]) => rx.test(connBlock)).map(([, msg]) => msg);
        if (foundConn.length > 0) {
          issues.push({
            type: 'CONNECTIVE_MISMATCH',
            lessonNum: pageNum,
            lessonTitle: pageLabel,
            where: pageLabel,
            question: 'Extended Writing Recto connectives must match essay type',
            badChips: foundConn.map((m) => ({ chip: 'Connectives bar', reason: m })),
          });
        }
      });
    }
  }

  return { unitId, checkedBanks, issues };
}

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const targetUnit = args.find((a) => !a.startsWith('-'));

const unitIds = targetUnit
  ? [targetUnit]
  : fs
      .readdirSync(DATA_DIR)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''))
      .sort();

console.log('=====================================================');
console.log('🧭 RIGHT-HAND WRITE-UP & WORD-BANK GROUNDING AUDIT');
console.log('=====================================================');

let totalBanks = 0;
let totalIssues = 0;

for (const uid of unitIds) {
  const res = auditUnit(uid);
  if (!res || (res.checkedBanks === 0 && res.issues.length === 0)) continue;
  totalBanks += res.checkedBanks;
  totalIssues += res.issues.length;

  if (res.issues.length === 0) {
    if (targetUnit) {
      console.log(`✅ [${uid}] 100% CLEAN (${res.checkedBanks} word banks grounded & workbook synced).`);
    }
  } else {
    console.log(`\n⚠️  [${uid}] ${res.issues.length} issue(s) across ${res.checkedBanks} word bank(s):`);
    for (const iss of res.issues) {
      console.log(`   • L${iss.lessonNum} (${iss.where}): ${iss.question}`);
      for (const bc of iss.badChips) {
        console.log(`       - "${bc.chip}" → ${bc.reason}`);
      }
    }
  }
}

console.log('\n=====================================================');
console.log(`📊 Scanned ${totalBanks} word banks | Issues flagged: ${totalIssues}`);
console.log('=====================================================');

if (strict && totalIssues > 0) {
  console.error('❌ STRICT WRITE-UP GROUNDING GATE FAILED.');
  process.exit(1);
}
