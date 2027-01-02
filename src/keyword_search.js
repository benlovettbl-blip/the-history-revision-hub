/**
 * Keyword, Historical Figure & Curriculum Search Engine
 * Instant in-memory search across 1,800+ vocabulary terms, flashcards,
 * key historical figures, chronology milestones, and syllabus lessons.
 */

import {
  isStaffModeActive,
  canAccessUnitPdfs,
} from './data/staff_access.js';

let _unitResourcesCatalogCache = null;
let _unitResourcesCatalogPromise = null;
function ensureResourcesCatalogLoaded() {
  if (_unitResourcesCatalogCache) return Promise.resolve(_unitResourcesCatalogCache);
  if (!_unitResourcesCatalogPromise) {
    _unitResourcesCatalogPromise = import('./data/unit_resources_catalog.js')
      .then((mod) => {
        _unitResourcesCatalogCache = mod.UNIT_RESOURCES_CATALOG || {};
        return _unitResourcesCatalogCache;
      })
      .catch(() => ({}));
  }
  return _unitResourcesCatalogPromise;
}
import { isUnitAllowedForSchool } from './engine/school_config.js';
import { isVerifiedPdf } from './verified_pdf_manifest.js';
import { isKs2ActiveContext, isKs2UnitId } from './utils/ks2_mode.js';
import { isKs1ActiveContext, isKs1UnitId } from './utils/ks1_mode.js';
import { getCanonicalUnitTitle } from './data/unit_titles.js';
import { resolvePdfUrl } from './engine/assets.js';
import { hasVerifiedStaffSession } from './engine/staff_auth.js';
import { ensureUnitLoaded } from './storage.js';

let _examAdapterMod = null;
let _examAdapterPromise = null;
function ensureExamAdapterLoaded() {
  if (_examAdapterMod) return Promise.resolve(_examAdapterMod);
  if (!_examAdapterPromise) {
    _examAdapterPromise = import('./engine/exam_practice_adapter.js')
      .then((mod) => {
        _examAdapterMod = mod;
        return mod;
      })
      .catch(() => null);
  }
  return _examAdapterPromise;
}

function hasLessonExamPracticeFast(lesson) {
  if (_examAdapterMod && typeof _examAdapterMod.hasLessonExamPractice === 'function') {
    return _examAdapterMod.hasLessonExamPractice(lesson);
  }
  const ep = lesson?.exam_practice;
  if (!ep) return false;
  if (Array.isArray(ep)) return ep.length > 0;
  return Boolean(
    (Array.isArray(ep.questions) && ep.questions.length > 0) ||
      ep.question ||
      ep.part_a?.question ||
      ep.part_b?.question,
  );
}

function getNormalizedExamQuestionsFast(lesson, unitId, opts) {
  if (_examAdapterMod && typeof _examAdapterMod.getNormalizedExamQuestions === 'function') {
    return _examAdapterMod.getNormalizedExamQuestions(lesson, unitId, opts);
  }
  const ep = lesson?.exam_practice;
  if (!ep) return [];
  const rawList = Array.isArray(ep)
    ? ep
    : Array.isArray(ep.questions)
      ? ep.questions
      : ep.question
        ? [ep]
        : [ep.part_a, ep.part_b].filter(Boolean);
  return rawList
    .filter((q) => q && (q.question || q.prompt))
    .map((q) => ({
      question: q.question || q.prompt || '',
      marks: q.marks || '',
      projectorMarksLabel: q.marks ? `${q.marks} Marks` : 'Exam Question',
    }));
}

let searchIndex = [];
let isInitialized = false;
let activeFilter = 'all'; // 'all' | 'resource' | 'figure' | 'vocab' | 'source' | 'lesson' | 'timeline' | 'exam'
let activeStageFilter = 'all'; // 'all' | 'this_unit' | 'Key Stage 2' | 'Key Stage 3' | 'GCSE'
let currentResults = [];
let selectedResultIndex = -1;
let searchDebounceTimer = null;
let isHydratingFullDb = false;
let semanticConceptData = null;
let semanticConceptPromise = null;
let currentSemanticItems = [];

function loadSemanticConceptIndex() {
  if (semanticConceptData) return Promise.resolve(semanticConceptData);
  if (semanticConceptPromise) return semanticConceptPromise;
  semanticConceptPromise = fetch('/data/semantic_search_concepts.json', { credentials: 'same-origin' })
    .then((res) => (res.ok ? res.json() : null))
    .then((json) => {
      if (json && Array.isArray(json.concepts)) {
        semanticConceptData = json;
      }
      return semanticConceptData;
    })
    .catch(() => null);
  return semanticConceptPromise;
}

function getSearchSafeguardContext() {
  const activeUnit = getActiveUnitId();
  const unlockAllStages =
    typeof window !== 'undefined' && window.__hhSearchUnlockAllStages === true;
  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  let hasKs1SessionPortal = false;
  let hasKs2SessionPortal = false;
  try {
    hasKs1SessionPortal =
      typeof sessionStorage !== 'undefined' && sessionStorage.getItem('hh_portal') === 'ks1';
    hasKs2SessionPortal =
      typeof sessionStorage !== 'undefined' && sessionStorage.getItem('hh_portal') === 'ks2';
  } catch (_) {}
  const isKs1Portal =
    !unlockAllStages &&
    (hasKs1SessionPortal || Boolean(urlParams && urlParams.get('portal') === 'ks1'));
  const isKs2Portal =
    !isKs1Portal &&
    !unlockAllStages &&
    (hasKs2SessionPortal || Boolean(urlParams && urlParams.get('portal') === 'ks2'));
  const isKs1 = !unlockAllStages && (isKs1ActiveContext(activeUnit) || isKs1Portal);
  const isKs2 = !isKs1 && !unlockAllStages && (isKs2ActiveContext(activeUnit) || isKs2Portal);
  const isLocked = Boolean(
    urlParams &&
      (urlParams.get('locked') === 'true' ||
        urlParams.get('mode') === 'pupil' ||
        urlParams.get('safeguard') === 'true'),
  );
  return { activeUnit, isKs1, isKs2, isLocked };
}

function itemPassesSemanticFences(hit, { activeUnit, isKs1, isKs2, isLocked }, stageFilter = 'all') {
  if (!hit || isKs1) return false;
  if (hit.u && !isUnitAllowedForSchool(hit.u)) return false;
  if (isLocked && activeUnit && hit.u && hit.u !== activeUnit) return false;
  if (isKs2) {
    const okSrc = (hit.k === 'src' || hit.k === 'les') && isKs2UnitId(hit.u);
    const okGal = hit.k === 'gal' && hit.ks2Safe === true && (!hit.u || isKs2UnitId(hit.u));
    if (!okSrc && !okGal) return false;
  }
  if (stageFilter === 'this_unit') {
    if (!activeUnit || hit.u !== activeUnit) return false;
  } else if (stageFilter && stageFilter !== 'all') {
    const ksMap = { 'Key Stage 2': 'KS2', 'Key Stage 3': 'KS3', GCSE: 'GCSE' };
    const want = ksMap[stageFilter];
    if (want && hit.ks && hit.ks !== want) return false;
    if (want && !hit.ks && hit.k !== 'gal' && hit.k !== 'mus' && hit.k !== 'ww') return false;
  }
  return true;
}

function matchSemanticConcepts(query, ctx, stageFilter = 'all', maxItems = 6) {
  if (!semanticConceptData || !Array.isArray(semanticConceptData.concepts)) return { label: '', items: [] };
  if (ctx.isKs1 || !query || query.trim().length < 3) return { label: '', items: [] };

  const q = normalizeSearchText(query).trim();
  const qTokens = q
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !SEARCH_STOPWORDS.has(t));

  const scoredConcepts = [];
  for (const c of semanticConceptData.concepts) {
    const pool = ctx.isKs2 ? c.ks2Hits || [] : c.allHits || [];
    if (!pool.length) continue;

    let bestScore = 0;
    const labelNorm = normalizeSearchText(c.label || '');
    const candidates = [labelNorm, ...(c.aliases || []).map((a) => normalizeSearchText(a))];

    for (const alias of candidates) {
      if (!alias) continue;
      if (q === alias) {
        bestScore = Math.max(bestScore, 100);
      } else if (alias.length >= 4 && q.includes(alias)) {
        bestScore = Math.max(bestScore, 84);
      } else if (q.length >= 4 && alias.includes(q)) {
        bestScore = Math.max(bestScore, 72);
      } else {
        for (const tok of qTokens) {
          if (tok.length >= 4 && alias.includes(tok)) {
            bestScore = Math.max(bestScore, 52);
          } else if (tok.length >= 5 && alias.length >= 5 && !alias.includes(' ')) {
            if (
              Math.abs(tok.length - alias.length) <= 1 &&
              (tok[0] === alias[0] || (tok[0] === alias[1] && tok[1] === alias[0])) &&
              damerauLevenshtein(tok, alias) === 1
            ) {
              bestScore = Math.max(bestScore, 64);
            }
          }
        }
      }
    }

    if (bestScore > 0) {
      scoredConcepts.push({ c, bestScore, pool });
    }
  }

  scoredConcepts.sort((a, b) => b.bestScore - a.bestScore);
  const topConcepts = scoredConcepts.slice(0, 2);
  if (!topConcepts.length) return { label: '', items: [], bestScore: 0 };

  const seen = new Set();
  const items = [];
  for (const tc of topConcepts) {
    for (const hit of tc.pool) {
      if (items.length >= maxItems) break;
      if (!itemPassesSemanticFences(hit, ctx, stageFilter)) continue;
      const key = `${hit.k}:${hit.u || ''}:${hit.li ?? ''}:${hit.t}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({ ...hit, conceptLabel: tc.c.label });
    }
  }
  return { label: topConcepts[0].c.label, items, bestScore: topConcepts[0].bestScore };
}

function getSemanticNeighborsForLexicalHits(results, ctx, maxItems = 3) {
  if (!semanticConceptData || !semanticConceptData.lessonRelated || ctx.isKs1 || !results.length) {
    return [];
  }
  const seen = new Set();
  const out = [];
  const topLessons = results
    .filter((r) => r.unitId && typeof r.lessonIndex === 'number')
    .slice(0, 3);
  for (const r of topLessons) {
    const bucket = semanticConceptData.lessonRelated[`${r.unitId}::${r.lessonIndex}`];
    if (!bucket) continue;
    const list = ctx.isKs2 ? bucket.ks2 || [] : bucket.all || [];
    for (const hit of list) {
      if (out.length >= maxItems) break;
      if (!itemPassesSemanticFences(hit, ctx, 'all')) continue;
      const key = `${hit.k}:${hit.href || hit.t}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ ...hit });
    }
  }
  return out;
}

function renderSemanticItemHTML(item, idx) {
  const metaMap = {
    les: { label: 'Lesson', icon: 'fa-book-open', cls: 'is-lesson' },
    src: { label: 'Source', icon: 'fa-scroll', cls: 'is-source' },
    gal: { label: 'Gallery', icon: 'fa-palette', cls: 'is-gallery' },
    mus: { label: 'Museum', icon: 'fa-landmark', cls: 'is-museum' },
    ww: { label: "Who's Who", icon: 'fa-headphones', cls: 'is-whoswho' },
  };
  const m = metaMap[item.k] || metaMap.src;
  const sub = item.sub || (item.conceptLabel ? `Related to ${item.conceptLabel}` : '');
  return `
    <button type="button" class="search-semantic-item ${m.cls}" data-semantic-index="${idx}">
      <span class="search-semantic-icon"><i class="fa-solid ${m.icon}"></i></span>
      <span class="search-semantic-body">
        <span class="search-semantic-title">${escapeHtml(item.t)}</span>
        ${sub ? `<span class="search-semantic-sub">${escapeHtml(sub)}</span>` : ''}
      </span>
      <span class="search-type-tag ${m.cls}">${escapeHtml(m.label)}</span>
    </button>
  `;
}

