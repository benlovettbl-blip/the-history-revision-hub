#!/usr/bin/env node
/**
 * scripts/audit_gcse_stage5_written_tasks.cjs
 *
 * Read-only comprehensive GCSE Stage-5 Written Task Auditor across all 28 GCSE units
 * (`data/<unit_id>.json`) and `src/engine/mock_exam_bank_*.js`.
 *
 * Audits 6 dimensions:
 *   1. Schema & Engine Uniformity (Array vs Object, legacy lesson.tasks, renderer engine, field coverage)
 *   2. Board-Paper Tariff Legality & Stem-Mix Coverage (against examiner_memory_bank.json & official paper tariffs)
 *   3. Upgraded Outward Spec-Lock (Capitalised Proper Nouns + Lowercase Niche Phrases + Parenthetical Sub-Constraints)
 *   4. Authentic Board Command-Stem Phrasing Check
 *   5. Stimulus / Source Attachment Integrity
 *   6. Hardcoded Renderer Dependency Flag (missing explicit inWorkbook / workbook_badge)
 *
 * Outputs (without mutating any data/, src/, public/, or PDFs):
 *   - audits/gcse_stage5_written_task_audit_2026.json
 *   - audits/gcse_stage5_written_task_audit_2026.md
 *
 * Usage:
 *   node scripts/audit_gcse_stage5_written_tasks.cjs
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(ROOT, 'data', 'specifications', 'spec_unit_registry.json');
const SPECS_DIR = path.join(ROOT, 'public', 'data', 'specifications');
const OUT_JSON = path.join(ROOT, 'audits', 'gcse_stage5_written_task_audit_2026.json');
const OUT_MD = path.join(ROOT, 'audits', 'gcse_stage5_written_task_audit_2026.md');

// ---------------------------------------------------------------------------
// Text Normalization & Stopwords
// ---------------------------------------------------------------------------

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
    .replace(/\[\s*\d+(?:\s*\+\s*\d+\s*SPaG)?\s*marks?\s*\]/gi, '')
    .replace(/\(\s*\d+(?:\s*\+\s*\d+\s*SPaG)?\s*marks?\s*\)/gi, '')
    .trim();
}

function normSpace(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[-–—/]/g, ' ')
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CAP_STOPWORDS = new Set([
  'describe', 'one', 'two', 'three', 'four', 'feature', 'features', 'explain', 'why', 'how', 'far',
  'agree', 'answer', 'main', 'reason', 'reasons', 'years', 'year', 'period', 'during',
  'between', 'early', 'late', 'later', 'england', 'english', 'britain', 'british',
  'germany', 'german', 'soviet', 'union', 'america', 'american', 'russia', 'russian', 'china', 'chinese',
  'people', 'society', 'impact', 'effect', 'effects', 'consequence', 'consequences',
  'importance', 'narrative', 'account', 'analysing', 'analyzing', 'analyse', 'analyze', 'key', 'events',
  'following', 'study', 'source', 'sources', 'interpretation', 'interpretations', 'passage', 'passages',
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
  'economic', 'social', 'political', 'religious', 'military', 'cultural', 'financial',
  'name', 'state', 'identify', 'outline', 'evaluate', 'historian', 'studying', 'accurate',
  'supports', 'opposes', 'criticises', 'shows', 'reveals', 'does', 'might', 'authors',
  'have', 'opinion', 'provenance', 'ancient', 'modern', 'studied', 'bullet', 'points',
  'note', 'hint', 'focus', 'explain', 'please', 'must', 'also', 'could', 'would', 'should',
]);

// Generic English & exam-question glue words excluded from lowercase phrase extraction
const LOWER_GLUE = new Set([
  'the', 'a', 'an', 'of', 'in', 'on', 'at', 'to', 'for', 'and', 'or', 'by', 'with', 'as', 'from',
  'into', 'about', 'between', 'during', 'under', 'over', 'through', 'against', 'towards', 'among',
  'across', 'after', 'before', 'within', 'without', 'around', 'throughout', 'upon', 'beyond',
  'how', 'why', 'what', 'which', 'who', 'whose', 'where', 'when', 'that', 'this', 'these', 'those',
  'their', 'its', 'his', 'her', 'our', 'your', 'they', 'them', 'it', 'he', 'she', 'we',
  'were', 'was', 'are', 'is', 'be', 'been', 'being', 'had', 'has', 'have', 'did', 'do', 'does',
  'could', 'would', 'should', 'might', 'can', 'will', 'must', 'may', 'not', 'no', 'nor', 'only',
  'also', 'even', 'more', 'most', 'less', 'least', 'very', 'much', 'many', 'some', 'any', 'all',
  'both', 'each', 'other', 'another', 'such', 'than', 'then', 'so', 'up', 'out', 'off', 'down',
  // Exam command & structural boilerplate
  'describe', 'explain', 'write', 'give', 'name', 'state', 'identify', 'outline', 'study',
  'analyse', 'analyze', 'analysing', 'analyzing', 'assess', 'evaluate', 'compare', 'suggest',
  'infer', 'follow', 'find', 'agree', 'disagree', 'convincing', 'useful', 'accurate', 'learn',
  'supports', 'opposes', 'criticises', 'criticizes', 'shows', 'reveals', 'differs', 'differ',
  'marks', 'mark', 'spag', 'source', 'sources', 'interpretation', 'interpretations', 'passage',
  'passages', 'historian', 'historians', 'studying', 'enquiry', 'statement', 'question', 'answer',
  'knowledge', 'context', 'historical', 'detail', 'details', 'points', 'bullet', 'view', 'views',
  'opinion', 'opinions', 'authors', 'author', 'using', 'used', 'use', 'based', 'including',
  // Generic historical framing words (safe when standalone; compound technical terms still checked)
  'one', 'two', 'three', 'four', 'first', 'second', 'third', 'main', 'major', 'key', 'primary',
  'feature', 'features', 'way', 'ways', 'thing', 'things', 'reason', 'reasons', 'cause', 'causes',
  'effect', 'effects', 'consequence', 'consequences', 'impact', 'impacts', 'importance',
  'significance', 'significant', 'important', 'factor', 'factors', 'aspect', 'aspects',
  'problem', 'problems', 'difficulty', 'difficulties', 'difficult', 'challenge', 'challenges',
  'threat', 'threats', 'crisis', 'crises', 'attempt', 'attempts', 'attempted', 'effort', 'efforts',
  'method', 'methods', 'approach', 'approaches', 'policy', 'policies', 'measure', 'measures',
  'action', 'actions', 'step', 'steps', 'response', 'responses', 'reaction', 'reactions',
  'attitude', 'attitudes', 'idea', 'ideas', 'belief', 'beliefs', 'aim', 'aims', 'goal', 'goals',
  'change', 'changes', 'changed', 'changing', 'continuity', 'development', 'developments',
  'developed', 'developing', 'growth', 'grow', 'growing', 'rise', 'fall', 'decline', 'collapse',
  'outbreak', 'spread', 'progress', 'reform', 'reforms', 'success', 'successful', 'successfully',
  'failure', 'failed', 'failing', 'effective', 'effectively', 'effectiveness', 'limited',
  'period', 'era', 'time', 'times', 'century', 'centuries', 'decade', 'decades', 'year', 'years',
  'early', 'late', 'later', 'earlier', 'modern', 'ancient', 'medieval', 'new', 'old', 'great',
  'small', 'large', 'high', 'low', 'wide', 'widespread', 'increasing', 'increased', 'growing',
  'similar', 'different', 'difference', 'differences', 'same', 'particular', 'especially',
  'people', 'groups', 'group', 'population', 'public', 'society', 'social', 'life', 'lives',
  'condition', 'conditions', 'experience', 'experiences', 'situation', 'events', 'event',
  'system', 'systems', 'structure', 'role', 'roles', 'part', 'parts', 'work', 'working',
  'power', 'powers', 'authority', 'control', 'rule', 'reign', 'leadership', 'leader', 'leaders',
  'government', 'governments', 'state', 'kingdom', 'empire', 'country', 'countries', 'nation',
  'nations', 'national', 'local', 'regional', 'foreign', 'international', 'political', 'economic',
  'financial', 'religious', 'cultural', 'military', 'army', 'armies', 'troops', 'soldiers',
  'forces', 'war', 'wars', 'warfare', 'battle', 'battles', 'campaign', 'campaigns', 'fighting',
  'conflict', 'conflicts', 'tension', 'tensions', 'rivalry', 'relations', 'relationship',
  'alliance', 'alliances', 'treaty', 'treaties', 'agreement', 'agreements', 'conference',
  'resistance', 'opposition', 'protest', 'protests', 'rebellion', 'revolt', 'uprising',
  'support', 'supported', 'supporting', 'help', 'helped', 'helping', 'led', 'lead', 'leading',
  'caused', 'causing', 'created', 'creating', 'forced', 'forcing', 'allowed', 'allowing',
  'prevented', 'preventing', 'prevent', 'tackled', 'tackling', 'faced', 'facing', 'affected',
  'affecting', 'improved', 'improving', 'improve', 'maintained', 'maintaining', 'strengthened',
  'weakened', 'undermined', 'challenged', 'challenging', 'threatened', 'threatening',
  'became', 'become', 'becoming', 'remained', 'remaining', 'continued', 'continuing',
  'established', 'establishing', 'introduced', 'introducing', 'created', 'formed', 'built',
  'won', 'lost', 'gained', 'kept', 'retained', 'achieved', 'struggled', 'suffered', 'suffering',
  'treated', 'treating', 'treatment', 'treatments', 'care', 'caring', 'cure', 'cured',
  'extent', 'degree', 'nature', 'character', 'strength', 'strengths', 'weakness', 'weaknesses',
  'process', 'processes', 'pattern', 'patterns', 'movement', 'movements', 'struggle',
  'home', 'abroad', 'northern', 'southern', 'eastern', 'western', 'central',
  'men', 'women', 'children', 'workers', 'farmers', 'peasants', 'nobles', 'barons', 'monks',
  'king', 'queen', 'monarch', 'emperor', 'president', 'prime', 'minister', 'chancellor',
  'mid', 'end', 'beginning', 'start', 'turning', 'point', 'overall', 'historians',
  'britain', 'british', 'england', 'english', 'france', 'french', 'germany', 'german',
  'russia', 'russian', 'soviet', 'america', 'american', 'china', 'chinese', 'rome', 'roman',
  'persia', 'persian', 'greek', 'greeks', 'egypt', 'egyptian', 'spain', 'spanish',
  // Generic grammatical verbs/adverbs/connectors that create noisy non-historical bigrams
  'because', 'mainly', 'largely', 'mostly', 'primarily', 'purely', 'completely', 'effectively',
  'significantly', 'seriously', 'increasingly', 'dangerously', 'despite', 'rather', 'far',
  'since', 'already', 'still', 'almost', 'able', 'clear', 'strict', 'severe', 'huge', 'major',
  'minor', 'serious', 'ordinary', 'everyday', 'general', 'common', 'particular', 'specific',
  'took', 'take', 'taken', 'place', 'placed', 'placing', 'held', 'hold', 'holding',
  'gave', 'give', 'given', 'brought', 'bring', 'went', 'go', 'going', 'came', 'come', 'coming',
  'made', 'making', 'showed', 'shown', 'showing', 'turned', 'turning', 'broke', 'broken',
  'think', 'know', 'known', 'contextual', 'tell', 'tells', 'told', 'say', 'says', 'said',
  'presented', 'present', 'suggested', 'compared', 'comparing', 'involving', 'involved',
  'attributed', 'connected', 'related', 'depending', 'depend', 'shaped', 'shaping',
  'c1000', 'c1060', 'c1066', 'c1100', 'c1170', 'c1250', 'c1500', 'c1700', 'c1800', 'c1900',
]);

// Command prefixes stripped before checking lowercase topic content
const COMMAND_PREFIX_PATTERNS = [
  /^(?:question\s*\d+(?:\s*\([a-d]\))?|q\s*\d+(?:\s*\([a-d]\))?|\d+(?:\s*\([a-d]\))?(?:\s*\/\s*\([a-d]\))?|\([a-d]\))[\.:]?\s*/i,
  /^describe\s+(?:one|two)\s+features?\s+of\s+(?:each\s+aspect\s+of\s+)?(?:the\s+)?/i,
  /^describe\s+two\s+(?:problems|ways|reasons|differences|changes|consequences|causes)\s+(?:faced\s+by|of|in|between|for)\s+(?:the\s+)?/i,
  /^explain\s+(?:one|two)\s+(?:consequence|consequences|way|ways)\s+(?:of|in\s+which)\s+(?:the\s+)?/i,
  /^explain\s+why\s+(?:the\s+)?/i,
  /^explain\s+the\s+(?:importance|significance)\s+of\s+(?:the\s+)?/i,
  /^explain\s+what\s+was\s+important\s+about\s+(?:the\s+)?/i,
  /^write\s+a\s+narrative\s+account\s+analysing\s+(?:the\s+)?(?:key\s+events\s+(?:of|in)\s+)?(?:the\s+)?/i,
  /^write\s+an\s+account\s+(?:of\s+)?(?:how\s+)?(?:the\s+)?/i,
  /^in\s+what\s+ways\s+(?:were|was|did)\s+(?:the\s+)?/i,
  /^study\s+sources?\s+[a-e](?:\s+and\s+[a-e])?\.?\s*/i,
  /^give\s+two\s+things\s+you\s+can\s+infer\s+from\s+source\s+[a-e]\s+(?:\([^)]*\)\s*)?about\s+(?:the\s+)?/i,
  /^how\s+useful\s+(?:is|are)\s+sources?\s+[a-e](?:\s+and\s+[a-e])?\s+(?:for\s+an\s+enquiry\s+into|to\s+a\s+historian\s+studying)\s+(?:the\s+)?/i,
  /^how\s+could\s+you\s+follow\s+up\s+source\s+[a-e]\s+to\s+find\s+out\s+more\s+about\s+(?:the\s+)?/i,
  /^how\s+convincing\s+is\s+interpretation\s+[a-b1-2]\s+about\s+(?:the\s+)?/i,
  /^which\s+interpretation\s+gives\s+the\s+more\s+convincing\s+opinion\s+about\s+(?:the\s+)?/i,
  /^how\s+does\s+interpretation\s+[a-b1-2]\s+differ\s+from\s+interpretation\s+[a-b1-2]\s+(?:about|on)\s+(?:the\s+)?/i,
  /^why\s+might\s+the\s+authors?\s+of\s+interpretations?\s+[a-b1-2]\s+and\s+[a-b1-2]\s+have\s+a\s+different\s+interpretation\s+(?:about|of)\s+(?:the\s+)?/i,
  /^using\s+(?:details\s+from\s+)?(?:passage|source)\s+[a-e](?:\s+and\s+your\s+own\s+knowledge)?,?\s*(?:evaluate\s+how\s+(?:accurate|convincing)\s+(?:you\s+think\s+)?(?:passage|source)\s+[a-e](?:'s|’s)?\s+(?:account|presentation|explanation|interpretation)\s+(?:of|is)?|explain\s+how\s+far)?\s*/i,
  /^what\s+can\s+we\s+learn\s+from\s+passage\s+[a-b]\s+about\s+(?:the\s+)?/i,
  /^how\s+accurate\s+(?:do\s+you\s+think|is)\s+passage\s+[a-b]\s+(?:is\s+)?(?:as\s+an\s+account\s+of|about|regarding)\s+(?:the\s+)?/i,
  /^outline\s+the\s+main\s+(?:events|features)\s+(?:of|in)\s+(?:the\s+)?/i,
];

// ---------------------------------------------------------------------------
// Loaders
// ---------------------------------------------------------------------------

function loadSpecText(specFile) {
  const spec = JSON.parse(fs.readFileSync(path.join(SPECS_DIR, specFile), 'utf8'));
  const parts = [];
  if (/OCR/i.test(spec.examBoard || '')) {
    if (spec.paper) parts.push(spec.paper);
    if (spec.paperType) parts.push(spec.paperType);
  }
  for (const ct of spec.consistentThemes || []) parts.push(ct);
  if (spec.prescribedSources) {
    for (const s of spec.prescribedSources.literary || []) parts.push(s);
    for (const s of spec.prescribedSources.archaeological || []) parts.push(s);
  }
  for (const he of spec.historicEnvironmentYears || []) parts.push(he.title || '');
  for (const sec of spec.sections || []) {
    parts.push(sec.title || '');
    for (const t of sec.topics || []) {
      parts.push(t.title || '');
      for (const p of t.points || []) parts.push(p);
      for (const ps of t.prescribedSetSources || []) parts.push(ps);
    }
  }
  const raw = parts.join(' \n ');
  const lower = raw.toLowerCase();
  const norm = normSpace(raw);
  return { raw, lower, norm };
}

function loadMockBanks() {
  const dir = path.join(ROOT, 'src', 'engine');
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith('mock_exam_bank_') && f.endsWith('.js') && f !== 'mock_exam_bank_data.js');
  const combined = {};
  const loadErrors = [];

  for (const f of files) {
    let code = fs.readFileSync(path.join(dir, f), 'utf8');
    const exports = [];
    code = code.replace(/export\s+const\s+(\w+)/g, (_, n) => {
      exports.push(n);
      return `const ${n}`;
    });
    code = code.replace(/export\s+function\s+(\w+)/g, (_, n) => {
      exports.push(n);
      return `function ${n}`;
    });
    code = code.replace(/export\s+default\s+/g, 'const __DEFAULT__ = ');
    code = code.replace(/^\s*import\s+.*?;?\s*$/gm, '');
    const ret = exports.length ? `{ ${exports.join(', ')} }` : '__DEFAULT__';
    try {
      const mod = new Function(`${code}; return ${ret};`)();
      for (const val of Object.values(mod)) {
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          // Handle either { unitId: { lessonId: [...] } } or helper function returns
          for (const [k, v] of Object.entries(val)) {
            if (v && typeof v === 'object') {
              combined[k] = v;
            }
          }
        }
      }
    } catch (err) {
      loadErrors.push({ file: f, error: err.message });
    }
  }

  // Fallback direct parser for mock_exam_bank_ocr.js if needed
  const ocrPath = path.join(dir, 'mock_exam_bank_ocr.js');
  if (fs.existsSync(ocrPath)) {
    try {
      let ocrCode = fs.readFileSync(ocrPath, 'utf8');
      ocrCode = ocrCode.replace(/export\s+function\s+getOcrExtraMockQuestions[\s\S]*$/, '');
      const bank = new Function(`${ocrCode}; return typeof OCR_MOCK_BANK !== 'undefined' ? OCR_MOCK_BANK : {};`)();
      for (const [k, v] of Object.entries(bank)) {
        if (v && typeof v === 'object') combined[k] = v;
      }
    } catch (_) {
      // keep error list accurate
    }
  }

  return { combined, loadErrors };
}

