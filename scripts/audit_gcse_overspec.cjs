#!/usr/bin/env node
/**
 * scripts/audit_gcse_overspec.cjs
 *
 * Permanent GCSE Over-Specification & Wrong-Key-Topic Bleed Audit Gate (Read-Only, £0.00 Audio)
 *
 * Complements `scripts/audit_gcse_spec_word_lock.cjs` (which checks the specification FLOOR).
 * This script checks the GCSE specification CEILING against official Pearson / Hodder / OCR / AQA
 * textbooks and revision guides in `G:\My Drive\TEXTBOOKS`, separating:
 *   - Tier 1 (£0.00 TTS): Cloze `<strong>` spans, bottom `vss.vocab`, and narrative `**bold**` tags
 *   - Tier 2 (Delta TTS): Beyond-GCSE entities / wrong-Key-Topic bleed inside spoken prose
 *
 * Usage:
 *   node scripts/audit_gcse_overspec.cjs
 *   node scripts/audit_gcse_overspec.cjs eee
 *   node scripts/audit_gcse_overspec.cjs --json
 *   node scripts/audit_gcse_overspec.cjs --refresh-cache
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const pdf = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(ROOT, 'data', 'specifications', 'spec_unit_registry.json');
const CACHE_PATH = path.join(ROOT, 'temp_backups', 'textbook_corpora_cache.json');
const TEXTBOOK_DIR = 'G:\\My Drive\\TEXTBOOKS';

const args = process.argv.slice(2);
const isJson = args.includes('--json');
const refreshCache = args.includes('--refresh-cache');
const filterUnitId = args.find((a) => !a.startsWith('-')) || null;

const TEXTBOOK_MAP = {
  eee: {
    mode: 'textbook',
    files: [
      'Revise Edexcel GCSE (9-1) History Early Elizabethan England Revision Guide and Workbook.pdf',
      'Edexcel 9-1 GCSE - Early Elizabethan England.pdf',
    ],
  },
  edexcel_medicine: {
    mode: 'textbook',
    files: [
      'Revise Edexcel GCSE (9-1) History Medicine in Britain Revision Guide and Workbook (1).pdf',
      'Edexcel 9-1 GCSE - Medicne through time - 1250-present.pdf',
    ],
  },
  crime_punishment: {
    mode: 'textbook',
    files: [
      'Revise Edexcel GCSE (9-1) History Crime and Punishment in Britain Revision Guide and Workbook.pdf',
      'Crime & Punishment Through Time, C1000-present.pdf',
    ],
  },
  american_west: {
    mode: 'textbook',
    files: [
      'Revise Edexcel GCSE (9-1) History The American West Revision Guide and Workbook.pdf',
      'Edexcel 9-1 GCSE - American West.pdf',
    ],
  },
  weimar_nazi_germany: {
    mode: 'textbook',
    files: [
      'Copy of Edexcel 9-1 GCSE - Weimar and Nazi Germany 1918-1939.pdf',
      'Hodder GCSE history for Edexcel. Weimar and Nazi Germany, 1918-39.epub',
    ],
  },
  gcse_cold_war: {
    mode: 'textbook',
    files: ['Superpower Relations & the Cold War 1941-91.pdf'],
  },
  usa: {
    mode: 'textbook',
    files: ['USA, 1954-75_ Conflict at Home & Abroad.pdf'],
  },
  anglo_saxon_norman: {
    mode: 'textbook',
    files: ['Hodder GCSE History for Edexcel. Anglo-Saxon and Norman England, c1060\u201388.pdf'],
  },
  ocr_persian_empire: {
    mode: 'textbook',
    files: ['OCR Ancient History GCSE Component 1 - Greece and Persia.epub'],
  },
  ocr_alexander: {
    mode: 'textbook',
    files: ['OCR Ancient History GCSE Component 1 - Greece and Persia.epub'],
  },
  ocr_foundations_of_rome: {
    mode: 'textbook',
    files: ['OCR Ancient History GCSE Component 2. Rome.epub'],
  },
  ocr_cleopatra: {
    mode: 'textbook',
    files: ['OCR Ancient History GCSE Component 2. Rome.epub'],
  },
  aqa_germany: {
    mode: 'textbook',
    files: [
      'AQA GCSE Modern World History Revision Guide 2nd Edition.pdf',
      'Copy of Edexcel 9-1 GCSE - Weimar and Nazi Germany 1918-1939.pdf',
    ],
  },
  aqa_conflict_interwar: {
    mode: 'textbook',
    files: ['AQA GCSE Modern World History Revision Guide 2nd Edition.pdf'],
  },
  aqa_cold_war: {
    mode: 'textbook',
    files: ['AQA GCSE Modern World History Revision Guide 2nd Edition.pdf'],
  },
  cie_20c_core: {
    mode: 'proxy',
    files: ['AQA GCSE Modern World History Revision Guide 2nd Edition.pdf'],
  },
  cie_germany: {
    mode: 'proxy',
    files: ['AQA GCSE Modern World History Revision Guide 2nd Edition.pdf'],
  },
  cie_russia: {
    mode: 'proxy',
    files: ['AQA GCSE Modern World History Revision Guide 2nd Edition.pdf'],
  },
  cie_usa: {
    mode: 'proxy',
    files: ['AQA GCSE Modern World History Revision Guide 2nd Edition.pdf'],
  },
  cie_ww1: {
    mode: 'proxy',
    files: ['AQA GCSE Modern World History Revision Guide 2nd Edition.pdf'],
  },
  aqa_health_people: {
    mode: 'proxy',
    files: ['Edexcel 9-1 GCSE - Medicne through time - 1250-present.pdf'],
  },
  aqa_elizabethan_england: {
    mode: 'proxy',
    files: ['Edexcel 9-1 GCSE - Early Elizabethan England.pdf'],
  },
  aqa_norman_england: { mode: 'spec_only', files: [] },
  aqa_power_people: { mode: 'spec_only', files: [] },
  aqa_migration_empires: { mode: 'spec_only', files: [] },
  aqa_america_opportunity: { mode: 'spec_only', files: [] },
  cme_new: { mode: 'spec_only', files: [] },
  migrants_britain: { mode: 'spec_only', files: [] },
  warfare_british_society: { mode: 'spec_only', files: [] },
  henry_viii_ministers: { mode: 'spec_only', files: [] },
  richard_and_john: { mode: 'spec_only', files: [] },
};

const STOP_WORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'almost', 'alone', 'along', 'already',
  'although', 'always', 'among', 'ancient', 'another', 'around', 'became', 'because',
  'become', 'before', 'began', 'begin', 'behind', 'being', 'below', 'between', 'beyond',
  'billion', 'black', 'blood', 'bread', 'brief', 'britain', 'british', 'broad', 'broken',
  'built', 'called', 'cannot', 'cause', 'caused', 'causes', 'centre', 'century', 'certain',
  'change', 'changed', 'changes', 'church', 'cities', 'civil', 'claim', 'claims', 'clear',
  'close', 'closed', 'common', 'control', 'controlled', 'could', 'country', 'court',
  'crisis', 'crown', 'death', 'debate', 'decided', 'deep', 'defeat', 'defence', 'direct',
  'directly', 'divided', 'during', 'early', 'eastern', 'effect', 'effects', 'eight',
  'england', 'english', 'enough', 'entire', 'europe', 'european', 'event', 'events',
  'every', 'example', 'factor', 'factors', 'failed', 'failure', 'family', 'famous',
  'federal', 'fifty', 'fight', 'fighting', 'final', 'finally', 'first', 'follow',
  'followed', 'following', 'force', 'forced', 'forces', 'foreign', 'former', 'forty',
  'found', 'founded', 'fourth', 'france', 'french', 'front', 'full', 'fully', 'further',
  'german', 'germany', 'given', 'global', 'government', 'great', 'greater', 'greek',
  'ground', 'group', 'groups', 'growing', 'growth', 'hands', 'heavy', 'higher', 'himself',
  'history', 'home', 'house', 'houses', 'however', 'human', 'hundred', 'impact',
  'important', 'improve', 'improved', 'including', 'increase', 'increased', 'instead',
  'into', 'invasion', 'island', 'israeli', 'issue', 'issues', 'itself', 'just', 'keep',
  'killed', 'king', 'kingdom', 'kings', 'known', 'labour', 'land', 'lands', 'large',
  'larger', 'largest', 'lasted', 'later', 'leaders', 'leading', 'least', 'leave',
  'legal', 'less', 'letter', 'letters', 'level', 'life', 'likely', 'limited', 'lines',
  'little', 'lived', 'living', 'local', 'london', 'longer', 'loses', 'loss', 'losses',
  'lower', 'major', 'making', 'many', 'march', 'market', 'massive', 'matter', 'means',
  'media', 'medical', 'members', 'method', 'methods', 'middle', 'might', 'military',
  'million', 'modern', 'money', 'month', 'months', 'moral', 'more', 'most', 'mostly',
  'moved', 'movement', 'much', 'multiple', 'must', 'nation', 'national', 'naval', 'navy',
  'nearly', 'needed', 'never', 'newly', 'night', 'nineteen', 'north', 'northern',
  'number', 'numbers', 'occupied', 'offer', 'offered', 'official', 'often', 'older',
  'only', 'open', 'opened', 'order', 'ordered', 'orders', 'other', 'others', 'outside',
  'over', 'owned', 'palestinian', 'paper', 'parliament', 'part', 'parts', 'party',
  'passed', 'peace', 'people', 'period', 'permanent', 'personal', 'phase', 'place',
  'placed', 'places', 'plain', 'plan', 'planned', 'plans', 'point', 'points', 'police',
  'policies', 'policy', 'political', 'poor', 'popular', 'population', 'position', 'power',
  'powers', 'practice', 'pressure', 'prevent', 'price', 'prices', 'prison', 'private',
  'problem', 'problems', 'process', 'progress', 'promise', 'promised', 'protect',
  'protest', 'proved', 'provide', 'provided', 'public', 'punishment', 'purpose',
  'queen', 'quick', 'quickly', 'quite', 'rather', 'reached', 'reaction', 'reason',
  'reasons', 'rebel', 'rebels', 'recent', 'record', 'reduce', 'reduced', 'reform',
  'reforms', 'refugees', 'regime', 'region', 'regions', 'reign', 'relations', 'relief',
  'religion', 'religious', 'remain', 'remained', 'report', 'required', 'research',
  'resistance', 'resources', 'response', 'result', 'results', 'return', 'returned',
  'revolt', 'right', 'rights', 'rise', 'rising', 'rival', 'rivalry', 'roman', 'rough',
  'roughly', 'royal', 'rule', 'ruled', 'ruler', 'rulers', 'rules', 'russia', 'russian',
  'said', 'sailed', 'sailors', 'same', 'scale', 'school', 'schools', 'scottish',
  'second', 'secret', 'sector', 'secure', 'seized', 'sent', 'serious', 'served',
  'service', 'seven', 'several', 'severe', 'sharp', 'sharply', 'ships', 'short',
  'should', 'showed', 'shown', 'shows', 'side', 'sides', 'since', 'single', 'sister',
  'situation', 'sixty', 'small', 'smaller', 'social', 'society', 'soldiers', 'solid',
  'some', 'soon', 'source', 'sources', 'south', 'southern', 'soviet', 'spain',
  'spanish', 'special', 'speech', 'speed', 'spent', 'spread', 'stage', 'stand',
  'started', 'state', 'states', 'still', 'stood', 'stopped', 'story', 'strategy',
  'street', 'streets', 'strength', 'strict', 'strike', 'strong', 'stronger', 'struggle',
  'students', 'study', 'style', 'success', 'such', 'sudden', 'suddenly', 'suffered',
  'summer', 'support', 'supported', 'supporters', 'supreme', 'sure', 'surface', 'system',
  'systems', 'taken', 'taking', 'talks', 'target', 'taxes', 'teaching', 'teams',
  'technology', 'terms', 'terror', 'their', 'them', 'themselves', 'then', 'theory',
  'there', 'these', 'they', 'thing', 'things', 'think', 'third', 'thirty', 'this',
  'those', 'though', 'thought', 'thousand', 'thousands', 'threat', 'three', 'through',
  'throughout', 'thrown', 'time', 'times', 'today', 'together', 'told', 'took',
  'total', 'toward', 'towards', 'town', 'towns', 'trade', 'traditional', 'trained',
  'training', 'transport', 'treated', 'treatment', 'treaty', 'trial', 'trials',
  'tribes', 'tried', 'troops', 'true', 'trust', 'trying', 'turn', 'turned', 'turning',
  'twelve', 'twenty', 'twice', 'under', 'union', 'united', 'until', 'upper', 'urban',
  'used', 'using', 'usual', 'usually', 'value', 'various', 'vast', 'very', 'victory',
  'view', 'views', 'village', 'villages', 'violence', 'violent', 'visit', 'votes',
  'wages', 'wanted', 'warfare', 'warning', 'wars', 'water', 'waves', 'wealth',
  'weapon', 'weapons', 'weeks', 'well', 'were', 'west', 'western', 'what', 'when',
  'where', 'whereas', 'whether', 'which', 'while', 'white', 'whole', 'whose', 'wide',
  'widespread', 'wife', 'will', 'willing', 'wind', 'winds', 'winter', 'within',
  'without', 'women', 'won', 'wood', 'wooden', 'word', 'words', 'work', 'worked',
  'workers', 'working', 'works', 'world', 'worse', 'worst', 'would', 'writing',
  'written', 'wrote', 'year', 'years', 'young', 'youth',
]);

function decodeEntities(str) {
  return String(str || '')
    .replace(/&amp;/gi, '&')
    .replace(/&rsquo;|&lsquo;|&#39;|&apos;/gi, "'")
    .replace(/&rdquo;|&ldquo;|&quot;/gi, '"')
    .replace(/&ndash;|&mdash;/gi, '-')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function norm(raw) {
  return decodeEntities(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[\u2018\u2019']/g, "'")
    .replace(/\b([a-z0-9]+)'s\b/gi, '$1')
    .replace(/\b([a-z0-9]+s)'\b/gi, '$1')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenInCorpus(word, corpus, corpusNoSpace) {
  if (!word || !corpus) return false;
  if (word.length <= 3) {
    return new RegExp(`\\b${word}\\b`).test(corpus);
  }
  const variants = [word];
  if (word.includes('isation')) variants.push(word.replace(/isation/g, 'ization'));
  if (word.includes('ization')) variants.push(word.replace(/ization/g, 'isation'));
  if (word.endsWith('ise')) variants.push(word.slice(0, -3) + 'ize');
  if (word.endsWith('ize')) variants.push(word.slice(0, -3) + 'ise');
  if (word.endsWith('ised')) variants.push(word.slice(0, -4) + 'ized');
  if (word.endsWith('ized')) variants.push(word.slice(0, -4) + 'ised');

  for (const v of variants) {
    if (corpus.includes(v)) return true;
    if (corpusNoSpace && v.length >= 6 && corpusNoSpace.includes(v)) return true;
    if (v.endsWith('ians') && corpus.includes(v.slice(0, -1))) return true;
    if (v.endsWith('s') && v.length > 4 && corpus.includes(v.slice(0, -1))) return true;
    if (v.endsWith('es') && v.length > 5 && corpus.includes(v.slice(0, -2))) return true;
    if (v.endsWith('ies') && v.length > 5 && corpus.includes(v.slice(0, -3) + 'y')) return true;
    if (v.endsWith('ed') && v.length > 5 && corpus.includes(v.slice(0, -2))) return true;
    if (v.endsWith('ing') && v.length > 6 && corpus.includes(v.slice(0, -3))) return true;
  }
  return false;
}

function phraseInCorpus(rawPhrase, corpus, specCorpus, combinedNoSpace) {
  const np = norm(rawPhrase);
  if (!np || np.length < 4 || /^\d+$/.test(np)) return true;
  if (/^(interpretation|importance|narrative account|question \d+|historic environment studio)/i.test(np)) return true;
  const combined = `${corpus} ${specCorpus}`;
  if (combined.includes(np)) return true;
  const npNoSpace = np.replace(/\s+/g, '');
  if (combinedNoSpace && npNoSpace.length >= 6 && combinedNoSpace.includes(npNoSpace)) return true;
  const tokens = np
    .split(' ')
    .filter((w) => w.length >= 4 && !/^\d+$/.test(w) && !STOP_WORDS.has(w));
  if (tokens.length === 0) return true;
  return tokens.every((t) => tokenInCorpus(t, combined, combinedNoSpace));
}

function isProperOrEntity(rawPhrase) {
  const clean = decodeEntities(rawPhrase).replace(/<[^>]+>/g, ' ').replace(/\*\*/g, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 0) return false;
  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '');
    if (!w) continue;
    // Internal capitalised word or acronym or non-English/Latin/number-statute marker
    if (i > 0 && /^[A-Z]/.test(w)) return true;
    if (/^[A-Z]{2,}$/.test(w)) return true;
    if (i === 0 && /^[A-Z][a-z]+/.test(w) && !STOP_WORDS.has(w.toLowerCase())) {
      // Single or first-word capitalised proper noun (ignore generic starters)
      if (!/^(The|A|An|In|On|By|At|To|For|From|With|After|Before|Under|Over|During|When|Why|How|Early|Late|New|Old|Great|First|Second|Third|King|Queen|Act|Treaty|Battle|War|Church|Lord|Sir|Duke|Earl|Pope|Dr|Mr)$/i.test(w)) {
        return true;
      }
    }
  }
  return false;
}

