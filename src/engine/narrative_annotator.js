/**
 * Unified Narrative Annotation Engine (App-Wide: KS2, KS3 & GCSE)
 *
 * Orchestrates a deterministic, non-overlapping 3-channel visual hierarchy across
 * all lesson narrative prose:
 *   1. Dossier Pills ([🪪 Person] / [🏛️ Organisation]):
 *      Auto-linked from unit `key_individuals` (names, aliases, titles & unique surnames).
 *      Strictly capped at FIRST MENTION PER LESSON, opening an in-place Quick-Peek Dossier
 *      Popover so pupils never lose their reading position. Automatically excluded from
 *      subsequent vocabulary hover underlines and bolding.
 *   2. Vocabulary Lens Underlines (dotted sky-slate underline):
 *      Priority-ranked (Current Lesson Vocab > Unit Vocab > Plain-English Master Tier-2/3 Glossary),
 *      with parenthetical dates stripped and curly/straight apostrophes normalized.
 *      Strictly capped at FIRST MENTION PER LESSON (max 4 per stage).
 *   3. Purposeful Factual Bolding (<strong>):
 *      Balanced at 1–4 factual anchors per paragraph (dates, turning-point events, and key causal
 *      anchors), never stacked onto Dossier Pills.
 */

import { getAssetUrl } from './assets.js';
import { isOrganisationEntity } from '../key_individuals.js';
import { highlightGlossaryInProse } from './disciplinary_glossary.js';
import { isKs2UnitId, extractKs2ShortHook } from '../utils/ks2_mode.js';
import { getExtensionsForPersonSync, renderInlineExtensionPillHTML } from '../extension_registry.js';
import { getPortraitAudioForPerson, isSolemnTour } from './source_tour_engine.js';
import { isPeopleStudioV2Unit } from '../data/people_v2_units.js';

let _peopleV2QuickPeekFn = null;
let _peopleV2QuickPeekPromise = null;
async function ensureQuickPeekDataFn() {
  if (_peopleV2QuickPeekFn) return _peopleV2QuickPeekFn;
  if (!_peopleV2QuickPeekPromise) {
    _peopleV2QuickPeekPromise = import('../people_v2_data.js')
      .then((m) => {
        _peopleV2QuickPeekFn = m.getQuickPeekData || null;
        return _peopleV2QuickPeekFn;
      })
      .catch(() => null);
  }
  return _peopleV2QuickPeekPromise;
}

// Singleton registry shared across Vite code-split chunks (main + lesson-engine)
const DOSSIER_ENTITY_REGISTRY =
  typeof globalThis !== 'undefined'
    ? globalThis.__HH_DOSSIER_REGISTRY__ || (globalThis.__HH_DOSSIER_REGISTRY__ = new Map())
    : new Map();

// Surnames / single words that collide with common English words, verbs, adjectives, or places
// Full names (e.g. "Menachem Begin", "Edward Said", "Ernst Chain", "John Snow") STILL match!
const AMBIGUOUS_SINGLE_SURNAMES = new Set([
  'begin',
  'said',
  'chain',
  'snow',
  'grey',
  'gray',
  'stern',
  'eden',
  'watt',
  'rhodes',
  'thomas',
  'jones',
  'phillip',
  'philip',
  'bacon',
  'evans',
  'kerr',
  'wilson',
  'brown',
  'black',
  'white',
  'green',
  'young',
  'king',
  'queen',
  'prince',
  'duke',
  'earl',
  'lord',
  'lady',
  'chief',
  'pope',
  'hill',
  'wood',
  'hall',
  'west',
  'north',
  'south',
  'east',
  'park',
  'parks',
  'smith',
  'johnson',
  'jackson',
  'marshall',
  'russell',
  'harvey',
  'watson',
  'franklin',
  'simpson',
  'robertson',
  'owens',
  'sharon',
  'cook',
  'ball',
  'more',
  'arthur',
  'charles',
  'henry',
  'edward',
  'richard',
  'james',
  'william',
  'john',
  'mary',
  'martin',
  'george',
  'khan',
  'blake',
]);

// Generic collective, institutional, place, and epithet nouns that must never be
// auto-extracted as standalone single-word person surnames (full names still match).
const NON_SURNAME_TRAILING_WORDS = new Set([
  'poor', 'women', 'men', 'people', 'workers', 'labourers', 'residents', 'citizens',
  'soldiers', 'sailors', 'nurses', 'doctors', 'surgeons', 'patients', 'children', 'youth',
  'students', 'refugees', 'migrants', 'immigrants', 'peasants', 'vagrants', 'villagers',
  'martyrs', 'objectors', 'plotters', 'conspirators', 'rebels', 'tribes', 'nations',
  'authorities', 'reformers', 'activists', 'protesters', 'campaigners', 'volunteers',
  'spinners', 'weavers', 'miners', 'farmers', 'families', 'craftworkers', 'historians',
  'witnesses', 'champions', 'loyalists', 'hunter-gatherers', 'merchants', 'traders',
  'slaves', 'servants', 'prisoners', 'convicts', 'victims', 'survivors', 'writers',
  'poets', 'artists', 'scientists', 'inventors', 'explorers', 'pioneers', 'leaders',
  'rulers', 'monarchs', 'kings', 'queens', 'lords', 'nobles', 'bishops', 'priests',
  'monks', 'nuns', 'clergy', 'troops', 'forces', 'police', 'officers', 'detectives',
  'constables', 'magistrates', 'judges', 'lawyers', 'ministers', 'politicians',
  'committee', 'council', 'movement', 'party', 'union', 'league', 'church', 'court',
  'order', 'group', 'faction', 'class', 'community', 'society', 'association',
  'organisation', 'organization', 'foundation', 'institute', 'commission', 'corps',
  'division', 'brigade', 'regiment', 'battalion', 'fleet', 'navy', 'army', 'guard',
  'militia', 'watch', 'service', 'bureau', 'office', 'agency', 'press', 'media',
  'public', 'state', 'crown', 'empire', 'kingdom', 'republic', 'government',
  'parliament', 'assembly', 'congress', 'senate', 'house', 'school', 'college',
  'hospital', 'prison', 'camp', 'company', 'confederacy', 'alliance', 'entente',
  'pact', 'trust', 'archive', 'apparatus', 'pipeline', 'rights', 'nine', 'street',
  'centurion', 'archer', 'mourning', 'dissolutions', 'scots', 'scotland', 'england',
  'wales', 'ireland', 'britain', 'france', 'spain', 'germany', 'russia', 'egypt',
  'athens', 'york', 'lincoln', 'normandy', 'mercia', 'northumbria', 'canterbury',
  'winchester', 'spitalfields', 'sandwich', 'macedon', 'pergamon', 'aquitaine',
  'conqueror', 'great', 'younger', 'elder', 'silent', 'simple', 'confessor',
  'martyr', 'reformer', 'rufus', 'lackland', 'wake', 'aethling',
]);