// ---------------------------------------------------------------------------
// Paper Rules & Tariff Classification
// ---------------------------------------------------------------------------

function getBoardFamily(unitId, reg) {
  const board = reg.examBoard || '';
  const code = reg.code || '';
  if (/cambridge\s+igcse|0470|0977/i.test(board) || unitId.startsWith('cie_')) {
    if (/depth/i.test(code)) return 'CIE_0470_DEPTH';
    return 'CIE_0470_CORE';
  }
  if (/4hi1|international\s+gcse/i.test(board) || unitId.startsWith('igcse_edexcel_')) {
    if (/02.*A\d/i.test(code)) return 'EDEXCEL_4HI1_P2A';
    if (/02.*B\d/i.test(code)) return 'EDEXCEL_4HI1_P2B';
    return 'EDEXCEL_4HI1_P1';
  }
  if (/OCR/i.test(board) || unitId.startsWith('ocr_')) {
    if (code === 'J198/01-A' || code === 'J198/02-A') return 'OCR_PERIOD';
    return 'OCR_DEPTH';
  }
  if (/AQA/i.test(board) || unitId.startsWith('aqa_')) {
    if (code.startsWith('8145/1A')) return 'AQA_1A';
    if (code.startsWith('8145/1B')) return 'AQA_1B';
    if (code.startsWith('8145/2A')) return 'AQA_2A';
    if (code.startsWith('8145/2B')) return 'AQA_2B';
  }
  if (/^(10|11|12|13)$/.test(code)) return 'EDEXCEL_P1';
  if (/^B[1-4]$/.test(code)) return 'EDEXCEL_P2B';
  if (/^P[1-5]$/.test(code)) return 'EDEXCEL_P2P';
  if (/^(30|31|32|33)$/.test(code)) return 'EDEXCEL_P3';
  return 'UNKNOWN';
}