function readEpubText(epubPath) {
  const ps = [
    'Add-Type -AssemblyName System.IO.Compression.FileSystem',
    `$z = [System.IO.Compression.ZipFile]::OpenRead('${epubPath.replace(/'/g, "''")}')`,
    '$sb = New-Object System.Text.StringBuilder',
    'foreach ($e in $z.Entries) { if ($e.FullName -match "\\.(xhtml|html|htm)$") { $sr = New-Object System.IO.StreamReader($e.Open()); [void]$sb.Append(" ").Append($sr.ReadToEnd()); $sr.Close() } }',
    '$z.Dispose()',
    '$sb.ToString() -replace "<[^>]+>", " "',
  ].join('; ');
  const res = spawnSync('powershell', ['-NoProfile', '-Command', ps], {
    maxBuffer: 60 * 1024 * 1024,
    encoding: 'utf8',
  });
  if (res.status !== 0) {
    throw new Error(`EPUB extraction failed for ${epubPath}: ${res.stderr}`);
  }
  return res.stdout || '';
}

async function loadTextbookCorpora() {
  let cache = {};
  if (!refreshCache && fs.existsSync(CACHE_PATH)) {
    try {
      cache = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
    } catch {
      cache = {};
    }
  }

  const allFiles = new Set();
  for (const cfg of Object.values(TEXTBOOK_MAP)) {
    for (const f of cfg.files) allFiles.add(f);
  }

  let cacheDirty = false;
  const corpora = {};

  for (const fname of allFiles) {
    const fullPath = path.join(TEXTBOOK_DIR, fname);
    if (!fs.existsSync(fullPath)) {
      corpora[fname] = '';
      continue;
    }
    const stat = fs.statSync(fullPath);
    const cached = cache[fname];
    if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size && cached.text) {
      corpora[fname] = cached.text;
      continue;
    }

    let rawText = '';
    if (fname.toLowerCase().endsWith('.pdf')) {
      const parsed = await pdf(fs.readFileSync(fullPath));
      rawText = parsed.text || '';
    } else if (fname.toLowerCase().endsWith('.epub')) {
      rawText = readEpubText(fullPath);
    }
    const normalized = norm(rawText);
    corpora[fname] = normalized;
    cache[fname] = { mtimeMs: stat.mtimeMs, size: stat.size, text: normalized };
    cacheDirty = true;
  }

  if (cacheDirty) {
    fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
    fs.writeFileSync(CACHE_PATH, JSON.stringify(cache));
  }
  return corpora;
}