function renderSemanticSectionHTML(heading, badgeText, items) {
  if (!items || !items.length) return '';
  currentSemanticItems = items;
  return `
    <div class="search-semantic-section">
      <div class="search-semantic-header">
        <span><i class="fa-solid fa-diagram-project"></i> ${escapeHtml(heading)}</span>
        ${badgeText ? `<span class="search-concept-pill">${escapeHtml(badgeText)}</span>` : ''}
      </div>
      <div class="search-semantic-list">
        ${items.map((it, idx) => renderSemanticItemHTML(it, idx)).join('')}
      </div>
    </div>
  `;
}

function selectSemanticItem(item) {
  if (!item) return;
  closeKeywordSearch();
  const input = document.getElementById('keyword-search-input');
  const termToSave = (input?.value || item.t || '').trim();
  if (termToSave) saveRecentSearch(termToSave);

  if (item.k === 'les' || item.k === 'src') {
    if (typeof window.switchView === 'function' && item.u) {
      window.switchView('lessons', item.u, false, { lessonIndex: item.li || 0 });
      if (item.t && item.k === 'src') {
        highlightTargetKeywordInLesson(item.t);
      }
    }
    return;
  }
  if (item.href) {
    window.location.assign(item.href);
  }
}

const RECENT_SEARCHES_KEY = 'hh_recent_searches_v1';