// Non-agent book/statute/generic aliases in legacy unit JSONs that should NOT render as Person/Org pills
const NON_ENTITY_ALIAS_PATTERNS = [
  /\bAct\b/i,
  /\bFabrica\b/i,
  /\bMotu Cordis\b/i,
  /\bTransactions\b/i,
  /\bFanny Goes to War\b/i,
  /^Parliament$/i,
  /^British Government$/i,
  /^Department of Health$/i,
  /^Monastic Hospitals$/i,
];

// Canonical academic normalization for USA 1954–75 Top-Trumps style `key_individuals`
const USA_TOP_TRUMPS_CANONICAL_MAP = {
  Thurgood: {
    displayName: 'Thurgood Marshall',
    role: 'NAACP Chief Counsel & US Supreme Court Justice',
    lifespan: '1908–1993',
    phrases: ['Thurgood Marshall'],
  },
  Eckford: {
    displayName: 'Elizabeth Eckford',
    role: 'Little Rock Nine Civil Rights Pioneer',
    lifespan: 'b. 1941',
    phrases: ['Elizabeth Eckford'],
  },
  'Parked Rosa': {
    displayName: 'Rosa Parks',
    role: 'Montgomery Civil Rights Activist',
    lifespan: '1913–2005',
    phrases: ['Rosa Parks'],
  },
  Orval: {
    displayName: 'Orval Faubus',
    role: 'Governor of Arkansas (1955–1967)',
    lifespan: '1910–1994',
    phrases: ['Governor Orval Faubus', 'Orval Faubus', 'Faubus'],
  },
  'James Meredith': {
    displayName: 'James Meredith',
    role: 'Civil Rights Pioneer (University of Mississippi Integration)',
    lifespan: 'b. 1933',
    phrases: ['James Meredith', 'Meredith'],
  },
  "Martin Startin'": {
    displayName: 'Martin Luther King Jr.',
    role: 'Civil Rights Leader & President of the SCLC',
    lifespan: '1929–1968',
    phrases: ['Martin Luther King Jr.', 'Martin Luther King, Jr.', 'Martin Luther King', 'Dr. King', 'Dr King'],
  },
  'Malcolm Hex': {
    displayName: 'Malcolm X',
    role: 'Black Nationalist & Human Rights Leader',
    lifespan: '1925–1965',
    phrases: ['Malcolm X'],
  },
  'Stokely Pokey': {
    displayName: 'Stokely Carmichael',
    role: 'SNCC Chairman & Black Power Leader',
    lifespan: '1941–1998',
    phrases: ['Stokely Carmichael', 'Carmichael'],
  },
  Ken: {
    displayName: 'John F. Kennedy',
    role: '35th President of the United States (1961–1963)',
    lifespan: '1917–1963',
    phrases: ['President John F. Kennedy', 'John F. Kennedy', 'President Kennedy', 'JFK'],
  },
  "Lyndon the Bindin'": {
    displayName: 'Lyndon B. Johnson',
    role: '36th President of the United States (1963–1969)',
    lifespan: '1908–1973',
    phrases: ['President Lyndon B. Johnson', 'Lyndon B. Johnson', 'Lyndon Johnson', 'President Johnson', 'LBJ'],
  },
  Westy: {
    displayName: 'General William Westmoreland',
    role: 'Commander of US Military Assistance Command, Vietnam (MACV)',
    lifespan: '1914–2005',
    phrases: ['General William Westmoreland', 'William Westmoreland', 'General Westmoreland', 'Westmoreland'],
  },
  'Tricky Dicky': {
    displayName: 'Richard Nixon',
    role: '37th President of the United States (1969–1974)',
    lifespan: '1913–1994',
    phrases: ['President Richard Nixon', 'Richard Nixon', 'President Nixon', 'Nixon'],
  },
  Giap: {
    displayName: 'General Vo Nguyen Giap',
    role: 'North Vietnamese Commander-in-Chief',
    lifespan: '1911–2013',
    phrases: ['General Vo Nguyen Giap', 'Vo Nguyen Giap', 'General Giap', 'Giap'],
  },
  Kissinger: {
    displayName: 'Henry Kissinger',
    role: 'US National Security Advisor & Secretary of State',
    lifespan: '1923–2023',
    phrases: ['Henry Kissinger', 'Kissinger'],
  },
  'Ho Chi Win': {
    displayName: 'Ho Chi Minh',
    role: 'President of North Vietnam & Viet Minh Founder',
    lifespan: '1890–1969',
    phrases: ['Ho Chi Minh'],
  },
};

function normalizeKey(str) {
  return String(str || '')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtDossierRichText(val) {
  if (val === null || val === undefined) return '';
  return escapeHtml(String(val))
    .replace(/\s*-&gt;\s*/g, ' &rarr; ')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^a-zA-Z0-9*])\*([^*\n]+)\*(?=[^*]|$)/g, '$1<em>$2</em>');
}

const ROYAL_OR_PEER_PREFIX =
  /^(?:King|Queen|Tsar|Kaiser|Prince|Princess|Pope|Lord|Lady|Earl|Duke|The\s+Duke|The\s+Earl|Chief|Rani|Archduke|Emperor|Empress|Sultan|Nawab|Cardinal|Archbishop|Bishop)\b/i;

/**
 * Extracts clean, high-precision surface phrases for every Key Individual / Organisation in a unit.
 */