function getLessonKtNumber(lesson, idx, unitId) {
  const t = `${lesson.key_topic || ''} ${lesson.title || ''}`;
  const m = t.match(/KT\s*(\d+)/i);
  if (m) return parseInt(m[1], 10);
  const idMatch = String(lesson.id || '').match(/^lesson_(\d+)_\d+/i);
  if (idMatch) return parseInt(idMatch[1], 10);
  if (unitId === 'gcse_cold_war' || unitId === 'american_west') return Math.floor(idx / 4) + 1;
  if (unitId === 'spain_new_world') return idx < 4 ? 1 : idx < 9 ? 2 : 3;
  if (unitId === 'british_america') return idx < 5 ? 1 : idx < 11 ? 2 : 3;
  return null;
}

function buildKtAnchorMap(spec) {
  const sections = spec.sections || [];
  const ktPhrases = new Map();
  sections.forEach((sec, secIdx) => {
    const kt = sec.keyTopicNumber || secIdx + 1;
    const phrases = new Set();
    for (const topic of sec.topics || []) {
      for (const pt of topic.points || []) {
        const chunks = String(pt).split(/[;:,()]/);
        for (const ch of chunks) {
          const n = norm(ch);
          const toks = n.split(' ').filter((w) => w.length >= 5 && !STOP_WORDS.has(w));
          if (toks.length >= 2) phrases.add(n);
        }
      }
    }
    ktPhrases.set(kt, phrases);
  });
  // Keep only phrases that appear in exactly 1 KT and are >= 2 words and >= 12 chars
  const exclusive = new Map();
  for (const [kt, set] of ktPhrases.entries()) {
    const unique = [];
    for (const p of set) {
      if (p.length < 12) continue;
      let count = 0;
      for (const otherSet of ktPhrases.values()) {
        if (otherSet.has(p)) count++;
      }
      if (count === 1) unique.push(p);
    }
    exclusive.set(kt, unique);
  }
  return exclusive;
}