function cleanSearchSnippet(str) {
  if (!str) return '';
  return String(str)
    .replace(/\*{1,2}(?:Hinge Question|Class Discussion):\*{0,2}[\s\S]*$/i, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

const SEARCH_STOPWORDS = new Set([
  'the',
  'of',
  'and',
  'in',
  'to',
  'a',
  'an',
  'for',
  'on',
  'at',
  'by',
  'with',
  'from',
  'vs',
  'or',
  'as',
  'is',
  'was',
  'were',
  'how',
  'why',
  'what',
  'did',
]);

/**
 * Normalizes text for accent-, ligature-, and apostrophe-insensitive search matching
 * (e.g. "Æthelflæd" -> "aethelflaed", "L’Ouverture" -> "l'ouverture").
 */
function normalizeSearchText(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/œ/g, 'oe')
    .replace(/[’‘`]/g, "'")
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const HISTORICAL_ALIASES = {
  ww1: ['great war', 'first world war', 'western front', '1914'],
  wwi: ['great war', 'first world war', 'western front', '1914'],
  'world war 1': ['great war', 'first world war'],
  'world war one': ['great war', 'first world war'],
  ww2: ['second world war', 'weimar', 'nazi germany', 'holocaust', '1939'],
  wwii: ['second world war', 'weimar', 'nazi germany', 'holocaust', '1939'],
  'world war 2': ['second world war'],
  'world war two': ['second world war'],
  'black death': ['plague', 'great pestilence', '1348', 'buboes', 'yersinia'],
  'bubonic plague': ['black death', 'great plague', '1665'],
  'great pestilence': ['black death'],
  'king cholera': ['cholera', 'john snow', 'broad street', 'soho', '1854'],
  'blue death': ['cholera', 'waterborne'],
  'broad street pump': ['john snow', 'soho', 'cholera', '1854'],
  'water pump': ['john snow', 'broad street'],
  'great stink': ['bazalgette', '1858', 'thames', 'sewers', 'parliament'],
  sewers: ['bazalgette', 'great stink', 'sanitation'],
  'germ theory': ['pasteur', 'koch', 'microbes', 'bacteria', '1861'],
  microbe: ['germ theory', 'pasteur', 'koch'],
  disraeli: ['1875 public health act', 'pure water', 'sanitation reform'],
  reparations: ['war guilt', 'article 231', 'treaty of versailles', 'diktat'],
  'treaty of versailles': ['diktat', 'reparations', 'clemenceau', 'lloyd george', 'wilson'],
  hitler: ['weimar', 'nazi germany', 'nsdap', 'reichstag', 'holocaust'],
  nazis: ['nsdap', 'third reich', 'weimar'],
  penicillin: ['alexander fleming', 'florey', 'chain', 'antibiotics'],
  antibiotics: ['penicillin', 'fleming', 'magic bullets'],
  dna: ['watson', 'crick', 'rosalind franklin', 'genetics'],
  smallpox: ['edward jenner', 'vaccination', 'cowpox', '1796'],
  vaccine: ['edward jenner', 'louis pasteur'],
  antiseptic: ['joseph lister', 'carbolic acid', 'surgery'],
  anaesthetic: ['james simpson', 'chloroform', 'ether', 'surgery'],
  'civil rights': ['martin luther king', 'rosa parks', 'malcolm x', 'selma', 'birmingham'],
  vietnam: ['gulf of tonkin', 'tet offensive', 'my lai', 'vietcong'],
  hastings: ['battle of hastings', 'harold godwinson', 'william the conqueror', 'stamford bridge'],
  1066: ['hastings', 'battle of hastings', 'harold godwinson', 'stamford bridge'],
  boudica: ['boudicca', 'iceni'],
  boudicca: ['boudica', 'iceni'],
  blitz: ['air raid', 'evacuation', 'anderson shelter', 'battle of britain'],
  slavery: [
    'slave trade',
    'middle passage',
    'zong',
    'plantation',
    'maroons',
    'abolition',
    'emancipation',
  ],
  'slave trade': ['slavery', 'middle passage', 'zong', 'triangle trade', 'abolition'],
  abolition: [
    '1807',
    '1833',
    'emancipation',
    'wilberforce',
    'equiano',
    'haitian revolution',
    'sam sharpe',
  ],
  transatlantic: ['middle passage', 'slave trade', 'first british empire', 'plantation'],
  'local history': [
    'doorstep',
    'place-names',
    'ordnance survey',
    'census',
    'war memorials',
    'fareham',
  ],
};

function getActiveUnitId() {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('unit') || (window.state && window.state.currentUnitId) || null;
  } catch (e) {
    return null;
  }
}

function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

function saveRecentSearch(term) {
  if (!term || typeof term !== 'string') return;
  const trimmed = term.trim();
  if (trimmed.length < 2) return;
  try {
    let list = getRecentSearches().filter((t) => t.toLowerCase() !== trimmed.toLowerCase());
    list.unshift(trimmed);
    if (list.length > 8) list = list.slice(0, 8);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(list));
  } catch (e) {}
}

function clearRecentSearches() {
  try {
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch (e) {}
}

/**
 * Calculates Damerau-Levenshtein edit distance for typo tolerance (handles insertions,
 * deletions, substitutions, and character transpositions like "maritn" -> "martin").
 */
function damerauLevenshtein(a, b) {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (!al) return bl;
  if (!bl) return al;

  const d = [];
  for (let i = 0; i <= al; i++) d[i] = [i];
  for (let j = 0; j <= bl; j++) d[0][j] = j;

  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        d[i - 1][j] + 1, // deletion
        d[i][j - 1] + 1, // insertion
        d[i - 1][j - 1] + cost, // substitution
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); // transposition
      }
    }
  }
  return d[al][bl];
}

/**
 * Normalizes and cleans unit titles for clear visual presentation.
 */
function getCleanUnitTitle(unitId, unitData) {
  return getCanonicalUnitTitle(unitId, unitData && unitData.title);
}

/**
 * Computes year stage badge for each unit.
 */
function getYearStageBadge(unitId) {
  const id = String(unitId || '');
  if (id.startsWith('ks1_')) return 'Key Stage 1';
  if (id === 'ks2_ww2' || id.startsWith('ks2')) return 'Key Stage 2';
  if (
    [
      'water_and_sanitation',
      'medieval_england',
      'medieval_lives_and_wars',
      'pre_1066_britain',
      'ks3_migration_britain',
      'medieval_world_connected',
      'monarchy_religion_power',
      'stuarts_civil_war',
      'early_modern_empires',
      'ks3_local_history_detective',
      'first_british_empire',
      'age_of_revolutions',
      'industrialisation_and_empire',
      'second_british_empire',
      'australia',
      'great_war',
      'great_war_part2',
      'interwar_ww2',
      'the_shoah',
      'cold_war',
      'russia_china_revolutions',
      'post_war_britain',
      'us_civil_rights',
    ].includes(id)
  )
    return 'Key Stage 3';
  if (
    /^(?:aqa|ocr|cie|edexcel|eduqas|igcse|gcse)_/i.test(id) ||
    [
      'crime_punishment',
      'edexcel_medicine',
      'migrants_britain',
      'warfare_british_society',
      'anglo_saxon_norman',
      'richard_and_john',
      'henry_viii_ministers',
      'eee',
      'spain_new_world',
      'british_america',
      'american_west',
      'gcse_cold_war',
      'russia_soviet_union',
      'maos_china',
      'weimar_nazi_germany',
      'cme_new',
      'usa',
    ].includes(id)
  )
    return 'GCSE';
  return 'Curriculum';
}

/**
 * Pre-computes a compact lowercase searchable text blob for each lesson ONCE per unit,
 * eliminating hundreds of redundant JSON.stringify(l) calls during index construction.
 */
function buildLessonSearchBlobs(lessons) {
  if (!Array.isArray(lessons) || !lessons.length) return [];
  return lessons.map((l) => {
    const parts = [l.title || '', l.enquiry || '', l.subtitle || '', l.key_individual?.name || ''];
    if (Array.isArray(l.narrative_blocks)) {
      for (const nb of l.narrative_blocks) {
        if (nb.title) parts.push(nb.title);
        if (nb.theme_heading) parts.push(nb.theme_heading);
        if (nb.text) parts.push(nb.text);
      }
    }
    const vocabList = l.vocab || l.vocabulary || l.flashcards;
    if (Array.isArray(vocabList)) {
      for (const v of vocabList) {
        if (v.term) parts.push(v.term);
      }
    }
    return {
      titleLower: (
        (l.title || '') +
        ' ' +
        (l.enquiry || '') +
        ' ' +
        (l.subtitle || '')
      ).toLowerCase(),
      kiLower: (l.key_individual?.name || '').toLowerCase(),
      bodyLower: parts.join(' ').toLowerCase(),
    };
  });
}

/**
 * Intelligently resolves the most relevant lesson index for a key historical figure
 * by scoring lesson titles, enquiries, key individuals, and text occurrences.
 */
function findBestLessonIndexForFigure(ki, lessonBlobs) {
  if (typeof ki.lessonIndex === 'number') return ki.lessonIndex;
  if (!lessonBlobs || !lessonBlobs.length) return 0;

  const rawName = (ki.name || '').trim().toLowerCase();
  const cleanName = rawName
    .replace(/^(dr|sir|king|queen|professor|dame|lord|lady|reverend|rev|saint|st)\.?\s+/i, '')
    .trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  const lastName = parts[parts.length - 1] || cleanName;

  let bestIdx = 0;
  let maxScore = 0;

  for (let idx = 0; idx < lessonBlobs.length; idx++) {
    const blob = lessonBlobs[idx];
    let score = 0;

    if (
      blob.kiLower &&
      (blob.kiLower.includes(lastName) || (cleanName && blob.kiLower.includes(cleanName)))
    ) {
      score += 100;
    }

    if (rawName && blob.titleLower.includes(rawName)) score += 60;
    else if (cleanName && cleanName.length > 2 && blob.titleLower.includes(cleanName)) score += 45;
    else if (lastName && lastName.length > 3 && blob.titleLower.includes(lastName)) score += 30;

    if (cleanName && cleanName.length > 2) {
      let countClean = 0;
      let pos = 0;
      while ((pos = blob.bodyLower.indexOf(cleanName, pos)) !== -1) {
        countClean++;
        pos += cleanName.length;
      }
      score += countClean * 4;
    }
    if (lastName && lastName.length > 3 && lastName !== cleanName) {
      let countLast = 0;
      let pos = 0;
      while ((pos = blob.bodyLower.indexOf(lastName, pos)) !== -1) {
        countLast++;
        pos += lastName.length;
      }
      score += countLast;
    }

    if (score > maxScore) {
      maxScore = score;
      bestIdx = idx;
    }
  }

  return maxScore > 0 ? bestIdx : 0;
}

/**
 * Resolves the best lesson index for a timeline event by matching year and title keywords.
 */
function findBestLessonIndexForTimeline(te, lessonBlobs) {
  if (typeof te.lessonIndex === 'number') return te.lessonIndex;
  if (!lessonBlobs || !lessonBlobs.length) return 0;

  const title = (te.title || '').toLowerCase();
  const year = (te.year || '').replace(/[^0-9]/g, '');

  let bestIdx = 0;
  let maxScore = 0;

  for (let idx = 0; idx < lessonBlobs.length; idx++) {
    const blob = lessonBlobs[idx];
    let score = 0;
    if (year && year.length === 4 && blob.bodyLower.includes(year)) score += 30;
    if (title && blob.bodyLower.includes(title)) score += 40;
    if (score > maxScore) {
      maxScore = score;
      bestIdx = idx;
    }
  }

  return maxScore > 0 ? bestIdx : 0;
}

/**
 * Builds the searchable index from the database in client memory.
 * Indexes vocabulary, flashcards, key historical figures, timeline milestones, and enquiry lessons.
 */
export function buildKeywordSearchIndex(db) {
  const index = [];
  if (!db || typeof db !== 'object') return index;

  for (const [unitId, unitObj] of Object.entries(db)) {
    const unitData = unitObj?.data || {};
    const unitTitle = getCleanUnitTitle(unitId, unitData);
    const stageBadge = getYearStageBadge(unitId);
    const lessons = unitData.lessons || unitData.subtopics || [];
    const lessonBlobs = buildLessonSearchBlobs(lessons);

    // 1. Index Key Historical Figures (unitData.key_individuals & unitData.portraits)
    const individuals = unitData.key_individuals || unitData.portraits || [];
    individuals.forEach((ki) => {
      const name = (ki.name || '').trim();
      const role = (ki.role || ki.title || '').trim();
      const bio = (ki.bio || ki.description || '').trim();
      if (name) {
        const resolvedLessonIdx = findBestLessonIndexForFigure(ki, lessonBlobs);
        const resolvedLesson = lessons[resolvedLessonIdx];
        index.push({
          type: 'figure',
          term: name,
          subtitle: role,
          definition: bio || role,
          image: ki.image || '',
          unitId,
          unitTitle,
          stageBadge,
          lessonIndex: resolvedLessonIdx,
          lessonTitle:
            ki.lessonTitle ||
            (resolvedLesson?.title
              ? /^(?:Enquiry|Lesson|KT)\s*\d/i.test(resolvedLesson.title)
                ? resolvedLesson.title
                : `Lesson ${resolvedLessonIdx + 1}: ${resolvedLesson.title}`
              : unitTitle),
          enquiry: resolvedLesson?.enquiry || '',
        });
      }
    });

    // 2. Index Chronology Milestones (unitData.timeline)
    const timelineEvents = unitData.timeline || [];
    timelineEvents.forEach((te) => {
      const title = (te.title || '').trim();
      const year = (te.year || '').trim();
      const detail = (te.detail || te.description || '').trim();
      if (title) {
        const resolvedLessonIdx = findBestLessonIndexForTimeline(te, lessonBlobs);
        const resolvedLesson = lessons[resolvedLessonIdx];
        index.push({
          type: 'timeline',
          term: year ? `${year}: ${title}` : title,
          title: title,
          year: year,
          definition: detail,
          unitId,
          unitTitle,
          stageBadge,
          lessonIndex: resolvedLessonIdx,
          lessonTitle: resolvedLesson?.title
            ? /^(?:Enquiry|Lesson|KT)\s*\d/i.test(resolvedLesson.title)
              ? resolvedLesson.title
              : `Lesson ${resolvedLessonIdx + 1}: ${resolvedLesson.title}`
            : unitTitle,
          enquiry: resolvedLesson?.enquiry || '',
        });
      }
    });

    // 3. Index Lessons & Lesson-Level Vocab / Flashcards
    lessons.forEach((l, idx) => {
      const lessonTitle = (l.title || `Lesson ${idx + 1}`).trim();
      const enquiry = (l.enquiry || '').trim();

      // Lesson Key Individual if defined at lesson scope
      if (l.key_individual && l.key_individual.name) {
        const kiName = l.key_individual.name.trim();
        if (kiName) {
          index.push({
            type: 'figure',
            term: kiName,
            subtitle: l.key_individual.title || l.key_individual.role || '',
            definition: l.key_individual.description || l.key_individual.bio || '',
            image: l.key_individual.image || '',
            unitId,
            unitTitle,
            stageBadge,
            lessonIndex: idx,
            lessonTitle,
            enquiry,
          });
        }
      }

      // Index Vocabulary AND Flashcards (supports units using flashcards)
      const vocabList = [...(l.vocab || []), ...(l.vocabulary || []), ...(l.flashcards || [])];
      vocabList.forEach((v) => {
        const term = (v.term || '').trim();
        const def = (v.definition || v.def || v.desc || '').trim();
        if (term) {
          index.push({
            type: 'vocab',
            term,
            definition: def,
            unitId,
            unitTitle,
            stageBadge,
            lessonIndex: idx,
            lessonTitle,
            enquiry,
          });
        }
      });

      // Index Lesson Title, Subtitle, & Enquiry Question (with full lesson searchText for body discovery)
      index.push({
        type: 'lesson',
        title: lessonTitle,
        subtitle: l.subtitle || '',
        enquiry: enquiry,
        unitId,
        unitTitle,
        stageBadge,
        lessonIndex: idx,
        lessonTitle,
        definition: enquiry ? `Enquiry: ${enquiry}` : '',
        searchText: lessonBlobs[idx]?.bodyLower || '',
      });

      // Index Narrative Block Themes / Section Headings
      if (Array.isArray(l.narrative_blocks)) {
        l.narrative_blocks.forEach((nb) => {
          const nbTitle = (nb.title || nb.theme_heading || '').trim();
          if (nbTitle && nbTitle !== lessonTitle) {
            index.push({
              type: 'lesson',
              title: nbTitle,
              subtitle: `Section in ${lessonTitle}`,
              enquiry: enquiry,
              unitId,
              unitTitle,
              stageBadge,
              lessonIndex: idx,
              lessonTitle,
              actIndex: nb.act,
              definition: enquiry ? `Enquiry: ${enquiry}` : '',
            });
          }
        });
      }

      // Index Primary & Visual Historical Sources (sources, primary_source, source_tasks)
      const rawSources = [
        ...(Array.isArray(l.sources) ? l.sources : []),
        ...(Array.isArray(l.primary_source)
          ? l.primary_source
          : l.primary_source
            ? [l.primary_source]
            : []),
        ...(Array.isArray(l.source_tasks) ? l.source_tasks : []),
      ];

      rawSources.forEach((src) => {
        const title = cleanSearchSnippet(
          src.title || src.name || (src.letter ? `Source ${src.letter}` : ''),
        );
        const provenance = cleanSearchSnippet(
          src.provenance || src.attribution || src.source || src.context || src.author || '',
        );
        const extract = cleanSearchSnippet(
          src.extract || src.text || src.description || src.content || '',
        );
        if (title || provenance) {
          index.push({
            type: 'source',
            term: title || `Source ${src.letter || ''}`,
            title: title || `Source ${src.letter || ''}`,
            subtitle: src.letter
              ? `Source ${src.letter} • ${lessonTitle}`
              : `Historical Source • ${lessonTitle}`,
            definition:
              provenance || (extract.length > 200 ? extract.slice(0, 197) + '...' : extract),
            fullText: extract,
            provenance: provenance,
            image: src.image || src.image_url || '',
            unitId,
            unitTitle,
            stageBadge,
            lessonIndex: idx,
            lessonTitle,
            enquiry,
          });
        }
      });

      // Index task-embedded sources (skip legacy tasks on GCSE lessons that use canonical exam_practice)
      if (Array.isArray(l.tasks) && !hasLessonExamPracticeFast(l)) {
        l.tasks.forEach((t) => {
          if (t.source && typeof t.source === 'object') {
            const title = (
              t.source.title || (t.source.letter ? `Source ${t.source.letter}` : '')
            ).trim();
            if (title) {
              index.push({
                type: 'source',
                term: title,
                title: title,
                subtitle: `Source in Task • ${lessonTitle}`,
                definition: cleanSearchSnippet(
                  t.source.provenance || t.source.caption || t.question || '',
                ),
                fullText: cleanSearchSnippet(t.source.text || ''),
                provenance: cleanSearchSnippet(t.source.provenance || ''),
                image: t.source.image || t.source.image_url || '',
                unitId,
                unitTitle,
                stageBadge,
                lessonIndex: idx,
                lessonTitle,
                enquiry,
              });
            }
          }
        });
      }

      // Index All GCSE Exam Questions (lesson.exam_practice across both ARRAY and OBJECT units)
      const normalizedExamQs = getNormalizedExamQuestionsFast(l, unitId, {
        lessonIndex: idx,
        excludeNonExaminedBackground: true,
      });
      if (normalizedExamQs.length > 0) {
        normalizedExamQs.forEach((eq, eqIdx) => {
          const qPrompt = String(eq.question || '').trim();
          if (!qPrompt) return;
          const marks =
            eq.projectorMarksLabel || (eq.marks ? `${eq.marks} Marks` : 'Exam Question');
          index.push({
            type: 'exam',
            term: qPrompt,
            title: qPrompt,
            subtitle: `${marks} • ${lessonTitle}`,
            definition: `${marks} GCSE Exam Question & Tiered Model Answers in ${lessonTitle}`,
            marks: eq.marks || '',
            examQIndex: eqIdx,
            unitId,
            unitTitle,
            stageBadge,
            lessonIndex: idx,
            lessonTitle,
            enquiry,
          });
        });
      }
    });
  }

  // 6. Index Canonical PDFs, Booklets, Editions, Infographics & Staff Resources from UNIT_RESOURCES_CATALOG
  const manifestMap = (typeof window !== 'undefined' && window.__INFOGRAPHICS_MANIFEST__) || {};
  const resourcesCatalog = _unitResourcesCatalogCache || {};
  for (const [unitId, cat] of Object.entries(resourcesCatalog)) {
    const unitTitle = cat.unitTitle || getCleanUnitTitle(unitId, {});
    const stageBadge = getYearStageBadge(unitId);
    const unitData = db?.[unitId]?.data || db?.[unitId] || {};
    const unitLessons = Array.isArray(unitData.lessons)
      ? unitData.lessons
      : Array.isArray(unitData.subtopics)
        ? unitData.subtopics
        : [];
    const unitLessonBlobs = buildLessonSearchBlobs(unitLessons);

    const pushDoc = (
      doc,
      categoryLabel,
      pillarType,
      staffOnly = false,
      customTitle = '',
      extra = {},
    ) => {
      if (!doc || (!doc.pdfUrl && !doc.htmlUrl)) return;
      const pdfUrl = doc.pdfUrl && isVerifiedPdf(doc.pdfUrl) ? doc.pdfUrl : '';
      const titleText = customTitle || doc.title || doc.label || categoryLabel;
      const subtitleText = `${categoryLabel}${doc.pages ? ' • ' + doc.pages : ''}${staffOnly || doc.staffOnly ? ' • Staff Only' : ''}`;
      const visibleSnippet = extra.snippet || doc.desc || subtitleText;
      const searchText =
        `${titleText} ${doc.desc || ''} ${unitTitle} ${categoryLabel} PDF booklet printable download ${extra.searchExtra || ''}`.trim();
      index.push({
        type: 'resource',
        resourceKind: 'booklet',
        pillarType,
        staffOnly: Boolean(staffOnly || doc.staffOnly),
        passkeyOnly: Boolean(doc.passkeyOnly),
        term: titleText,
        subtitle: subtitleText,
        definition: visibleSnippet,
        searchText,
        htmlUrl: doc.htmlUrl || '',
        pdfUrl,
        unitId,
        unitTitle,
        stageBadge,
        ...(extra.lessonIndex !== undefined ? { lessonIndex: extra.lessonIndex } : {}),
      });

      if (doc.markSchemePdfUrl || doc.markSchemeHtmlUrl) {
        const msPdf =
          doc.markSchemePdfUrl && isVerifiedPdf(doc.markSchemePdfUrl) ? doc.markSchemePdfUrl : '';
        index.push({
          type: 'resource',
          resourceKind: 'booklet',
          pillarType: 'MARK_SCHEME',
          staffOnly: true,
          term: 'Workbook Mark Scheme',
          subtitle: 'Workbook Mark Scheme • Staff Only',
          definition: 'Teacher mark scheme, model answers & WAGOLLs (PDF)',
          searchText: `${unitTitle} workbook teacher mark scheme model answers WAGOLLs PDF`.trim(),
          htmlUrl: doc.markSchemeHtmlUrl || '',
          pdfUrl: msPdf,
          unitId,
          unitTitle,
          stageBadge,
        });
      }

      if (Array.isArray(doc.editions) && doc.editions.length > 0) {
        doc.editions.forEach((ed) => {
          const edPdf = ed.pdfUrl && isVerifiedPdf(ed.pdfUrl) ? ed.pdfUrl : '';
          index.push({
            type: 'resource',
            resourceKind: 'booklet',
            pillarType,
            staffOnly: Boolean(staffOnly || doc.staffOnly),
            term: `${ed.label} (${categoryLabel})`,
            subtitle: `${categoryLabel}${ed.pages ? ' • ' + ed.pages : ''}`,
            definition: `${categoryLabel}${ed.pages ? ' • ' + ed.pages : ''} — ${ed.label}`,
            searchText: `${ed.label} ${unitTitle} ${categoryLabel} PDF booklet printable`.trim(),
            htmlUrl: ed.htmlUrl || '',
            pdfUrl: edPdf,
            unitId,
            unitTitle,
            stageBadge,
          });
          if (ed.msPdfUrl || ed.msHtmlUrl) {
            const edMsPdf = ed.msPdfUrl && isVerifiedPdf(ed.msPdfUrl) ? ed.msPdfUrl : '';
            index.push({
              type: 'resource',
              resourceKind: 'booklet',
              pillarType: 'MARK_SCHEME',
              staffOnly: true,
              term: `${ed.id} Workbook Mark Scheme`,
              subtitle: 'Workbook Mark Scheme • Staff Only',
              definition: `${ed.label} teacher mark scheme & model answers (PDF)`,
              searchText:
                `${ed.label} ${ed.id} ${unitTitle} mark scheme model answers WAGOLLs PDF`.trim(),
              htmlUrl: ed.msHtmlUrl || '',
              pdfUrl: edMsPdf,
              unitId,
              unitTitle,
              stageBadge,
            });
          }
        });
      }
    };

    pushDoc(cat.textbook, 'Classroom Textbook', 'TEXTBOOK');
    pushDoc(cat.workbook, 'Pupil Workbook', 'WORKBOOK');
    pushDoc(cat.retrieval, 'Retrieval Companion', 'RETRIEVAL');
    pushDoc(cat.rapidRevisionPack, '1-Min Revision Pack', 'REVISION_PACK');
    pushDoc(cat.rapidRevisionCards, '1-Min Revision Cards', 'REVISION_CARDS');
    pushDoc(cat.visualAtlas, 'Visual Mind Map & Timeline Atlas', 'VISUAL_ATLAS', true);
    pushDoc(cat.literaryAnthology, 'Literary Companion Anthology', 'LITERARY_COMPANION');
    pushDoc(cat.revisionGuide, 'Condensed Revision Guide', 'REVISION_GUIDE');
    pushDoc(cat.schemeOfWork, 'Teacher Guide & Scheme of Work', 'SOW', true);

    if (Array.isArray(cat.worksheets)) {
      cat.worksheets.forEach((ws, wsIdx) => {
        const idNumMatch = String(ws.id || '').match(/(\d+)/);
        const lessonIdx = idNumMatch ? Math.max(0, parseInt(idNumMatch[1], 10) - 1) : wsIdx;
        const matchedLesson = unitLessons[lessonIdx] || null;
        const matchedBlob = unitLessonBlobs[lessonIdx]?.bodyLower || '';
        const wsTitle = ws.label || `Lesson ${lessonIdx + 1} Worksheet`;
        const wsSnippet =
          (matchedLesson && matchedLesson.enquiry) || 'Printable lesson worksheet (PDF)';
        pushDoc(ws, 'Lesson Worksheet', 'WORKSHEET', false, wsTitle, {
          snippet: wsSnippet,
          searchExtra: `${ws.id || ''} lesson worksheet ${matchedBlob}`.trim(),
          lessonIndex: lessonIdx,
        });
      });
    }

    const seenSlugs = new Set();
    const unitManifestItems = Array.isArray(manifestMap[unitId]) ? manifestMap[unitId] : [];
    const hasManifestStorySheets = unitManifestItems.some(
      (mInf) => mInf && mInf.type === 'visual_story_sheet',
    );
    if (unitManifestItems.length > 0) {
      unitManifestItems.forEach((mInf) => {
        if (!mInf || !mInf.slug || !(mInf.image || mInf.interactiveUrl) || seenSlugs.has(mInf.slug))
          return;
        seenSlugs.add(mInf.slug);
        index.push({
          type: 'resource',
          resourceKind: 'infographic',
          infographicId: mInf.slug,
          term: `${mInf.title} (${unitTitle})`,
          subtitle:
            mInf.type === 'visual_story_sheet'
              ? stageBadge === 'KS2'
                ? 'Storytime Cinema'
                : '2-Min Story'
              : 'Quick Story',
          definition:
            `${mInf.topic || ''} ${unitTitle} quick story visual story sheet infographic`.trim(),
          image: mInf.thumbUrl || mInf.image || '',
          unitId,
          unitTitle,
          stageBadge,
        });
      });
    }
    if (Array.isArray(cat.courseInfographics)) {
      cat.courseInfographics.forEach((info) => {
        if (!info || !info.slug || seenSlugs.has(info.slug)) return;
        if (hasManifestStorySheets && /_visual_story_sheet$/i.test(String(info.slug))) return;
        seenSlugs.add(info.slug);
        index.push({
          type: 'resource',
          resourceKind: 'infographic',
          infographicId: info.slug,
          term: `${info.label} (${unitTitle})`,
          subtitle: '1-Page Quick Story',
          definition:
            `${info.desc || ''} ${unitTitle} quick story infographic visual overview`.trim(),
          image: info.thumbUrl || '',
          unitId,
          unitTitle,
          stageBadge,
        });
      });
    }
    if (
      cat.examInfographic &&
      cat.examInfographic.slug &&
      !seenSlugs.has(cat.examInfographic.slug)
    ) {
      seenSlugs.add(cat.examInfographic.slug);
      index.push({
        type: 'resource',
        resourceKind: 'infographic',
        infographicId: cat.examInfographic.slug,
        term: `${cat.examInfographic.label} (${unitTitle})`,
        subtitle: 'Exam Technique Infographic',
        definition: `${cat.examInfographic.desc || ''} ${unitTitle} exam guide infographic`.trim(),
        image: cat.examInfographic.thumbUrl || '',
        unitId,
        unitTitle,
        stageBadge,
      });
    }
  }

  // Pre-compute normalized lowercase strings, words, and dedupe keys once per index build
  for (let i = 0; i < index.length; i++) {
    const it = index[i];
    const termLower = normalizeSearchText(it.term || it.title || '');
    const defLower = normalizeSearchText(
      it.searchText || it.definition || it.enquiry || it.subtitle || '',
    );
    const fullTextLower = it.fullText ? normalizeSearchText(it.fullText) : '';
    it._termLower = termLower;
    it._defLower = defLower;
    it._fullTextLower = fullTextLower;
    it._termWords = termLower.split(/[^a-z0-9]+/).filter(Boolean);
    it._dedupeKey = `${it.unitId}:${it.type}:${it.pillarType || ''}:${termLower.replace(/[^a-z0-9]/g, '')}`;
  }

  return index;
}

/**
 * Escapes regex special characters safely.
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * High-precision scoring algorithm with word boundary prioritization, pre-computed historical aliases,
 * active unit context boost, and fast-pathed fuzzy typo tolerance.
 */
function scoreSearchItem(item, q, qTokens, tokenRegexes, matchedAliasSynonyms, activeUnit = null) {
  let score = 0;
  let hasDirectMatch = false;
  let worstFuzzyDist = 0;

  const termOrTitle = item._termLower ?? normalizeSearchText(item.term || item.title || '');
  const defOrEnquiry =
    item._defLower ??
    normalizeSearchText(item.searchText || item.definition || item.enquiry || item.subtitle || '');
  const fullText = item._fullTextLower ?? (item.fullText ? normalizeSearchText(item.fullText) : '');
  const termWords = item._termWords ?? termOrTitle.split(/[^a-z0-9]+/).filter(Boolean);

  // 1. Exact full phrase match in term or title
  if (termOrTitle === q) {
    score += 360;
    hasDirectMatch = true;
  } else if (termOrTitle.startsWith(q + ' ') || termOrTitle.endsWith(' ' + q)) {
    score += 230;
    hasDirectMatch = true;
  }

  let allTokensMatched = true;

  for (let tIdx = 0; tIdx < qTokens.length; tIdx++) {
    const tok = qTokens[tIdx];
    const wordBoundaryRegex = tokenRegexes[tIdx];
    const isShortToken = tok.length <= 2;
    const isSubMatch = termOrTitle.includes(tok);
    const isWordBoundaryMatch = isSubMatch && wordBoundaryRegex.test(termOrTitle);

    if (isWordBoundaryMatch) {
      score += 160;
      hasDirectMatch = true;
    } else if (isSubMatch && !isShortToken) {
      score += 75;
      hasDirectMatch = true;
    } else {
      // Check definition / enquiry & source fullText before fuzzy fallback so direct text beats typos
      let matchedDirect = false;
      if (defOrEnquiry.includes(tok)) {
        if (wordBoundaryRegex.test(defOrEnquiry)) {
          score += 45;
          matchedDirect = true;
          hasDirectMatch = true;
        } else if (!isShortToken) {
          score += 25;
          matchedDirect = true;
          hasDirectMatch = true;
        }
      } else if (fullText && fullText.includes(tok) && wordBoundaryRegex.test(fullText)) {
        score += 20;
        matchedDirect = true;
        hasDirectMatch = true;
      }

      if (!matchedDirect) {
        // Guarded typo / fuzzy match on term words (5+ chars, matching first letter or first-2 transposition)
        let foundFuzzy = false;
        if (tok.length >= 5) {
          const maxDist = tok.length <= 7 ? 1 : 2;
          for (let wIdx = 0; wIdx < termWords.length; wIdx++) {
            const w = termWords[wIdx];
            if (w.length < 5 || Math.abs(tok.length - w.length) > maxDist) continue;
            const sameStart = tok[0] === w[0] || (tok[0] === w[1] && tok[1] === w[0]);
            if (!sameStart) continue;

            const dist = damerauLevenshtein(tok, w);
            if (dist <= maxDist) {
              score += dist === 1 ? 110 : 65;
              if (dist > worstFuzzyDist) worstFuzzyDist = dist;
              foundFuzzy = true;
              break;
            }
          }
        }
        if (!foundFuzzy) {
          allTokensMatched = false;
        }
      }
    }
  }

  // Multi-token full coverage bonus
  if (allTokensMatched && qTokens.length > 1) {
    score += 60;
  }

  // Pre-computed Historical Synonyms / Alias expansion bonus
  if (matchedAliasSynonyms.length > 0) {
    for (let sIdx = 0; sIdx < matchedAliasSynonyms.length; sIdx++) {
      const syn = matchedAliasSynonyms[sIdx];
      if (termOrTitle.includes(syn) || defOrEnquiry.includes(syn)) {
        score += 75;
        hasDirectMatch = true;
        break;
      }
    }
  }

  // Priority boosts for primary historical entities over generic mentions
  if (score > 0) {
    if (item.type === 'figure') score += 30;
    else if (item.type === 'lesson') score += 26;
    else if (item.type === 'vocab') score += 24;
    else if (item.type === 'source') score += 20;
    else if (item.type === 'exam') score += 18;
    else if (item.type === 'timeline') score += 15;
    else if (item.type === 'resource') score += item.pillarType === 'WORKSHEET' ? 16 : 12;

    // Active Unit priority boost
    if (activeUnit && item.unitId === activeUnit) {
      score += 65;
    }
  }

  return { score, hasDirectMatch, worstFuzzyDist };
}

/**
 * Single-pass search engine: computes accurate per-type counts AND ranked deduplicated results
 * in one scan over the index (eliminating redundant double scans per keystroke).
 */
function searchCurriculumWithCounts(
  query,
  index = searchIndex,
  filter = activeFilter,
  stageFilter = activeStageFilter,
  maxResults = 25,
) {
  const emptyCounts = {
    all: 0,
    exam: 0,
    resource: 0,
    lesson: 0,
    figure: 0,
    vocab: 0,
    source: 0,
    timeline: 0,
  };
  if (!query || !query.trim()) return { results: [], counts: emptyCounts };

  const q = normalizeSearchText(query).trim();
  const rawTokens = q.split(/\s+/).filter(Boolean);
  const contentTokens = rawTokens.filter((tok) => !SEARCH_STOPWORDS.has(tok));
  const qTokens = contentTokens.length > 0 ? contentTokens : rawTokens;
  const tokenRegexes = qTokens.map((tok) => new RegExp('\\b' + escapeRegex(tok) + '\\b', 'i'));
  const activeUnit = getActiveUnitId();

  // Pre-compute matching aliases ONCE per query instead of per item (including 1-edit typo match for 5+ char tokens)
  const matchedAliasSynonyms = [];
  for (const [aliasKey, synonyms] of Object.entries(HISTORICAL_ALIASES)) {
    let aliasHit = q.includes(aliasKey) || rawTokens.includes(aliasKey);
    if (!aliasHit && !aliasKey.includes(' ') && aliasKey.length >= 5) {
      for (let tIdx = 0; tIdx < rawTokens.length; tIdx++) {
        const tok = rawTokens[tIdx];
        if (tok.length >= 5 && Math.abs(tok.length - aliasKey.length) <= 1) {
          const sameStart =
            tok[0] === aliasKey[0] || (tok[0] === aliasKey[1] && tok[1] === aliasKey[0]);
          if (sameStart && damerauLevenshtein(tok, aliasKey) === 1) {
            aliasHit = true;
            break;
          }
        }
      }
    }
    if (aliasHit) {
      matchedAliasSynonyms.push(aliasKey);
      for (const syn of synonyms) matchedAliasSynonyms.push(syn);
    }
  }

  // Pre-compute session & safeguarding guards ONCE per query
  const staffActive = isStaffModeActive();
  const isMobilePupilSearch =
    typeof document !== 'undefined' &&
    document.body &&
    document.body.classList.contains('hh-mobile-pupil-mode') &&
    !staffActive;

  const enforceKs1SafeguardFence =
    isKs1ActiveContext(activeUnit) &&
    !(typeof window !== 'undefined' && window.__hhSearchUnlockAllStages === true);
  const enforceKs2SafeguardFence =
    !enforceKs1SafeguardFence &&
    isKs2ActiveContext(activeUnit) &&
    !(typeof window !== 'undefined' && window.__hhSearchUnlockAllStages === true);

  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isLocked = Boolean(
    urlParams &&
    (urlParams.get('locked') === 'true' ||
      urlParams.get('mode') === 'pupil' ||
      urlParams.get('safeguard') === 'true'),
  );
  let hasKs1SessionPortal = false;
  let hasKs2SessionPortal = false;
  try {
    hasKs1SessionPortal =
      typeof sessionStorage !== 'undefined' && sessionStorage.getItem('hh_portal') === 'ks1';
    hasKs2SessionPortal =
      typeof sessionStorage !== 'undefined' && sessionStorage.getItem('hh_portal') === 'ks2';
  } catch (_) {}
  const unlockAllStages =
    typeof window !== 'undefined' && window.__hhSearchUnlockAllStages === true;
  const isKs1PortalActive =
    !unlockAllStages &&
    (hasKs1SessionPortal || Boolean(urlParams && urlParams.get('portal') === 'ks1'));
  const isKs2PortalActive =
    !isKs1PortalActive &&
    !unlockAllStages &&
    (hasKs2SessionPortal || Boolean(urlParams && urlParams.get('portal') === 'ks2'));

  const directScored = [];
  const fuzzyScored = [];

  for (let i = 0; i < index.length; i++) {
    const item = index[i];
    if (item.staffOnly && !staffActive) continue;
    if (item.passkeyOnly && !hasVerifiedStaffSession()) continue;
    if (item.unitId && !isUnitAllowedForSchool(item.unitId)) continue;
    // Infant Primary (KS1) Safeguarding Fence: strictly ONLY ks1_* items
    if (enforceKs1SafeguardFence) {
      if (item.type === 'exam' || !isKs1UnitId(item.unitId)) continue;
    }
    // Primary School Safeguarding Fence: never surface KS3/GCSE hits to KS2 pupils
    if (enforceKs2SafeguardFence) {
      if (item.type === 'exam' || !isKs2UnitId(item.unitId)) continue;
    }
    // Hide full printable PDF booklets from public pupil search (Staff Passkey + ks2_ww2 allowlist only); keep single-lesson worksheets searchable
    if (
      !canAccessUnitPdfs(item.unitId) &&
      item.type === 'resource' &&
      item.resourceKind === 'booklet' &&
      item.pillarType !== 'WORKSHEET'
    ) {
      continue;
    }
    if (isKs1PortalActive && item.stageBadge !== 'Key Stage 1') {
      continue;
    }
    if (isKs2PortalActive && item.stageBadge !== 'Key Stage 2') {
      continue;
    }
    if (isLocked && activeUnit && item.unitId !== activeUnit) {
      continue;
    }

    // Key Stage / Unit scope filter
    if (stageFilter === 'this_unit') {
      if (activeUnit && item.unitId !== activeUnit) continue;
    } else if (stageFilter && stageFilter !== 'all') {
      if (item.stageBadge !== stageFilter) continue;
    }

    const { score, hasDirectMatch, worstFuzzyDist } = scoreSearchItem(
      item,
      q,
      qTokens,
      tokenRegexes,
      matchedAliasSynonyms,
      activeUnit,
    );
    if (score > 0) {
      if (hasDirectMatch) {
        directScored.push({ item, score });
      } else {
        fuzzyScored.push({ item, score, worstFuzzyDist });
      }
    }
  }

  // Only include fuzzy-only matches when direct matches are absent (or dist=1 when very sparse)
  let scored = directScored;
  if (directScored.length === 0) {
    scored = fuzzyScored;
  } else if (directScored.length < 3 && fuzzyScored.length > 0) {
    const closeFuzzy = fuzzyScored.filter((f) => f.worstFuzzyDist === 1);
    if (closeFuzzy.length > 0) {
      scored = directScored.concat(closeFuzzy);
    }
  }

  // Sort descending by score
  scored.sort((a, b) => b.score - a.score);

  // Deduplicate once while accumulating accurate counts across all entity types
  const seen = new Set();
  const counts = { ...emptyCounts };
  const results = [];

  for (let i = 0; i < scored.length; i++) {
    const it = scored[i].item;
    const dedupeKey =
      it._dedupeKey ||
      `${it.unitId}:${it.type}:${(it.term || it.title || '').toLowerCase().replace(/[^a-z0-9]/g, '')}`;

    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    counts.all++;
    if (counts[it.type] !== undefined) counts[it.type]++;

    if (filter === 'all' || it.type === filter) {
      if (results.length < maxResults) {
        results.push(it);
      }
    }
  }

  return { results, counts };
}

/**
 * Searches the index and returns ranked, deduplicated results.
 */
export function searchCurriculum(
  query,
  index = searchIndex,
  filter = activeFilter,
  stageFilter = activeStageFilter,
) {
  return searchCurriculumWithCounts(query, index, filter, stageFilter, 25).results;
}

/**
 * Highlights matching tokens within text safely.
 */
function highlightMatch(text, query) {
  if (!text) return '';
  if (!query || !query.trim()) return escapeHtml(text);

  const rawTokens = query.trim().split(/\s+/).filter(Boolean);
  const contentTokens = rawTokens.filter((t) => !SEARCH_STOPWORDS.has(t.toLowerCase()));
  const activeTokens = contentTokens.length > 0 ? contentTokens : rawTokens;
  const escapedTokens = activeTokens.map((t) => escapeRegex(t));
  if (escapedTokens.length === 0) return escapeHtml(text);

  const tokenPatterns = escapedTokens.map((t, idx) =>
    activeTokens[idx].length <= 2 ? `\\b${t}\\b` : t,
  );
  const pattern = new RegExp(`(${tokenPatterns.join('|')})`, 'gi');
  const parts = text.split(pattern);

  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) {
        return `<mark class="search-match-highlight">${escapeHtml(part)}</mark>`;
      }
      return escapeHtml(part);
    })
    .join('');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Injects the search modal HTML into the DOM if not already present.
 */
function ensureModalDOM() {
  if (document.getElementById('keyword-search-modal')) return;

  const modalHtml = `
    <dialog id="keyword-search-modal" class="search-modal-backdrop" closedby="any" aria-label="Search curriculum">
      <div class="search-modal-window">
        <!-- Search Header -->
        <div class="search-modal-header">
          <i class="fa-solid fa-magnifying-glass search-modal-icon"></i>
          <input 
            type="text" 
            id="keyword-search-input" 
            class="search-modal-input" 
            placeholder="Search people, key terms, lessons, or dates..." 
            autocomplete="off" 
            spellcheck="false"
            autofocus
            aria-label="Search curriculum keywords, historical figures and lessons"
          />
          <span id="keyword-search-status" class="search-modal-status" style="display: none;" aria-live="polite">
            <i class="fa-solid fa-spinner fa-spin"></i> Indexing…
          </span>
          <button type="button" id="keyword-search-clear-btn" class="search-modal-clear-btn" aria-label="Clear search query" style="display: none;">
            <i class="fa-solid fa-xmark"></i>
          </button>
          <button type="button" id="keyword-search-close-btn" class="search-modal-close-btn" aria-label="Close search modal">
            <kbd>ESC</kbd>
          </button>
        </div>

        <!-- Single Unified Toolbar: Type Tabs + Scope Select -->
        <div class="search-modal-toolbar">
          <div class="search-modal-filters" role="tablist" aria-label="Filter by result type">
            <button type="button" class="search-filter-chip active" data-filter="all">
              All <span class="search-filter-count" id="count-all"></span>
            </button>
            <button type="button" class="search-filter-chip" data-filter="lesson">
              Lessons <span class="search-filter-count" id="count-lesson"></span>
            </button>
            <button type="button" class="search-filter-chip" data-filter="vocab">
              Vocab <span class="search-filter-count" id="count-vocab"></span>
            </button>
            <button type="button" class="search-filter-chip" data-filter="figure">
              Figures <span class="search-filter-count" id="count-figure"></span>
            </button>
            <button type="button" class="search-filter-chip" data-filter="source">
              Sources <span class="search-filter-count" id="count-source"></span>
            </button>
            <button type="button" class="search-filter-chip" data-filter="timeline">
              Timeline <span class="search-filter-count" id="count-timeline"></span>
            </button>
            <button type="button" class="search-filter-chip" data-filter="exam">
              Exam Qs <span class="search-filter-count" id="count-exam"></span>
            </button>
            <button type="button" class="search-filter-chip lp-lbl-desktop" data-filter="resource">
              PDFs <span class="search-filter-count" id="count-resource"></span>
            </button>
          </div>
          <div class="search-scope-wrap">
            <select id="keyword-search-stage-select" class="search-scope-select" aria-label="Filter by Key Stage or current unit">
              <option value="all">All Stages</option>
              <option value="this_unit">This Unit</option>
              <option value="Key Stage 2" data-stage="Key Stage 2">KS2</option>
              <option value="Key Stage 3" data-stage="Key Stage 3">KS3</option>
              <option value="GCSE" data-stage="GCSE">GCSE</option>
            </select>
          </div>
        </div>

        <!-- Results / Suggestions Container -->
        <div id="keyword-search-results" class="search-modal-results" role="listbox">
          <!-- Rendered dynamically -->
        </div>

        <!-- Footer Shortcuts -->
        <div class="search-modal-footer">
          <div class="search-footer-shortcuts">
            <span class="search-shortcut-item"><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
            <span class="search-shortcut-item"><kbd>↵</kbd> open</span>
            <span class="search-shortcut-item"><kbd>Esc</kbd> close</span>
          </div>
          <span class="search-footer-brand">HistoryStep</span>
        </div>
      </div>
    </dialog>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);

  // Bind modal-level events
  const modal = document.getElementById('keyword-search-modal');
  const modalWindow = modal.querySelector('.search-modal-window');
  const input = document.getElementById('keyword-search-input');
  const clearBtn = document.getElementById('keyword-search-clear-btn');
  const closeBtn = document.getElementById('keyword-search-close-btn');
  const stageSelect = document.getElementById('keyword-search-stage-select');
  const resultsContainer = document.getElementById('keyword-search-results');

  // Cleanup debounce timer whenever dialog closes (Esc, mobile Back gesture, closedby="any", or close())
  modal.addEventListener('close', () => {
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
    }
    document.body.classList.remove('search-modal-open');
  });

  // Safari fallback for closedby="any" light-dismiss: require both pointerdown & pointerup outside modal window
  if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutsideWindow = (e) => {
      if (!modalWindow) return e.target === modal;
      const r = modalWindow.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    modal.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutsideWindow(e);
    });
    modal.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutsideWindow(e)) {
        closeKeywordSearch();
      }
      pressedOutside = false;
    });
  }

  // Close button
  closeBtn.addEventListener('click', () => closeKeywordSearch());

  // Clear query button
  clearBtn.addEventListener('click', () => {
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
    }
    input.value = '';
    input.focus();
    renderSearchResults('');
  });

  // Filter chips click (Entity Type)
  modal.querySelectorAll('.search-filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      modal.querySelectorAll('.search-filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeFilter = chip.getAttribute('data-filter') || 'all';
      renderSearchResults(input.value);
    });
  });

  // Stage & Unit scope select
  if (stageSelect) {
    stageSelect.addEventListener('change', () => {
      activeStageFilter = stageSelect.value || 'all';
      renderSearchResults(input.value);
    });
  }

  // Debounced input event (prevents main-thread freeze while typing)
  input.addEventListener('input', () => {
    const val = input.value;
    if (clearBtn) {
      clearBtn.style.display = val.trim() ? 'flex' : 'none';
    }
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
    }
    if (!val.trim()) {
      renderSearchResults('');
      return;
    }
    searchDebounceTimer = setTimeout(() => {
      searchDebounceTimer = null;
      renderSearchResults(input.value);
    }, 120);
  });

  // Keyboard navigation within modal (Escape handled natively by <dialog> with focus return)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveSelection(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveSelection(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedResultIndex >= 0 && selectedResultIndex < currentResults.length) {
        selectResult(currentResults[selectedResultIndex]);
      } else if (currentResults.length > 0) {
        selectResult(currentResults[0]);
      }
    }
  });

  // Delegate click on result item, preview toggle, recent searches, and discovery tags
  resultsContainer.addEventListener('click', (e) => {
    // 1. Quick Preview Toggle Button
    const previewBtn = e.target.closest('.search-preview-btn');
    if (previewBtn) {
      e.stopPropagation();
      const idx = previewBtn.getAttribute('data-preview-idx');
      const drawer = document.getElementById(`preview-drawer-${idx}`);
      if (drawer) {
        drawer.classList.toggle('open');
        const isOpen = drawer.classList.contains('open');
        previewBtn.classList.toggle('active', isOpen);
        previewBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        previewBtn.innerHTML = isOpen
          ? '<i class="fa-solid fa-chevron-up"></i>'
          : '<i class="fa-solid fa-eye"></i>';
      }
      return;
    }

    // 2. Clear Recent Searches Button
    const clearRecentBtn = e.target.closest('#btn-clear-recent');
    if (clearRecentBtn) {
      e.stopPropagation();
      clearRecentSearches();
      renderSearchResults('');
      return;
    }

    // 3. Click on Recent Search Chip
    const recentChip = e.target.closest('.search-recent-chip');
    if (recentChip) {
      const term = recentChip.getAttribute('data-term');
      if (term) {
        input.value = term;
        input.focus();
        renderSearchResults(term);
      }
      return;
    }

    // 4. Result Item Card Navigation
    const itemEl = e.target.closest('.search-result-item');
    if (itemEl) {
      const idx = parseInt(itemEl.getAttribute('data-result-index'), 10);
      if (!isNaN(idx) && currentResults[idx]) {
        selectResult(currentResults[idx]);
      }
      return;
    }

    // 4b. Semantic Concept / Related Archive Item Click
    const semItemEl = e.target.closest('.search-semantic-item');
    if (semItemEl) {
      const idx = parseInt(semItemEl.getAttribute('data-semantic-index'), 10);
      if (!isNaN(idx) && currentSemanticItems[idx]) {
        selectSemanticItem(currentSemanticItems[idx]);
      }
      return;
    }

    // 5. Quick tag clicks from default discovery state
    const quickTag = e.target.closest('.search-quick-tag');
    if (quickTag) {
      const term = quickTag.getAttribute('data-term');
      if (term) {
        input.value = term;
        input.focus();
        renderSearchResults(term);
      }
    }
  });
}

