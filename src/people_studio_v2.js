/**
 * People Studio v2 — Universal Cast & Recall Studio
 *
 * Powers all 61 KS2, KS3, GCSE & iGCSE units (leaving `ks1_*` on its dedicated
 * infant renderer). Zero edits to `data/*.json`; reuses all existing portraits,
 * 268 Studio Portrait Audio tours, and 78 KS2 Read Aloud MP3s.
 */

import './people_studio_v2.css';
import { getAssetUrl } from './engine/assets.js';
import {
  getPortraitAudioForPerson,
  isSolemnTour,
  isUnitSourceToursLoaded,
  preloadUnitSourceTours,
} from './engine/source_tour_engine.js';
import {
  getExtensionsForPersonSync,
  preloadExtensionIndex,
  renderInlineExtensionPillHTML,
} from './extension_registry.js';
import {
  CURATED_COMPARE_PAIRS,
  firstSentence,
  getPeopleUnitStage,
  getQuickPeekData,
  isSolemnPeopleUnit,
  mapIndividualsToLessons,
  shortenGroupLabel,
} from './people_v2_data.js';
import { extractKs2ShortHook } from './utils/ks2_mode.js';

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtRich(val) {
  return esc(val)
    .replace(/\s*-&gt;\s*/g, ' &rarr; ')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^a-zA-Z0-9*])\*([^*\n<]+)\*(?=[^*]|$)/g, '$1<em>$2</em>');
}

function jsStr(val) {
  return String(val ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '&quot;')
    .replace(/\r?\n/g, ' ');
}

function resolveImg(person) {
  const raw = String(person?.image_url || person?.image || '').trim();
  if (!raw || raw === '/') return '';
  if (person?.image_url) return person.image_url;
  return typeof getAssetUrl === 'function' ? getAssetUrl(raw) : raw;
}

function isLogoImage(person, imgSrc) {
  if (person?.image_fit === 'logo' || person?.image_fit === 'contain') return true;
  return /\.svg(?:$|\?)/i.test(String(imgSrc || ''));
}

function isOrgEntity(person) {
  return /^(?:org|group)/i.test(String(person?.entity_type || person?.entityType || person?.type || '').trim());
}

function groupIconClass(item) {
  const hay = `${item?.raw?.name || ''} ${item?.raw?.role || ''} ${item?.raw?.group || ''}`;
  if (/police|division|army|military|defence|defense|panther|squadron|regiment|guard|force|crusader/i.test(hay)) {
    return 'fa-shield-halved';
  }
  if (/parliament|government|authority|council|court|trust|committee|church|nhs|society|company|league|united nations|nato|warsaw|commission|ministry/i.test(hay)) {
    return 'fa-landmark';
  }
  if (/union|suffrag|nuwss|wspu|rights|abolition|charter|vigilance|justice/i.test(hay)) {
    return 'fa-scale-balanced';
  }
  return 'fa-users';
}

function renderFallbackTile(item, { compact = false } = {}) {
  if (item?.org) {
    return `<div class="ps2-monogram is-group${compact ? ' is-compact' : ''}" aria-hidden="true"><span class="ps2-group-emblem"><i class="fa-solid ${groupIconClass(item)}"></i></span></div>`;
  }
  return `<div class="ps2-monogram${compact ? ' is-compact' : ''}">${initialsOf(item?.peek?.shortName)}</div>`;
}

function initialsOf(name) {
  const cleaned = String(name || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(King|Queen|Duke|Earl|Archbishop|Pope|Sir|Lady|Lord|President|General|Admiral|Dr\.?|Prof\.?)\b/gi, ' ')
    .trim();
  const parts = cleaned.split(/[\s&/,-]+/).filter((w) => /^[A-Za-zÀ-ÿ]/.test(w));
  if (!parts.length) return 'H';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function attachLightDismissFallback(dialog) {
  if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e)) dialog.close();
  });
}

function matchPersonByName(individuals, nameNeedle) {
  const needle = String(nameNeedle || '').trim().toLowerCase();
  if (!needle) return null;
  const stripParen = (val) =>
    String(val || '')
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  const strippedNeedle = stripParen(needle);
  return (
    individuals.find((p) => String(p?.name || '').trim().toLowerCase() === needle) ||
    individuals.find((p) =>
      (Array.isArray(p?.aliases) ? p.aliases : []).some(
        (a) => String(a || '').trim().toLowerCase() === needle,
      ),
    ) ||
    individuals.find((p) => {
      const strippedName = stripParen(p?.name);
      return strippedName && (strippedName === needle || (strippedNeedle && strippedName === strippedNeedle));
    }) ||
    individuals.find((p) => String(p?.name || '').toLowerCase().includes(needle)) ||
    individuals.find((p) => {
      const name = String(p?.name || '').trim().toLowerCase();
      const strippedName = stripParen(p?.name);
      return (
        (needle.length > 2 && name.length > 2 && needle.includes(name)) ||
        (strippedNeedle.length > 2 && strippedName.length > 2 && strippedNeedle.includes(strippedName))
      );
    }) ||
    null
  );
}

// KS2 Pre-Recorded Studio Read Aloud MP3 Manifest (78 tracks on R2)
let ks2AudioPromise = null;
let ks2AudioMap = null;
let activeKs2Audio = null;
let activeKs2Btn = null;

function normKs2AudioName(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function loadKs2AudioManifest() {
  if (ks2AudioMap) return Promise.resolve(ks2AudioMap);
  if (!ks2AudioPromise && typeof fetch === 'function') {
    ks2AudioPromise = fetch(getAssetUrl('/data/ks2_card_audio_manifest.json'))
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        ks2AudioMap = json?.cards || {};
        return ks2AudioMap;
      })
      .catch(() => {
        ks2AudioMap = {};
        return ks2AudioMap;
      });
  }
  return ks2AudioPromise || Promise.resolve({});
}

function findKs2AudioEntry(unitId, personName) {
  if (!ks2AudioMap) return null;
  const normName = normKs2AudioName(personName);
  const cleanUnit = String(unitId || '').trim().toLowerCase();
  if (cleanUnit && ks2AudioMap[`${cleanUnit}::${normName}`]) {
    return ks2AudioMap[`${cleanUnit}::${normName}`];
  }
  const suffix = `::${normName}`;
  const matchKey = Object.keys(ks2AudioMap).find((k) => k.endsWith(suffix));
  return matchKey ? ks2AudioMap[matchKey] : null;
}

function getKs2SpokenBeats(rawPerson) {
  const whoBeat = extractKs2ShortHook(
    rawPerson?.origins || rawPerson?.significance || rawPerson?.bio || '',
    1,
    28,
  );
  const rawDid = Array.isArray(rawPerson?.achievements)
    ? rawPerson.achievements.slice(0, 2)
    : Array.isArray(rawPerson?.strategic_actions)
      ? rawPerson.strategic_actions.slice(0, 2)
      : rawPerson?.actions
        ? [rawPerson.actions]
        : [];
  const didBeats = rawDid.map((d) => extractKs2ShortHook(d, 1, 22)).filter(Boolean);
  const clueBeat = extractKs2ShortHook(rawPerson?.key_distinction || '', 1, 26);
  return { whoBeat, didBeats, clueBeat };
}