function auditUnit(unitId, regEntry, corpora) {
  const unitPath = path.join(ROOT, 'data', `${unitId}.json`);
  const specPath = path.join(ROOT, 'public', 'data', 'specifications', regEntry.specFile);
  const unit = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const specCorpus = norm(JSON.stringify(spec));
  const ktExclusive = buildKtAnchorMap(spec);

  const tbCfg = TEXTBOOK_MAP[unitId] || { mode: 'spec_only', files: [] };
  const tbCorpus = tbCfg.files.map((f) => corpora[f] || '').join(' ');
  const hasTextbook = tbCfg.mode !== 'spec_only' && tbCorpus.trim().length > 10000;
  const combinedNoSpace = `${tbCorpus} ${specCorpus}`.replace(/\s+/g, '');

  let redCount = 0;
  let amberCount = 0;
  let greenCount = 0;
  let tier1Fixes = 0;
  let tier2Blocks = 0;
  const lessonReports = [];

  (unit.lessons || []).forEach((lesson, idx) => {
    if (regEntry.skipLesson0 && idx === 0) return;
    const kt = getLessonKtNumber(lesson, idx, unitId);
    const vss = lesson.visual_story_sheet || {};
    const clozeMisses = [];
    const vocabMisses = [];
    const proseBoldMisses = [];
    const ktBleedHits = [];

    // 1. VSS Cloze Targets (<strong>...</strong> in cards)
    (vss.cards || []).forEach((card, cIdx) => {
      const strongs = [...String(card.html || '').matchAll(/<strong>(.*?)<\/strong>/gi)].map((m) =>
        decodeEntities(m[1]).replace(/<[^>]+>/g, '').trim()
      );
      for (const term of strongs) {
        if (!hasTextbook) continue;
        if (!phraseInCorpus(term, tbCorpus, specCorpus, combinedNoSpace)) {
          clozeMisses.push({ card: cIdx + 1, term, proper: isProperOrEntity(term) });
        }
      }
    });

    // 2. VSS Bottom Key Terms
    (vss.vocab || []).forEach((v) => {
      const rawTerm = Array.isArray(v) ? v[0] : v && (v.term || v.word || '');
      const cleanTerm = decodeEntities(rawTerm).replace(/^\d+\.\s*/, '').trim();
      if (!cleanTerm || !hasTextbook) return;
      if (!phraseInCorpus(cleanTerm, tbCorpus, specCorpus, combinedNoSpace)) {
        vocabMisses.push(cleanTerm);
      }
    });

    // 3. Narrative Block Bold Terms (**...** or <strong>...</strong>)
    let blocksWithBolds = 0;
    (lesson.narrative_blocks || []).forEach((blk, bIdx) => {
      const txt = String(blk.text || blk.content || '');
      const bolds = [
        ...[...txt.matchAll(/\*\*(.*?)\*\*/g)].map((m) => m[1]),
        ...[...txt.matchAll(/<strong>(.*?)<\/strong>/gi)].map((m) => m[1]),
      ]
        .map((s) => decodeEntities(s).replace(/<[^>]+>/g, '').trim())
        .filter(Boolean);
      let blkHit = false;
      for (const term of bolds) {
        if (!hasTextbook) continue;
        if (!phraseInCorpus(term, tbCorpus, specCorpus, combinedNoSpace)) {
          const proper = isProperOrEntity(term);
          if (proper) {
            proseBoldMisses.push({ block: bIdx + 1, term });
            blkHit = true;
          }
        }
      }
      if (blkHit) blocksWithBolds++;
    });

    // 4. Wrong-Key-Topic Bleed Detector (checked against all units, including spec_only)
    if (kt != null) {
      const lessonNorm = norm(
        (lesson.narrative_blocks || []).map((b) => b.text || b.content || '').join(' ') +
          ' ' +
          (vss.cards || []).map((c) => c.html || '').join(' ')
      );
      for (const [otherKt, phrases] of ktExclusive.entries()) {
        if (otherKt === kt) continue;
        for (const p of phrases) {
          if (lessonNorm.includes(p)) {
            ktBleedHits.push({ fromKt: otherKt, phrase: p });
          }
        }
      }
    }

    const highConfCloze = clozeMisses.filter((x) => x.proper);
    const allTier1 = clozeMisses.length + vocabMisses.length;
    tier1Fixes += allTier1;

    // Classify lesson
    let severity = 'GREEN';
    const entitySignal = highConfCloze.length + vocabMisses.length + proseBoldMisses.length;
    if (
      proseBoldMisses.length >= 3 ||
      (highConfCloze.length >= 2 && proseBoldMisses.length >= 2) ||
      ktBleedHits.length >= 2 ||
      entitySignal >= 6
    ) {
      severity = 'RED';
      redCount++;
      tier2Blocks += Math.max(blocksWithBolds, ktBleedHits.length > 0 ? 1 : 0);
    } else if (allTier1 >= 2 || proseBoldMisses.length >= 1 || ktBleedHits.length >= 1) {
      severity = 'AMBER';
      amberCount++;
    } else {
      greenCount++;
    }

    if (severity !== 'GREEN' || clozeMisses.length || vocabMisses.length || proseBoldMisses.length || ktBleedHits.length) {
      lessonReports.push({
        lessonIndex: idx + 1,
        id: lesson.id,
        title: lesson.title,
        kt,
        severity,
        clozeMisses,
        vocabMisses,
        proseBoldMisses,
        ktBleedHits,
      });
    }
  });

  return {
    unitId,
    examBoard: regEntry.examBoard,
    code: regEntry.code,
    refMode: tbCfg.mode,
    refFiles: tbCfg.files,
    totalLessons: (unit.lessons || []).length - (regEntry.skipLesson0 ? 1 : 0),
    redCount,
    amberCount,
    greenCount,
    tier1Fixes,
    tier2Blocks,
    lessons: lessonReports,
  };
}