/**
 * Moves keyboard selection up or down in the results list.
 */
function moveSelection(direction) {
  const items = document.querySelectorAll('.search-result-item');
  if (items.length === 0) return;

  selectedResultIndex += direction;
  if (selectedResultIndex < 0) selectedResultIndex = items.length - 1;
  if (selectedResultIndex >= items.length) selectedResultIndex = 0;

  items.forEach((el, idx) => {
    if (idx === selectedResultIndex) {
      el.classList.add('selected');
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else {
      el.classList.remove('selected');
    }
  });
}

/**
 * Updates the subtle "Indexing…" status badge in the modal header.
 */
function setHydrationStatus(loading) {
  isHydratingFullDb = loading;
  const statusEl = document.getElementById('keyword-search-status');
  if (statusEl) {
    statusEl.style.display = loading ? 'inline-flex' : 'none';
  }
}

/**
 * Applies pre-computed result counts to each filter chip in O(1).
 */
function applyFilterCounts(counts) {
  const keys = ['all', 'exam', 'resource', 'figure', 'vocab', 'source', 'lesson', 'timeline'];
  for (let i = 0; i < keys.length; i++) {
    const f = keys[i];
    const el = document.getElementById(`count-${f}`);
    if (!el) continue;
    const n = counts ? counts[f] || 0 : 0;
    el.textContent = n > 0 ? String(n) : '';
  }
}

/**
 * Renders the results or discovery recommendations using a single search pass.
 */
function renderSearchResults(query = '') {
  const container = document.getElementById('keyword-search-results');
  const clearBtn = document.getElementById('keyword-search-clear-btn');
  if (!container) return;

  container.scrollTop = 0;

  const trimmed = (query || '').trim();
  if (clearBtn) {
    clearBtn.style.display = trimmed ? 'flex' : 'none';
  }

  // If query is empty, clear counts and show concise discovery suggestions
  if (!trimmed) {
    applyFilterCounts(null);
    selectedResultIndex = -1;
    currentResults = [];
    currentSemanticItems = [];
    container.innerHTML = getDiscoverySuggestionsHTML();
    return;
  }

  const { results, counts } = searchCurriculumWithCounts(
    trimmed,
    searchIndex,
    activeFilter,
    activeStageFilter,
    25,
  );

  applyFilterCounts(counts);

  const semCtx = getSearchSafeguardContext();
  const conceptMatch = matchSemanticConcepts(trimmed, semCtx, activeStageFilter, 6);
  const semanticItems =
    conceptMatch.items.length > 0
      ? conceptMatch.items
      : results.length > 0 && activeFilter === 'all'
        ? getSemanticNeighborsForLexicalHits(results, semCtx, 3)
        : [];
  const semanticHeading =
    conceptMatch.items.length > 0 ? `Concept: ${conceptMatch.label}` : 'Related Archive & Audio';
  const semanticBadge = conceptMatch.items.length > 0 ? 'Semantic Match' : '';
  const showSemanticFirst = conceptMatch.items.length > 0 && (conceptMatch.bestScore || 0) >= 80;
  currentSemanticItems = [];

  if (results.length === 0) {
    currentResults = [];
    selectedResultIndex = -1;
    if (semanticItems.length > 0 && activeFilter === 'all') {
      container.innerHTML = `
        <div class="search-semantic-rescue">
          <div class="search-semantic-rescue-note">
            No exact keyword match for “<strong>${escapeHtml(trimmed)}</strong>” — showing conceptual matches across HistoryStep.
          </div>
          ${renderSemanticSectionHTML(semanticHeading, semanticBadge, semanticItems)}
        </div>
      `;
      return;
    }
    if (isHydratingFullDb) {
      container.innerHTML = `
        <div class="search-empty-state">
          <div class="search-empty-icon">
            <i class="fa-solid fa-spinner fa-spin"></i>
          </div>
          <div class="search-empty-title">Loading full course library…</div>
          <div class="search-empty-hint">Searching across all lessons, key terms, and sources in a moment.</div>
        </div>
      `;
      return;
    }
    const isKs2SafeEmpty = isKs2ActiveContext(getActiveUnitId());
    const canExpandAll =
      !isKs2SafeEmpty &&
      !semCtx.isKs1 &&
      typeof window !== 'undefined' &&
      !window.__isFullDbHydrated &&
      typeof window.ensureFullDatabaseLoaded === 'function';
    container.innerHTML = `
      <div class="search-empty-state">
        <div class="search-empty-icon">
          <i class="fa-solid fa-magnifying-glass"></i>
        </div>
        <div class="search-empty-title">No matches found for "${escapeHtml(trimmed)}"</div>
        <div class="search-empty-hint">
          ${
            isKs2SafeEmpty
              ? 'Try searching for <strong>Stonehenge</strong>, <strong>Pharaoh</strong>, <strong>Boudicca</strong>, or <strong>Benin</strong>.'
              : 'Try a shorter keyword or check your stage filter (e.g. <strong>John Snow</strong>, <strong>Berlin</strong>, <strong>Reparations</strong>).'
          }
        </div>
        ${
          canExpandAll
            ? `<button type="button" class="search-expand-all-btn" onclick="window.hhExpandSearchAllCourses && window.hhExpandSearchAllCourses(this)"><i class="fa-solid fa-earth-europe"></i> <span>Search all courses</span></button>`
            : ''
        }
      </div>
    `;
    return;
  }

  // Single clean relevance-ranked list (no 7-section fragmentation; exact matches stay at top)
  currentResults = results;
  selectedResultIndex = 0;

  const totalMatching =
    activeFilter === 'all' ? counts.all : counts[activeFilter] || results.length;
  const headerLabel =
    activeFilter === 'all'
      ? `Top ${results.length}${totalMatching > results.length ? ` of ${totalMatching}` : ''} matches`
      : `${totalMatching} match${totalMatching === 1 ? '' : 'es'}`;

  const semanticSectionHtml =
    activeFilter === 'all' && semanticItems.length > 0
      ? renderSemanticSectionHTML(
          semanticHeading,
          semanticBadge,
          showSemanticFirst ? semanticItems.slice(0, 4) : semanticItems,
        )
      : '';

  container.innerHTML = showSemanticFirst
    ? `
      ${semanticSectionHtml}
      <div class="search-results-group search-results-group-after-semantic">
        <div class="search-group-header">
          <span>${headerLabel}</span>
          ${activeStageFilter === 'this_unit' ? '<span class="search-group-scope">This Unit only</span>' : ''}
        </div>
        <div class="search-group-list">
          ${results.map((item, idx) => renderResultItemHTML(item, idx, trimmed)).join('')}
        </div>
      </div>
    `
    : `
      <div class="search-results-group">
        <div class="search-group-header">
          <span>${headerLabel}</span>
          ${activeStageFilter === 'this_unit' ? '<span class="search-group-scope">This Unit only</span>' : ''}
        </div>
        <div class="search-group-list">
          ${results.map((item, idx) => renderResultItemHTML(item, idx, trimmed)).join('')}
        </div>
      </div>
      ${semanticSectionHtml}
    `;

  const firstItem = container.querySelector('.search-result-item');
  if (firstItem) {
    firstItem.classList.add('selected');
  }
}

/**
 * Generates a clean, scannable 2-line search result card.
 */
function renderResultItemHTML(item, globalIndex, query) {
  const isExam = item.type === 'exam';
  const isResource = item.type === 'resource';
  const isFigure = item.type === 'figure';
  const isVocab = item.type === 'vocab';
  const isSource = item.type === 'source';
  const isTimeline = item.type === 'timeline';

  const isCurrentUnit = item.unitId && item.unitId === getActiveUnitId();

  const displayTitle = item.term || item.title;
  const highlightedTitle = highlightMatch(displayTitle, query);
  const snippet = item.definition || item.enquiry || item.subtitle || '';
  const highlightedSnippet = snippet ? highlightMatch(snippet, query) : '';

  let typeClass = 'is-lesson';
  let typeLabel = 'Lesson';
  let iconHtml = '<i class="fa-solid fa-book-open"></i>';

  if (isExam) {
    typeClass = 'is-exam';
    typeLabel = item.marks ? `${item.marks}m Exam` : 'Exam Q';
    iconHtml = '<i class="fa-solid fa-bullseye"></i>';
  } else if (isResource) {
    typeClass = 'is-resource';
    typeLabel =
      item.resourceKind === 'infographic'
        ? 'Quick Story'
        : item.pillarType === 'WORKSHEET'
          ? 'Worksheet'
          : 'PDF';
    iconHtml =
      item.resourceKind === 'infographic'
        ? '<i class="fa-solid fa-image"></i>'
        : '<i class="fa-solid fa-file-pdf"></i>';
  } else if (isFigure) {
    typeClass = 'is-figure';
    typeLabel = 'Figure';
    if (item.image) {
      iconHtml = `<img src="${escapeHtml(item.image)}" class="search-result-avatar" loading="lazy" decoding="async" alt="${escapeHtml(item.term)}" onerror="this.outerHTML='<i class=\\'fa-solid fa-user-tie\\'></i>'" />`;
    } else {
      iconHtml = '<i class="fa-solid fa-user-tie"></i>';
    }
  } else if (isVocab) {
    typeClass = 'is-vocab';
    typeLabel = 'Vocab';
    iconHtml = '<i class="fa-solid fa-key"></i>';
  } else if (isSource) {
    typeClass = 'is-source';
    typeLabel = 'Source';
    if (item.image) {
      iconHtml = `<img src="${escapeHtml(item.image)}" class="search-result-avatar" loading="lazy" decoding="async" alt="${escapeHtml(item.term)}" onerror="this.outerHTML='<i class=\\'fa-solid fa-scroll\\'></i>'" />`;
    } else {
      iconHtml = '<i class="fa-solid fa-scroll"></i>';
    }
  } else if (isTimeline) {
    typeClass = 'is-timeline';
    typeLabel = 'Timeline';
    iconHtml = '<i class="fa-solid fa-timeline"></i>';
  }

  // Compact metadata trail (max 1 context badge + clean dot-separated location)
  const stageShort =
    item.stageBadge === 'Key Stage 2'
      ? 'KS2'
      : item.stageBadge === 'Key Stage 3'
        ? 'KS3'
        : item.stageBadge || '';
  const metaParts = [];
  if (isCurrentUnit) {
    metaParts.push('<span class="search-meta-current">This Unit</span>');
  } else if (stageShort) {
    metaParts.push(`<span class="search-meta-stage">${escapeHtml(stageShort)}</span>`);
  }
  if (item.unitTitle) {
    metaParts.push(
      `<span class="search-meta-unit" title="${escapeHtml(item.unitTitle)}">${escapeHtml(item.unitTitle)}</span>`,
    );
  }
  if (item.lessonIndex !== undefined && !isTimeline && !isResource) {
    metaParts.push(`<span class="search-meta-lesson">L${item.lessonIndex + 1}</span>`);
  }

  const canQuickPreview = (isVocab || isSource) && Boolean(item.definition || item.fullText);
  const previewText = isSource
    ? `<div><strong>${escapeHtml(item.term)}</strong></div>${item.provenance ? `<div class="search-preview-prov">${escapeHtml(item.provenance)}</div>` : ''}${item.fullText ? `<div class="search-preview-quote">"${escapeHtml(item.fullText.length > 260 ? item.fullText.slice(0, 257) + '…' : item.fullText)}"</div>` : ''}`
    : `<div><strong>${escapeHtml(item.term)}:</strong> ${escapeHtml(item.definition)}</div>`;

  return `
    <div class="search-result-item ${typeClass}" data-result-index="${globalIndex}" role="option" tabindex="0">
      <div class="search-result-icon">
        ${iconHtml}
      </div>
      <div class="search-result-body">
        <div class="search-result-top">
          <div class="search-result-title">${highlightedTitle}</div>
          <span class="search-type-tag ${typeClass}">${escapeHtml(typeLabel)}</span>
        </div>
        ${highlightedSnippet ? `<div class="search-result-snippet">${highlightedSnippet}</div>` : ''}
        <div class="search-result-meta">
          ${metaParts.join('<span class="search-meta-sep">·</span>')}
        </div>
        ${
          canQuickPreview
            ? `<div class="search-result-preview-drawer" id="preview-drawer-${globalIndex}">${previewText}</div>`
            : ''
        }
      </div>
      <div class="search-result-actions">
        ${
          canQuickPreview
            ? `<button type="button" class="search-preview-btn" data-preview-idx="${globalIndex}" title="Quick preview" aria-label="Quick preview" aria-expanded="false"><i class="fa-solid fa-eye"></i></button>`
            : ''
        }
        <span class="search-result-chevron" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></span>
      </div>
    </div>
  `;
}

/**
 * Default state: Helpful discovery suggestions across Key Stages + Recent Searches.
 */
function getDiscoverySuggestionsHTML() {
  const recentSearches = getRecentSearches();
  const isKs2Discovery =
    isKs2ActiveContext(getActiveUnitId()) &&
    !(typeof window !== 'undefined' && window.__hhSearchUnlockAllStages === true);

  const popularTerms = isKs2Discovery
    ? [
        { term: 'Stonehenge' },
        { term: 'Boudicca' },
        { term: 'Sutton Hoo' },
        { term: 'Tutankhamun' },
        { term: 'Olympics' },
        { term: 'House of Wisdom' },
        { term: 'Oba Ewuare' },
        { term: 'Evacuation' },
      ]
    : [
        { term: 'John Snow' },
        { term: 'Miasma Theory' },
        { term: 'Germ Theory' },
        { term: 'Martin Luther' },
        { term: 'Reparations' },
        { term: 'Treaty of Versailles' },
        { term: 'Rosa Parks' },
        { term: 'Alexander Fleming' },
      ];

  let recentHtml = '';
  if (recentSearches.length > 0) {
    recentHtml = `
      <div class="search-recent-box">
        <div class="search-recent-header">
          <span><i class="fa-solid fa-clock-rotate-left"></i> Recent</span>
          <button type="button" class="search-clear-recent-btn" id="btn-clear-recent">Clear</button>
        </div>
        <div class="search-recent-chips">
          ${recentSearches
            .slice(0, 6)
            .map(
              (t) => `
            <button type="button" class="search-recent-chip" data-term="${escapeHtml(t)}">
              <span>${escapeHtml(t)}</span>
            </button>
          `,
            )
            .join('')}
        </div>
      </div>
    `;
  }

  const semCtxDisc = getSearchSafeguardContext();
  const conceptTerms = semCtxDisc.isKs1
    ? []
    : semCtxDisc.isKs2
      ? ['Daily Life', 'Rulers & Pharaohs', 'Inventions', 'Invaders & Settlers']
      : ['Propaganda', 'Resistance', 'Public Health', 'Turning Points'];
  const conceptsHtml = conceptTerms.length
    ? `
      <div class="search-discovery-title search-discovery-concepts-title">
        <i class="fa-solid fa-diagram-project"></i> Explore by Concept
      </div>
      <div class="search-concept-chips">
        ${conceptTerms
          .map(
            (term) => `
          <button type="button" class="search-quick-tag search-concept-chip" data-term="${escapeHtml(term)}">
            <i class="fa-solid fa-wand-magic-sparkles"></i>
            <span class="quick-tag-term">${escapeHtml(term)}</span>
          </button>
        `,
          )
          .join('')}
      </div>
    `
    : '';

  return `
    <div class="search-discovery-box">
      ${recentHtml}
      <div class="search-discovery-title">
        <i class="fa-solid fa-compass"></i> Quick Lookups
      </div>
      <div class="search-quick-tags-grid">
        ${popularTerms
          .map(
            (pt) => `
          <button type="button" class="search-quick-tag" data-term="${escapeHtml(pt.term)}">
            <i class="fa-solid fa-magnifying-glass"></i>
            <span class="quick-tag-term">${escapeHtml(pt.term)}</span>
          </button>
        `,
          )
          .join('')}
      </div>
      ${conceptsHtml}
    </div>
  `;
}

/**
 * Handles selecting a search result and navigating to it.
 */
export function selectResult(item) {
  if (!item) return;

  closeKeywordSearch();

  // Save query / term to recent searches
  const input = document.getElementById('keyword-search-input');
  const termToSave = (input?.value || item.term || item.title || '').trim();
  if (termToSave) {
    saveRecentSearch(termToSave);
  }

  const highlightTerm = item.term || item.title || '';

  if (item.type === 'exam') {
    if (typeof window.switchView === 'function') {
      window.switchView('exam-trainer', item.unitId, false, {
        lessonIndex: item.lessonIndex ?? 0,
        questionNum: (item.examQIndex ?? 0) + 1,
      });
    }
    return;
  }

  if (item.type === 'resource') {
    if (
      item.resourceKind === 'infographic' &&
      item.infographicId &&
      typeof window.openInfographicModal === 'function'
    ) {
      window.openInfographicModal(item.infographicId);
      return;
    }
    if (item.htmlUrl && typeof window.openCurricularPillar === 'function') {
      window.openCurricularPillar(
        item.htmlUrl,
        item.term,
        item.pdfUrl || '',
        item.pillarType || 'WORKBOOK',
      );
      return;
    }
    const targetUrl = item.pdfUrl ? resolvePdfUrl(item.pdfUrl) : item.htmlUrl;
    if (targetUrl) {
      window.open(targetUrl, '_blank');
    }
    return;
  }

  // If it's a vocabulary term, figure, or source, cache it for auto-scrolling & highlighting
  if (highlightTerm) {
    try {
      sessionStorage.setItem('hh_highlight_keyword', highlightTerm);
      if (item.actIndex) {
        sessionStorage.setItem('hh_highlight_act', String(item.actIndex));
      }
    } catch (e) {}
  }

  // Navigate to unit and specific lesson
  if (typeof window.switchView === 'function') {
    window.switchView('lessons', item.unitId, false, {
      lessonIndex: item.lessonIndex || 0,
      actIndex: item.actIndex,
    });
  }

  // Trigger smooth scroll and highlighting in the lesson
  if (highlightTerm) {
    highlightTargetKeywordInLesson(highlightTerm, item.actIndex);
  }
}

/**
 * Scrolls to and highlights the target keyword, source, or historical figure in the lesson DOM.
 * Employs a resilient retry loop (up to 2.5s) to guarantee accurate landing in dynamic SPAs.
 */
export function highlightTargetKeywordInLesson(term, actIndex = null) {
  if (!term) return;
  const safeTerm = term.toLowerCase().trim();

  let attempts = 0;
  const maxAttempts = 20;

  const interval = setInterval(() => {
    attempts++;

    // 1. If actIndex is specified, switch to that Act tab if needed
    if (actIndex) {
      const actBtn = document.querySelector(
        `.act-nav-btn[data-act="${actIndex}"], button[data-act="${actIndex}"]`,
      );
      if (actBtn && !actBtn.classList.contains('active')) {
        actBtn.click();
      }
    }

    // 2. Check for matching source card or source image
    const sourceCards = Array.from(
      document.querySelectorAll(
        '.source-card, .source-box, .primary-source-container, .archival-source-card',
      ),
    );
    const matchedSource = sourceCards.find((c) => c.textContent.toLowerCase().includes(safeTerm));
    if (matchedSource) {
      clearInterval(interval);
      const details = matchedSource.closest('details');
      if (details) details.open = true;
      matchedSource.scrollIntoView({ behavior: 'smooth', block: 'center' });
      matchedSource.classList.add('keyword-pulse-glow');
      setTimeout(() => matchedSource.classList.remove('keyword-pulse-glow'), 4000);
      return;
    }

    // 3. Check for matching term button in Key Vocabulary practice widget
    const termBtns = Array.from(document.querySelectorAll('.match-term-btn'));
    const matchedBtn = termBtns.find((b) => b.textContent.toLowerCase().trim().includes(safeTerm));
    if (matchedBtn) {
      clearInterval(interval);
      const details = matchedBtn.closest('details');
      if (details) details.open = true;
      matchedBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      matchedBtn.classList.add('keyword-pulse-glow');
      setTimeout(() => matchedBtn.classList.remove('keyword-pulse-glow'), 4000);
      return;
    }

    // 4. Check for highlighted .vocab-word, .vocab-lens-term, or .individual-card
    const vocabWords = Array.from(
      document.querySelectorAll(
        '.vocab-word, .vocab-lens-term, .individual-card, .character-card, .portrait-card, .key-individual-badge',
      ),
    );
    const matchedWord = vocabWords.find((w) =>
      w.textContent.toLowerCase().trim().includes(safeTerm),
    );
    if (matchedWord) {
      clearInterval(interval);
      const details = matchedWord.closest('details');
      if (details) details.open = true;
      matchedWord.scrollIntoView({ behavior: 'smooth', block: 'center' });
      matchedWord.classList.add('keyword-pulse-glow');
      setTimeout(() => matchedWord.classList.remove('keyword-pulse-glow'), 4000);
      return;
    }

    // 5. Fallback: Search text nodes in #content-area
    const contentArea = document.getElementById('content-area');
    if (contentArea) {
      const walker = document.createTreeWalker(contentArea, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && node.nodeValue.toLowerCase().includes(safeTerm)) {
          const parent = node.parentElement;
          if (
            parent &&
            !['SCRIPT', 'STYLE', 'BUTTON'].includes(parent.tagName) &&
            parent.offsetHeight > 0
          ) {
            clearInterval(interval);
            const details = parent.closest('details');
            if (details) details.open = true;
            parent.scrollIntoView({ behavior: 'smooth', block: 'center' });
            parent.classList.add('keyword-pulse-glow');
            setTimeout(() => parent.classList.remove('keyword-pulse-glow'), 4000);
            return;
          }
        }
      }
    }

    if (attempts >= maxAttempts) {
      clearInterval(interval);
    }
  }, 120);
}