function normalizeForDedup(val) {
  return String(val || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/…|\.{3}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function textsOverlap(a, b) {
  const na = normalizeForDedup(a);
  const nb = normalizeForDedup(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (na.length >= 30 && nb.length >= 30) {
    return na.startsWith(nb) || nb.startsWith(na);
  }
  return false;
}

function resetKs2Btn(btn) {
  if (!btn) return;
  btn.classList.remove('is-playing');
  btn.innerHTML = '<i class="fa-solid fa-volume-high" aria-hidden="true"></i><span>Read Aloud</span>';
}

function stopOtherAudio() {
  if (typeof window === 'undefined') return;
  try {
    if (window.speechSynthesis?.speaking) window.speechSynthesis.cancel();
  } catch {}
  if (typeof document !== 'undefined') {
    document.querySelectorAll('audio').forEach((el) => {
      if (!el.paused) {
        try {
          el.pause();
        } catch {}
      }
    });
  }
  for (const k of ['currentNarrativeAudio', '_activeStudioAudio', '__hrhCurrentAudio', '__hrhActiveTourAudio']) {
    const a = window[k];
    if (a && typeof a.pause === 'function') {
      try {
        a.pause();
      } catch {}
    }
  }
}

function playKs2CardAudio(unitId, personName, btnEl) {
  const wasSame = activeKs2Btn && btnEl && activeKs2Btn === btnEl && activeKs2Audio && !activeKs2Audio.paused;
  if (activeKs2Audio) {
    try {
      activeKs2Audio.pause();
    } catch {}
    activeKs2Audio = null;
  }
  if (activeKs2Btn) {
    resetKs2Btn(activeKs2Btn);
    activeKs2Btn = null;
  }
  if (wasSame) return;

  const entry = findKs2AudioEntry(unitId, personName);
  if (!entry?.audio) return;

  stopOtherAudio();
  const audio = new Audio(getAssetUrl(entry.audio));
  activeKs2Audio = audio;
  activeKs2Btn = btnEl || null;
  window.__hrhCurrentAudio = audio;

  if (btnEl) {
    btnEl.classList.add('is-playing');
    btnEl.innerHTML = '<i class="fa-solid fa-stop" aria-hidden="true"></i><span>Stop</span>';
  }

  const cleanup = () => {
    if (activeKs2Audio === audio) activeKs2Audio = null;
    if (activeKs2Btn === btnEl) {
      resetKs2Btn(btnEl);
      activeKs2Btn = null;
    }
    if (window.__hrhCurrentAudio === audio) window.__hrhCurrentAudio = null;
  };
  audio.addEventListener('ended', cleanup);
  audio.addEventListener('pause', cleanup);
  audio.addEventListener('error', cleanup);
  audio.play().catch(cleanup);
}

export function renderPeopleStudioV2(container, unitData, unitId, options = {}) {
  if (!container) return;
  const individuals = Array.isArray(unitData?.key_individuals)
    ? unitData.key_individuals
    : Array.isArray(unitData?.biographies)
      ? unitData.biographies
      : [];
  const lessons = Array.isArray(unitData?.lessons)
    ? unitData.lessons
    : Array.isArray(unitData?.subtopics)
      ? unitData.subtopics
      : [];
  const unitTitle = String(unitData?.title || 'This Topic')
    .replace(/^KS[123]\s*:\s*/i, '')
    .replace(/^Paper\s+\d+\s*:\s*/i, '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s*:\s*\d{3,4}[–-]\d{3,4}.*$/, '')
    .replace(/\s*[—–-]\s*Struggle for the Kingdom of England$/i, '')
    .trim();

  const stage = getPeopleUnitStage(unitId);
  const isKs2 = stage === 'ks2';
  const isSolemn = isSolemnPeopleUnit(unitId);

  if (individuals.length === 0) {
    container.innerHTML = `
      <div class="ps2-shell">
        <p style="color:#475569;">No key people are listed for this unit yet.</p>
      </div>
    `;
    return;
  }

  const { lessonFilters, personLessonMap } = mapIndividualsToLessons(individuals, lessons);
  const enriched = individuals.map((raw, idx) => {
    const person = { ...raw, unitId };
    const peek = getQuickPeekData(person, unitId);
    const lessonNums = personLessonMap.get(raw) || [];
    const imgSrc = resolveImg(person);
    const logoFit = isLogoImage(person, imgSrc);
    const org = isOrgEntity(person);
    const groupKey = raw.group ? String(raw.group).trim() : '';
    const groupShort = groupKey ? shortenGroupLabel(groupKey) : '';
    const objPos = String(person.image_position || 'center 20%').replace(/\bcentre\b/gi, 'center');
    const searchBlob = [
      raw.name,
      peek.shortName,
      peek.shortRole,
      groupKey,
      groupShort,
      ...(Array.isArray(raw.aliases) ? raw.aliases : []),
      ...peek.bullets,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return {
      idx,
      raw: person,
      peek,
      lessonNums,
      imgSrc,
      logoFit,
      org,
      groupKey,
      groupShort,
      objPos,
      searchBlob,
    };
  });

  const orgCount = enriched.filter((e) => e.org).length;
  const hasOrgs = orgCount > 0;
  const personCount = enriched.length - orgCount;

  // Build unique group/era filters if unit defines >= 2 explicit groups
  const groupOrder = [];
  const groupCounts = new Map();
  enriched.forEach((e) => {
    if (!e.groupKey) return;
    if (!groupCounts.has(e.groupKey)) {
      groupOrder.push(e.groupKey);
      groupCounts.set(e.groupKey, { key: e.groupKey, label: e.groupShort || e.groupKey, count: 0 });
    }
    groupCounts.get(e.groupKey).count++;
  });
  const useGroupFilters = groupOrder.length >= 2;
  const useLessonDropdown = !useGroupFilters && lessons.length > 8;
  const showSearch = enriched.length >= 12;

  const curatedPairs = !isSolemn
    ? (CURATED_COMPARE_PAIRS[String(unitId || '').toLowerCase()] || [])
        .map((pair) => {
          const aObj = enriched.find((e) => e.raw.name === pair.a) || enriched.find((e) => e.raw === matchPersonByName(individuals, pair.a));
          const bObj = enriched.find((e) => e.raw.name === pair.b) || enriched.find((e) => e.raw === matchPersonByName(individuals, pair.b));
          if (!aObj || !bObj || aObj.idx === bObj.idx) return null;
          return { ...pair, aIdx: aObj.idx, bIdx: bObj.idx };
        })
        .filter(Boolean)
    : [];

  const hasCompare = !isSolemn && curatedPairs.length > 0;
  const personToPairIdx = new Map();
  curatedPairs.forEach((pair, pairIdx) => {
    if (!personToPairIdx.has(pair.aIdx)) personToPairIdx.set(pair.aIdx, pairIdx);
    if (!personToPairIdx.has(pair.bIdx)) personToPairIdx.set(pair.bIdx, pairIdx);
  });

  const quizRoundSize = Math.min(10, enriched.length);
  const pickQuizOrder = () => shuffle(enriched.map((e) => e.idx)).slice(0, quizRoundSize);

  const uiState = {
    mode: 'cast', // 'cast' | 'quiz' | 'compare'
    groupFilter: 'all',
    lessonFilter: 'all',
    typeFilter: 'all', // 'all' | 'person' | 'organisation'
    searchQuery: '',
    comparePairIdx: 0,
    quizOrder: pickQuizOrder(),
    quizPos: 0,
    quizScore: 0,
    quizAnswered: 0,
    quizStreak: 0,
    quizBestStreak: 0,
    quizAlwaysShowPortraits: isKs2, // KS2 sees portraits by default; KS3/GCSE/iGCSE start hidden
    quizHintShown: false,
    quizSelectedIdx: null,
    quizCurrentOptions: [],
    quizMissed: [],
  };

  const prepareQuizOptions = () => {
    const targetIdx = uiState.quizOrder[uiState.quizPos];
    if (targetIdx === undefined) {
      uiState.quizCurrentOptions = [];
      return;
    }
    const targetItem = enriched[targetIdx];
    const sameType = enriched.filter((e) => e.idx !== targetIdx && e.org === targetItem.org).map((e) => e.idx);
    const otherType = enriched.filter((e) => e.idx !== targetIdx && e.org !== targetItem.org).map((e) => e.idx);
    const pool = sameType.length >= 3 ? sameType : [...sameType, ...otherType];
    const distractors = shuffle(pool).slice(0, 3);
    uiState.quizCurrentOptions = shuffle([targetIdx, ...distractors]);
    uiState.quizSelectedIdx = null;
    uiState.quizHintShown = false;
  };
  prepareQuizOptions();

  // Stage-calibrated header copy
  const eyebrowText = isSolemn
    ? 'Archival Witnesses &bull; KS3 History'
    : isKs2
      ? 'People in the Story &bull; KS2 History'
      : stage === 'igcse'
        ? 'Key People &bull; iGCSE History'
        : stage === 'gcse'
          ? 'Key People &bull; GCSE History'
          : 'Key People &bull; KS3 History';

  const headingText = isSolemn
    ? 'Witnesses & Historical Figures'
    : `People of ${unitTitle}`;

  const subtitleText = isSolemn
    ? 'Real testimonies, resisters, rescuers, and historical figures from this study. Select any record to read full notes or listen to archival context.'
    : isKs2
      ? `Explore ${enriched.length} key ${hasOrgs ? 'people and groups' : 'people'} from this topic, tap Read Aloud to listen${hasCompare ? ', try Who Am I?, or compare key pairs side-by-side.' : ', or try Who Am I?'}`
      : hasCompare
        ? `Explore ${enriched.length} key ${hasOrgs ? 'figures and groups' : 'figures'} from this topic, test yourself with Who Am I?, or compare key pairs side-by-side so you never mix them up.`
        : `Explore ${enriched.length} key ${hasOrgs ? 'figures and groups' : 'figures'} from this topic, or test yourself with Who Am I?`;

  const tabsHtml = isSolemn
    ? ''
    : `
      <div class="ps2-mode-tabs" role="tablist" aria-label="Key People modes">
        <button type="button" class="ps2-mode-tab active" role="tab" aria-selected="true" data-ps2-mode="cast">
          <i class="fa-solid fa-users" aria-hidden="true"></i>
          <span>${isKs2 ? 'Key People' : 'Profiles'}</span>
        </button>
        <button type="button" class="ps2-mode-tab" role="tab" aria-selected="false" data-ps2-mode="quiz">
          <i class="fa-solid fa-circle-question" aria-hidden="true"></i>
          <span>Who Am I?</span>
          <span class="ps2-tab-badge">Quiz</span>
        </button>
        ${
          hasCompare
            ? `<button type="button" class="ps2-mode-tab" role="tab" aria-selected="false" data-ps2-mode="compare">
                 <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
                 <span>Compare Two</span>
                 <span class="ps2-tab-badge amber">Pairs</span>
               </button>`
            : ''
        }
      </div>
    `;

  container.innerHTML = '';
  const shell = document.createElement('section');
  shell.className = 'ps2-shell fade-in';
  shell.innerHTML = `
    <header class="ps2-header">
      <div>
        <div class="ps2-eyebrow${isSolemn ? ' is-solemn' : ''}">${eyebrowText}</div>
        <h1 class="ps2-title">${esc(headingText)}</h1>
        <p class="ps2-subtitle">${esc(subtitleText)}</p>
      </div>
      ${tabsHtml}
    </header>
    <div id="ps2-stage"></div>
    <dialog id="ps2-detail-dialog" class="ps2-dialog" closedby="any" aria-labelledby="ps2-dialog-title">
      <div id="ps2-dialog-content"></div>
    </dialog>
  `;
  container.appendChild(shell);

  const stageEl = shell.querySelector('#ps2-stage');
  const dialogEl = shell.querySelector('#ps2-detail-dialog');
  const dialogContentEl = shell.querySelector('#ps2-dialog-content');
  attachLightDismissFallback(dialogEl);

  let activeHighlightName = null;
  let highlightTimer = null;
  let activeDialogItem = null;
  const scheduleHighlightClear = (delayMs = 2600) => {
    if (highlightTimer) clearTimeout(highlightTimer);
    highlightTimer = setTimeout(() => {
      const prevName = activeHighlightName;
      activeHighlightName = null;
      highlightTimer = null;
      if (prevName) {
        const prevLower = String(prevName).toLowerCase();
        stageEl.querySelectorAll('.ps2-card.ps2-highlight-ring').forEach((el) => {
          if ((el.dataset.agentName || '').toLowerCase() === prevLower) {
            el.classList.remove('ps2-highlight-ring');
          }
        });
      }
    }, delayMs);
  };
  dialogEl.addEventListener('close', () => {
    dialogEl.returnValue = '';
    activeDialogItem = null;
    if (activeHighlightName) {
      scheduleHighlightClear(2600);
    }
  });

  const formatTourDurShort = (tour) => {
    const s = Math.round(Number(tour?.durationSec) || 0);
    if (!s) return '';
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem < 10 ? `${m}m` : `${m}:${String(rem).padStart(2, '0')}`;
  };

  const renderListenButton = (item, compact = true) => {
    const tour = getPortraitAudioForPerson(item.raw, unitId);
    if (!tour) return '';
    const solemn = isSolemn || isSolemnTour(tour, unitId);
    const dur = formatTourDurShort(tour);
    const label = solemn ? 'Context' : compact ? (dur ? `Listen · ${dur}` : 'Listen') : (dur ? `Portrait Audio · ${dur}` : 'Portrait Audio');
    const title = `Listen to ${esc(item.peek.shortName)} (${label})`;
    return `<button type="button" class="ps2-listen-pill${solemn ? ' is-solemn' : ''} no-print" data-action="open-source-tour" data-tour-id="${esc(tour.id || '')}" title="${title}" aria-label="${title}"><i class="fa-solid fa-headphones" aria-hidden="true"></i><span>${label}</span></button>`;
  };

  const renderSidePill = (side) => {
    const tone = String(side?.tone || 'blue').replace(/[^a-z]/g, '');
    return `<span class="ps2-side-pill is-${tone}">${esc(side?.label || 'Key Figure')}</span>`;
  };

  const renderKs2AudioBtn = (item) => {
    if (!isKs2) return '';
    const entry = findKs2AudioEntry(unitId, item.raw.name);
    if (!entry?.audio) return '';
    return `<button type="button" class="ps2-read-aloud-btn no-print" data-ps2-ks2-audio="${item.idx}"><i class="fa-solid fa-volume-high" aria-hidden="true"></i><span>Read Aloud</span></button>`;
  };

  const openDetailModal = (item) => {
    if (isKs2) return;
    const tour = getPortraitAudioForPerson(item.raw, unitId);
    const speakName = item.peek.shortName.replace(/\([^)]*\)/g, '').trim();
    const origBullets = Array.isArray(item.raw.achievements)
      ? item.raw.achievements
      : Array.isArray(item.raw.strategic_actions)
        ? item.raw.strategic_actions
        : item.raw.actions
          ? [item.raw.actions]
          : [];
    const exts = getExtensionsForPersonSync(unitId, item.raw.name);
    const extHtml = exts.length > 0 ? exts.map((ext) => renderInlineExtensionPillHTML(ext, 'dossier')).join('') : '';

    // Deduplicate lead intro, fact boxes, and collapsed Full background notes
    const wantedLabel = item.org
      ? 'Origins &amp; Purpose'
      : item.peek.isCurated
        ? 'What they wanted'
        : item.raw.origins
          ? 'Origins &amp; Background'
          : 'Role &amp; Context';
    const keyMoveLabel = item.peek.isCurated
      ? 'Key turning point'
      : item.raw.significance
        ? 'Historical Significance'
        : 'Key turning point';

    const showWantedBox =
      Boolean(item.peek.wanted) && !textsOverlap(item.peek.wanted, item.peek.shortRole);
    const showKeyMoveBox =
      Boolean(item.peek.keyMove) &&
      (!showWantedBox || !textsOverlap(item.peek.keyMove, item.peek.wanted));
    const showLeadPeek =
      Boolean(item.peek.peek) &&
      !textsOverlap(item.peek.peek, item.peek.shortRole) &&
      !(showWantedBox && textsOverlap(item.peek.peek, item.peek.wanted)) &&
      !(showKeyMoveBox && textsOverlap(item.peek.peek, item.peek.keyMove));

    const shownAbove = [
      showLeadPeek ? item.peek.peek : '',
      showWantedBox ? item.peek.wanted : '',
      showKeyMoveBox ? item.peek.keyMove : '',
      item.peek.shortRole || '',
    ].filter(Boolean);
    const shownExactNorms = new Set(
      shownAbove
        .filter((t) => !/(?:…|\.{3})\s*$/.test(String(t || '').trim()))
        .map((t) => normalizeForDedup(t)),
    );
    const isAlreadyShownExact = (rawVal) => {
      const n = normalizeForDedup(rawVal);
      return Boolean(n && shownExactNorms.has(n));
    };

    const rawQuotes = item.raw.quotes || item.raw.quote;
    const quotesHtml = rawQuotes
      ? `<div class="ps2-fact-box purple">
           <span class="ps2-fact-label">Primary Quote</span>
           ${
             Array.isArray(rawQuotes)
               ? rawQuotes.map((q) => `&ldquo;${fmtRich(q)}&rdquo;`).join('<br><br>')
               : `&ldquo;${fmtRich(rawQuotes)}&rdquo;`
           }
           ${item.raw.citation ? `<div style="margin-top:5px; font-style:normal; font-size:0.78rem; color:#64748b; font-weight:600;">&mdash; ${esc(item.raw.citation)}</div>` : ''}
         </div>`
      : '';

    const pipelineHtml =
      Array.isArray(item.raw.pipeline_steps) && item.raw.pipeline_steps.length > 0
        ? `<div class="ps2-dialog-pipeline">
             <span class="ps2-fact-label" style="color:#0f172a; margin-bottom:2px;">${esc(item.raw.pipeline_title || 'Key Pipeline')}</span>
             ${item.raw.pipeline_subtitle ? `<div style="font-size:0.75rem; color:#64748b; font-weight:600;">${esc(item.raw.pipeline_subtitle)}</div>` : ''}
             <div class="ps2-dialog-pipeline-grid">
               ${item.raw.pipeline_steps
                 .map(
                   (step, sIdx) => `
                 <div class="ps2-pipeline-step" style="border-top-color:${esc(step.accent || '#1d4ed8')};">
                   <span style="font-size:0.65rem; font-weight:800; color:#475569; text-transform:uppercase;">Stage ${esc(step.stage || sIdx + 1)}${step.distance ? ` &middot; ${esc(step.distance)}` : ''}</span>
                   <strong>${esc(step.label || '')}</strong>
                   ${step.detail ? `<span>${esc(step.detail)}</span>` : ''}
                 </div>`,
                 )
                 .join('')}
             </div>
           </div>`
        : '';

    const distinctionBoxHtml = item.raw.key_distinction
      ? `<div class="ps2-fact-box amber">
           <span class="ps2-fact-label">${stage === 'gcse' || stage === 'igcse' ? 'Key Exam Distinction' : 'Don’t Confuse'}</span>
           ${fmtRich(item.raw.key_distinction)}
         </div>`
      : '';

    const limitationsBoxHtml = item.raw.limitations
      ? `<div class="ps2-fact-box rose">
           <span class="ps2-fact-label">Limitations &amp; Constraints</span>
           ${fmtRich(item.raw.limitations)}
         </div>`
      : '';

    const leadPeekHtml = showLeadPeek
      ? `<p style="margin:0; font-size:0.94rem; line-height:1.52; color:#1e293b;">${fmtRich(item.peek.peek)}</p>`
      : '';

    const factGridHtml =
      showWantedBox || showKeyMoveBox
        ? `<div class="ps2-dialog-fact-grid">
             ${
               showWantedBox
                 ? `<div class="ps2-fact-box">
                      <span class="ps2-fact-label">${wantedLabel}</span>
                      ${fmtRich(item.peek.wanted)}
                    </div>`
                 : ''
             }
             ${
               showKeyMoveBox
                 ? `<div class="ps2-fact-box amber">
                      <span class="ps2-fact-label">${keyMoveLabel}</span>
                      ${fmtRich(item.peek.keyMove)}
                    </div>`
                 : ''
             }
           </div>`
        : '';

    const bgDetailsParts = [];
    if (item.raw.origins && !isAlreadyShownExact(item.raw.origins)) {
      bgDetailsParts.push(`<p><strong>Background:</strong> ${fmtRich(item.raw.origins)}</p>`);
    }
    if (
      item.raw.bio &&
      normalizeForDedup(item.raw.bio) !== normalizeForDedup(item.raw.significance) &&
      !isAlreadyShownExact(item.raw.bio)
    ) {
      bgDetailsParts.push(`<p><strong>Overview:</strong> ${fmtRich(item.raw.bio)}</p>`);
    }
    if (item.raw.significance && !isAlreadyShownExact(item.raw.significance)) {
      bgDetailsParts.push(`<p><strong>Why they mattered:</strong> ${fmtRich(item.raw.significance)}</p>`);
    }
    if (origBullets.length > 0) {
      bgDetailsParts.push(`<ul>${origBullets.map((b) => `<li>${fmtRich(b)}</li>`).join('')}</ul>`);
    }
    const detailsHtml =
      bgDetailsParts.length > 0
        ? `<details class="ps2-dialog-details">
             <summary>
               <span>Full background notes</span>
               <i class="fa-solid fa-chevron-down" aria-hidden="true" style="font-size:0.75rem; color:#64748b;"></i>
             </summary>
             <div class="ps2-dialog-details-body">
               ${bgDetailsParts.join('')}
             </div>
           </details>`
        : '';

    dialogContentEl.innerHTML = `
      <div class="ps2-dialog-hero">
        ${
          item.imgSrc
            ? `<div class="ps2-dialog-thumb${item.logoFit ? ' is-logo' : ''}"><img src="${esc(item.imgSrc)}" alt="${esc(item.peek.shortName)}" style="object-position:${esc(item.objPos)};" /></div>`
            : `<div class="ps2-dialog-thumb">${renderFallbackTile(item, { compact: true })}</div>`
        }
        <div class="ps2-dialog-heading-wrap">
          <div class="ps2-chip-cluster">
            ${renderSidePill(item.peek.side)}
            ${item.lessonNums.slice(0, 4).map((n) => `<span class="ps2-lesson-tag">Lesson ${n}</span>`).join('')}
          </div>
          <h1 id="ps2-dialog-title" class="ps2-dialog-title">${esc(item.peek.shortName)}</h1>
          <div class="ps2-dialog-role">${esc(item.peek.shortRole)}${item.peek.lifespan && !/\(\d{4}(?:\s*[–-]\s*\d{4})?\)/.test(item.peek.shortRole) ? ` &bull; ${esc(item.peek.lifespan)}` : ''}</div>
          <div class="ps2-dialog-audio-row">
            ${
              tour
                ? (() => {
                    const tourSolemn = isSolemn || isSolemnTour(tour, unitId);
                    const dur = formatTourDurShort(tour);
                    const label = tourSolemn
                      ? dur
                        ? `Archival Context · ${dur}`
                        : 'Archival Context'
                      : dur
                        ? `Hear Portrait Story · ${dur}`
                        : 'Hear Portrait Story';
                    return `<button type="button" class="ps2-btn-audio-primary${tourSolemn ? ' is-solemn' : ''}" data-action="open-source-tour" data-tour-id="${esc(tour.id || '')}" onclick="this.closest('dialog')?.close();">
                              <i class="fa-solid fa-headphones" aria-hidden="true"></i>
                              <span>${label}</span>
                            </button>`;
                  })()
                : ''
            }
            <button type="button" class="ps2-btn-secondary" onclick="window.speakVocabWord && window.speakVocabWord('${jsStr(speakName)}', this);">
              <i class="fa-solid fa-volume-high" aria-hidden="true"></i>
              <span>Say Name</span>
            </button>
            ${extHtml}
          </div>
        </div>
        <form method="dialog" class="ps2-dialog-close-form">
          <button type="submit" class="ps2-dialog-close" aria-label="Close details">&times;</button>
        </form>
      </div>
      <div class="ps2-dialog-body">
        ${leadPeekHtml}
        ${factGridHtml}
        ${distinctionBoxHtml}
        ${limitationsBoxHtml}
        ${pipelineHtml}
        ${quotesHtml}
        ${detailsHtml}
      </div>
    `;

    if (extHtml) {
      dialogContentEl.querySelectorAll('[data-action="open-extension-sheet"]').forEach((btn) => {
        btn.addEventListener('click', () => dialogEl.close());
      });
    }

    activeDialogItem = item;
    if (!dialogEl.open) {
      if (typeof dialogEl.showModal === 'function') {
        dialogEl.showModal();
      } else {
        dialogEl.setAttribute('open', 'open');
      }
    }
  };

  const getFilteredItems = () => {
    const q = uiState.searchQuery.trim().toLowerCase();
    return enriched.filter((item) => {
      if (uiState.typeFilter !== 'all') {
        if (uiState.typeFilter === 'organisation' && !item.org) return false;
        if (uiState.typeFilter === 'person' && item.org) return false;
      }
      if (useGroupFilters && uiState.groupFilter !== 'all' && item.groupKey !== uiState.groupFilter) {
        return false;
      }
      if (!useGroupFilters && uiState.lessonFilter !== 'all' && !item.lessonNums.includes(uiState.lessonFilter)) {
        return false;
      }
      if (q && !item.searchBlob.includes(q)) return false;
      return true;
    });
  };

  const renderCastMode = () => {
    const visible = getFilteredItems();

    const searchHtml = showSearch
      ? `<div class="ps2-search-wrap">
           <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
           <input type="search" class="ps2-search-input" id="ps2-search-input" value="${esc(uiState.searchQuery)}" placeholder="Search by name, role, or topic…" aria-label="Search key people" />
         </div>`
      : '';

    const lessonSelectHtml = useLessonDropdown
      ? `<select class="ps2-lesson-select" id="ps2-lesson-select" aria-label="Filter by lesson">
           <option value="all" ${uiState.lessonFilter === 'all' ? 'selected' : ''}>All Lessons (${enriched.length})</option>
           ${lessonFilters
             .filter((lf) => lf.count > 0)
             .map(
               (lf) =>
                 `<option value="${lf.index}" ${uiState.lessonFilter === lf.index ? 'selected' : ''}>${esc(lf.shortLabel)} (${lf.count})</option>`,
             )
             .join('')}
         </select>`
      : '';

    const typeToggleHtml = hasOrgs
      ? `<div class="ps2-type-pills" role="group" aria-label="Filter people or groups">
           <button type="button" class="ps2-type-pill${uiState.typeFilter === 'all' ? ' active' : ''}" data-ps2-type="all">All (${enriched.length})</button>
           <button type="button" class="ps2-type-pill${uiState.typeFilter === 'person' ? ' active' : ''}" data-ps2-type="person">People (${personCount})</button>
           <button type="button" class="ps2-type-pill${uiState.typeFilter === 'organisation' ? ' active' : ''}" data-ps2-type="organisation">${isKs2 ? 'Groups' : 'Groups'} (${orgCount})</button>
         </div>`
      : '';

    const toolbarHtml =
      searchHtml || lessonSelectHtml || typeToggleHtml
        ? `<div class="ps2-toolbar">${searchHtml}${lessonSelectHtml}${typeToggleHtml}</div>`
        : '';

    let pillBarHtml = '';
    if (useGroupFilters) {
      pillBarHtml = `
        <div class="ps2-filter-bar" role="group" aria-label="Filter by era or topic">
          <button type="button" class="ps2-filter-pill${uiState.groupFilter === 'all' ? ' active' : ''}" data-ps2-group="all">
            <span>All</span><span class="ps2-filter-count">${enriched.length}</span>
          </button>
          ${groupOrder
            .map((gk) => {
              const meta = groupCounts.get(gk);
              return `<button type="button" class="ps2-filter-pill${uiState.groupFilter === gk ? ' active' : ''}" data-ps2-group="${esc(gk)}">
                <span>${esc(meta.label)}</span><span class="ps2-filter-count">${meta.count}</span>
              </button>`;
            })
            .join('')}
        </div>
      `;
    } else if (!useLessonDropdown && lessonFilters.some((lf) => lf.count > 0)) {
      pillBarHtml = `
        <div class="ps2-filter-bar" role="group" aria-label="Filter people by lesson">
          <button type="button" class="ps2-filter-pill${uiState.lessonFilter === 'all' ? ' active' : ''}" data-ps2-filter="all">
            <span>All</span><span class="ps2-filter-count">${enriched.length}</span>
          </button>
          ${lessonFilters
            .filter((lf) => lf.count > 0)
            .map(
              (lf) => `
            <button type="button" class="ps2-filter-pill${uiState.lessonFilter === lf.index ? ' active' : ''}" data-ps2-filter="${lf.index}" title="${esc(lf.fullTitle || lf.shortLabel)}">
              <span>${esc(lf.shortLabel)}</span><span class="ps2-filter-count">${lf.count}</span>
            </button>`,
            )
            .join('')}
        </div>
      `;
    }

    const activeFiltering =
      uiState.searchQuery.trim() !== '' ||
      uiState.typeFilter !== 'all' ||
      uiState.groupFilter !== 'all' ||
      uiState.lessonFilter !== 'all';

    const resultsMetaHtml = activeFiltering
      ? `<div class="ps2-results-meta">Showing ${visible.length} of ${enriched.length}</div>`
      : '';

    const cardsHtml =
      visible.length === 0
        ? `<div class="ps2-empty">
             <p style="margin:0 0 12px 0; font-weight:700; color:#0f172a;">No matching people found</p>
             <button type="button" class="ps2-btn-primary" id="ps2-reset-filters">Reset filters</button>
           </div>`
        : `<div class="ps2-grid">${visible
            .map((item) => {
              const aliases = Array.isArray(item.raw.aliases) ? item.raw.aliases.join('|') : '';
              const speakName = item.peek.shortName.replace(/\([^)]*\)/g, '').trim();
              const lessonTag =
                item.lessonNums.length > 0 && item.lessonNums.length <= 3
                  ? item.lessonNums.map((n) => `L${n}`).join('·')
                  : '';
              const portraitHtml = item.imgSrc
                ? `<div class="ps2-portrait${item.logoFit ? ' is-logo' : ''}">
                     ${item.logoFit ? '' : `<div class="ps2-portrait-ambient" style="background-image:url('${esc(item.imgSrc)}');"></div>`}
                     <img src="${esc(item.imgSrc)}" alt="${esc(item.peek.shortName)}" loading="lazy" style="object-position:${esc(item.objPos)};"
                       onload="if(!this.parentElement.classList.contains('is-logo') && this.naturalHeight > this.naturalWidth * 1.15){ this.parentElement.classList.add('is-tall'); }" />
                     <div class="ps2-portrait-top">
                       <div class="ps2-chip-cluster">
                         ${lessonTag ? `<span class="ps2-lesson-tag">${esc(lessonTag)}</span>` : ''}
                         ${renderSidePill(item.peek.side)}
                       </div>
                       ${renderListenButton(item, true)}
                     </div>
                   </div>`
                : `<div class="ps2-portrait">
                     ${renderFallbackTile(item)}
                     <div class="ps2-portrait-top">
                       <div class="ps2-chip-cluster">
                         ${lessonTag ? `<span class="ps2-lesson-tag">${esc(lessonTag)}</span>` : ''}
                         ${renderSidePill(item.peek.side)}
                       </div>
                       ${renderListenButton(item, true)}
                     </div>
                   </div>`;

              const ks2AudioBtn = renderKs2AudioBtn(item);
              const pairedIdx = hasCompare ? personToPairIdx.get(item.idx) : undefined;
              const showCompareBtn = pairedIdx !== undefined;
              const showDate =
                item.peek.lifespan && !/\(\d{4}(?:\s*[–-]\s*\d{4})?\)/.test(item.peek.shortRole);

              let bodyContentHtml = '';
              if (isKs2) {
                const { whoBeat, didBeats, clueBeat } = getKs2SpokenBeats(item.raw);
                bodyContentHtml = `
                  ${whoBeat ? `<div class="ps2-ks2-who"><span class="ps2-ks2-section-label">Who they were</span><p>${fmtRich(whoBeat)}</p></div>` : ''}
                  ${
                    didBeats.length > 0
                      ? `<div class="ps2-ks2-did"><span class="ps2-ks2-section-label">What they did</span><ul class="ps2-card-bullets">${didBeats.map((b) => `<li>${fmtRich(b)}</li>`).join('')}</ul></div>`
                      : ''
                  }
                  ${clueBeat ? `<div class="ps2-ks2-clue"><strong>Cool clue:</strong> ${fmtRich(clueBeat)}</div>` : ''}
                `;
              } else {
                bodyContentHtml =
                  item.peek.bullets.length > 0
                    ? `<ul class="ps2-card-bullets">${item.peek.bullets.map((b) => `<li>${fmtRich(b)}</li>`).join('')}</ul>`
                    : `<p style="margin:0; font-size:0.85rem; color:#1e293b; line-height:1.45;">${fmtRich(item.peek.peek)}</p>`;
              }

              const portraitTour = !isKs2 ? getPortraitAudioForPerson(item.raw, unitId) : null;
              const tourSolemn = portraitTour ? isSolemn || isSolemnTour(portraitTour, unitId) : false;
              const tourDur = portraitTour ? formatTourDurShort(portraitTour) : '';
              const hearLabel = tourSolemn
                ? 'Archival Context'
                : tourDur
                  ? `Hear Story · ${tourDur}`
                  : 'Hear Story';

              const footerHtml = isKs2
                ? ks2AudioBtn || showCompareBtn
                  ? `<div class="ps2-card-footer${!ks2AudioBtn || !showCompareBtn ? ' is-ks2-solo' : ''}">
                       ${ks2AudioBtn}
                       ${
                         showCompareBtn
                           ? `<button type="button" class="ps2-btn-secondary" data-ps2-compare="${item.idx}" title="Compare: ${esc(curatedPairs[pairedIdx].label)}">
                                <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
                                <span>Compare</span>
                              </button>`
                           : ''
                       }
                     </div>`
                  : ''
                : portraitTour
                  ? `<div class="ps2-card-footer ps2-card-footer-audio">
                       <button type="button" class="ps2-btn-audio-primary${tourSolemn ? ' is-solemn' : ''}" data-action="open-source-tour" data-tour-id="${esc(portraitTour.id || '')}" title="Listen to ${esc(item.peek.shortName)}">
                         <i class="fa-solid fa-headphones" aria-hidden="true"></i>
                         <span>${hearLabel}</span>
                       </button>
                       <div class="ps2-card-footer-secondary">
                         ${
                           showCompareBtn
                             ? `<button type="button" class="ps2-btn-secondary" data-ps2-compare="${item.idx}" title="Compare: ${esc(curatedPairs[pairedIdx].label)}">
                                  <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
                                  <span>Compare</span>
                                </button>`
                             : ''
                         }
                         <button type="button" class="ps2-btn-secondary" data-ps2-detail="${item.idx}">
                           <span>Profile</span>
                           <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                         </button>
                       </div>
                     </div>`
                  : `<div class="ps2-card-footer${!showCompareBtn ? ' is-single' : ''}">
                       ${
                         showCompareBtn
                           ? `<button type="button" class="ps2-btn-secondary" data-ps2-compare="${item.idx}" title="Compare: ${esc(curatedPairs[pairedIdx].label)}">
                                <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
                                <span>Compare</span>
                              </button>`
                           : ''
                       }
                       <button type="button" class="ps2-btn-primary" data-ps2-detail="${item.idx}">
                         <span>Read more</span>
                         <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                       </button>
                     </div>`;

              return `
                <article class="ps2-card${isKs2 ? ' is-ks2' : ''}" data-person-idx="${item.idx}" data-agent-name="${esc(item.raw.name)}" data-agent-aliases="${esc(aliases)}">
                  ${portraitHtml}
                  <div class="ps2-card-body">
                    <div class="ps2-card-head">
                      <h3 class="ps2-card-name">${esc(item.peek.shortName)}</h3>
                      <button type="button" class="ps2-say-btn no-print" onclick="event.stopPropagation(); window.speakVocabWord && window.speakVocabWord('${jsStr(speakName)}', this);" title="Hear name spoken aloud" aria-label="Pronounce ${esc(item.peek.shortName)}">
                        <i class="fa-solid fa-volume-high" aria-hidden="true"></i>
                      </button>
                    </div>
                    <div class="ps2-card-meta">
                      <strong>${esc(item.peek.shortRole)}</strong>${showDate ? ` &middot; ${esc(item.peek.lifespan)}` : ''}
                    </div>
                    ${bodyContentHtml}
                  </div>
                  ${footerHtml}
                </article>
              `;
            })
            .join('')}</div>`;

    const focusWasSearch = document.activeElement?.id === 'ps2-search-input';
    const caretPos = focusWasSearch ? document.activeElement.selectionStart : null;

    stageEl.innerHTML = `${toolbarHtml}${pillBarHtml}${resultsMetaHtml}${cardsHtml}`;

    const searchEl = stageEl.querySelector('#ps2-search-input');
    if (searchEl) {
      if (focusWasSearch) {
        searchEl.focus();
        if (typeof caretPos === 'number') searchEl.setSelectionRange(caretPos, caretPos);
      }
      searchEl.addEventListener('input', (e) => {
        uiState.searchQuery = e.target.value;
        renderCastMode();
      });
    }

    stageEl.querySelector('#ps2-lesson-select')?.addEventListener('change', (e) => {
      const val = e.target.value;
      uiState.lessonFilter = val === 'all' ? 'all' : Number(val);
      renderCastMode();
    });

    stageEl.querySelectorAll('[data-ps2-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.typeFilter = btn.dataset.ps2Type || 'all';
        renderCastMode();
      });
    });

    stageEl.querySelectorAll('[data-ps2-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.groupFilter = btn.dataset.ps2Group || 'all';
        renderCastMode();
      });
    });

    stageEl.querySelectorAll('[data-ps2-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.ps2Filter;
        uiState.lessonFilter = val === 'all' ? 'all' : Number(val);
        renderCastMode();
      });
    });

    stageEl.querySelector('#ps2-reset-filters')?.addEventListener('click', () => {
      uiState.searchQuery = '';
      uiState.typeFilter = 'all';
      uiState.groupFilter = 'all';
      uiState.lessonFilter = 'all';
      renderCastMode();
    });

    stageEl.querySelectorAll('[data-ps2-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.ps2Detail);
        if (enriched[idx]) openDetailModal(enriched[idx]);
      });
    });

    stageEl.querySelectorAll('[data-ps2-ks2-audio]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = enriched[Number(btn.dataset.ps2Ks2Audio)];
        if (item) playKs2CardAudio(unitId, item.raw.name, btn);
      });
    });

    stageEl.querySelectorAll('[data-ps2-compare]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.ps2Compare);
        const pairIdx = personToPairIdx.get(idx);
        if (pairIdx === undefined) return;
        uiState.comparePairIdx = pairIdx;
        switchMode('compare');
      });
    });

    if (activeHighlightName) {
      const targetLower = String(activeHighlightName).toLowerCase();
      const highlightedCard = Array.from(stageEl.querySelectorAll('.ps2-card')).find(
        (el) => (el.dataset.agentName || '').toLowerCase() === targetLower,
      );
      if (highlightedCard) {
        highlightedCard.classList.add('ps2-highlight-ring');
      }
    }
  };

  const renderQuizMode = () => {
    if (isSolemn) {
      renderCastMode();
      return;
    }
    const done = uiState.quizPos >= uiState.quizOrder.length;
    if (done) {
      const pct = Math.round((uiState.quizScore / Math.max(1, uiState.quizOrder.length)) * 100);
      stageEl.innerHTML = `
        <div class="ps2-quiz-shell">
          <div class="ps2-quiz-summary">
            <div class="ps2-eyebrow" style="margin-bottom:6px;">Round Complete</div>
            <div class="ps2-quiz-score-big">${uiState.quizScore} / ${uiState.quizOrder.length}</div>
            <p style="margin:0 0 18px 0; color:#475569; font-size:0.98rem;">
              ${pct}% accuracy &bull; Best streak: ${uiState.quizBestStreak}
            </p>
            ${
              uiState.quizMissed.length > 0
                ? `<div style="max-width:480px; margin:0 auto 20px auto; text-align:left; background:#fffbeb; border:1px solid #fde68a; border-radius:10px; padding:12px 14px;">
                     <strong style="display:block; font-size:0.78rem; text-transform:uppercase; letter-spacing:0.05em; color:#92400e; margin-bottom:6px;">Worth a second look</strong>
                     <ul style="margin:0; padding-left:18px; font-size:0.86rem; color:#78350f;">
                       ${uiState.quizMissed.map((mIdx) => `<li><strong>${esc(enriched[mIdx].peek.shortName)}</strong> — ${esc(enriched[mIdx].peek.shortRole)}</li>`).join('')}
                     </ul>
                   </div>`
                : `<p style="color:#15803d; font-weight:700; margin:0 0 20px 0;">Clean sweep — you nailed every clue in this round!</p>`
            }
            <div style="display:inline-flex; gap:10px; flex-wrap:wrap; justify-content:center;">
              <button type="button" class="ps2-btn-primary" id="ps2-quiz-restart" style="padding:10px 18px; font-size:0.88rem;">
                <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> Play Again
              </button>
              <button type="button" class="ps2-btn-secondary" id="ps2-quiz-to-cast" style="padding:10px 18px; font-size:0.88rem;">
                ${isKs2 ? 'Back to Key People' : 'Back to Profiles'}
              </button>
            </div>
          </div>
        </div>
      `;
      stageEl.querySelector('#ps2-quiz-restart')?.addEventListener('click', () => {
        uiState.quizOrder = pickQuizOrder();
        uiState.quizPos = 0;
        uiState.quizScore = 0;
        uiState.quizAnswered = 0;
        uiState.quizStreak = 0;
        uiState.quizBestStreak = 0;
        uiState.quizMissed = [];
        prepareQuizOptions();
        renderQuizMode();
      });
      stageEl.querySelector('#ps2-quiz-to-cast')?.addEventListener('click', () => switchMode('cast'));
      return;
    }

    const targetIdx = uiState.quizOrder[uiState.quizPos];
    const target = enriched[targetIdx];
    const answered = uiState.quizSelectedIdx !== null;
    const isCorrect = answered && uiState.quizSelectedIdx === targetIdx;
    const blurPortrait = !uiState.quizAlwaysShowPortraits && !uiState.quizHintShown && !answered;

    stageEl.innerHTML = `
      <div class="ps2-quiz-shell">
        <div class="ps2-quiz-hud">
          <div class="ps2-quiz-stats">
            <span>Question ${uiState.quizPos + 1} of ${uiState.quizOrder.length}</span>
            <span>Score: ${uiState.quizScore}/${uiState.quizAnswered}</span>
            <span class="ps2-streak-pill">Streak: ${uiState.quizStreak}</span>
          </div>
          <label class="ps2-hard-toggle">
            <input type="checkbox" id="ps2-always-show-portraits" ${uiState.quizAlwaysShowPortraits ? 'checked' : ''} />
            <span>Always show portraits</span>
          </label>
        </div>

        <div class="ps2-quiz-card">
          <div class="ps2-quiz-img-wrap${blurPortrait ? ' is-blurred' : ''}">
            ${
              target.imgSrc
                ? `<img src="${esc(target.imgSrc)}" alt="${blurPortrait ? 'Mystery historical figure' : esc(target.peek.shortName)}" style="object-position:${esc(target.objPos)};${target.logoFit ? 'object-fit:contain;background:#fff;padding:14px;box-sizing:border-box;' : ''}" />`
                : renderFallbackTile(target)
            }
            ${
              blurPortrait
                ? `<div class="ps2-quiz-mystery">
                     <i class="fa-solid fa-question" aria-hidden="true"></i>
                     <span>Portrait hidden</span>
                     <button type="button" class="ps2-quiz-peek-btn" id="ps2-quiz-peek-portrait">
                       <i class="fa-solid fa-eye" aria-hidden="true"></i>
                       <span>Peek Portrait Hint</span>
                     </button>
                   </div>`
                : ''
            }
          </div>
          <div>
            <div class="ps2-quiz-q-eyebrow">
              <span>Who Am I?</span>
              ${target.lessonNums.length > 0 ? `<span class="ps2-lesson-tag">Lesson ${target.lessonNums[0]}</span>` : target.groupShort ? `<span class="ps2-lesson-tag">${esc(target.groupShort)}</span>` : ''}
            </div>
            <h2 class="ps2-quiz-clue">&ldquo;${esc(target.peek.whoClue)}&rdquo;</h2>
            <div class="ps2-quiz-options">
              ${uiState.quizCurrentOptions
                .map((optIdx) => {
                  const optItem = enriched[optIdx];
                  let cls = 'ps2-quiz-opt';
                  if (answered) {
                    if (optIdx === targetIdx) cls += ' is-correct';
                    else if (optIdx === uiState.quizSelectedIdx) cls += ' is-wrong';
                  }
                  return `<button type="button" class="${cls}" data-ps2-opt="${optIdx}" ${answered ? 'disabled' : ''}>${esc(optItem.peek.shortName)}</button>`;
                })
                .join('')}
            </div>
            ${
              answered
                ? `<div class="ps2-quiz-feedback ${isCorrect ? 'ok' : 'miss'}">
                     <span><strong>${isCorrect ? 'Spot on!' : `That’s ${esc(target.peek.shortName)}.`}</strong> ${esc(target.peek.shortRole)}.</span>
                     <button type="button" class="ps2-btn-primary" id="ps2-quiz-next">
                       <span>${uiState.quizPos + 1 >= uiState.quizOrder.length ? 'See Results' : 'Next Person'}</span>
                       <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                     </button>
                   </div>`
                : ''
            }
          </div>
        </div>
      </div>
    `;

    stageEl.querySelector('#ps2-always-show-portraits')?.addEventListener('change', (e) => {
      uiState.quizAlwaysShowPortraits = Boolean(e.target.checked);
      renderQuizMode();
    });

    stageEl.querySelector('#ps2-quiz-peek-portrait')?.addEventListener('click', () => {
      uiState.quizHintShown = true;
      renderQuizMode();
    });

    stageEl.querySelectorAll('[data-ps2-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (uiState.quizSelectedIdx !== null) return;
        const chosen = Number(btn.dataset.ps2Opt);
        uiState.quizSelectedIdx = chosen;
        uiState.quizAnswered++;
        if (chosen === targetIdx) {
          uiState.quizScore++;
          uiState.quizStreak++;
          if (uiState.quizStreak > uiState.quizBestStreak) uiState.quizBestStreak = uiState.quizStreak;
        } else {
          uiState.quizStreak = 0;
          if (!uiState.quizMissed.includes(targetIdx)) uiState.quizMissed.push(targetIdx);
        }
        renderQuizMode();
      });
    });

    stageEl.querySelector('#ps2-quiz-next')?.addEventListener('click', () => {
      uiState.quizPos++;
      prepareQuizOptions();
      renderQuizMode();
    });
  };

  const renderCompareMode = () => {
    if (!hasCompare) {
      renderCastMode();
      return;
    }
    const safeIdx =
      ((uiState.comparePairIdx % curatedPairs.length) + curatedPairs.length) % curatedPairs.length;
    uiState.comparePairIdx = safeIdx;
    const activePair = curatedPairs[safeIdx];
    const itemA = enriched[activePair.aIdx];
    const itemB = enriched[activePair.bIdx];
    if (!itemA || !itemB) {
      renderCastMode();
      return;
    }

    const renderCol = (item) => {
      const tour = getPortraitAudioForPerson(item.raw, unitId);
      const showDate =
        item.peek.lifespan && !/\(\d{4}(?:\s*[–-]\s*\d{4})?\)/.test(item.peek.shortRole);
      return `
        <article class="ps2-compare-col">
          <div class="ps2-compare-hero">
            ${
              item.imgSrc
                ? `<div class="ps2-compare-thumb${item.logoFit ? ' is-logo' : ''}"><img src="${esc(item.imgSrc)}" alt="${esc(item.peek.shortName)}" style="object-position:${esc(item.objPos)};" /></div>`
                : `<div class="ps2-compare-thumb">${renderFallbackTile(item, { compact: true })}</div>`
            }
            <div style="flex:1; min-width:0;">
              <div class="ps2-chip-cluster">
                ${renderSidePill(item.peek.side)}
                ${item.lessonNums.slice(0, 2).map((n) => `<span class="ps2-lesson-tag">L${n}</span>`).join('')}
              </div>
              <h3 class="ps2-compare-name">${esc(item.peek.shortName)}</h3>
              ${showDate ? `<div class="ps2-compare-dates">${esc(item.peek.lifespan)}</div>` : ''}
              ${tour ? `<div style="margin-top:6px;">${renderListenButton(item, false)}</div>` : ''}
            </div>
          </div>
          <div class="ps2-compare-rows">
            <div class="ps2-compare-row">
              <span class="ps2-compare-row-label">Role</span>
              <div class="ps2-compare-row-val"><strong>${esc(item.peek.shortRole)}</strong></div>
            </div>
            <div class="ps2-compare-row">
              <span class="ps2-compare-row-label">${item.org ? 'Origins &amp; Purpose' : isKs2 ? 'Who they were' : 'What they wanted'}</span>
              <div class="ps2-compare-row-val">${fmtRich(item.peek.wanted)}</div>
            </div>
            <div class="ps2-compare-row">
              <span class="ps2-compare-row-label">${isKs2 ? 'Why they mattered' : 'Key turning point'}</span>
              <div class="ps2-compare-row-val">${fmtRich(item.peek.keyMove)}</div>
            </div>
          </div>
          <div class="ps2-compare-col-footer">
            ${
              isKs2
                ? `<button type="button" class="ps2-compare-profile-link" data-ps2-compare-goto="${item.idx}">
                     <span>View card &amp; listen</span>
                     <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                   </button>`
                : `<button type="button" class="ps2-compare-profile-link" data-ps2-compare-detail="${item.idx}">
                     <span>Read full profile</span>
                     <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                   </button>`
            }
          </div>
        </article>
      `;
    };

    stageEl.innerHTML = `
      <div class="ps2-compare-deck">
        <div class="ps2-compare-deck-head">
          <span class="ps2-pair-label">${isKs2 ? 'Choose a pair to compare' : 'Key comparisons'}</span>
          ${
            curatedPairs.length > 1
              ? `<div class="ps2-compare-nav" role="group" aria-label="Switch comparison pair">
                   <button type="button" class="ps2-compare-nav-btn" id="ps2-pair-prev" aria-label="Previous pair">
                     <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
                   </button>
                   <span class="ps2-compare-count" aria-live="polite">${safeIdx + 1} / ${curatedPairs.length}</span>
                   <button type="button" class="ps2-compare-nav-btn" id="ps2-pair-next" aria-label="Next pair">
                     <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
                   </button>
                 </div>`
              : ''
          }
        </div>
        <div class="ps2-compare-pairs" role="group" aria-label="Curated historical comparisons">
          ${curatedPairs
            .map(
              (p, i) => `
            <button type="button" class="ps2-pair-chip${i === safeIdx ? ' active' : ''}" data-ps2-pair="${i}" aria-pressed="${i === safeIdx ? 'true' : 'false'}">
              ${esc(p.label)}
            </button>`,
            )
            .join('')}
        </div>
      </div>
      <div class="ps2-compare-takeaway">
        <span class="ps2-compare-takeaway-badge">${esc(activePair.badge)}</span>
        <p>${esc(activePair.takeaway)}</p>
      </div>
      <div class="ps2-compare-grid">
        ${renderCol(itemA)}
        <div class="ps2-compare-vs-col" aria-hidden="true">
          <span class="ps2-vs-badge"><i class="fa-solid fa-scale-balanced"></i></span>
        </div>
        ${renderCol(itemB)}
      </div>
    `;

    stageEl.querySelectorAll('[data-ps2-pair]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.comparePairIdx = Number(btn.dataset.ps2Pair);
        renderCompareMode();
      });
    });

    stageEl.querySelector('#ps2-pair-prev')?.addEventListener('click', () => {
      uiState.comparePairIdx = (safeIdx - 1 + curatedPairs.length) % curatedPairs.length;
      renderCompareMode();
    });

    stageEl.querySelector('#ps2-pair-next')?.addEventListener('click', () => {
      uiState.comparePairIdx = (safeIdx + 1) % curatedPairs.length;
      renderCompareMode();
    });

    stageEl.querySelectorAll('[data-ps2-compare-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.ps2CompareDetail);
        if (enriched[idx]) openDetailModal(enriched[idx]);
      });
    });

    stageEl.querySelectorAll('[data-ps2-compare-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.ps2CompareGoto);
        if (enriched[idx] && typeof window.focusPeopleStudioV2Card === 'function') {
          window.focusPeopleStudioV2Card(enriched[idx].raw.name, { openModal: false });
        }
      });
    });
  };

  const renderActiveMode = () => {
    shell.querySelectorAll('[data-ps2-mode]').forEach((btn) => {
      const isActive = btn.dataset.ps2Mode === uiState.mode;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    if (uiState.mode === 'quiz' && !isSolemn) renderQuizMode();
    else if (uiState.mode === 'compare' && hasCompare) renderCompareMode();
    else renderCastMode();
  };

  const switchMode = (nextMode) => {
    if (isSolemn && nextMode !== 'cast') return;
    if (nextMode === 'compare' && !hasCompare) return;
    uiState.mode = nextMode;
    renderActiveMode();
  };

  shell.querySelectorAll('[data-ps2-mode]').forEach((btn) => {
    btn.addEventListener('click', () => switchMode(btn.dataset.ps2Mode));
  });

  window.focusPeopleStudioV2Card = (personName, focusOpts = {}) => {
    const openModal = !isKs2 && focusOpts.openModal !== false;
    uiState.mode = 'cast';
    uiState.searchQuery = '';
    uiState.typeFilter = 'all';
    uiState.groupFilter = 'all';
    uiState.lessonFilter = 'all';
    const target = matchPersonByName(individuals, personName);
    if (!target) return false;
    const targetItem =
      enriched.find((e) => e.raw === target) ||
      enriched.find(
        (e) => String(e.raw.name || '').toLowerCase() === String(target.name || '').toLowerCase(),
      );
    activeHighlightName = target.name;
    if (highlightTimer) {
      clearTimeout(highlightTimer);
      highlightTimer = null;
    }
    if (!openModal || !targetItem) {
      scheduleHighlightClear(3200);
    }
    renderActiveMode();
    const targetCard = Array.from(stageEl.querySelectorAll('.ps2-card')).find(
      (el) => (el.dataset.agentName || '').toLowerCase() === String(target.name || '').toLowerCase(),
    );
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetCard.classList.add('ps2-highlight-ring');
    }
    if (openModal && targetItem) {
      openDetailModal(targetItem);
    }
    return true;
  };

  renderActiveMode();

  if (options?.focusPerson) {
    requestAnimationFrame(() => {
      if (shell.isConnected && typeof window.focusPeopleStudioV2Card === 'function') {
        window.focusPeopleStudioV2Card(options.focusPerson, { openModal: true });
      }
    });
  }

  // Hydrate Portrait Audio badges, Go Deeper extensions, and KS2 Read Aloud MP3s without blocking first paint
  if (unitId && !isUnitSourceToursLoaded(unitId)) {
    preloadUnitSourceTours(unitId).then((loaded) => {
      if (loaded && shell.isConnected) {
        renderActiveMode();
        if (dialogEl.open && activeDialogItem) openDetailModal(activeDialogItem);
      }
    });
  }
  if (!isKs2) {
    preloadExtensionIndex()
      .then((loaded) => {
        if (loaded && shell.isConnected && dialogEl.open && activeDialogItem) {
          openDetailModal(activeDialogItem);
        }
      })
      .catch(() => {});
  } else if (!ks2AudioMap) {
    loadKs2AudioManifest().then(() => {
      if (shell.isConnected && uiState.mode === 'cast') {
        renderCastMode();
        if (dialogEl.open && activeDialogItem) openDetailModal(activeDialogItem);
      }
    });
  }
}