(async () => {
  const reg = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')).units;
  const liveUnits = Object.entries(reg).filter(
    ([id, u]) => !u.futureOption && fs.existsSync(path.join(ROOT, 'data', `${id}.json`)) && (!filterUnitId || id === filterUnitId)
  );

  if (liveUnits.length === 0) {
    console.error(`No matching live GCSE unit found for filter: ${filterUnitId}`);
    process.exit(1);
  }

  const corpora = await loadTextbookCorpora();
  const results = liveUnits.map(([id, u]) => auditUnit(id, u, corpora));

  if (isJson) {
    console.log(JSON.stringify({ generatedAt: new Date().toISOString(), units: results }, null, 2));
    return;
  }

  console.log('\n========================================================================================');
  console.log('📊 GCSE OVER-SPECIFICATION & KEY-TOPIC BLEED AUDIT (READ-ONLY | £0.00 AUDIO)');
  console.log('========================================================================================');
  console.log(
    'Unit'.padEnd(24) +
      'Code'.padEnd(11) +
      'Mode'.padEnd(10) +
      'Lessons'.padEnd(8) +
      '🔴Red'.padEnd(7) +
      '🟡Amb'.padEnd(7) +
      '🟢Grn'.padEnd(7) +
      '£0 Fix'.padEnd(8) +
      'ProseBlk'
  );
  console.log('-'.repeat(88));
  for (const r of results) {
    console.log(
      r.unitId.padEnd(24) +
        r.code.padEnd(11) +
        r.refMode.padEnd(10) +
        String(r.totalLessons).padEnd(8) +
        String(r.redCount).padEnd(7) +
        String(r.amberCount).padEnd(7) +
        String(r.greenCount).padEnd(7) +
        String(r.tier1Fixes).padEnd(8) +
        String(r.tier2Blocks)
    );
  }

  for (const r of results) {
    const highlights = r.lessons.filter((l) => l.severity === 'RED' || l.ktBleedHits.length > 0 || l.vocabMisses.length > 0);
    if (highlights.length === 0) continue;
    console.log(`\n--- ${r.unitId.toUpperCase()} (${r.code}, ${r.refMode}) ---`);
    for (const l of highlights) {
      console.log(`  [${l.severity}] L${l.lessonIndex} ${l.title}`);
      if (l.proseBoldMisses.length) {
        console.log(`     Prose bolds beyond TB: ${l.proseBoldMisses.map((x) => `B${x.block} "${x.term}"`).join(' | ')}`);
      }
      if (l.clozeMisses.length) {
        console.log(`     VSS Cloze beyond TB:   ${l.clozeMisses.map((x) => `C${x.card} "${x.term}"`).join(' | ')}`);
      }
      if (l.vocabMisses.length) {
        console.log(`     VSS Vocab beyond TB:   ${l.vocabMisses.join(' | ')}`);
      }
      if (l.ktBleedHits.length) {
        console.log(`     KT Bleed hits:         ${l.ktBleedHits.map((x) => `KT${x.fromKt} "${x.phrase}"`).join(' | ')}`);
      }
    }
  }
})();