/**
 * Opens the keyword search modal with an optional initial query.
 */
export function openKeywordSearch(initialQuery = '') {
  ensureModalDOM();
  const modal = document.getElementById('keyword-search-modal');
  const input = document.getElementById('keyword-search-input');
  const stageSelect = document.getElementById('keyword-search-stage-select');
  if (!modal || !input) return;

  const ks1Safeguard =
    isKs1ActiveContext(getActiveUnitId()) &&
    !(typeof window !== 'undefined' && window.__hhSearchUnlockAllStages === true);
  const ks2Safeguard =
    !ks1Safeguard &&
    isKs2ActiveContext(getActiveUnitId()) &&
    !(typeof window !== 'undefined' && window.__hhSearchUnlockAllStages === true);
  const primarySafeguard = ks1Safeguard || ks2Safeguard;
  modal.classList.toggle('ks1-safeguard-search', ks1Safeguard);
  modal.classList.toggle('ks2-safeguard-search', ks2Safeguard);
  input.placeholder = ks1Safeguard
    ? "Search people, stories, or clue words (e.g. 'Pepys', 'Castle')..."
    : ks2Safeguard
      ? "Search people, key words, or lessons (e.g. 'Stonehenge', 'Boudicca')..."
      : 'Search people, key terms, lessons, or dates...';

  if (stageSelect) {
    const ks2Opt = stageSelect.querySelector('option[value="Key Stage 2"]');
    const ks3Opt = stageSelect.querySelector('option[value="Key Stage 3"]');
    const gcseOpt = stageSelect.querySelector('option[value="GCSE"]');
    const allOpt = stageSelect.querySelector('option[value="all"]');
    if (ks2Opt) ks2Opt.hidden = ks1Safeguard;
    if (ks3Opt) ks3Opt.hidden = primarySafeguard;
    if (gcseOpt) gcseOpt.hidden = primarySafeguard;
    if (allOpt) {
      allOpt.textContent = ks1Safeguard ? 'All KS1' : ks2Safeguard ? 'All KS2' : 'All Stages';
    }
  }

  if (primarySafeguard) {
    if (activeFilter === 'exam') {
      activeFilter = 'all';
      modal.querySelectorAll('.search-filter-chip').forEach((c) => {
        c.classList.toggle('active', c.getAttribute('data-filter') === 'all');
      });
    }
    if (
      activeStageFilter === 'Key Stage 3' ||
      activeStageFilter === 'GCSE' ||
      (ks1Safeguard && activeStageFilter === 'Key Stage 2')
    ) {
      activeStageFilter = 'all';
      if (stageSelect) stageSelect.value = 'all';
    }
  }

  // Ensure at least the currently loaded DB is indexed immediately if searchIndex is empty
  if (searchIndex.length === 0) {
    const partialDb = (window.state && window.state.db) || window.db;
    if (partialDb && Object.keys(partialDb).length > 0) {
      searchIndex = buildKeywordSearchIndex(partialDb);
    }
  }

  // Lazily hydrate full UNIT_RESOURCES_CATALOG & full infographics manifest only when Search opens
  if (!_unitResourcesCatalogCache) {
    Promise.all([
      ensureResourcesCatalogLoaded(),
      typeof window !== 'undefined' && typeof window.getInfographicsManifest === 'function'
        ? window.getInfographicsManifest().catch(() => null)
        : Promise.resolve(null),
    ]).then(() => {
      const latestDb = (window.state && window.state.db) || window.db;
      if (latestDb && Object.keys(latestDb).length > 0) {
        searchIndex = buildKeywordSearchIndex(latestDb);
        if (modal.open && input.value.trim().length >= 2) {
          renderSearchResults(input.value);
        }
      }
    });
  }

  if (typeof modal.showModal === 'function') {
    if (!modal.open) modal.showModal();
  } else {
    modal.setAttribute('open', '');
  }

  if (initialQuery) {
    input.value = initialQuery;
  }

  // On mobile viewports (< 933px), NEVER auto-download all canonical units (~200 MB JS heap — triggers iOS JetSam crash).
  // Hydrate only the active unit + up to 4 pinned courses; course titles/lessons from database_index.json are already searchable.
  if (typeof window !== 'undefined' && !window.__isFullDbHydrated) {
    const isMobileViewport = window.innerWidth < 933;
    if (isMobileViewport) {
      let pinnedIds = [];
      try {
        pinnedIds = JSON.parse(localStorage.getItem('hh_pinned_units') || '[]');
      } catch (e) {}
      const actUnit = getActiveUnitId();
      const targetUnits = [
        ...new Set([actUnit, ...(Array.isArray(pinnedIds) ? pinnedIds : [])].filter(Boolean)),
      ].slice(0, 4);
      if (targetUnits.length > 0) {
        setHydrationStatus(true);
        Promise.allSettled([ensureExamAdapterLoaded(), ...targetUnits.map((uId) => ensureUnitLoaded(uId))])
          .then(() => {
            const partialDb = (window.state && window.state.db) || window.db || {};
            searchIndex = buildKeywordSearchIndex(partialDb);
          })
          .finally(() => {
            setHydrationStatus(false);
            if (modal.open) {
              renderSearchResults(input.value);
            }
          });
      } else {
        ensureExamAdapterLoaded().then(() => {
          const currentDb = (window.state && window.state.db) || window.db || {};
          searchIndex = buildKeywordSearchIndex(currentDb);
          if (modal.open) renderSearchResults(input.value);
        });
      }
    } else if (typeof window.ensureFullDatabaseLoaded === 'function') {
      setHydrationStatus(true);
      Promise.all([ensureExamAdapterLoaded(), window.ensureFullDatabaseLoaded()])
        .then(([, fullDb]) => {
          searchIndex = buildKeywordSearchIndex(fullDb);
        })
        .finally(() => {
          setHydrationStatus(false);
          if (modal.open) {
            renderSearchResults(input.value);
          }
        });
    }
  } else if (!_examAdapterMod) {
    ensureExamAdapterLoaded().then(() => {
      const currentDb = (window.state && window.state.db) || window.db || {};
      if (Object.keys(currentDb).length > 0) {
        searchIndex = buildKeywordSearchIndex(currentDb);
        if (modal.open) renderSearchResults(input.value);
      }
    });
  }

  // Lazy-load zero-cost semantic concept index once on first modal open
  if (!semanticConceptData && !ks1Safeguard) {
    loadSemanticConceptIndex().then((loaded) => {
      if (loaded && modal.open && input.value.trim()) {
        renderSearchResults(input.value);
      }
    });
  }

  renderSearchResults(input.value);

  setTimeout(() => {
    input.focus();
    if (input.value) {
      input.select();
    }
  }, 40);
}