const BOARD_PAPER_RULES = {
  EDEXCEL_P1: {
    legalMarks: new Set([2, 4, 8, 12, 16]),
    allowSpagOnMarks: new Set([16]),
    requiredFamilies: ['features', 'utility_8', 'followup_4', 'comparison_4', 'explain_12', 'agree_16'],
    label: 'Edexcel Paper 1 (1HI0/10–13)',
  },
  EDEXCEL_P2B: {
    legalMarks: new Set([2, 4, 12, 16]),
    allowSpagOnMarks: new Set([]), // Zero SPaG on Paper 2B
    requiredFamilies: ['features', 'explain_12', 'agree_16'],
    label: 'Edexcel Paper 2B British Depth (1HI0/B1–B4)',
  },
  EDEXCEL_P2P: {
    legalMarks: new Set([4, 8]),
    allowSpagOnMarks: new Set([]), // Zero SPaG on Paper 2P
    requiredFamilies: ['consequence_4', 'narrative_8', 'importance_8'],
    label: 'Edexcel Paper 2P Period Study (1HI0/P3–P5)',
  },
  EDEXCEL_P3: {
    legalMarks: new Set([4, 8, 12, 16]),
    allowSpagOnMarks: new Set([16]),
    requiredFamilies: ['inference_4', 'explain_12', 'utility_8', 'interp_diff_4', 'interp_why_4', 'interp_verdict_16'],
    label: 'Edexcel Paper 3 Modern Depth (1HI0/30–33)',
  },
  AQA_1A: {
    legalMarks: new Set([4, 8, 12]),
    allowSpagOnMarks: new Set([]),
    requiredFamilies: ['aqa_interp_diff_4', 'aqa_interp_why_4', 'aqa_convincing_8', 'aqa_describe_4', 'aqa_in_what_ways_8', 'aqa_two_bullets_12'],
    label: 'AQA Paper 1A Period Study (8145/1A)',
  },
  AQA_1B: {
    legalMarks: new Set([4, 8, 12, 16]),
    allowSpagOnMarks: new Set([16]),
    requiredFamilies: ['aqa_source_know_4', 'aqa_utility_12', 'aqa_account_8', 'aqa_essay_16'],
    label: 'AQA Paper 1B Wider World Depth (8145/1B)',
  },
  AQA_2A: {
    legalMarks: new Set([8, 16]),
    allowSpagOnMarks: new Set([16]),
    requiredFamilies: ['aqa_utility_8', 'aqa_significance_8', 'aqa_compare_8', 'aqa_factors_16'],
    label: 'AQA Paper 2A Thematic Study (8145/2A)',
  },
  AQA_2B: {
    legalMarks: new Set([8, 16]),
    allowSpagOnMarks: new Set([]), // Zero SPaG on Paper 2B
    requiredFamilies: ['aqa_convincing_8', 'aqa_importance_8', 'aqa_account_8', 'aqa_historic_env_16'],
    label: 'AQA Paper 2B British Depth (8145/2B)',
  },
  OCR_PERIOD: {
    legalMarks: new Set([4, 6, 10, 15, 20]),
    allowSpagOnMarks: new Set([20]), // +5 SPaG on Q5*
    requiredFamilies: ['ocr_discrete_4', 'ocr_outline_6', 'ocr_passage_10', 'ocr_passage_15', 'ocr_period_essay_20'],
    label: 'OCR J198 Period Study (Sec A)',
  },
  OCR_DEPTH: {
    legalMarks: new Set([5, 10, 20]),
    allowSpagOnMarks: new Set([]), // Zero SPaG on Depth Study 20m
    requiredFamilies: ['ocr_discrete_5', 'ocr_source_learn_5', 'ocr_source_accuracy_5', 'ocr_depth_explain_10', 'ocr_depth_essay_20'],
    label: 'OCR J198 Depth Study (Sec B/C/D)',
  },
  CIE_0470_CORE: {
    legalMarks: new Set([4, 6, 7, 8, 9, 10, 12]),
    allowSpagOnMarks: new Set([]),
    requiredFamilies: ['cie_p1_describe_4', 'cie_p1_explain_6', 'cie_p1_agree_10', 'cie_p2_source_7', 'cie_p2_hypothesis_9'],
    label: 'Cambridge IGCSE 0470/0977 Core Option B',
  },
  CIE_0470_DEPTH: {
    legalMarks: new Set([4, 6, 10, 15, 25]),
    allowSpagOnMarks: new Set([]),
    requiredFamilies: ['cie_p1_describe_4', 'cie_p1_explain_6', 'cie_p1_agree_10', 'cie_p4_account_15', 'cie_p4_discuss_25'],
    label: 'Cambridge IGCSE 0470/0977 Depth Study',
  },
  EDEXCEL_4HI1_P1: {
    legalMarks: new Set([6, 8, 16]),
    allowSpagOnMarks: new Set([]),
    requiredFamilies: ['igcse_edexcel_impression_6', 'igcse_edexcel_effects_8', 'igcse_edexcel_essay_16'],
    label: 'Pearson Edexcel 4HI1 Paper 1 Depth',
  },
  EDEXCEL_4HI1_P2A: {
    legalMarks: new Set([6, 8, 16]),
    allowSpagOnMarks: new Set([]),
    requiredFamilies: ['igcse_edexcel_features_6', 'igcse_edexcel_crossref_8', 'igcse_edexcel_interp_16'],
    label: 'Pearson Edexcel 4HI1 Paper 2A Investigation',
  },
  EDEXCEL_4HI1_P2B: {
    legalMarks: new Set([6, 8, 16]),
    allowSpagOnMarks: new Set([]),
    requiredFamilies: ['igcse_edexcel_compare_6', 'igcse_edexcel_causes_8', 'igcse_edexcel_essay_16'],
    label: 'Pearson Edexcel 4HI1 Paper 2B Breadth',
  },
};