function buildUnitDossierMatchers(unitData, unitId = 'unit') {
  const rawList = unitData && Array.isArray(unitData.key_individuals) ? unitData.key_individuals : [];
  // Skip large database manifests (e.g. First Fleet 780 convict records)
  if (rawList.length === 0 || rawList.length > 120) return [];

  const surnameFrequency = new Map();
  const parsedEntities = [];

  rawList.forEach((rawEntity, idx) => {
    if (!rawEntity || !rawEntity.name) return;
    const rawName = String(rawEntity.name).trim();

    // Skip non-individual composite archetype in USA Top Trumps
    if (rawName === 'Hard Hat Pat') return;

    const usaOverride = rawEntity.stats ? USA_TOP_TRUMPS_CANONICAL_MAP[rawName] : null;
    if (rawEntity.stats && !usaOverride) return;

    const isOrg = isOrganisationEntity(rawEntity);
    const displayName = usaOverride ? usaOverride.displayName : rawName;
    const registryKey = `${unitId}::${idx}`;

    const normalizedEntity = {
      ...rawEntity,
      displayName,
      jumpName: rawName,
      role: usaOverride ? usaOverride.role : rawEntity.role || rawEntity.title || rawEntity.group || '',
      lifespan:
        (usaOverride && usaOverride.lifespan) ||
        rawEntity.lifespan ||
        rawEntity.dates ||
        rawEntity.active_dates ||
        '',
      isOrg,
      unitId,
      registryKey,
      cardId: `card_${idx}`,
    };
    DOSSIER_ENTITY_REGISTRY.set(registryKey, normalizedEntity);

    const phrases = new Set();
    const surnameCandidates = [];

    if (usaOverride) {
      usaOverride.phrases.forEach((p) => phrases.add(p));
    } else {
      const addCleanPersonPhrase = (pStr) => {
        const clean = String(pStr || '').replace(/\s+/g, ' ').trim();
        if (!clean || clean.length < 2) return;
        phrases.add(clean);

        // Strip trailing honours like MBE / OBE
        const noHonours = clean.replace(/\s+(?:MBE|OBE|CBE|KBE)$/i, '').trim();
        if (noHonours !== clean && noHonours.length >= 3) phrases.add(noHonours);

        // Strip territorial suffixes e.g. "King Hussein of Jordan" -> "King Hussein"
        if (!/^Mary,\s*Queen of Scots$/i.test(noHonours)) {
          const noTerritory = noHonours
            .replace(/\s+of\s+(?:Jordan|Spain|Jhansi|Baden|Norway|Normandy|Aragon|Orange|the\s+Maroons|the\s+Zulus)$/i, '')
            .trim();
          if (noTerritory !== noHonours && noTerritory.length >= 4) {
            phrases.add(noTerritory);
            // Also strip " I" if monarch e.g. "King Abdullah I" -> "King Abdullah"
            const noRomanOne = noTerritory.replace(/\s+I$/, '').trim();
            if (noRomanOne !== noTerritory && /^King\s+/i.test(noRomanOne)) {
              phrases.add(noRomanOne);
            }
          }
        }

        // Handle quoted nicknames e.g. "Aneurin 'Nye' Bevan" -> "Aneurin Bevan", "Nye Bevan"
        const nickMatch = noHonours.match(/^(\S+)\s+['"‘’]([^'"‘’]+)['"‘’]\s+(.+)$/);
        if (nickMatch) {
          phrases.add(`${nickMatch[1]} ${nickMatch[3]}`);
          phrases.add(`${nickMatch[2]} ${nickMatch[3]}`);
        }

        // Strip leading honorifics ("Sir Francis Drake" -> "Francis Drake", "Field Marshal Sir Douglas Haig" -> "Douglas Haig")
        const strippedHonorific = noHonours
          .replace(/^(?:(?:Field\s+Marshal|Second\s+Lieutenant|Lieutenant-Colonel|Lieutenant|Prime\s+Minister|Chief\s+Justice|General|Admiral|Captain|Colonel|Governor|President|Chancellor|Professor|Prof\.?|Doctor|Dr\.?|Sepoy|Subadar|Sir|Dame)\s+)+/i, '')
          .trim();
        if (strippedHonorific !== noHonours && strippedHonorific.includes(' ')) {
          phrases.add(strippedHonorific);
        }

        // Strip leading "The " on titles/orgs ("The Royal Society" -> "Royal Society", "The Duke of Alba" -> "Duke of Alba")
        const strippedThe = noHonours.replace(/^The\s+/i, '').trim();
        if (strippedThe !== noHonours && strippedThe.length >= 4) {
          phrases.add(strippedThe);
        }

        // Candidate surname extraction for non-royal human individuals
        if (!isOrg && !ROYAL_OR_PEER_PREFIX.test(noHonours) && !ROYAL_OR_PEER_PREFIX.test(strippedHonorific)) {
          const baseForSurname = nickMatch ? `${nickMatch[1]} ${nickMatch[3]}` : strippedHonorific;
          const hasInvalidSurnameContext =
            /[()]/.test(baseForSurname) ||
            /\b(?:of|the|and|in|at|for|from|on|by|with|to)\b/i.test(baseForSurname) ||
            /\b(?:II|III|IV|VI|VII|VIII|IX|XI|XII|XIII|XIV|XV|XVI)\b/.test(baseForSurname);
          const parts = baseForSurname.split(/\s+/).filter(Boolean);
          if (!hasInvalidSurnameContext && parts.length >= 2) {
            const lastWord = parts[parts.length - 1].replace(/^von$/i, '');
            if (
              lastWord &&
              lastWord.length >= 4 &&
              /^[A-ZÄÖÜÉÈ][a-zA-Zäöüßéè'-]+$/.test(lastWord) &&
              !AMBIGUOUS_SINGLE_SURNAMES.has(lastWord.toLowerCase()) &&
              !NON_SURNAME_TRAILING_WORDS.has(lastWord.toLowerCase())
            ) {
              surnameCandidates.push(lastWord);
              const sKey = lastWord.toLowerCase();
              surnameFrequency.set(sKey, (surnameFrequency.get(sKey) || 0) + 1);
            }
          }
        }
      };

      // 1. Handle parenthetical alternate names e.g. "Queen Mary I (Mary Tudor)", "Hamas (Islamic Resistance Movement)"
      const parenMatch = rawName.match(/^([^(]+)\(([^)]+)\)\s*$/);
      if (parenMatch) {
        const outside = parenMatch[1].trim();
        const inside = parenMatch[2].trim();
        if (!outside.includes('&')) addCleanPersonPhrase(outside);
        // Only add inside if it's a single clean alternate name/acronym (not a list like "UNGA, UNSC, UNEF & UNRWA")
        if (!inside.includes(',') && !inside.includes('&') && inside.length >= 2) {
          addCleanPersonPhrase(inside);
        }
      }

      // 2. Handle compound dual-person cards e.g. "Howard Florey & Ernst Chain", "James Watson & Francis Crick"
      const baseNameForSplit = parenMatch ? parenMatch[1].trim() : rawName;
      if (!isOrg && baseNameForSplit.includes('&')) {
        baseNameForSplit.split(/\s*&\s*/).forEach((half) => addCleanPersonPhrase(half));
      } else if (!isOrg) {
        addCleanPersonPhrase(baseNameForSplit);
      } else {
        // Organisation: add full name (if not a multi-entity "&" title)
        if (!baseNameForSplit.includes('&')) {
          addCleanPersonPhrase(baseNameForSplit);
        }
      }

      // 3. Explicit curated aliases
      if (Array.isArray(rawEntity.aliases)) {
        rawEntity.aliases.forEach((al) => {
          const cleanAl = String(al || '').trim();
          if (!cleanAl) return;
          if (NON_ENTITY_ALIAS_PATTERNS.some((rx) => rx.test(cleanAl))) return;
          phrases.add(cleanAl);
        });
      }
    }

    parsedEntities.push({
      entity: normalizedEntity,
      phrases,
      surnameCandidates,
    });
  });

  // Finalize flat matcher list: add unique surnames, then sort longest-first so full names ALWAYS beat surnames
  const matchers = [];
  parsedEntities.forEach(({ entity, phrases, surnameCandidates }) => {
    surnameCandidates.forEach((surname) => {
      if (surnameFrequency.get(surname.toLowerCase()) === 1) {
        phrases.add(surname);
      }
    });

    // Build all sibling exclusion keys for this card's phrases (for vocab de-duplication when matched)
    const allEntityLowerPhrases = Array.from(phrases).map((p) => normalizeKey(p));

    phrases.forEach((phrase) => {
      const cleanPhrase = String(phrase || '').trim();
      if (!cleanPhrase || cleanPhrase.length < 2) return;
      // Single words & uppercase acronyms match case-sensitively to avoid false positives
      const isSingleWordOrAcronym = !cleanPhrase.includes(' ') || cleanPhrase.length <= 5;
      matchers.push({
        phrase: cleanPhrase,
        normPhrase: normalizeKey(cleanPhrase),
        caseSensitive: isSingleWordOrAcronym,
        entity,
        siblingPhrases: allEntityLowerPhrases,
      });
    });
  });

  matchers.sort((a, b) => b.phrase.length - a.phrase.length);
  return matchers;
}

function renderInlineDossierChipHtml(surfaceLabel, entity) {
  const isOrg = entity.isOrg;
  const isKs2 = isKs2UnitId(entity.unitId);
  const isV2 = isPeopleStudioV2Unit(entity.unitId);
  const chipClass = isOrg
    ? `key-individual-inline-link dossier-chip-org${isV2 ? ' ki-chip-v2' : ''} no-print`
    : `key-individual-inline-link dossier-chip-person${isV2 ? ' ki-chip-v2' : ''} no-print`;
  const chipIcon = isOrg ? 'fa-landmark' : isV2 ? 'fa-user' : 'fa-id-card-clip';
  const safeRegKey = escapeHtml(entity.registryKey);
  const safeJumpName = escapeHtml(entity.jumpName || entity.displayName);
  const safeTitle = escapeHtml(
    isV2
      ? `${entity.displayName} — tap for a quick who’s-who`
      : `${entity.displayName}${entity.role ? ' — ' + entity.role : ''} (Click for Dossier Summary)`,
  );
  const hoverAttr = isKs2
    ? `aria-label="Learn about ${safeJumpName}"`
    : `title="${safeTitle}"`;

  return `<a href="javascript:void(0)" class="${chipClass}" data-dossier-key="${safeRegKey}" data-jump-name="${safeJumpName}" ${hoverAttr}><i class="fa-solid ${chipIcon}" aria-hidden="true"></i><span>${surfaceLabel}</span></a><span class="print-only" style="display:none; font-weight:bold;">${surfaceLabel}</span>`;
}

/**
 * Ensures every narrative paragraph has purposeful, balanced bold anchors (1–4 per paragraph):
 * - If a paragraph has 0 bold phrases (e.g. after a Dossier Pill unwrapped its bolding), promotes up to 2
 *   deterministic anchors from specific historical dates or named Treaties/Acts/Battles/Operations.
 * - Caps runaway bolding (> 4 bold phrases in a single paragraph) cleanly.
 */
function ensureBalancedParagraphBolding(markdownStr, _wbStage = null) {
  if (!markdownStr || typeof markdownStr !== 'string') return markdownStr;

  const separator = markdownStr.includes('\n\n') ? '\n\n' : null;
  const paragraphs = separator ? markdownStr.split('\n\n') : [markdownStr];

  const balanced = paragraphs.map((para) => {
    const existingBoldMatches = para.match(/\*\*[^*]+\*\*/g) || [];
    const existingStrongMatches = para.match(/<strong\b[^>]*>[\s\S]*?<\/strong>/gi) || [];
    const totalBold = existingBoldMatches.length + existingStrongMatches.length;

    // Cap excessive bolding (> 4 in one paragraph) by unwrapping extras beyond 4
    if (totalBold > 4 && existingBoldMatches.length > 4) {
      let seen = 0;
      return para.replace(/\*\*([^*]+)\*\*/g, (m, inner) => {
        seen++;
        return seen <= 4 ? m : inner;
      });
    }

    if (totalBold > 0) return para;

    // Paragraph has 0 bold anchors — promote up to 2 high-signal factual anchors (outside tags & @@KICHIP@@ tokens)
    let updatedPara = para;
    let added = 0;

    const tryBoldPhrase = (patternStr, flags = 'i') => {
      if (added >= 2) return;
      const rx = new RegExp(
        `(@@[A-Z0-9_]+@@)|(<[^>]+>)|(\\*\\*[^*]+\\*\\*)|\\b(${patternStr})\\b`,
        flags + (flags.includes('g') ? '' : 'g'),
      );
      let hit = false;
      updatedPara = updatedPara.replace(rx, (m, tok, tag, alreadyBold, target) => {
        if (tok || tag || alreadyBold) return m;
        if (target && !hit && added < 2) {
          hit = true;
          added++;
          return `**${target}**`;
        }
        return m;
      });
    };

    // Priority 1: Specific calendar dates / decades (e.g. "21 March 1968", "February 1969", "late 1960s")
    if (added < 2) {
      tryBoldPhrase(
        '(?:\\d{1,2}\\s+)?(?:January|February|March|April|May|June|July|August|September|October|November|December)\\s+\\d{4}|(?:early|mid-|late)\\s+\\d{4}s',
        'i',
      );
    }

    // Priority 2: Named Treaties / Resolutions / Operations / Acts / Battles / Charters
    if (added < 2) {
      tryBoldPhrase(
        '(?:UN\\s+Resolution\\s+\\d+|(?:Treaty|Battle|Operation|Act|Doctrine|Accords|Pact|Armistice|Statute|Charter)\\s+of\\s+[A-Z][a-zA-Z’\'-]+)',
        '',
      );
    }

    return updatedPara;
  });

  return separator ? balanced.join('\n\n') : balanced[0];
}

/**
 * Creates a lesson-scoped Unified Narrative Annotator instance.
 */
export function createLessonNarrativeAnnotator({
  lesson,
  unitData,
  unitId = 'unit',
  vocabDict = {},
  formatBoldFn = (s) => s,
}) {
  const dossierMatchers = buildUnitDossierMatchers(unitData, unitId);

  // Lesson-wide state for standard narrative blocks
  const linkedDossierIds = new Set();
  const excludedVocabTerms = new Set();
  const seenVocabRoots = new Set();

  // Independent state for Level 4 extension blocks so toggling tiers stays deterministic
  const l4LinkedDossierIds = new Set();
  const l4ExcludedVocabTerms = new Set();
  const l4SeenVocabRoots = new Set();

  const annotateBlock = (rawText, { wbStage = null, isQuote = false, isExtension = false } = {}) => {
    if (!rawText || typeof rawText !== 'string') return rawText || '';

    const activeDossierSet = isExtension ? l4LinkedDossierIds : linkedDossierIds;
    const activeExcludedVocab = isExtension ? l4ExcludedVocabTerms : excludedVocabTerms;
    const activeSeenVocab = isExtension ? l4SeenVocabRoots : seenVocabRoots;

    const kiPlaceholders = [];

    // Step 0: Unwrap any legacy manual [Key Individual: X] / [Key Organisation: X] tags into plain surface text
    // so all 19 units pass through the exact same unified engine.
    let contentStr = rawText.replace(
      /\[Key (?:Individual|Organisation|Organization):\s*([^\]]+)\]/gi,
      (_, label) => label.trim(),
    );

    // Step 1: Channel 1 — Auto-link Key Individual & Organisation Dossier Pills
    // Uses true left-to-right reading order (earliest index wins; longest phrase breaks ties at same index)
    // so e.g. "the PFLP (Popular Front...)" links "PFLP" rather than jumping inside parentheses.
    if (!isQuote && dossierMatchers.length > 0) {
      // Mask HTML tags so we never match inside tag attributes
      const tagRanges = [];
      const tagScanRx = /<[^>]+>/g;
      let tMatch;
      while ((tMatch = tagScanRx.exec(contentStr)) !== null) {
        tagRanges.push([tMatch.index, tMatch.index + tMatch[0].length]);
      }
      const overlapsRange = (start, end, ranges) =>
        ranges.some(([rStart, rEnd]) => start < rEnd && end > rStart);

      const candidateHits = [];
      for (const matcher of dossierMatchers) {
        const { phrase, caseSensitive } = matcher;
        const escaped = phrase
          .replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')
          .replace(/['’]/g, "['’]");
        const flags = caseSensitive ? 'g' : 'gi';
        const rx = new RegExp(`(\\*\\*\\s*(${escaped}(?:['’]s)?)\\s*\\*\\*)|\\b(${escaped}(?:['’]s)?)\\b`, flags);

        let m;
        while ((m = rx.exec(contentStr)) !== null) {
          const start = m.index;
          const end = start + m[0].length;
          if (overlapsRange(start, end, tagRanges)) continue;
          const hitText = m[2] || m[3];
          if (!hitText) continue;
          candidateHits.push({
            start,
            end,
            hitText,
            matcher,
          });
          // Only earliest non-tag hit of each matcher phrase matters for first-mention linking
          break;
        }
      }

      // Sort strictly by reading position (start asc), breaking ties by longest span (end desc)
      candidateHits.sort((a, b) => a.start - b.start || b.end - a.end);

      const acceptedHits = [];
      const acceptedRanges = [];
      for (const cand of candidateHits) {
        const { entity, normPhrase, siblingPhrases } = cand.matcher;
        if (activeDossierSet.has(entity.cardId)) continue;
        if (overlapsRange(cand.start, cand.end, acceptedRanges)) continue;

        activeDossierSet.add(entity.cardId);
        acceptedRanges.push([cand.start, cand.end]);
        acceptedHits.push(cand);

        // Exclude matched entity & all synonymous expansions/acronyms from Vocab Hover
        // (keep "black september" eligible as an event term if "pflp" was the linked org pill)
        activeExcludedVocab.add(normPhrase);
        activeExcludedVocab.add(normalizeKey(entity.displayName));
        siblingPhrases.forEach((sp) => {
          if (sp === 'black september' && normPhrase !== 'black september') return;
          activeExcludedVocab.add(sp);
        });
      }

      // Splice protected tokens from right to left so string offsets stay exact
      acceptedHits.sort((a, b) => b.start - a.start);
      for (const hit of acceptedHits) {
        const token = `@@KICHIP_${kiPlaceholders.length}@@`;
        kiPlaceholders.push(renderInlineDossierChipHtml(hit.hitText, hit.matcher.entity));
        contentStr = contentStr.slice(0, hit.start) + token + contentStr.slice(hit.end);
      }
    }

    // Step 2: Channel 3 prep — Balance paragraph bolding BEFORE glossary spans are injected
    if (!isQuote) {
      contentStr = ensureBalancedParagraphBolding(contentStr, wbStage);
    }

    // Step 3: Channel 2 — Priority-ranked, lesson-scoped Vocabulary Lens underlines (capped to 2 per block on KS2)
    contentStr = isQuote
      ? `<em style="font-size:1.1rem; color:#475569;">${contentStr}</em>`
      : highlightGlossaryInProse(contentStr, vocabDict, {
          maxPerBlock: isKs2UnitId(unitId, unitData) ? 2 : 4,
          seenRoots: activeSeenVocab,
          excludedTerms: activeExcludedVocab,
        });

    // Step 4: Render bold markdown, tighten double-<br> paragraph gaps, & restore Dossier Pill HTML tokens
    contentStr = formatBoldFn(contentStr);
    contentStr = contentStr.replace(/<\/p>(?:\s*<br\s*\/?>)+\s*(?=<p(?:\s|>))/gi, '</p>\n');
    contentStr = contentStr.replace(
      /(?:<br\s*\/?>\s*){2,}/gi,
      '<span class="narrative-para-break"></span>',
    );
    kiPlaceholders.forEach((chipHtml, idx) => {
      contentStr = contentStr.replace(`@@KICHIP_${idx}@@`, () => chipHtml);
    });

    return contentStr;
  };

  return {
    annotateBlock,
    formatVisualPlateCaption,
  };
}

/**
 * Splits trailing archival / licence credits e.g. "(UNRWA Photo Archive / Wikimedia Commons, CC BY-SA 3.0 IGO)"
 * onto a clean, subtle museum metadata line beneath the italic historical caption.
 */
export function formatVisualPlateCaption(rawCaption, sourceLetter = '') {
  if (!rawCaption || typeof rawCaption !== 'string') return '';
  const trimmed = rawCaption.trim();
  const prefixHtml = sourceLetter ? `<strong>Source ${escapeHtml(sourceLetter)}:</strong> ` : '';

  const creditMatch = trimmed.match(/^(.*?)\s*\(([^()]{6,160})\)\.?\s*$/s);
  if (creditMatch) {
    const mainBody = creditMatch[1].trim();
    const creditBody = creditMatch[2].trim();
    const isArchivalCredit =
      /\b(?:Wikimedia|Commons|CC\s*BY|CC0|Public Domain|Archive|Museum|IWM|Library|Collection|Press Office|Bundesarchiv|USHMM|Yad Vashem|National Portrait|Wellcome|Getty|UN\s*Photo|UNRWA|Associated Press|AP\s*Photo)\b/i.test(
        creditBody,
      );
    if (isArchivalCredit && mainBody.length >= 20) {
      return `<span class="plate-caption-prose">${prefixHtml}${mainBody}</span><span class="plate-caption-credit">${creditBody}</span>`;
    }
  }

  return `${prefixHtml}${trimmed}`;
}

/**
 * Initializes the Global In-Place Dossier Quick-Peek Popover so clicking any inline
 * [🪪 Person] or [🏛️ Organisation] chip opens a sleek contextual summary card without
 * navigating away from the active lesson.
 */
export function initDossierPopover() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('global-dossier-popover')) return;

  const popover = document.createElement('div');
  popover.id = 'global-dossier-popover';
  popover.className = 'dossier-quick-popover no-print';
  popover.setAttribute('role', 'dialog');
  popover.setAttribute('aria-modal', 'false');
  document.body.appendChild(popover);

  let activeChip = null;

  const hideDossierPopover = () => {
    if (popover.classList.contains('visible')) {
      popover.classList.remove('visible');
    }
    if (activeChip) {
      activeChip.classList.remove('active');
      activeChip = null;
    }
  };

  window.hideDossierPopover = hideDossierPopover;

  const positionPopover = (anchorEl) => {
    if (!anchorEl) return;
    const isNarrowMobile = window.innerWidth <= 560;
    const bottomNavAllowance =
      window.innerWidth < 933 && document.body?.classList?.contains('hh-has-bottom-nav') ? 88 : 14;
    if (isNarrowMobile) {
      popover.style.left = '12px';
      popover.style.right = '12px';
      popover.style.width = 'auto';
      const rect = anchorEl.getBoundingClientRect();
      const popH = popover.offsetHeight || 280;
      const maxTop = Math.max(12, window.innerHeight - bottomNavAllowance - popH);
      let top = rect.bottom + 10;
      if (top > maxTop) {
        top = Math.max(12, Math.min(maxTop, rect.top - popH - 10));
      }
      popover.style.top = `${top}px`;
      return;
    }

    popover.style.right = 'auto';
    popover.style.width = '390px';
    const rect = anchorEl.getBoundingClientRect();
    const popRect = popover.getBoundingClientRect();
    const popW = popRect.width || 390;
    const popH = popRect.height || 260;
    const maxTop = Math.max(12, window.innerHeight - bottomNavAllowance - popH);

    let top = rect.bottom + 10;
    if (top > maxTop) {
      const aboveTop = rect.top - popH - 10;
      top = aboveTop >= 12 ? aboveTop : Math.max(12, Math.min(maxTop, rect.top - Math.round(popH / 2)));
    }

    let left = rect.left + rect.width / 2 - popW / 2;
    if (left < 12) left = 12;
    if (left + popW > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - 12 - popW);
    }

    popover.style.top = `${top}px`;
    popover.style.left = `${left}px`;
  };

  const openDossierPopover = async (chipEl) => {
    const regKey = chipEl.getAttribute('data-dossier-key');
    const entity = regKey ? DOSSIER_ENTITY_REGISTRY.get(regKey) : null;
    const jumpName = chipEl.getAttribute('data-jump-name') || '';

    if (!entity) {
      if (jumpName && typeof window.jumpToKeyIndividual === 'function') {
        window.jumpToKeyIndividual(jumpName);
      }
      return;
    }

    if (typeof window.hideVocabPopover === 'function') {
      window.hideVocabPopover(true);
    }

    if (activeChip && activeChip !== chipEl) {
      activeChip.classList.remove('active');
    }
    activeChip = chipEl;
    chipEl.classList.add('active');

    const isOrg = entity.isOrg;
    const isKs2Dossier = isKs2UnitId(entity.unitId);
    const accentBg = isOrg ? '#0f766e' : '#1d4ed8';
    const badgeLabel = isKs2Dossier
      ? isOrg
        ? 'Group in Our Story'
        : 'Person in Our Story'
      : isOrg
        ? 'Key Organisation'
        : 'Key Individual';
    const badgeIcon = isOrg ? 'fa-landmark' : 'fa-user-tie';

    const rawImg = String(entity.image_url || entity.image || '').trim();
    const imgUrl = rawImg && rawImg !== '/'
      ? entity.image_url
        ? entity.image_url
        : typeof getAssetUrl === 'function'
          ? getAssetUrl(rawImg)
          : rawImg
      : '';
    const isSvg = /\.svg(?:$|\?)/i.test(imgUrl) || entity.image_fit === 'contain';

    const thumbHtml = imgUrl
      ? `<div class="dossier-pop-thumb ${isSvg ? 'is-contain' : ''}">
           <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(entity.displayName)}" onerror="this.parentElement.style.display='none'" />
         </div>`
      : '';

    const summaryRaw = entity.significance || entity.bio || entity.description || entity.origins || '';
    const rawActions = entity.strategic_actions || entity.achievements || entity.actions;
    const safeJsJump = String(entity.jumpName || entity.displayName)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'");
    const safeSpeakName = String(entity.displayName || '')
      .replace(/\([^)]*\)/g, '')
      .trim()
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'");

    if (isKs2Dossier) {
      popover.classList.remove('is-cast-peek-v2');
      // Bite-sized KS2 Trading Card Popover (~25–35 words max — zero 3-bullet wall, zero repetition)
      const shortWho = extractKs2ShortHook(summaryRaw, 1, 22);
      const firstAction = Array.isArray(rawActions) && rawActions.length > 0
        ? rawActions[0]
        : typeof rawActions === 'string'
          ? rawActions
          : '';
      const rawFamous = firstAction ? extractKs2ShortHook(firstAction, 1, 18) : '';
      const whoWords = new Set(
        shortWho
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((w) => w.length >= 5),
      );
      const famousWords = rawFamous
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 5);
      const overlapCount = famousWords.filter((w) => whoWords.has(w)).length;
      const shortFamous =
        rawFamous && (famousWords.length === 0 || overlapCount / famousWords.length < 0.5)
          ? rawFamous
          : '';
      const shortRole = String(entity.role || '').split(/[—;,]/)[0].trim();

      const ks2DossierExts = getExtensionsForPersonSync(entity.unitId, entity.displayName);
      const ks2DossierExtHtml =
        ks2DossierExts.length > 0
          ? ks2DossierExts.map((ext) => renderInlineExtensionPillHTML(ext, 'dossier')).join('')
          : '';

      popover.innerHTML = `
        <div class="dossier-pop-header" style="border-bottom-color: ${accentBg};">
          ${thumbHtml}
          <div class="dossier-pop-meta">
            <div class="dossier-pop-badge-row" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="dossier-pop-badge" style="background: ${accentBg};">
                <i class="fa-solid ${badgeIcon}"></i> ${badgeLabel}
              </span>
              <button type="button" onclick="event.stopPropagation(); window.speakVocabWord && window.speakVocabWord('${safeSpeakName}', this);" style="background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;border-radius:999px;padding:2px 8px;font-size:0.7rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:4px;" title="Hear name spoken aloud">
                <i class="fa-solid fa-volume-high"></i> Say Name
              </button>
            </div>
            <h4 class="dossier-pop-title" style="margin-top:3px;">${escapeHtml(entity.displayName)}</h4>
            ${shortRole ? `<div class="dossier-pop-role">${escapeHtml(shortRole)}</div>` : ''}
          </div>
          <button type="button" class="dossier-pop-close" onclick="window.hideDossierPopover && window.hideDossierPopover();" aria-label="Close card">&times;</button>
        </div>
        <div class="dossier-pop-body" style="padding:11px 14px;display:flex;flex-direction:column;gap:8px;">
          ${shortWho ? `<div style="font-size:0.88rem;line-height:1.45;color:#1e293b;">${fmtDossierRichText(shortWho)}</div>` : ''}
          ${shortFamous ? `<div style="background:#fffbeb;border-left:3px solid #f59e0b;padding:7px 10px;border-radius:0 6px 6px 0;font-size:0.82rem;line-height:1.4;color:#78350f;"><strong>⭐ Famous for:</strong> ${fmtDossierRichText(shortFamous)}</div>` : ''}
        </div>
        <div class="dossier-pop-footer">
          ${ks2DossierExtHtml}
          <button type="button" class="dossier-pop-jump-btn" style="color: ${accentBg}; border-color: ${isOrg ? '#99f6e4' : '#bfdbfe'}; background: ${isOrg ? '#f0fdfa' : '#eff6ff'};" onclick="window.hideDossierPopover && window.hideDossierPopover(); if(window.jumpToKeyIndividual){window.jumpToKeyIndividual('${safeJsJump}');}">
            <i class="fa-solid fa-users"></i>
            <span>Open Full Card &rarr;</span>
          </button>
        </div>
      `;
      if (ks2DossierExtHtml) {
        popover.querySelectorAll('[data-action="open-extension-sheet"]').forEach((btn) => {
          btn.addEventListener('click', () => {
            hideDossierPopover();
          });
        });
      }
      popover.classList.add('visible');
      positionPopover(chipEl);
      return;
    }

    if (isPeopleStudioV2Unit(entity.unitId)) {
      const getQuickPeekDataFn = await ensureQuickPeekDataFn();
      if (activeChip !== chipEl || !getQuickPeekDataFn) return;
      popover.classList.add('is-cast-peek-v2');
      const peek = getQuickPeekDataFn(entity, entity.unitId);
      const sideTone = String(peek.side?.tone || 'blue').replace(/[^a-z]/g, '');
      const portraitTour = getPortraitAudioForPerson(entity, entity.unitId);
      const listenBtnHtml = portraitTour
        ? (() => {
            const solemn = isSolemnTour(portraitTour, entity.unitId);
            const audioLabel = solemn ? 'Archival Context' : 'Listen';
            const audioTitle = solemn
              ? `Listen to archival context for ${escapeHtml(peek.shortName)}`
              : `Listen to short portrait audio for ${escapeHtml(peek.shortName)}`;
            return `<button type="button" class="ki-portrait-audio-btn is-compact${solemn ? ' is-solemn' : ''} cast-peek-audio-btn no-print" data-action="open-source-tour" data-tour-id="${escapeHtml(portraitTour.id || '')}" onclick="window.hideDossierPopover && window.hideDossierPopover();" title="${audioTitle}" aria-label="${audioTitle}"><i class="fa-solid fa-headphones" aria-hidden="true"></i><span>${audioLabel}</span></button>`;
          })()
        : '';
      const v2Exts = getExtensionsForPersonSync(entity.unitId, entity.displayName);
      const v2ExtHtml =
        v2Exts.length > 0
          ? v2Exts.map((ext) => renderInlineExtensionPillHTML(ext, 'dossier')).join('')
          : '';
      const sayBtnHtml = safeSpeakName
        ? `<button type="button" class="cast-peek-say-btn no-print" onclick="event.stopPropagation(); window.speakVocabWord && window.speakVocabWord('${safeSpeakName}', this);" title="Hear name spoken aloud" aria-label="Pronounce ${escapeHtml(peek.shortName)}"><i class="fa-solid fa-volume-high" aria-hidden="true"></i><span>Say Name</span></button>`
        : '';

      popover.innerHTML = `
        <div class="cast-peek-header">
          ${thumbHtml ? thumbHtml.replace('dossier-pop-thumb', 'cast-peek-thumb') : ''}
          <div class="cast-peek-meta">
            <div class="cast-peek-badge-row">
              <span class="cast-peek-side is-${sideTone}">${escapeHtml(peek.side?.label || 'Key Figure')}</span>
              ${peek.lifespan ? `<span class="cast-peek-dates">${escapeHtml(peek.lifespan)}</span>` : ''}
            </div>
            <h4 class="cast-peek-title">${escapeHtml(peek.shortName)}</h4>
            ${peek.shortRole ? `<div class="cast-peek-role">${escapeHtml(peek.shortRole)}</div>` : ''}
          </div>
          <button type="button" class="dossier-pop-close" onclick="window.hideDossierPopover && window.hideDossierPopover();" aria-label="Close quick bio">&times;</button>
        </div>
        <div class="cast-peek-body">
          <p class="cast-peek-text">${fmtDossierRichText(peek.peek)}</p>
        </div>
        <div class="cast-peek-footer">
          <div class="cast-peek-actions">
            ${sayBtnHtml}
            ${listenBtnHtml}
            ${v2ExtHtml}
          </div>
          <button type="button" class="cast-peek-link-btn" title="Open full profile in Key People" onclick="window.hideDossierPopover && window.hideDossierPopover(); if(window.jumpToKeyIndividual){window.jumpToKeyIndividual('${safeJsJump}');}">
            <span>Full Profile &rarr;</span>
          </button>
        </div>
      `;
      if (v2ExtHtml) {
        popover.querySelectorAll('[data-action="open-extension-sheet"]').forEach((btn) => {
          btn.addEventListener('click', () => {
            hideDossierPopover();
          });
        });
      }
      popover.classList.add('visible');
      positionPopover(chipEl);
      return;
    }

    popover.classList.remove('is-cast-peek-v2');

    const summaryHtml = summaryRaw
      ? `<div class="dossier-pop-summary">${fmtDossierRichText(summaryRaw)}</div>`
      : '';

    let bulletsHtml = '';
    if (Array.isArray(rawActions) && rawActions.length > 0) {
      const topItems = rawActions.slice(0, 3);
      bulletsHtml = `<ul class="dossier-pop-bullets">${topItems
        .map((item) => `<li>${fmtDossierRichText(item)}</li>`)
        .join('')}</ul>`;
    } else if (typeof rawActions === 'string' && rawActions.trim() && rawActions !== summaryRaw) {
      bulletsHtml = `<div class="dossier-pop-actions-str">${fmtDossierRichText(rawActions)}</div>`;
    }

    const isGcseDossierUnit = ['cme_new', 'american_west', 'british_america', 'spain_new_world', 'anglo_saxon_norman', 'richard_and_john', 'henry_viii_ministers', 'migrants_britain', 'warfare_british_society', 'gcse_cold_war', 'crime_punishment', 'eee', 'edexcel_medicine', 'usa', 'russia_soviet_union', 'maos_china', 'weimar_nazi_germany'].includes(
      String(entity.unitId || '').toLowerCase(),
    ) || /^(?:aqa_|ocr_|igcse_|cie_|eduqas_|alevel_)/.test(String(entity.unitId || '').toLowerCase());
    const distinctionLabel = isGcseDossierUnit ? 'Exam Distinction:' : 'Key Distinction:';
    const distinctionHtml = entity.key_distinction
      ? `<div class="dossier-pop-distinction"><strong>${distinctionLabel}</strong> ${fmtDossierRichText(entity.key_distinction)}</div>`
      : '';

    const dossierExts = getExtensionsForPersonSync(entity.unitId, entity.displayName);
    const dossierExtHtml =
      dossierExts.length > 0
        ? dossierExts.map((ext) => renderInlineExtensionPillHTML(ext, 'dossier')).join('')
        : '';

    const rawPhonetic = String(entity.phonetic || entity.pronunciation || '').trim();
    const pronounceLabel = rawPhonetic ? `[${escapeHtml(rawPhonetic)}]` : 'Pronounce';
    const pronounceBtnHtml = safeSpeakName
      ? `<button type="button" class="ki-pronounce-btn no-print" onclick="event.stopPropagation(); window.speakVocabWord && window.speakVocabWord('${safeSpeakName}', this);" title="Pronounce ${escapeHtml(entity.displayName)} (British English)" aria-label="Pronounce ${escapeHtml(entity.displayName)}"><i class="fa-solid fa-volume-high" aria-hidden="true"></i><span>${pronounceLabel}</span></button>`
      : '';

    const portraitTour = getPortraitAudioForPerson(entity, entity.unitId);
    const portraitAudioHtml = portraitTour
      ? (() => {
          const solemn = isSolemnTour(portraitTour, entity.unitId);
          const audioLabel = solemn ? 'Archival Context' : 'Portrait Audio';
          const audioTitle = solemn
            ? `Listen to archival context for ${escapeHtml(entity.displayName)}`
            : `Listen to short portrait audio for ${escapeHtml(entity.displayName)}`;
          return `<button type="button" class="ki-portrait-audio-btn is-compact${solemn ? ' is-solemn' : ''} no-print" data-action="open-source-tour" data-tour-id="${escapeHtml(portraitTour.id || '')}" onclick="window.hideDossierPopover && window.hideDossierPopover();" title="${audioTitle}" aria-label="${audioTitle}"><i class="fa-solid fa-headphones" aria-hidden="true"></i><span>${audioLabel}</span></button>`;
        })()
      : '';

    const footerLeftContent = `${portraitAudioHtml}${dossierExtHtml}`;
    const footerLeftHtml = footerLeftContent
      ? `<div class="dossier-pop-footer-left">${footerLeftContent}</div>`
      : '';

    popover.innerHTML = `
      <div class="dossier-pop-header" style="border-bottom-color: ${accentBg};">
        ${thumbHtml}
        <div class="dossier-pop-meta">
          <div class="dossier-pop-badge-row">
            <span class="dossier-pop-badge" style="background: ${accentBg};">
              <i class="fa-solid ${badgeIcon}"></i> ${badgeLabel}
            </span>
            ${entity.lifespan ? `<span class="dossier-pop-dates">${escapeHtml(entity.lifespan)}</span>` : ''}
            ${pronounceBtnHtml}
          </div>
          <h4 class="dossier-pop-title">${escapeHtml(entity.displayName)}</h4>
          ${entity.role ? `<div class="dossier-pop-role">${escapeHtml(entity.role)}</div>` : ''}
        </div>
        <button type="button" class="dossier-pop-close" onclick="window.hideDossierPopover && window.hideDossierPopover();" aria-label="Close dossier summary">&times;</button>
      </div>
      <div class="dossier-pop-body">
        ${summaryHtml}
        ${bulletsHtml}
        ${distinctionHtml}
      </div>
      <div class="dossier-pop-footer">
        ${footerLeftHtml}
        <button type="button" class="dossier-pop-jump-btn" style="color: ${accentBg}; border-color: ${isOrg ? '#99f6e4' : '#bfdbfe'}; background: ${isOrg ? '#f0fdfa' : '#eff6ff'};" onclick="window.hideDossierPopover && window.hideDossierPopover(); if(window.jumpToKeyIndividual){window.jumpToKeyIndividual('${safeJsJump}');}">
          <i class="fa-solid ${isOrg ? 'fa-building-columns' : 'fa-id-card'}"></i>
          <span>Open Full Card in Dossiers Gallery &rarr;</span>
        </button>
      </div>
    `;

    if (dossierExtHtml) {
      popover.querySelectorAll('[data-action="open-extension-sheet"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          hideDossierPopover();
        });
      });
    }

    popover.classList.add('visible');
    positionPopover(chipEl);
  };

  document.body.addEventListener('click', (e) => {
    const chip = e.target.closest('.key-individual-inline-link[data-dossier-key]');
    if (chip) {
      e.preventDefault();
      e.stopPropagation();
      if (activeChip === chip && popover.classList.contains('visible')) {
        hideDossierPopover();
      } else {
        openDossierPopover(chip);
      }
      return;
    }
    if (!e.target.closest('#global-dossier-popover')) {
      hideDossierPopover();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hideDossierPopover();
    }
  });

  window.addEventListener(
    'scroll',
    () => {
      if (activeChip && popover.classList.contains('visible')) {
        const rect = activeChip.getBoundingClientRect();
        if (rect.bottom < -40 || rect.top > window.innerHeight + 40) {
          hideDossierPopover();
        } else {
          positionPopover(activeChip);
        }
      }
    },
    { passive: true },
  );
}