/**
 * Closes the keyword search modal.
 */
export function closeKeywordSearch() {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
  }
  const modal = document.getElementById('keyword-search-modal');
  if (modal) {
    if (typeof modal.close === 'function') {
      if (modal.open) modal.close();
    } else {
      modal.removeAttribute('open');
    }
  }
  document.body.classList.remove('search-modal-open');
}

/**
 * Initializes the keyword search system, builds index, and binds global shortcuts.
 */
export function initKeywordSearch(db = null, { deferIndex = false } = {}) {
  const targetDb = db || window.db || (window.state && window.state.db);
  if (targetDb && !deferIndex) {
    searchIndex = buildKeywordSearchIndex(targetDb);
  }
  if (typeof window !== 'undefined') {
    window.__refreshKeywordSearchIndex = (hydratedDb) => {
      const nextDb = hydratedDb || window.db || (window.state && window.state.db);
      if (!nextDb) return;
      if (_examAdapterMod) {
        searchIndex = buildKeywordSearchIndex(nextDb);
      } else {
        ensureExamAdapterLoaded().then(() => {
          searchIndex = buildKeywordSearchIndex(nextDb);
        });
      }
    };
  }

  // Lazy-mount <dialog id="keyword-search-modal"> on first openKeywordSearch() call
  // so modal chrome/status text stays out of initial page DOM.

  if (!isInitialized) {
    isInitialized = true;
    if (typeof window !== 'undefined') {
      window.__hhKeywordSearchLoaded = true;
    }

    // Global keyboard shortcut: Ctrl+K / Cmd+K
    window.addEventListener('keydown', (e) => {
      const isInput =
        e.target &&
        ['INPUT', 'TEXTAREA'].includes(e.target.tagName) &&
        e.target.id !== 'keyword-search-input';

      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        const modal = document.getElementById('keyword-search-modal');
        if (modal && modal.open) {
          closeKeywordSearch();
        } else {
          openKeywordSearch();
        }
      } else if (e.key === '/' && !isInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        openKeywordSearch();
      }
    });

    // Check on startup if there is a pending keyword highlight from previous navigation
    try {
      const pendingTerm = sessionStorage.getItem('hh_highlight_keyword');
      if (pendingTerm) {
        sessionStorage.removeItem('hh_highlight_keyword');
        highlightTargetKeywordInLesson(pendingTerm);
      }
    } catch (e) {}
  }

  // Expose helpers globally
  window.openKeywordSearch = openKeywordSearch;
  window.closeKeywordSearch = closeKeywordSearch;
  window.searchCurriculum = searchCurriculum;
  window.hhExpandSearchAllCourses = async (btnEl) => {
    if (typeof window.ensureFullDatabaseLoaded !== 'function') return;
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> <span>Loading all 26 courses...</span>';
    }
    const [, fullDb] = await Promise.all([
      ensureExamAdapterLoaded(),
      window.ensureFullDatabaseLoaded(),
    ]);
    searchIndex = buildKeywordSearchIndex(fullDb);
    const input = document.getElementById('keyword-search-input');
    renderSearchResults(input ? input.value : '');
  };
}