function classifyQuestionFamily(q, boardFamily) {
  const stem = decodeHtml(q.question || q.questionText || q.prompt || '').toLowerCase();
  const qType = String(q.type || q.question_type || '').toLowerCase();
  const marks = Number(q.marks || 0);

  if (boardFamily.startsWith('CIE_0470_')) {
    if (qType.startsWith('cie_')) return qType;
    if (marks === 4) return 'cie_p1_describe_4';
    if (marks === 6) return 'cie_p1_explain_6';
    if (marks === 10) return 'cie_p1_agree_10';
    if (marks === 7 || marks === 8) return 'cie_p2_source_7';
    if (marks === 9 || marks === 12) return 'cie_p2_hypothesis_9';
    if (marks === 15) return 'cie_p4_account_15';
    if (marks === 25) return 'cie_p4_discuss_25';
  }
  if (boardFamily.startsWith('EDEXCEL_4HI1_')) {
    if (qType.startsWith('igcse_edexcel_')) return qType;
    if (boardFamily === 'EDEXCEL_4HI1_P1') {
      if (marks === 6) return 'igcse_edexcel_impression_6';
      if (marks === 8) return 'igcse_edexcel_effects_8';
      if (marks === 16) return 'igcse_edexcel_essay_16';
    } else if (boardFamily === 'EDEXCEL_4HI1_P2A') {
      if (marks === 6) return 'igcse_edexcel_features_6';
      if (marks === 8) return 'igcse_edexcel_crossref_8';
      if (marks === 16) return 'igcse_edexcel_interp_16';
    } else if (boardFamily === 'EDEXCEL_4HI1_P2B') {
      if (marks === 6) return 'igcse_edexcel_compare_6';
      if (marks === 8) return 'igcse_edexcel_causes_8';
      if (marks === 16) return 'igcse_edexcel_essay_16';
    }
  }

  if (boardFamily.startsWith('OCR_')) {
    if (qType.includes('discrete_4') || (marks === 4 && /\(a\)/.test(stem))) return 'ocr_discrete_4';
    if (qType.includes('outline') || marks === 6 || /^outline\b/i.test(stem)) return 'ocr_outline_6';
    if (qType.includes('passage_10') || (marks === 10 && /passage/i.test(stem))) return 'ocr_passage_10';
    if (qType.includes('passage_15') || marks === 15) return 'ocr_passage_15';
    if (qType.includes('period_essay') || (boardFamily === 'OCR_PERIOD' && marks === 20)) return 'ocr_period_essay_20';
    if (qType.includes('discrete_5') || (marks === 5 && /\(a\)/.test(stem))) return 'ocr_discrete_5';
    if (qType.includes('learn') || /what can we learn/i.test(stem)) return 'ocr_source_learn_5';
    if (qType.includes('accuracy') || /how accurate/i.test(stem)) return 'ocr_source_accuracy_5';
    if (qType.includes('depth_explain') || (boardFamily === 'OCR_DEPTH' && marks === 10)) return 'ocr_depth_explain_10';
    if (qType.includes('depth_essay') || (boardFamily === 'OCR_DEPTH' && marks === 20)) return 'ocr_depth_essay_20';
  }

  if (boardFamily.startsWith('AQA_')) {
    if (qType.includes('interp_diff') || /differ from interpretation/i.test(stem)) return 'aqa_interp_diff_4';
    if (qType.includes('interp_why') || /authors? of interpretations?.*different/i.test(stem)) return 'aqa_interp_why_4';
    if (qType.includes('convincing') || qType === 'aqa_interpretation_8' || /how convincing/i.test(stem)) return 'aqa_convincing_8';
    if (qType.includes('describe_4') || (/describe two\b/i.test(stem) && marks === 4)) return 'aqa_describe_4';
    if (qType.includes('in_what_ways') || /in what ways/i.test(stem)) return 'aqa_in_what_ways_8';
    if (qType.includes('two_bullets') || (boardFamily === 'AQA_1A' && marks === 12)) return 'aqa_two_bullets_12';
    if (qType.includes('source_know') || /how do you know/i.test(stem)) return 'aqa_source_know_4';
    if (qType.includes('utility_12') || (marks === 12 && /how useful/i.test(stem))) return 'aqa_utility_12';
    if (qType.includes('account_8') || /write an account/i.test(stem)) return 'aqa_account_8';
    if (qType.includes('utility_8') || (marks === 8 && /how useful/i.test(stem))) return 'aqa_utility_8';
    if (qType.includes('significance_8') || /significance of/i.test(stem)) return 'aqa_significance_8';
    if (qType.includes('compare_8') || (marks === 8 && /\bcompare\b/i.test(stem))) return 'aqa_compare_8';
    if (qType.includes('importance_8') || /what was important about/i.test(stem)) return 'aqa_importance_8';
    if (qType.includes('factors_16') || (boardFamily === 'AQA_2A' && marks === 16)) return 'aqa_factors_16';
    if (qType.includes('historic_env') || (boardFamily === 'AQA_2B' && marks === 16)) return 'aqa_historic_env_16';
    if (qType.includes('essay_16') || (boardFamily === 'AQA_1B' && marks === 16)) return 'aqa_essay_16';
  }

  // Edexcel
  if (qType.includes('infer') || /\binfer from source\b/i.test(stem)) return 'inference_4';
  if (qType.includes('follow_up') || qType.includes('followup') || /follow up source/i.test(stem)) return 'followup_4';
  if (qType.includes('utility') || /how useful (?:is|are) source/i.test(stem)) return 'utility_8';
  if (qType.includes('interp_diff') || /main difference between these views/i.test(stem)) return 'interp_diff_4';
  if (qType.includes('interp_why') || /give different views about/i.test(stem)) return 'interp_why_4';
  if (qType.includes('interp_verdict') || /agree with interpretation/i.test(stem)) return 'interp_verdict_16';
  if (qType.includes('feature') || /describe (?:one|two) features? of/i.test(stem)) return 'features';
  if (qType.includes('consequence') || /consequence of/i.test(stem)) return 'consequence_4';
  if (qType.includes('narrative') || /narrative account/i.test(stem)) return 'narrative_8';
  if (qType.includes('importance') || /importance of/i.test(stem)) return 'importance_8';
  if (qType.includes('similarity') || qType.includes('difference') || qType.includes('comparison') || /explain one way in which/i.test(stem)) return 'comparison_4';
  if (marks === 12 || qType.includes('12') || /explain why/i.test(stem)) return 'explain_12';
  if (marks === 16 || qType.includes('16') || /how far do you agree/i.test(stem)) return 'agree_16';

  return `other_${marks}m`;
}

// ---------------------------------------------------------------------------
// Checkers
// ---------------------------------------------------------------------------

function pluralVariations(phrase) {
  const words = phrase.split(' ');
  const variants = new Set([phrase]);
  if (words.length >= 1) {
    const last = words[words.length - 1];
    const stemLast = last.endsWith('ies')
      ? last.slice(0, -3) + 'y'
      : last.endsWith('es') && last.length > 4
        ? last.slice(0, -2)
        : last.endsWith('s') && last.length > 3
          ? last.slice(0, -1)
          : last;
    if (stemLast !== last) {
      variants.add([...words.slice(0, -1), stemLast].join(' '));
    } else {
      variants.add([...words.slice(0, -1), last + 's'].join(' '));
    }
  }
  return [...variants];
}

