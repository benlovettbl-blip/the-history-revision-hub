#!/usr/bin/env node
/**
 * scripts/audit_exam_question_spec_lock.cjs
 *
 * Outward Exam-Question Specification Word-Lock Gate.
 *
 * Ensures that 100% of GCSE / KS4 exam question STEMS across:
 *   1. `data/<unit_id>.json` (`lesson.exam_practice`)
 *   2. `src/engine/mock_exam_bank_*.js`
 *   3. `data/raw_mocks/<unit_id>/*.html` and `public/units/<unit_id>/*mock*.html` / `*notebook*.html`
 *   4. `scripts/<unit_id>_workbook_master_data.cjs`
 *
 * draw their topic phrasing strictly from the unit's official specification JSON
 * (`public/data/specifications/<spec>.json`) — catching non-spec named laws, battles,
 * treaties, individuals, or exact calendar-day trivia placed directly into stems.
 *
 * Usage:
 *   node scripts/audit_exam_question_spec_lock.cjs [unit_id] [--strict]
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(ROOT, 'data', 'specifications', 'spec_unit_registry.json');
const SPECS_DIR = path.join(ROOT, 'public', 'data', 'specifications');

const COMMON_STOPWORDS = new Set([
  'describe', 'one', 'two', 'feature', 'features', 'explain', 'why', 'how', 'far',
  'agree', 'answer', 'main', 'reason', 'reasons', 'years', 'year', 'period', 'during',
  'between', 'early', 'late', 'later', 'england', 'english', 'britain', 'british',
  'germany', 'german', 'soviet', 'union', 'america', 'american', 'russia', 'russian',
  'people', 'society', 'impact', 'effect', 'effects', 'consequence', 'consequences',
  'importance', 'narrative', 'account', 'analysing', 'analyse', 'key', 'events',
  'following', 'study', 'source', 'sources', 'interpretation', 'interpretations',
  'useful', 'enquiry', 'into', 'give', 'things', 'infer', 'from', 'about', 'difference',
  'different', 'similar', 'views', 'suggest', 'follow', 'more', 'ways', 'way', 'change',
  'changed', 'changes', 'continuity', 'most', 'important', 'significant', 'significance',
  'problem', 'problems', 'challenge', 'challenges', 'threat', 'threats', 'success',
  'limited', 'role', 'actions', 'attempt', 'attempts', 'attempted', 'policy', 'policies',
  'attitudes', 'towards', 'increase', 'increased', 'growth', 'development', 'relations',
  'rivalry', 'outbreak', 'war', 'defeat', 'victory', 'failure', 'failed', 'became',
  'become', 'faced', 'took', 'place', 'created', 'serious', 'posed', 'only', 'part',
  'parts', 'these', 'their', 'what', 'which', 'were', 'this', 'that', 'with', 'under',
  'over', 'after', 'before', 'against', 'within', 'across', 'through', 'because',
  'using', 'your', 'knowledge', 'context', 'marks', 'mark', 'write', 'they', 'spag',
  'question', 'either', 'both', 'than', 'convincing', 'assess', 'compare', 'affected',
  'lives', 'groups', 'complete', 'detail', 'statement', 'there', 'settled', 'settling',
  'greater', 'less', 'effective', 'successful', 'successfully', 'difficult', 'caused',
  'resistance', 'opposition', 'support', 'forced', 'led', 'trigger', 'triggered',
  'prompting', 'divided', 'divisions', 'home', 'abroad', 'north', 'south', 'east', 'west',
  'queen', 'king', 'monarch', 'government', 'parliament', 'virgin', 'europe', 'european',
  'catholic', 'protestant', 'puritan', 'spanish', 'french', 'scottish', 'dutch',
  'economic', 'social', 'political', 'religious', 'military', 'cultural', 'financial', 'fear',
  'discuss', 'ordinary', 'germans', 'belgian', 'extract', 'allied', 'jewish',
  'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december',
]);

const OCR_STOPWORDS = new Set([
  'name', 'state', 'identify', 'outline', 'evaluate', 'compare',
  'using', 'what', 'passage', 'passages', 'river', 'great', 'macedonians', 'alexandria',
]);

const EXACT_DAY_RX = /\b(?:\d{1,2}(?:st|nd|rd|th)?(?:\s*[-–]\s*\d{1,2})?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?)\b/i;
const BANNED_EDITORIAL_MOTIVE_RX = /\bplaced\s+such\s+(?:high|great)\s+importance\b/i;
const EDITORIAL_INTENSIFIER_RX = /\b(such\s+(?:high|great|deep|strong|bitter|a\s+severe)|so\s+(?:bitterly|deeply|strongly|heavily|greatly|fiercely|dramatically)|dramatically|catastrophically|enormously|hugely|tremendously)\b/i;
const CLUNKY_DOUBLE_NOUN_RX = /\b(?:events\s+and\s+nature|nature\s+and\s+events|causes\s+and\s+nature|nature\s+and\s+causes)\s+of\b/i;

function decodeHtml(str) {
  return String(str || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripStimulusSuffix(stem) {
  return decodeHtml(stem)
    .replace(/You\s+may\s+use\s+the\s+following[\s\S]*$/i, '')
    .replace(/You\s+must\s+also\s+use\s+information\s+of\s+your\s+own\.?[\s\S]*$/i, '')
    .replace(/Complete\s+all\s+four\s+parts\s*:[\s\S]*$/i, '')
    .trim();
}

function loadSpecText(specFile) {
  const spec = JSON.parse(fs.readFileSync(path.join(SPECS_DIR, specFile), 'utf8'));
  const parts = [];
  if (/OCR/i.test(spec.examBoard || '')) {
    if (spec.paper) parts.push(spec.paper);
    if (spec.paperType) parts.push(spec.paperType);
  }
  for (const ct of spec.consistentThemes || []) {
    parts.push(ct);
  }
  if (spec.prescribedSources) {
    for (const s of spec.prescribedSources.literary || []) parts.push(s);
    for (const s of spec.prescribedSources.archaeological || []) parts.push(s);
  }
  for (const he of spec.historicEnvironmentYears || []) {
    parts.push(he.title || '');
  }
  for (const sec of spec.sections || []) {
    parts.push(sec.title || '');
    for (const t of sec.topics || []) {
      parts.push(t.title || '');
      for (const p of t.points || []) parts.push(p);
      for (const ps of t.prescribedSetSources || []) parts.push(ps);
    }
  }
  return parts.join(' \n ').toLowerCase();
}

function loadMockBanks() {
  const dir = path.join(ROOT, 'src', 'engine');
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith('mock_exam_bank_') && f.endsWith('.js') && f !== 'mock_exam_bank_data.js');
  const combined = {};
  for (const f of files) {
    let code = fs.readFileSync(path.join(dir, f), 'utf8');
    const exports = [];
    code = code.replace(/export\s+const\s+(\w+)/g, (_, n) => {
      exports.push(n);
      return `const ${n}`;
    });
    code = code.replace(/export\s+function\s+(\w+)/g, 'function $1');
    code = code.replace(/export\s+default\s+/g, 'const __DEFAULT__ = ');
    code = code.replace(/^\s*import\s+.*?;?\s*$/gm, '');
    const ret = exports.length ? `{ ${exports.join(', ')} }` : '__DEFAULT__';
    try {
      const mod = new Function(`${code}; return ${ret};`)();
      for (const val of Object.values(mod)) {
        if (val && typeof val === 'object') Object.assign(combined, val);
      }
    } catch (_) {
      // Ignore lazy loaders without static map
    }
  }
  return combined;
}

function extractHtmlMockQuestions(filePath) {
  const html = fs.readFileSync(filePath, 'utf8');
  const clean = decodeHtml(html.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, ''));
  const matches = clean.match(/(?:(?:\([a-b]\)\s*)?Describe\s+(?:one|two)\s+(?:features?\s+of|(?:problems|features|ways|reasons|differences)\s+(?:faced|of|in|between|why|which|caused))[^.?]{5,200}[.?]|Explain\s+why[^.?]{5,180}[.?]|['‘“][^'’”]{10,200}['’”]\s*How\s+far\s+do\s+you\s+agree\??[^.?]{0,60}[.?]?|How\s+far\s+do\s+you\s+agree\s+with\s+this\s+statement\??[^.?]{0,80}[.?]?|How\s+convincing\s+is\s+Interpretation[^.?]{5,180}[.?]|Write\s+an?\s+(?:narrative\s+)?account\s+(?:of|analysing|analyzing|explaining)\b[^.?]{5,220}[.?]|Explain\s+(?:one|two)\s+(?:consequence|way|effect)[^.?]{5,180}[.?]|What\s+impression\s+does\s+the\s+author\s+give[^.?]{5,180}[.?]|Are\s+you\s+surprised\s+by\s+Source\s+[A-G][^.?]{5,180}[.?]|Why\s+was\s+this\s+source\s+published[^.?]{5,180}[.?]|How\s+does\s+Interpretation\s+B\s+differ\s+from\s+Interpretation\s+A[^.?]{5,220}[.?]|Why\s+might\s+the\s+authors?\s+of\s+Interpretations\s+A\s+and\s+B\s+have\s+a\s+different\s+interpretation[^.?]{5,220}[.?]|Which\s+interpretation\s+gives\s+the\s+more\s+convincing\s+opinion[^.?]{5,220}[.?]|Explain\s+what\s+the\s+two\s+interpretations\s+show[^.?]{5,220}[.?]|In\s+what\s+ways\s+(?:were|was|did)\b[^.?]{5,220}[.?]|Which\s+of\s+the\s+following\s+(?:was|had)\b[^?]{5,320}\?|Source\s+[A-E]\s+(?:supports|opposes|criticises|suggests|shows|reveals)\b[^.?]{5,220}[.?]|How\s+useful\s+(?:is|are)\s+Sources?\s+[A-G](?:\s+and\s+[A-G])?\s+to\s+a\s+historian\s+studying\b[^.?]{5,220}[.?])/gi) || [];
  return matches.filter((m) => {
    const t = m.trim();
    if (/^Explain why\.?$/i.test(t)) return false;
    if (/^explain\s+why\s+they\s+differ\s+using\s+provenance\b/i.test(t)) return false;
    return true;
  });
}

function checkStem(stemRaw, specText, isSourceInference, options = {}) {
  const stem = stripStimulusSuffix(stemRaw);
  const issues = [];
  // Skip checking source author/location on Paper 1/3 Q1 Source Inference stems
  const checkText = isSourceInference
    ? stem.replace(/\bfrom\s+Source\s+[A-E]\s*\([^)]*\)\s*about\b/gi, 'about')
    : stem;

  const caps = checkText.replace(/['’]s\b/g, '').match(/\b[A-Z][a-zA-Z0-9-]{3,}\b/g) || [];
  const missing = [];
  for (const w of caps) {
    const wl = w.toLowerCase();
    if (COMMON_STOPWORDS.has(wl)) continue;
    if (options.isOcr && OCR_STOPWORDS.has(wl)) continue;
    if (!specText.includes(wl)) missing.push(w);
  }
  if (missing.length > 0) {
    issues.push(`non-spec terms [${[...new Set(missing)].join(', ')}]`);
  }
  if (!isSourceInference && EXACT_DAY_RX.test(stem)) {
    const m = stem.match(EXACT_DAY_RX);
    if (!specText.includes(m[0].toLowerCase())) {
      issues.push(`exact calendar-day date [${m[0]}]`);
    }
  }
  if (/\bexplain\s+why\b/i.test(stem)) {
    if (BANNED_EDITORIAL_MOTIVE_RX.test(stem)) {
      const m = stem.match(BANNED_EDITORIAL_MOTIVE_RX);
      issues.push(`banned motive-stem intensifier [${m[0]}]`);
    } else if (EDITORIAL_INTENSIFIER_RX.test(stem)) {
      const m = stem.match(EDITORIAL_INTENSIFIER_RX);
      const msg = `editorial intensifier [${m[0]}]`;
      if (options.stemStrict) {
        issues.push(msg);
      } else if (Array.isArray(options.warnings)) {
        options.warnings.push(`${msg} :: ${stem}`);
      }
    }
  }
  if (!isSourceInference && CLUNKY_DOUBLE_NOUN_RX.test(stem)) {
    const m = stem.match(CLUNKY_DOUBLE_NOUN_RX);
    const msg = `clunky double-noun phrasing [${m[0]}]`;
    if (options.stemStrict) {
      issues.push(msg);
    } else if (Array.isArray(options.warnings)) {
      options.warnings.push(`${msg} :: ${stem}`);
    }
  }
  return issues;
}

function auditUnit(unitId, reg, mockBanks, options = {}) {
  const specText = loadSpecText(reg.specFile);
  const isOcr = /OCR/i.test(reg.examBoard || '');
  const findings = [];
  const warnings = [];
  const stemOpts = { isOcr, stemStrict: !!options.stemStrict, warnings };

  // 1. data/<unit_id>.json exam_practice
  const dataPath = path.join(ROOT, 'data', `${unitId}.json`);
  if (fs.existsSync(dataPath)) {
    const d = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    for (const l of d.lessons || []) {
      const qs = Array.isArray(l.exam_practice) ? l.exam_practice : l.exam_practice?.questions || [];
      for (const q of qs) {
        const stem = q.question || q.prompt || q.questionText || '';
        const isInfer = /\binfer\b/i.test(stem) || String(q.type || '').includes('infer');
        const issues = checkStem(stem, specText, isInfer, stemOpts);
        if (issues.length) {
          findings.push({ source: `data/${unitId}.json [${l.id}]`, issues, stem: stripStimulusSuffix(stem) });
        }
      }
    }
  }

  // 2. mock_exam_bank_*.js
  const unitBank = mockBanks[unitId];
  if (unitBank && typeof unitBank === 'object') {
    for (const [lid, qs] of Object.entries(unitBank)) {
      if (!Array.isArray(qs)) continue;
      for (const q of qs) {
        const stem = q.questionText || q.question || '';
        const isInfer = /\binfer\b/i.test(stem) || String(q.type || '').includes('infer');
        const issues = checkStem(stem, specText, isInfer, stemOpts);
        if (issues.length) {
          findings.push({ source: `mock_exam_bank [${lid}]`, issues, stem: stripStimulusSuffix(stem) });
        }
      }
    }
  }

  // 3. data/raw_mocks/<unit_id>/*.html & public/units/<unit_id>/*mock*.html / *notebook*.html
  const htmlPaths = [];
  const rawDir = path.join(ROOT, 'data', 'raw_mocks', unitId);
  if (fs.existsSync(rawDir)) {
    for (const f of fs.readdirSync(rawDir)) {
      if (f.endsWith('.html')) htmlPaths.push(path.join(rawDir, f));
    }
  }
  const pubUnitDir = path.join(ROOT, 'public', 'units', unitId);
  if (fs.existsSync(pubUnitDir)) {
    for (const f of fs.readdirSync(pubUnitDir)) {
      if (f.endsWith('.html') && /(?:mock|notebook)/i.test(f) && !/mark_?scheme/i.test(f)) {
        htmlPaths.push(path.join(pubUnitDir, f));
      }
    }
  }
  for (const hp of htmlPaths) {
    for (const stem of extractHtmlMockQuestions(hp)) {
      const issues = checkStem(stem, specText, false, stemOpts);
      if (issues.length) {
        findings.push({
          source: path.relative(ROOT, hp).replace(/\\/g, '/'),
          issues,
          stem: stripStimulusSuffix(stem),
        });
      }
    }
  }

  // 4. scripts/<unit_id>_workbook_master_data.cjs
  const wbScript = path.join(ROOT, 'scripts', `${unitId}_workbook_master_data.cjs`);
  if (fs.existsSync(wbScript)) {
    const txt = fs.readFileSync(wbScript, 'utf8');
    const rx = /\bstem\s*:\s*(['"`])([\s\S]*?)\1/g;
    let m;
    while ((m = rx.exec(txt)) !== null) {
      const stem = m[2];
      const issues = checkStem(stem, specText, /\binfer\b/i.test(stem), stemOpts);
      if (issues.length) {
        findings.push({
          source: `scripts/${unitId}_workbook_master_data.cjs`,
          issues,
          stem: stripStimulusSuffix(stem),
        });
      }
    }
  }

  return { findings, warnings };
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const stemStrict = args.includes('--stem-strict');
  const unitArg = args.find((a) => !a.startsWith('--'));
  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')).units;
  const mockBanks = loadMockBanks();

  const targetUnits = unitArg
    ? [unitArg].filter((u) => registry[u])
    : Object.keys(registry).filter((u) => !registry[u].futureOption);

  if (targetUnits.length === 0) {
    console.log(`ℹ️ Unit "${unitArg || ''}" is not an exam-spec unit; skipping exam-question spec-lock.`);
    process.exit(0);
  }

  let totalFindings = 0;
  for (const uid of targetUnits) {
    const { findings, warnings } = auditUnit(uid, registry[uid], mockBanks, { stemStrict });
    totalFindings += findings.length;
    if (findings.length === 0) {
      console.log(`✅ ${uid} [${registry[uid].code}] — 0 off-spec exam question stems`);
    } else {
      console.log(`⚠️  ${uid} [${registry[uid].code}] — ${findings.length} off-spec exam question stem(s):`);
      findings.forEach((f) => {
        console.log(`   - (${f.source}) ${f.issues.join(' + ')} :: ${f.stem}`);
      });
    }
    if (warnings.length > 0) {
      console.log(`   ℹ️  ${warnings.length} advisory editorial-intensifier stem warning(s) (re-run with --stem-strict to hard-fail):`);
      warnings.forEach((w) => console.log(`      • ${w}`));
    }
  }

  if (strict && totalFindings > 0) {
    console.error(`\n❌ Exam-Question Spec-Lock Gate FAILED (${totalFindings} off-spec stem(s)).`);
    process.exit(1);
  }
}

main();