function phraseInSpec(phrase, spec) {
  if (!phrase || phrase.length < 4) return true;
  for (const v of pluralVariations(phrase)) {
    if (spec.norm.includes(v)) return true;
    // Also check if all individual tokens appear near each other (within spec text) for 2-word phrases?
    // Keep exact normalized phrase check so "trench foot" or "shell shock" is caught even if "trench" and "foot" appear separately!
  }
  return false;
}

function checkSpecAlignment(q, spec, boardFamily) {
  const rawStem = decodeHtml(q.question || q.questionText || q.prompt || '');
  const stem = stripStimulusSuffix(rawStem);
  const isInference = /\binfer\b/i.test(stem) || String(q.type || '').includes('infer');
  const isOcr = boardFamily.startsWith('OCR_');
  const issues = {
    capTerms: [],
    parentheticals: [],
    lowercasePhrases: [],
    narrowedSubFocus: [],
  };

  // 1. Capitalised proper-noun check (ignoring inference source citations)
  const capText = isInference
    ? stem.replace(/\bfrom\s+Source\s+[A-E]\s*\([^)]*\)\s*about\b/gi, 'about')
    : stem;
  const caps = capText.replace(/['’]s\b/g, '').match(/\b[A-Z][a-zA-Z0-9-]{3,}\b/g) || [];
  for (const w of caps) {
    const wl = w.toLowerCase();
    if (CAP_STOPWORDS.has(wl)) continue;
    if (isOcr && /^(?:passage|ancient|BC|AD)$/i.test(w)) continue;
    if (!spec.lower.includes(wl) && !spec.norm.includes(normSpace(wl))) {
      issues.capTerms.push(w);
    }
  }
  issues.capTerms = [...new Set(issues.capTerms)];

  // 2. Parenthetical sub-constraints (e.g. "(including shell shock)")
  const parens = stem.match(/\(([^)]{4,80})\)/g) || [];
  for (const p of parens) {
    const inner = p.slice(1, -1).trim();
    // Skip pure dates, question subparts, mark numbers, source attribution on inference
    if (/^(?:\d{3,4}(?:s)?(?:\s*[-–]\s*(?:\d{2,4}|present))?(?:\s*BC|\s*AD)?|[a-d]|c\.?\s*\d{3,4}(?:[-–]c?\.?\s*\d{2,4})?|aqa|edexcel|ocr|source\s+[a-e].*)$/i.test(inner)) {
      continue;
    }
    // Skip source attribution parentheticals like "Source C (Rodzianko's telegram)"
    const parenIdx = stem.indexOf(p);
    const beforeParen = parenIdx > 0 ? stem.slice(Math.max(0, parenIdx - 22), parenIdx) : '';
    if (/\b(?:source|passage|interpretation)\s+[a-e1-2]\s*$/i.test(beforeParen)) {
      continue;
    }
    if (isInference && /source\s+[a-e]|letter|speech|diary|extract|account|cartoon|poster|photo/i.test(p)) {
      continue;
    }
    const cleanInner = normSpace(inner.replace(/^(?:including|such as|e\.g\.|for example|especially|notably)\s+/i, ''));
    const tokens = cleanInner.split(' ').filter((t) => t.length > 2 && !LOWER_GLUE.has(t));
    if (tokens.length >= 2) {
      const phrase = tokens.join(' ');
      if (!phraseInSpec(phrase, spec)) {
        issues.parentheticals.push(inner);
      }
    } else if (tokens.length === 1 && !spec.norm.includes(tokens[0])) {
      issues.parentheticals.push(inner);
    }
  }

  // Skip lowercase topic-phrase scanning on OCR J198 Q1/Q6 discrete 1m recall clues
  // (where descriptive clues avoid giving away the single-word answer)
  const qType = String(q.type || q.question_type || '').toLowerCase();
  const isOcrDiscrete = isOcr && (qType.includes('discrete') || (/^\(a\)/.test(stem) && Number(q.marks || 0) <= 5));
  if (isOcrDiscrete) {
    issues.parentheticals = [...new Set(issues.parentheticals)];
    return issues;
  }

  // 3. Lowercase topic noun-phrase check
  let topicBody = stem
    .replace(/\((?:[^)]{1,45})\)/g, ' ') // parens already checked separately
    .replace(/^['‘“]([^'’”]+)['’”]\s*How\s+far\s+do\s+you\s+agree\??/i, '$1');

  // Strip command prefixes (may have sub-parts like 1(a) ... 1(b) ...)
  const subParts = topicBody.split(/\b\d*\([a-d]\)\s*/i).filter((s) => s.trim().length > 5);
  const partsToScan = subParts.length > 1 ? subParts : [topicBody];

  for (const part of partsToScan) {
    let cleaned = part.trim();
    for (let pass = 0; pass < 2; pass++) {
      for (const rx of COMMAND_PREFIX_PATTERNS) {
        cleaned = cleaned.replace(rx, '');
      }
    }
    cleaned = cleaned
      .replace(/\.?\s*how\s+do\s+you\s+know\??[\s\S]*$/i, '')
      .replace(/\bhow\s+far\s+do\s+you\s+agree\b[\s\S]*$/i, '')
      .replace(/\bexplain\s+your\s+answer[\s\S]*$/i, '')
      .replace(/\bin\s+the\s+period\s+c?\d{3,4}[\s\S]*$/i, '')
      .replace(/\bbetween\s+\d{3,4}\s+and\s+\d{3,4}[\s\S]*$/i, '')
      .trim();

    // Check over-narrowed sub-focus ("methods used to prevent X", "causes of X", "symptoms of X")
    const narrowRx = /\b(?:methods\s+used\s+to\s+(?:prevent|treat|cure)|causes\s+of|symptoms\s+of|effects\s+of)\s+([a-z][a-z\s-]{3,40}?)(?:\s+(?:on|in|by|among|during|between|from)\b|[?.!,]|$)/gi;
    let nm;
    while ((nm = narrowRx.exec(cleaned)) !== null) {
      const subTarget = normSpace(nm[1]);
      const targetWords = subTarget.split(' ').filter((w) => w.length > 2 && !LOWER_GLUE.has(w));
      if (targetWords.length >= 1) {
        const subPhrase = targetWords.join(' ');
        if (subPhrase.length >= 4 && !phraseInSpec(subPhrase, spec)) {
          issues.narrowedSubFocus.push(nm[0].trim());
        }
      }
    }

    // Extract contiguous sequences of lowercase content tokens (excluding words that were capitalised in original cleaned string)
    const rawWords = cleaned.replace(/['’]s\b/g, '').split(/\s+/);
    let run = [];
    const flushRun = () => {
      if (run.length >= 2) {
        // Check 2-word bigrams within run
        for (let i = 0; i <= run.length - 2; i++) {
          const bg = `${run[i]} ${run[i + 1]}`;
          if (!phraseInSpec(bg, spec)) {
            // Confirm at least one word isn't already a super-common verb/adj or check both tokens
            issues.lowercasePhrases.push(bg);
          }
        }
      }
      run = [];
    };

    for (const rw of rawWords) {
      const bare = rw.replace(/^[^a-zA-Z0-9-]+|[^a-zA-Z0-9-]+$/g, '');
      if (!bare || /^[A-Z]/.test(bare) || /^\d/.test(bare)) {
        flushRun();
        continue;
      }
      const lowerBare = bare.toLowerCase().replace(/-/g, ' ');
      const subToks = lowerBare.split(' ').filter(Boolean);
      let pushedAll = true;
      for (const st of subToks) {
        if (st.length <= 2 || LOWER_GLUE.has(st)) {
          flushRun();
          pushedAll = false;
        } else {
          run.push(st);
        }
      }
      if (!pushedAll) continue;
      if (/[.,;?!:]$/.test(rw)) flushRun();
    }
    flushRun();
  }

  issues.parentheticals = [...new Set(issues.parentheticals)];
  issues.lowercasePhrases = [...new Set(issues.lowercasePhrases)];
  issues.narrowedSubFocus = [...new Set(issues.narrowedSubFocus)];

  return issues;
}

function checkCommandStemAndTariff(q, boardFamily, lessonTitle) {
  const stem = decodeHtml(q.question || q.questionText || q.prompt || '');
  const marks = Number(q.marks || 0);
  const spag = Number(q.spag_marks || q.spag || 0);
  const tariffText = String(q.tariff || '');
  const qType = String(q.type || q.question_type || '');
  const rules = BOARD_PAPER_RULES[boardFamily];
  const flags = [];

  if (rules && marks && !rules.legalMarks.has(marks)) {
    flags.push(`illegal_mark_tariff (${marks}m not valid for ${rules.label})`);
  }

  // SPaG accuracy check
  const mentionsSpag = spag > 0 || /\+\s*4\s*spag|\+\s*5\s*spag|\bspag\b/i.test(tariffText + ' ' + stem);
  if (rules && mentionsSpag && !rules.allowSpagOnMarks.has(marks)) {
    flags.push(`illegal_spag (${marks}m on ${rules.label} carries 0 SPaG)`);
  }
  if (rules && rules.allowSpagOnMarks.has(marks) && !mentionsSpag && marks >= 16) {
    flags.push(`missing_spag_label (${marks}m on ${rules.label} carries SPaG)`);
  }

  // UK Edexcel (1HI0) specific checks — exclude International GCSE 4HI1 which has its own rules below
  if (boardFamily.startsWith('EDEXCEL_') && !boardFamily.startsWith('EDEXCEL_4HI1_')) {
    if (/\bdescribe\s+two\s+features\s+of\b/i.test(stem) && marks === 4 && boardFamily === 'EDEXCEL_P1') {
      flags.push('legacy_p1_combined_4m_stem (post-2024 P1 Q1 is 2x2m: "Describe one feature...")');
    }
    if (marks === 6 && /describe\s+one\s+feature/i.test(stem)) {
      flags.push('bundled_6m_feature_drift (real Edexcel P1 Q1 is 2x2m = 4m, not 3x2m = 6m)');
    }
    if (/\bexplain\s+two\s+consequences\s+of\b/i.test(stem)) {
      flags.push('legacy_p2p_two_consequences_stem (post-2024 P2P Q1 is 2x4m: "Explain one consequence...")');
    }
    if (boardFamily !== 'EDEXCEL_P3' && /\binterpretation/i.test(stem)) {
      flags.push('wrong_paper_ao4_interpretation (only Paper 3 has AO4 interpretations)');
    }
  }

  // AQA-specific checks
  if (boardFamily.startsWith('AQA_')) {
    if (/give two things you can infer|follow up source|explain one consequence|write a narrative account analysing|explain the importance of/i.test(stem)) {
      flags.push('edexcel_stem_leak_into_aqa');
    }
    if (boardFamily === 'AQA_2A' && /\bexplain the significance of\b/i.test(stem) && !/has\s+\w+\s+been\s+significant/i.test(stem)) {
      // AQA 2A Q2 is "Explain the significance of..." (acceptable), whereas 2B Q2 is "Explain what was important about..."
    }
    if (boardFamily === 'AQA_2B' && /\bexplain the significance of\b/i.test(stem)) {
      flags.push('aqa_2a_stem_in_2b (2B Q2 uses "Explain what was important about...", not "significance")');
    }
    if (boardFamily === 'AQA_1B' && marks === 12 && !/how useful/i.test(stem)) {
      flags.push('unexpected_12m_stem_in_aqa_1b');
    }
  }

  // Cambridge IGCSE (0470/0977) checks
  if (boardFamily.startsWith('CIE_0470_')) {
    if (/\b(?:1hi0|8145|4hi1|edexcel|aqa|spag)\b/i.test(stem)) {
      flags.push('foreign_board_or_spag_stem_in_cie');
    }
    return flags;
  }
  // Pearson Edexcel International GCSE (4HI1) checks
  if (boardFamily.startsWith('EDEXCEL_4HI1_')) {
    if (/\b(?:0470|0977|cambridge|1hi0|8145|spag)\b/i.test(stem)) {
      flags.push('foreign_board_or_spag_stem_in_4hi1');
    }
    return flags;
  }

  if (boardFamily.startsWith('OCR_')) {
    if (/interpretation\s+[12a-b]|how\s+convincing|give\s+two\s+things\s+you\s+can\s+infer/i.test(stem)) {
      flags.push('modern_ao4_or_edexcel_stem_in_ocr');
    }
    if (boardFamily === 'OCR_PERIOD' && marks === 20 && /ancient sources you have studied/i.test(stem)) {
      flags.push('depth_set_source_rubric_on_period_20m');
    }
  }

  return flags;
}

function checkStimulusIntegrity(q, lesson) {
  const stem = decodeHtml(q.question || q.questionText || q.prompt || '');
  const needsSource = /\b(?:Sources?\s+[A-E]|Passage\s+[A-B]|Interpretations?\s+(?:1|2|A|B))\b/i.test(stem);
  if (!needsSource) return null;

  const hasQStim = Boolean(
    q.stimulus ||
    q.source_stimuli ||
    q.source_extract ||
    q.sourceExtract ||
    q.passage_extract ||
    (Array.isArray(q.sources) && q.sources.length) ||
    (Array.isArray(q.supporting_sources) && q.supporting_sources.length) ||
    (Array.isArray(q.interpretations) && q.interpretations.length)
  );
  const ep = !Array.isArray(lesson.exam_practice) ? lesson.exam_practice : null;
  const hasEpStim = Boolean(
    ep && (
      ep.stimulus ||
      ep.sources ||
      ep.supporting_sources ||
      (Array.isArray(ep.interpretations) && ep.interpretations.length)
    )
  );
  const hasLessonStim = Boolean(
    (Array.isArray(lesson.sources) && lesson.sources.length) ||
    (Array.isArray(lesson.interpretations) && lesson.interpretations.length)
  );

  if (!hasQStim && !hasEpStim && !hasLessonStim) {
    return 'missing_stimulus_attachment';
  }
  return null;
}

// ---------------------------------------------------------------------------
// Main Audit Runner
// ---------------------------------------------------------------------------

function auditUnit(unitId, reg, mockBanks) {
  const dataPath = path.join(ROOT, 'data', `${unitId}.json`);
  const spec = loadSpecText(reg.specFile);
  const boardFamily = getBoardFamily(unitId, reg);
  const rules = BOARD_PAPER_RULES[boardFamily];
  const d = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  const ancientRendererSrc = fs.readFileSync(path.join(ROOT, 'src', 'engine', 'ancient_lesson_renderer.js'), 'utf8');
  const ocrUsesUnifiedStage5 = ancientRendererSrc.includes('renderStage5ExamSection');

  const result = {
    unitId,
    code: reg.code,
    examBoard: reg.examBoard,
    boardFamily,
    renderer: unitId.startsWith('ocr_') && !ocrUsesUnifiedStage5 ? 'ancient_lesson_renderer.js' : 'stage5_exam_renderer.js',
    lessonCount: (d.lessons || []).length,
    epShape: null,
    epWrapperKeys: [],
    legacyTasksLessons: 0,
    totalQuestions: 0,
    fieldCoverage: {
      type: 0,
      marks: 0,
      inWorkbook: 0,
      workbook_badge: 0,
      scaffolding: 0,
      examiner_tip: 0,
      model_tiers: 0,
      mark_scheme: 0,
    },
    marksDistribution: {},
    familiesPresent: new Set(),
    missingRequiredFamilies: [],
    tariffAndStemFlags: [],
    specIssues: {
      capTerms: [],
      parentheticals: [],
      lowercasePhrases: [],
      narrowedSubFocus: [],
    },
    stimulusIssues: [],
    mockBank: {
      present: false,
      questionCount: 0,
      tariffAndStemFlags: [],
      specIssuesCount: 0,
      sampleSpecIssues: [],
    },
  };

  const shapes = new Set();
  const wrapperKeys = new Set();

  for (const l of d.lessons || []) {
    if (Array.isArray(l.tasks) && l.tasks.length > 0) {
      result.legacyTasksLessons++;
    }
    if (Array.isArray(l.exam_practice)) {
      shapes.add('ARRAY');
    } else if (l.exam_practice && typeof l.exam_practice === 'object') {
      shapes.add('OBJECT');
      Object.keys(l.exam_practice).forEach((k) => wrapperKeys.add(k));
    }

    const qs = Array.isArray(l.exam_practice) ? l.exam_practice : l.exam_practice?.questions || [];
    for (let qi = 0; qi < qs.length; qi++) {
      const q = qs[qi];
      result.totalQuestions++;

      if (q.type || q.question_type) result.fieldCoverage.type++;
      if (q.marks !== undefined && q.marks !== null) {
        result.fieldCoverage.marks++;
        const mk = String(q.marks);
        result.marksDistribution[mk] = (result.marksDistribution[mk] || 0) + 1;
      }
      if (q.inWorkbook !== undefined) result.fieldCoverage.inWorkbook++;
      if (q.workbook_badge) result.fieldCoverage.workbook_badge++;
      if (q.scaffolding || q.writing_frame || q.sentence_starters) result.fieldCoverage.scaffolding++;
      if (q.examiner_tip || q.exam_tip || q.tips) result.fieldCoverage.examiner_tip++;
      if (q.model_tiers && Object.keys(q.model_tiers).length > 0) result.fieldCoverage.model_tiers++;
      if (q.mark_scheme || q.markScheme) result.fieldCoverage.mark_scheme++;

      const fam = classifyQuestionFamily(q, boardFamily);
      result.familiesPresent.add(fam);

      const stemFlags = checkCommandStemAndTariff(q, boardFamily, l.title || '');
      if (stemFlags.length > 0) {
        result.tariffAndStemFlags.push({
          lessonId: l.id,
          qIdx: qi,
          marks: q.marks,
          flags: stemFlags,
          stem: decodeHtml(q.question || q.prompt || '').slice(0, 140),
        });
      }

      const specRes = checkSpecAlignment(q, spec, boardFamily);
      const hasSpecHit =
        specRes.capTerms.length ||
        specRes.parentheticals.length ||
        specRes.lowercasePhrases.length ||
        specRes.narrowedSubFocus.length;

      if (hasSpecHit) {
        const stemShort = decodeHtml(q.question || q.prompt || '').slice(0, 140);
        if (specRes.capTerms.length) {
          result.specIssues.capTerms.push({ lessonId: l.id, terms: specRes.capTerms, stem: stemShort });
        }
        if (specRes.parentheticals.length) {
          result.specIssues.parentheticals.push({ lessonId: l.id, items: specRes.parentheticals, stem: stemShort });
        }
        if (specRes.lowercasePhrases.length) {
          result.specIssues.lowercasePhrases.push({ lessonId: l.id, phrases: specRes.lowercasePhrases, stem: stemShort });
        }
        if (specRes.narrowedSubFocus.length) {
          result.specIssues.narrowedSubFocus.push({ lessonId: l.id, matches: specRes.narrowedSubFocus, stem: stemShort });
        }
      }

      const stimIssue = checkStimulusIntegrity(q, l);
      if (stimIssue) {
        result.stimulusIssues.push({
          lessonId: l.id,
          issue: stimIssue,
          stem: decodeHtml(q.question || q.prompt || '').slice(0, 120),
        });
      }
    }
  }

  result.epShape = [...shapes].join('+') || 'NONE';
  result.epWrapperKeys = [...wrapperKeys];
  result.familiesPresent = [...result.familiesPresent];
  if (rules) {
    result.missingRequiredFamilies = rules.requiredFamilies.filter((f) => !result.familiesPresent.includes(f));
  }

  // Mock bank scan
  const unitBank = mockBanks[unitId];
  if (unitBank && typeof unitBank === 'object') {
    result.mockBank.present = true;
    for (const [lid, qs] of Object.entries(unitBank)) {
      if (!Array.isArray(qs)) continue;
      for (const mq of qs) {
        result.mockBank.questionCount++;
        const mFlags = checkCommandStemAndTariff(mq, boardFamily, lid);
        if (mFlags.length > 0) {
          result.mockBank.tariffAndStemFlags.push({
            lessonId: lid,
            flags: mFlags,
            stem: decodeHtml(mq.questionText || mq.question || '').slice(0, 120),
          });
        }
        const mSpec = checkSpecAlignment(mq, spec, boardFamily);
        const totalHits =
          mSpec.capTerms.length +
          mSpec.parentheticals.length +
          mSpec.lowercasePhrases.length +
          mSpec.narrowedSubFocus.length;
        if (totalHits > 0) {
          result.mockBank.specIssuesCount++;
          if (result.mockBank.sampleSpecIssues.length < 6) {
            result.mockBank.sampleSpecIssues.push({
              lessonId: lid,
              capTerms: mSpec.capTerms,
              parentheticals: mSpec.parentheticals,
              lowercasePhrases: mSpec.lowercasePhrases,
              narrowedSubFocus: mSpec.narrowedSubFocus,
              stem: decodeHtml(mq.questionText || mq.question || '').slice(0, 120),
            });
          }
        }
      }
    }
  }

  return result;
}

function buildMarkdownReport(results, loadErrors) {
  const lines = [];
  const totalQ = results.reduce((s, r) => s + r.totalQuestions, 0);
  const totalMockQ = results.reduce((s, r) => s + r.mockBank.questionCount, 0);
  const arrayUnits = results.filter((r) => r.epShape.includes('ARRAY')).map((r) => r.unitId);
  const tasksUnits = results.filter((r) => r.legacyTasksLessons > 0).map((r) => r.unitId);
  const missingScaff = results.filter((r) => r.fieldCoverage.scaffolding < r.totalQuestions).map((r) => `${r.unitId} (${r.fieldCoverage.scaffolding}/${r.totalQuestions})`);
  const missingTips = results.filter((r) => r.fieldCoverage.examiner_tip < r.totalQuestions).map((r) => `${r.unitId} (${r.fieldCoverage.examiner_tip}/${r.totalQuestions})`);
  const hardcodedWb = results.filter((r) => r.fieldCoverage.inWorkbook < r.totalQuestions).map((r) => `${r.unitId} (${r.fieldCoverage.inWorkbook}/${r.totalQuestions})`);
  const tariffFlagUnits = results.filter((r) => r.tariffAndStemFlags.length > 0);
  const missingFamUnits = results.filter((r) => r.missingRequiredFamilies.length > 0);
  const capUnits = results.filter((r) => r.specIssues.capTerms.length > 0);
  const parenUnits = results.filter((r) => r.specIssues.parentheticals.length > 0);
  const lowerUnits = results.filter((r) => r.specIssues.lowercasePhrases.length > 0);
  const narrowUnits = results.filter((r) => r.specIssues.narrowedSubFocus.length > 0);

  lines.push('# GCSE Stage-5 Written Task Audit Report (2026)');
  lines.push('');
  lines.push(`- **Scope:** All **${results.length} active GCSE units** (${totalQ} lesson questions) + **Mock Exam Banks** (${totalMockQ} extra questions)`);
  lines.push(`- **Mode:** Strictly Read-Only Diagnostic (zero edits to \`data/\`, \`src/\`, \`public/\`, or PDFs)`);
  if (loadErrors.length) {
    lines.push(`- **Mock Bank Loader Notes:** ${loadErrors.map((e) => `${e.file} (${e.error})`).join('; ')}`);
  }
  lines.push('');
  lines.push('## 1. Executive Summary');
  lines.push('');
  const ocrSharedCount = results.filter((r) => r.unitId.startsWith('ocr_') && r.renderer === 'stage5_exam_renderer.js').length;
  lines.push(`- **Schema Split (\`ARRAY\` vs \`OBJECT\`):** **${arrayUnits.length} units** use \`ARRAY\`${arrayUnits.length ? ` (\`${arrayUnits.join('`, `')}\`)` : ''}, while **${results.length - arrayUnits.length} units** use \`OBJECT\`.`);
  lines.push(`- **Stage-5 Renderer Unification:** **${results.length - ocrSharedCount} Edexcel/AQA units** and **${ocrSharedCount}/4 OCR units** run on unified \`stage5_exam_renderer.js\` (OCR \`J198\` via \`ancient_lesson_renderer.js\`, with timers, Projector Mode, scaffolding drawers, and tiered model tabs).`);
  lines.push(`- **Legacy Double-Renderer (\`lesson.tasks\`):** **${tasksUnits.length} units**${tasksUnits.length ? ` (\`${tasksUnits.join('`, `')}\`)` : ''} carry \`lesson.tasks\`.`);
  lines.push(`- **Missing Pupil Scaffolding:** **${missingScaff.length} units** lack full \`scaffolding\` coverage${missingScaff.length ? `: ${missingScaff.join(', ')}` : ''}.`);
  lines.push(`- **Missing Examiner Tips:** **${missingTips.length} units** lack full \`examiner_tip\` coverage${missingTips.length ? `: ${missingTips.join(', ')}` : ''}.`);
  lines.push(`- **Hardcoded Workbook Badge Fallback:** **${hardcodedWb.length} units** omit explicit \`inWorkbook\` flags${hardcodedWb.length ? `: ${hardcodedWb.join(', ')}` : ''}.`);
  lines.push(`- **Tariff / Command-Stem / SPaG Drift:** **${tariffFlagUnits.length} units** have explicit tariff, SPaG, or legacy-stem flags; **${missingFamUnits.length} units** are missing at least one official paper question family in \`lesson.exam_practice\`.`);
  lines.push(`- **Upgraded Outward Spec-Lock (Lowercase Loophole Closed):**`);
  lines.push(`  - Capitalised off-spec terms: **${capUnits.length} units**`);
  lines.push(`  - Off-spec parenthetical sub-constraints (e.g. \`(including shell shock)\`): **${parenUnits.length} units**`);
  lines.push(`  - Lowercase off-spec historical noun phrases: **${lowerUnits.length} units**`);
  lines.push(`  - Over-narrowed sub-focus stems: **${narrowUnits.length} units**`);
  lines.push('');

  lines.push('## 2. Cross-Board Uniformity Matrix');
  lines.push('');
  lines.push('| Unit ID | Code | Renderer | Shape | Qs | Legacy `tasks` | `scaff` | `tip` | `tiers` | `ms` | `inWb` | Marks Present | Tariff/Stem Flags | Lowercase Spec Hits |');
  lines.push('| :--- | :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- | ---: | ---: |');
  for (const r of results) {
    const rend = r.renderer.startsWith('ancient') ? 'OCR-only' : 'Shared';
    const marks = Object.entries(r.marksDistribution).map(([k, v]) => `${k}m×${v}`).join(', ');
    const lowerCount = r.specIssues.lowercasePhrases.length + r.specIssues.parentheticals.length + r.specIssues.narrowedSubFocus.length;
    lines.push(
      `| \`${r.unitId}\` | ${r.code} | ${rend} | ${r.epShape} | ${r.totalQuestions} | ${r.legacyTasksLessons} | ${r.fieldCoverage.scaffolding}/${r.totalQuestions} | ${r.fieldCoverage.examiner_tip}/${r.totalQuestions} | ${r.fieldCoverage.model_tiers}/${r.totalQuestions} | ${r.fieldCoverage.mark_scheme}/${r.totalQuestions} | ${r.fieldCoverage.inWorkbook}/${r.totalQuestions} | ${marks} | ${r.tariffAndStemFlags.length} | ${lowerCount} |`
    );
  }
  lines.push('');

  const sections = [
    { title: '## 3. Pearson Edexcel (`1HI0`, 15 Units)', filter: (r) => r.boardFamily.startsWith('EDEXCEL_') && !r.boardFamily.startsWith('EDEXCEL_4HI1_') },
    { title: '## 4. AQA GCSE History (`8145`, 11 Units)', filter: (r) => r.boardFamily.startsWith('AQA_') },
    { title: '## 5. OCR GCSE Ancient History (`J198`, 4 Units)', filter: (r) => r.boardFamily.startsWith('OCR_') },
    { title: '## 6. Cambridge IGCSE History (`0470`/`0977`, 5 Units)', filter: (r) => r.boardFamily.startsWith('CIE_0470_') },
    { title: '## 7. Pearson Edexcel International GCSE (`4HI1`, 6 Units)', filter: (r) => r.boardFamily.startsWith('EDEXCEL_4HI1_') },
  ];

  for (const sec of sections) {
    lines.push(sec.title);
    lines.push('');
    for (const r of results.filter(sec.filter)) {
      lines.push(`### \`${r.unitId}\` (${r.code}) — ${r.totalQuestions} lesson Qs | ${r.mockBank.questionCount} mock bank Qs`);
      if (r.missingRequiredFamilies.length) {
        lines.push(`- **Missing Paper Question Families:** \`${r.missingRequiredFamilies.join('`, `')}\``);
      }
      if (r.tariffAndStemFlags.length) {
        lines.push(`- **Tariff / Command-Stem / SPaG Flags (${r.tariffAndStemFlags.length}):**`);
        for (const f of r.tariffAndStemFlags.slice(0, 8)) {
          lines.push(`  - \`${f.lessonId}\` [${f.marks}m]: **${f.flags.join('; ')}** — _${f.stem}_`);
        }
        if (r.tariffAndStemFlags.length > 8) {
          lines.push(`  - _...and ${r.tariffAndStemFlags.length - 8} more (see JSON for full list)_`);
        }
      }
      if (r.specIssues.capTerms.length) {
        lines.push(`- **Capitalised Off-Spec Terms (${r.specIssues.capTerms.length}):**`);
        for (const c of r.specIssues.capTerms.slice(0, 6)) {
          lines.push(`  - \`${c.lessonId}\`: \`${c.terms.join(', ')}\` — _${c.stem}_`);
        }
      }
      if (r.specIssues.parentheticals.length) {
        lines.push(`- **Off-Spec Parenthetical Sub-Constraints (${r.specIssues.parentheticals.length}):**`);
        for (const p of r.specIssues.parentheticals.slice(0, 8)) {
          lines.push(`  - \`${p.lessonId}\`: \`(${p.items.join('), (')})\` — _${p.stem}_`);
        }
      }
      if (r.specIssues.narrowedSubFocus.length) {
        lines.push(`- **Over-Narrowed Sub-Focus Stems (${r.specIssues.narrowedSubFocus.length}):**`);
        for (const n of r.specIssues.narrowedSubFocus.slice(0, 8)) {
          lines.push(`  - \`${n.lessonId}\`: \`${n.matches.join('`, `')}\` — _${n.stem}_`);
        }
      }
      if (r.specIssues.lowercasePhrases.length) {
        lines.push(`- **Lowercase Off-Spec Noun Phrases (${r.specIssues.lowercasePhrases.length} questions flagged):**`);
        for (const l of r.specIssues.lowercasePhrases.slice(0, 8)) {
          lines.push(`  - \`${l.lessonId}\`: \`${l.phrases.join('`, `')}\` — _${l.stem}_`);
        }
        if (r.specIssues.lowercasePhrases.length > 8) {
          lines.push(`  - _...and ${r.specIssues.lowercasePhrases.length - 8} more (see JSON for full list)_`);
        }
      }
      if (r.stimulusIssues.length) {
        lines.push(`- **Missing Stimulus / Source Attachments (${r.stimulusIssues.length}):**`);
        for (const s of r.stimulusIssues.slice(0, 5)) {
          lines.push(`  - \`${s.lessonId}\`: ${s.issue} — _${s.stem}_`);
        }
      }
      if (r.mockBank.tariffAndStemFlags.length || r.mockBank.specIssuesCount > 0) {
        lines.push(`- **Mock Bank Diagnostics:** ${r.mockBank.tariffAndStemFlags.length} tariff/stem flags, ${r.mockBank.specIssuesCount} spec-alignment hits`);
        for (const mf of r.mockBank.tariffAndStemFlags.slice(0, 4)) {
          lines.push(`  - Mock \`${mf.lessonId}\`: **${mf.flags.join('; ')}** — _${mf.stem}_`);
        }
        for (const ms of r.mockBank.sampleSpecIssues.slice(0, 4)) {
          const bits = [...ms.parentheticals, ...ms.narrowedSubFocus, ...ms.lowercasePhrases, ...ms.capTerms].slice(0, 5);
          lines.push(`  - Mock \`${ms.lessonId}\`: \`${bits.join('`, `')}\` — _${ms.stem}_`);
        }
      }
      if (
        !r.missingRequiredFamilies.length &&
        !r.tariffAndStemFlags.length &&
        !r.specIssues.capTerms.length &&
        !r.specIssues.parentheticals.length &&
        !r.specIssues.narrowedSubFocus.length &&
        !r.specIssues.lowercasePhrases.length &&
        !r.stimulusIssues.length &&
        !r.mockBank.tariffAndStemFlags.length &&
        r.mockBank.specIssuesCount === 0
      ) {
        lines.push('- ✅ Zero tariff, stimulus, or spec-alignment issues flagged.');
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

function main() {
  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')).units;
  const { combined: mockBanks, loadErrors } = loadMockBanks();
  const activeUnits = Object.keys(registry).filter((u) => !registry[u].futureOption);

  const results = activeUnits.map((u) => auditUnit(u, registry[u], mockBanks));

  fs.writeFileSync(OUT_JSON, JSON.stringify({ generatedAt: new Date().toISOString(), loadErrors, results }, null, 2), 'utf8');
  fs.writeFileSync(OUT_MD, buildMarkdownReport(results, loadErrors), 'utf8');

  console.log(`✅ Audited ${results.length} GCSE units.`);
  console.log(`   JSON: ${path.relative(ROOT, OUT_JSON)}`);
  console.log(`   MD:   ${path.relative(ROOT, OUT_MD)}`);
}

main();
