/**
 * Lazy-Loaded Research Lab: "The Historian's Cut"
 * (Why Do Historians Disagree Using the Same Archive?)
 *
 * Dynamically imported ONLY when a pupil or teacher launches a Historian's Cut
 * investigation from Research Labs Tab 2.
 * Uses native `<dialog closedby="any">` top-layer semantics with Safari light-dismiss fallback.
 */

import './historians_cut_modal.css';
import { getAssetUrl } from './engine/assets.js';
import { shareResearchLabCase } from './engine/share_utils.js';
import {
  isLabFeedbackAllowed,
  renderLabFeedbackStripHtml,
  bindLabFeedbackContainer,
} from './engine/lab_feedback_widget.js';

let casesDataPromise = null;
const unitDataCache = new Map();
let dialogEl = null;
let lightDismissFallbackBound = false;
let activeRestoreContext = null;

const STORAGE_PREFIX = 'hh_hcut_completed_v1_';

function escHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function loadCasesDatabase() {
  if (!casesDataPromise) {
    casesDataPromise = fetch('/data/historians_cut_cases.json').then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading Historian's Cut cases`);
      return res.json();
    });
  }
  return casesDataPromise;
}

async function loadUnitJson(unitId) {
  if (!unitId) return null;
  if (
    typeof window !== 'undefined' &&
    window.UNIT_DATA &&
    (window.currentUnitId === unitId || window.UNIT_DATA.id === unitId)
  ) {
    return window.UNIT_DATA;
  }
  if (unitDataCache.has(unitId)) return unitDataCache.get(unitId);
  try {
    const res = await fetch(`/data/${encodeURIComponent(unitId)}.json`);
    if (!res.ok) return null;
    const json = await res.json();
    unitDataCache.set(unitId, json);
    return json;
  } catch (_) {
    return null;
  }
}

function findSourceInUnitData(unitData, lessonIndex, letter) {
  if (!unitData || !Array.isArray(unitData.lessons)) return null;
  const lesson = unitData.lessons[Number(lessonIndex)];
  if (!lesson) return null;
  const upper = String(letter || '').toUpperCase();
  const sources = Array.isArray(lesson.sources) ? lesson.sources : [];
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

  let match = sources.find(
    (s) =>
      (s.letter && String(s.letter).toUpperCase() === upper) ||
      (s.title && new RegExp(`^Source\\s+${upper}\\b`, 'i').test(s.title)),
  );
  if (!match) {
    const idx = letters.indexOf(upper);
    if (idx >= 0 && sources[idx]) match = sources[idx];
  }
  if (!match) return null;
  return {
    ...match,
    _lessonNumber: Number(lessonIndex) + 1,
    _lessonTitle: lesson.title || '',
    _letter: upper,
  };
}

function buildShortCue(cleanTitle, fallback) {
  const base = String(cleanTitle || '').trim();
  if (!base) return fallback;
  const trimmed = base
    .replace(/\s*\([^)]*\)\s*$/g, '')
    .split(/[:—–]/)[0]
    .trim();
  const candidate = trimmed.length >= 6 ? trimmed : base;
  if (candidate.length <= 26) return candidate;
  const words = candidate.split(/\s+/);
  let out = '';
  for (const w of words) {
    if ((out + ' ' + w).trim().length > 24) break;
    out = (out + ' ' + w).trim();
  }
  return out ? `${out}…` : `${candidate.slice(0, 23).trim()}…`;
}

async function resolveCaseSources(caseObj) {
  const uids = Array.isArray(caseObj.sourceUids) ? caseObj.sourceUids : [];
  const unitIds = Array.from(new Set(uids.map((u) => String(u).split('::')[0]).filter(Boolean)));
  const unitMap = new Map();
  await Promise.all(
    unitIds.map(async (uid) => {
      const data = await loadUnitJson(uid);
      if (data) unitMap.set(uid, data);
    }),
  );

  const distinctLessons = new Set(uids.map((u) => String(u).split('::')[1]));
  const spansMultipleLessons = distinctLessons.size > 1;

  return uids.map((uid, idx) => {
    const [uId, liStr, ltr] = String(uid).split('::');
    const li = Number(liStr);
    const src = findSourceInUnitData(unitMap.get(uId), li, ltr);
    const dossierNum = idx + 1;
    const rawTitle = src?.title || `Source ${ltr}`;
    const cleanTitle = rawTitle.replace(/^Source\s+[A-G]\s*[:\-–—]?\s*/i, '').trim() || rawTitle;
    const shortCue = buildShortCue(cleanTitle, `Source ${ltr}`);
    const originRef = spansMultipleLessons ? `Lesson ${li + 1} · Source ${ltr}` : `Source ${ltr}`;
    const shortTag = `Evidence ${dossierNum}`;
    const pillLabel = `${dossierNum} · ${shortCue}`;
    return {
      uid,
      unitId: uId,
      lessonIndex: li,
      letter: ltr,
      dossierNum,
      shortTag,
      pillLabel,
      shortCue,
      originRef,
      title: cleanTitle,
      text: src?.text || src?.content || src?.quote || '',
      image: src?.image || src?.image_url || '',
      caption: src?.caption || src?.image_caption || src?.context || '',
      citation: src?.citation || '',
      lessonTitle: src?._lessonTitle || '',
    };
  });
}

function getOrCreateDialog() {
  if (dialogEl && document.body.contains(dialogEl)) return dialogEl;
  const dlg = document.createElement('dialog');
  dlg.id = 'hh-historians-cut-dialog';
  dlg.className = 'hh-hcut-dialog';
  dlg.setAttribute('closedby', 'any');
  dlg.setAttribute('aria-labelledby', 'hh-hcut-modal-title');
  document.body.appendChild(dlg);
  dialogEl = dlg;

  if (!lightDismissFallbackBound && !('closedBy' in HTMLDialogElement.prototype)) {
    lightDismissFallbackBound = true;
    const isOutside = (e, d) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dlg.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dlg);
    });
    dlg.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dlg)) dlg.close();
      pressedOutside = false;
    });
  }

  dlg.addEventListener('close', () => {
    dlg.returnValue = '';
    const ctx = activeRestoreContext;
    activeRestoreContext = null;
    if (!ctx) return;

    if (ctx.prevTitle) {
      document.title = ctx.prevTitle;
    }

    const pushed = Boolean(window.__hhResearchLabPushedHistory);
    window.__hhResearchLabPushedHistory = false;

    if (!ctx.fromPopstate) {
      try {
        if (pushed && window.history?.back) {
          window.__hhSuppressPopstateOnce = true;
          window.history.back();
        } else if (window.history?.replaceState) {
          const cleanUrl = new URL(window.location.href);
          if (cleanUrl.searchParams.has('case')) {
            cleanUrl.searchParams.delete('case');
            window.history.replaceState(
              { ...(window.history.state || {}) },
              '',
              cleanUrl.pathname + cleanUrl.search + cleanUrl.hash,
            );
          }
        }
      } catch (_) {}
    }
  });

  return dlg;
}

export function closeHistoriansCutModal({ fromPopstate = false } = {}) {
  const dlg = dialogEl;
  if (!dlg || !dlg.open) return;
  if (fromPopstate && activeRestoreContext) {
    activeRestoreContext.fromPopstate = true;
  }
  dlg.close();
}

if (typeof window !== 'undefined') {
  window.__hhCloseHistoriansCutModal = closeHistoriansCutModal;
}

function saveCaseCompletion(caseId, score, total) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(
      `${STORAGE_PREFIX}${caseId}`,
      JSON.stringify({ score, total, completedAt: Date.now() }),
    );
  } catch (_) {}
}

function slotLabel(slot) {
  if (slot === 'view_a') return 'Backs View A';
  if (slot === 'view_b') return 'Backs View B';
  if (slot === 'both') return 'Both / Contested';
  return slot || '';
}

function scrollToSourceCard(dlg, uid) {
  const card = dlg.querySelector(`[data-hcut-source-card="${CSS.escape(uid)}"]`);
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function renderModal({ db, caseObj, allCases, resolvedSources, state }) {
  const dlg = getOrCreateDialog();
  const prevClaimsScroll = dlg.querySelector('.hh-hcut-left-pane')?.scrollTop ?? 0;
  const prevSourcesScroll = dlg.querySelector('.hh-hcut-sources-pane')?.scrollTop ?? 0;
  const isSolemn = Boolean(caseObj.isSolemn);
  dlg.classList.toggle('is-solemn', isSolemn);

  const reasonsMap = db?.meta?.disagreementReasons || {};
  const assignmentsMap = caseObj.sourceAssignments || {};
  const sortedCount = resolvedSources.filter((s) => Boolean(state.assignments[s.uid])).length;
  const reasonsDone = state.reasons.length > 0;
  const verdictDone = Boolean(state.stance && state.counterUid);
  const canCheck =
    sortedCount === resolvedSources.length &&
    resolvedSources.length > 0 &&
    reasonsDone &&
    verdictDone;

  let sortScore = 0;
  let reasonCorrect = false;
  let counterCorrect = false;

  if (state.checked) {
    for (const src of resolvedSources) {
      const cfg = assignmentsMap[src.uid] || {};
      const accepted = Array.isArray(cfg.acceptedSlots)
        ? cfg.acceptedSlots
        : cfg.expectedSlot
          ? [cfg.expectedSlot]
          : [];
      if (accepted.includes(state.assignments[src.uid])) sortScore++;
    }
    const expectedReasons = Array.isArray(caseObj.expectedReasons) ? caseObj.expectedReasons : [];
    const pickedTrap = state.reasons.some((r) => reasonsMap[r]?.isTrap);
    const hasExpected = state.reasons.some((r) => expectedReasons.includes(r));
    reasonCorrect = hasExpected && !pickedTrap;

    const counterCfg = caseObj.counterEvidenceByStance?.[state.stance];
    counterCorrect = Boolean(counterCfg && Array.isArray(counterCfg.validUids) && counterCfg.validUids.includes(state.counterUid));
    saveCaseCompletion(caseObj.id, sortScore, resolvedSources.length);
  }

  const slotOptions = [
    { key: 'view_a', label: 'Backs View A' },
    { key: 'both', label: 'Both / Contested' },
    { key: 'view_b', label: 'Backs View B' },
  ];

  const sortRowsHtml = resolvedSources
    .map((src) => {
      const chosen = state.assignments[src.uid] || '';
      const cfg = assignmentsMap[src.uid] || {};
      const accepted = Array.isArray(cfg.acceptedSlots)
        ? cfg.acceptedSlots
        : cfg.expectedSlot
          ? [cfg.expectedSlot]
          : [];
      const isRowRight = state.checked ? accepted.includes(chosen) : false;

      const btnsHtml = slotOptions
        .map(
          (opt) => `
            <button
              type="button"
              class="hh-hcut-slot-btn"
              data-hcut-assign="${escHtml(opt.key)}"
              data-source-uid="${escHtml(src.uid)}"
              data-slot="${escHtml(opt.key)}"
              aria-pressed="${chosen === opt.key ? 'true' : 'false'}"
              ${state.checked ? 'disabled' : ''}
            >
              ${escHtml(opt.label)}
            </button>
          `,
        )
        .join('');

      let rowFeedbackHtml = '';
      if (state.checked) {
        const expectedLbl = slotLabel(cfg.expectedSlot || accepted[0]);
        rowFeedbackHtml = `
          <div class="hh-hcut-row-feedback ${isRowRight ? 'ok' : 'miss'}">
            <span class="hh-hcut-row-status">
              ${isRowRight ? `✓ Fits (${escHtml(slotLabel(chosen))})` : `✗ Best fit: ${escHtml(expectedLbl)}`}
            </span>
            <p class="hh-hcut-row-note">${escHtml(cfg.note || '')}</p>
          </div>
        `;
      }

      return `
        <div class="hh-hcut-sort-row ${state.checked ? (isRowRight ? 'is-ok' : 'is-miss') : ''}">
          <div class="hh-hcut-sort-head">
            <button
              type="button"
              class="hh-hcut-source-jump"
              data-hcut-jump-source="${escHtml(src.uid)}"
              title="Jump to ${escHtml(src.shortTag)} on the right"
            >
              <span class="hh-hcut-num-badge">${src.dossierNum}</span>
              <span class="hh-hcut-sort-title">${escHtml(src.shortCue)}</span>
            </button>
            <div class="hh-hcut-slot-group" role="group" aria-label="Assign ${escHtml(src.shortTag)}">
              ${btnsHtml}
            </div>
          </div>
          ${rowFeedbackHtml}
        </div>
      `;
    })
    .join('');

  const reasonChipsHtml = Object.entries(reasonsMap)
    .map(([key, info]) => {
      const pressed = state.reasons.includes(key);
      const isExpected = (caseObj.expectedReasons || []).includes(key);
      let stateCls = '';
      if (state.checked) {
        if (pressed && info.isTrap) stateCls = 'is-trap-hit';
        else if (pressed && isExpected) stateCls = 'is-expected-hit';
        else if (!pressed && isExpected) stateCls = 'is-expected-missed';
      }
      return `
        <button
          type="button"
          class="hh-hcut-reason-chip ${stateCls}"
          data-hcut-reason="${escHtml(key)}"
          aria-pressed="${pressed ? 'true' : 'false'}"
          title="${escHtml(info.desc || '')}"
          ${state.checked ? 'disabled' : ''}
        >
          <span class="hh-hcut-reason-title">${escHtml(info.label)}</span>
          <span class="hh-hcut-reason-desc">${escHtml(info.desc || '')}</span>
        </button>
      `;
    })
    .join('');

  const pickedTrap = state.checked && state.reasons.some((r) => reasonsMap[r]?.isTrap);
  const step2FeedbackHtml = state.checked
    ? `
      <div class="hh-hcut-step-feedback ${reasonCorrect ? 'ok' : 'partial'}">
        <div class="hh-hcut-step-feedback-head">
          ${
            pickedTrap
              ? 'Watch the "Just Biased" Trap!'
              : reasonCorrect
                ? '✓ Disagreement Root Spotted'
                : '~ Check the Core Root of Disagreement'
          }
        </div>
        <p>${escHtml(
          pickedTrap
            ? reasonsMap.just_biased_trap?.desc ||
                'Real historians rarely invent facts — they reach different conclusions by weighting surviving evidence differently.'
            : '',
        )} ${escHtml(caseObj.disagreementExplanation || '')}</p>
      </div>
    `
    : '';

  const stanceOptions = [
    { key: 'view_a', label: 'Mostly View A' },
    { key: 'balanced', label: 'Balanced Synthesis' },
    { key: 'view_b', label: 'Mostly View B' },
  ];

  const stanceBtnsHtml = stanceOptions
    .map(
      (opt) => `
        <button
          type="button"
          class="hh-hcut-stance-btn"
          data-hcut-stance="${escHtml(opt.key)}"
          data-stance="${escHtml(opt.key)}"
          aria-pressed="${state.stance === opt.key ? 'true' : 'false'}"
          ${state.checked ? 'disabled' : ''}
        >
          ${escHtml(opt.label)}
        </button>
      `,
    )
    .join('');

  const activeCounterCfg = state.stance ? caseObj.counterEvidenceByStance?.[state.stance] : null;
  const counterPillsHtml = resolvedSources
    .map((src) => {
      const selected = state.counterUid === src.uid;
      return `
        <button
          type="button"
          class="hh-hcut-counter-pill"
          data-hcut-counter="${escHtml(src.uid)}"
          aria-pressed="${selected ? 'true' : 'false'}"
          ${state.checked ? 'disabled' : ''}
        >
          ${selected ? '<i class="fa-solid fa-check" aria-hidden="true"></i> ' : ''}${escHtml(src.pillLabel)}
        </button>
      `;
    })
    .join('');

  const step3FeedbackHtml = state.checked
    ? `
      <div class="hh-hcut-step-feedback ${counterCorrect ? 'ok' : 'partial'}">
        <div class="hh-hcut-step-feedback-head">
          ${counterCorrect ? '✓ Counter-Evidence Sharp' : '~ Sharper Counter-Evidence Highlighted'}
        </div>
        ${
          !counterCorrect && activeCounterCfg?.validUids?.length
            ? `<div class="hh-hcut-valid-inline">
                 <span>Best counter-evidence for your stance:</span>
                 ${activeCounterCfg.validUids
                   .map((uid) => {
                     const found = resolvedSources.find((s) => s.uid === uid);
                     return `<button type="button" class="hh-hcut-inline-jump" data-hcut-jump-source="${escHtml(uid)}">${escHtml(found ? found.pillLabel : uid)}</button>`;
                   })
                   .join('')}
               </div>`
            : ''
        }
      </div>
    `
    : '';

  const summaryHtml = state.checked
    ? `
      <section class="hh-hcut-summary-box" aria-label="Historian's Cut Synthesis">
        <div class="hh-hcut-summary-metrics">
          <span class="hh-hcut-metric-pill">Archive Sort: ${sortScore} / ${resolvedSources.length}</span>
          <span class="hh-hcut-metric-pill">${reasonCorrect ? '✓ Disagreement Root' : '~ Review Disagreement Root'}</span>
          <span class="hh-hcut-metric-pill">${counterCorrect ? '✓ Counter-Evidence' : '~ Review Counter-Evidence'}</span>
        </div>
        <div class="hh-hcut-synthesis-card">
          <div class="hh-hcut-synthesis-label">
            <i class="fa-solid fa-feather-pointed" aria-hidden="true"></i>
            Historian's Model Synthesis (Grade 8/9 Judgement)
          </div>
          <p>${escHtml(caseObj.modelSynthesis || '')}</p>
        </div>
        ${renderLabFeedbackStripHtml({
          labId: 'historians-cut',
          caseId: caseObj.id,
          title: "Rate this Historian's Cut pilot",
          compact: true,
          profile: 'analytical',
          isSensitive: isSolemn,
        })}
      </section>
    `
    : '';

  const midCaseFeedbackHtml =
    !state.checked && isLabFeedbackAllowed()
      ? `
        <details class="hh-rlab-fb-mini-details">
          <summary>Report a glitch or rate this pilot</summary>
          ${renderLabFeedbackStripHtml({
            labId: 'historians-cut',
            caseId: caseObj.id,
            title: "Rate this Historian's Cut pilot",
            compact: true,
            profile: 'analytical',
            isSensitive: isSolemn,
          })}
        </details>
      `
      : '';

  const sourcesHtml = resolvedSources
    .map((src) => {
      const imgUrl = src.image ? getAssetUrl(src.image, src.unitId) : '';
      const isHighlighted = state.highlightedSourceUid === src.uid;
      const chosenSlot = state.assignments[src.uid] || '';
      const quickBtnsHtml = !state.checked
        ? `
          <div class="hh-hcut-card-quick-sort" role="group" aria-label="Quick assign ${escHtml(src.shortTag)}">
            ${slotOptions
              .map(
                (opt) => `
                  <button
                    type="button"
                    class="hh-hcut-quick-btn ${chosenSlot === opt.key ? 'is-selected' : ''}"
                    data-hcut-assign="${escHtml(opt.key)}"
                    data-source-uid="${escHtml(src.uid)}"
                    data-slot="${escHtml(opt.key)}"
                    aria-pressed="${chosenSlot === opt.key ? 'true' : 'false'}"
                  >
                    ${opt.key === 'view_a' ? 'View A' : opt.key === 'view_b' ? 'View B' : 'Both'}
                  </button>
                `,
              )
              .join('')}
          </div>
        `
        : chosenSlot
          ? `<span class="hh-hcut-sorted-chip">${escHtml(slotLabel(chosenSlot))}</span>`
          : '';

      return `
        <article class="hh-hcut-source-card ${isHighlighted ? 'is-highlighted' : ''}" data-hcut-source-card="${escHtml(src.uid)}">
          <div class="hh-hcut-source-head">
            <div class="hh-hcut-source-title-wrap">
              <div class="hh-hcut-source-meta-row">
                <span class="hh-hcut-source-badge">${escHtml(src.shortTag)}</span>
                <span class="hh-hcut-source-origin">${escHtml(src.originRef)}</span>
              </div>
              <span class="hh-hcut-source-title">${escHtml(src.title)}</span>
            </div>
            ${quickBtnsHtml}
          </div>
          ${
            imgUrl
              ? `<div class="hh-hcut-source-img-wrap">
                   <img src="${escHtml(imgUrl)}" alt="${escHtml(src.title)}" class="hh-hcut-source-img" data-hcut-zoom-src="${escHtml(imgUrl)}" data-hcut-zoom-caption="${escHtml(src.caption || src.title)}" loading="lazy" />
                 </div>`
              : ''
          }
          ${src.text ? `<blockquote class="hh-hcut-source-text">${escHtml(src.text)}</blockquote>` : ''}
          ${src.caption ? `<p class="hh-hcut-source-caption">${escHtml(src.caption)}</p>` : ''}
          ${src.citation ? `<p class="hh-hcut-source-citation">${escHtml(src.citation)}</p>` : ''}
        </article>
      `;
    })
    .join('');

  const switcherHtml =
    allCases.length > 1
      ? `<select class="hh-hcut-case-select" data-hcut-switch-case aria-label="Switch Historian's Cut investigation">
           ${allCases
             .map(
               (uc) =>
                 `<option value="${escHtml(uc.id)}" ${uc.id === caseObj.id ? 'selected' : ''}>${escHtml(uc.keyStage || '')} · ${escHtml(uc.title)}</option>`,
             )
             .join('')}
         </select>`
      : '';

  dlg.innerHTML = `
    <header class="hh-hcut-header">
      <div class="hh-hcut-header-main">
        <div class="hh-hcut-kicker-row">
          <span class="hh-hcut-badge">
            <i class="fa-solid fa-scissors" aria-hidden="true"></i>
            Research Lab · The Historian's Cut
          </span>
          ${caseObj.unitLabel ? `<span class="hh-hcut-meta-pill">${escHtml(caseObj.unitLabel)}</span>` : ''}
          ${caseObj.examLink ? `<span class="hh-hcut-meta-pill">${escHtml(caseObj.examLink)}</span>` : ''}
        </div>
        <h1 id="hh-hcut-modal-title" class="hh-hcut-title">${escHtml(caseObj.title)}</h1>
      </div>
      <div class="hh-hcut-header-actions">
        ${switcherHtml}
        <button type="button" class="hh-hcut-share-btn" data-hcut-share title="Copy direct link to this Historian's Cut task" aria-label="Share direct link to this Historian's Cut task">
          <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
          <span>Share</span>
        </button>
        <button type="button" class="hh-hcut-close-btn" data-hcut-close aria-label="Close The Historian's Cut">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
    </header>

    <div class="hh-hcut-toolbar">
      <div class="hh-hcut-progress-group">
        <span class="hh-hcut-progress-pill ${sortedCount === resolvedSources.length ? 'is-ready' : ''}">
          Step 1: ${sortedCount}/${resolvedSources.length} Sorted
        </span>
        <span class="hh-hcut-progress-pill ${reasonsDone ? 'is-ready' : ''}">
          Step 2: ${reasonsDone ? 'Root Picked' : 'Why Disagree?'}
        </span>
        <span class="hh-hcut-progress-pill ${verdictDone ? 'is-ready' : ''}">
          Step 3: ${verdictDone ? 'Counter-Evidence Ready' : 'Verdict & Challenge'}
        </span>
      </div>
      <div class="hh-hcut-toolbar-right">
        <button type="button" class="hh-hcut-btn hh-hcut-btn-ghost" data-hcut-reset>
          <i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Reset
        </button>
        ${
          state.checked
            ? `<button type="button" class="hh-hcut-btn hh-hcut-btn-primary" data-hcut-reset>
                 <i class="fa-solid fa-play" aria-hidden="true"></i> Try Again
               </button>`
            : `<button type="button" class="hh-hcut-btn hh-hcut-btn-primary" data-hcut-check ${canCheck ? '' : 'disabled'} title="${canCheck ? 'Check your archival cut against the historian synthesis' : 'Complete Steps 1, 2 and 3 first'}">
                 <i class="fa-solid fa-clipboard-check" aria-hidden="true"></i> Check My Cut
               </button>`
        }
      </div>
    </div>

    <div class="hh-hcut-mobile-tabs" role="tablist" aria-label="Historian's Cut panels">
      <button type="button" role="tab" class="hh-hcut-mobile-tab ${state.mobilePane === 'cut' ? 'active' : ''}" aria-selected="${state.mobilePane === 'cut'}" data-hcut-mobile-tab="cut">
        1. Interpretations &amp; Cut
      </button>
      <button type="button" role="tab" class="hh-hcut-mobile-tab ${state.mobilePane === 'sources' ? 'active' : ''}" aria-selected="${state.mobilePane === 'sources'}" data-hcut-mobile-tab="sources">
        2. Evidence Dossier (${resolvedSources.length})
      </button>
    </div>

    <div class="hh-hcut-workspace" data-mobile-pane="${escHtml(state.mobilePane)}">
      <section class="hh-hcut-pane hh-hcut-left-pane" aria-label="Interpretations and Historian's Cut">
        <div class="hh-hcut-views-grid">
          <article class="hh-hcut-view-card is-view-a">
            <div class="hh-hcut-view-kicker">${escHtml(caseObj.viewA?.label || 'Interpretation A')}</div>
            <h2 class="hh-hcut-view-heading">${escHtml(caseObj.viewA?.heading || '')}</h2>
            <p class="hh-hcut-view-summary">${escHtml(caseObj.viewA?.summary || '')}</p>
            ${caseObj.viewA?.focusTag ? `<span class="hh-hcut-focus-tag">${escHtml(caseObj.viewA.focusTag)}</span>` : ''}
          </article>

          <article class="hh-hcut-view-card is-view-b">
            <div class="hh-hcut-view-kicker">${escHtml(caseObj.viewB?.label || 'Interpretation B')}</div>
            <h2 class="hh-hcut-view-heading">${escHtml(caseObj.viewB?.heading || '')}</h2>
            <p class="hh-hcut-view-summary">${escHtml(caseObj.viewB?.summary || '')}</p>
            ${caseObj.viewB?.focusTag ? `<span class="hh-hcut-focus-tag">${escHtml(caseObj.viewB.focusTag)}</span>` : ''}
          </article>
        </div>

        <section class="hh-hcut-step-card">
          <div class="hh-hcut-step-head">
            <span class="hh-hcut-step-num">Step 1</span>
            <div>
              <h3>Sort the Archive (The Cutting-Room Floor)</h3>
              <p>Decide which interpretation puts each source front and centre — or if both fight over it.</p>
            </div>
          </div>
          <div class="hh-hcut-sort-list">
            ${sortRowsHtml}
          </div>
        </section>

        <section class="hh-hcut-step-card">
          <div class="hh-hcut-step-head">
            <span class="hh-hcut-step-num">Step 2</span>
            <div>
              <h3>Why Do These Historians Disagree?</h3>
              <p>Pick <strong>1–2 reasons</strong> that best explain why they reached different verdicts from the same archive.</p>
            </div>
          </div>
          <div class="hh-hcut-reason-grid">
            ${reasonChipsHtml}
          </div>
          ${step2FeedbackHtml}
        </section>

        <section class="hh-hcut-step-card">
          <div class="hh-hcut-step-head">
            <span class="hh-hcut-step-num">Step 3</span>
            <div>
              <h3>Your Verdict &amp; Counter-Evidence Challenge</h3>
              <p>Take a stance, then pick the single source that most challenges or tests your own view.</p>
            </div>
          </div>
          <div class="hh-hcut-stance-row" role="group" aria-label="Choose your historical stance">
            ${stanceBtnsHtml}
          </div>
          ${
            activeCounterCfg
              ? `<div class="hh-hcut-counter-box">
                   <p class="hh-hcut-counter-prompt">${escHtml(activeCounterCfg.prompt)}</p>
                   <div class="hh-hcut-counter-pills">
                     ${counterPillsHtml}
                   </div>
                 </div>`
              : `<div class="hh-hcut-counter-placeholder">
                   <i class="fa-solid fa-arrow-up" aria-hidden="true"></i>
                   Choose a stance above to unlock the counter-evidence challenge.
                 </div>`
          }
          ${step3FeedbackHtml}
        </section>

        ${summaryHtml}
        ${midCaseFeedbackHtml}
      </section>

      <aside class="hh-hcut-pane hh-hcut-sources-pane" aria-label="Primary Evidence Dossier">
        <div class="hh-hcut-pane-head">
          <h2 class="hh-hcut-pane-title">
            <i class="fa-solid fa-box-archive" aria-hidden="true"></i>
            Primary Evidence Dossier (${resolvedSources.length} Sources)
          </h2>
        </div>
        <div class="hh-hcut-source-list">
          ${sourcesHtml}
        </div>
      </aside>
    </div>
  `;

  bindLabFeedbackContainer(dlg);
  dlg.onclick = (e) => {
    const shareBtn = e.target.closest('[data-hcut-share]');
    if (shareBtn) {
      shareResearchLabCase({
        lab: 'historians-cut',
        caseId: caseObj.id,
        title: caseObj.title,
        btnEl: shareBtn,
      });
      return;
    }

    if (e.target.closest('[data-hcut-close]')) {
      dlg.close();
      return;
    }

    const mobileTab = e.target.closest('[data-hcut-mobile-tab]');
    if (mobileTab) {
      state.mobilePane = mobileTab.dataset.hcutMobileTab || 'cut';
      renderModal({ db, caseObj, allCases, resolvedSources, state });
      return;
    }

    const assignBtn = e.target.closest('[data-hcut-assign]');
    if (assignBtn && !state.checked) {
      const uid = assignBtn.dataset.sourceUid;
      const slot = assignBtn.dataset.hcutAssign;
      if (uid && slot) {
        state.assignments[uid] = slot;
        state.highlightedSourceUid = uid;
        renderModal({ db, caseObj, allCases, resolvedSources, state });
        scrollToSourceCard(dlg, uid);
      }
      return;
    }

    const jumpBtn = e.target.closest('[data-hcut-jump-source]');
    if (jumpBtn) {
      const uid = jumpBtn.dataset.hcutJumpSource;
      state.highlightedSourceUid = uid;
      state.mobilePane = 'sources';
      renderModal({ db, caseObj, allCases, resolvedSources, state });
      scrollToSourceCard(dlg, uid);
      return;
    }

    const reasonBtn = e.target.closest('[data-hcut-reason]');
    if (reasonBtn && !state.checked) {
      const key = reasonBtn.dataset.hcutReason;
      const set = new Set(state.reasons);
      if (set.has(key)) {
        set.delete(key);
      } else {
        if (set.size >= 2) {
          const oldest = state.reasons[0];
          set.delete(oldest);
        }
        set.add(key);
      }
      state.reasons = Array.from(set);
      renderModal({ db, caseObj, allCases, resolvedSources, state });
      return;
    }

    const stanceBtn = e.target.closest('[data-hcut-stance]');
    if (stanceBtn && !state.checked) {
      const stance = stanceBtn.dataset.hcutStance;
      if (stance) {
        state.stance = stance;
        renderModal({ db, caseObj, allCases, resolvedSources, state });
      }
      return;
    }

    const counterBtn = e.target.closest('[data-hcut-counter]');
    if (counterBtn && !state.checked) {
      const uid = counterBtn.dataset.hcutCounter;
      state.counterUid = state.counterUid === uid ? '' : uid;
      state.highlightedSourceUid = uid;
      renderModal({ db, caseObj, allCases, resolvedSources, state });
      scrollToSourceCard(dlg, uid);
      return;
    }

    const checkBtn = e.target.closest('[data-hcut-check]');
    if (checkBtn && !checkBtn.disabled) {
      state.checked = true;
      renderModal({ db, caseObj, allCases, resolvedSources, state });
      const summaryEl = dlg.querySelector('.hh-hcut-summary-box');
      if (summaryEl) summaryEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    if (e.target.closest('[data-hcut-reset]')) {
      state.assignments = {};
      state.reasons = [];
      state.stance = '';
      state.counterUid = '';
      state.checked = false;
      state.highlightedSourceUid = '';
      renderModal({ db, caseObj, allCases, resolvedSources, state });
      return;
    }

    const zoomImg = e.target.closest('[data-hcut-zoom-src]');
    if (zoomImg && typeof window.openModal === 'function') {
      window.openModal(zoomImg.dataset.hcutZoomSrc, zoomImg.dataset.hcutZoomCaption || '');
    }
  };

  const selectEl = dlg.querySelector('[data-hcut-switch-case]');
  if (selectEl) {
    selectEl.onchange = () => {
      const nextId = selectEl.value;
      if (nextId && nextId !== caseObj.id) {
        openHistoriansCutCase(nextId, { replaceHistory: true });
      }
    };
  }

  const nextLeft = dlg.querySelector('.hh-hcut-left-pane');
  if (nextLeft && prevClaimsScroll > 0) nextLeft.scrollTop = prevClaimsScroll;
  const nextSources = dlg.querySelector('.hh-hcut-sources-pane');
  if (nextSources && prevSourcesScroll > 0) nextSources.scrollTop = prevSourcesScroll;
}

export async function openHistoriansCutCase(
  caseId,
  { unitId = '', fromUrlBoot = false, replaceHistory = false } = {},
) {
  const dlg = getOrCreateDialog();
  if (!activeRestoreContext) {
    activeRestoreContext = {
      prevTitle: typeof document !== 'undefined' ? document.title : '',
      fromPopstate: false,
    };
  }
  dlg.classList.remove('is-solemn');
  dlg.innerHTML = `
    <div class="hh-hcut-loading">
      <i class="fa-solid fa-spinner fa-spin" style="font-size:1.4rem;margin-bottom:8px;display:block;color:#4c1d95;"></i>
      Loading Historian's Cut &amp; archival sources…
    </div>
  `;
  if (!dlg.open) {
    dlg.showModal();
  }

  try {
    const db = await loadCasesDatabase();
    const allCases = Array.isArray(db?.cases) ? db.cases : [];
    const requestedId = String(caseId || '').trim();
    const caseObj = requestedId
      ? allCases.find((c) => c.id === requestedId)
      : unitId
        ? allCases.find((c) => c.unitId === unitId)
        : allCases[0];

    if (!caseObj) {
      dlg.innerHTML = `
        <div class="hh-hcut-error">
          <p><strong>We couldn't find that exact Historian's Cut task.</strong> Browse all Research Labs below.</p>
          <button type="button" class="hh-hcut-btn hh-hcut-btn-primary" onclick="this.closest('dialog').close()">Browse Research Labs</button>
        </div>
      `;
      return;
    }

    if (typeof document !== 'undefined') {
      document.title = `${caseObj.title} — The Historian's Cut | The History Revision Hub`;
    }

    if (typeof window !== 'undefined' && window.history) {
      try {
        const nextUrl = new URL('/', window.location.origin);
        nextUrl.searchParams.set('view', 'research-labs');
        nextUrl.searchParams.set('lab', 'historians-cut');
        nextUrl.searchParams.set('case', caseObj.id);
        const currentUrl = new URL(window.location.href);
        const alreadySameCase =
          currentUrl.searchParams.get('view') === 'research-labs' &&
          currentUrl.searchParams.get('case') === caseObj.id;
        const historyState = {
          ...(window.history.state || {}),
          hhNav: true,
          hhModal: true,
          view: 'research-labs',
          opts: { lab: 'historians-cut', caseId: caseObj.id },
        };
        const nextHref = nextUrl.pathname + nextUrl.search + nextUrl.hash;
        if (fromUrlBoot || replaceHistory) {
          window.history.replaceState(historyState, '', nextHref);
        } else if (!alreadySameCase && typeof window.history.pushState === 'function') {
          window.history.pushState(historyState, '', nextHref);
          window.__hhResearchLabPushedHistory = true;
        }
      } catch (_) {}
    }

    const resolvedSources = await resolveCaseSources(caseObj);

    const state = {
      assignments: {},
      reasons: [],
      stance: '',
      counterUid: '',
      checked: false,
      highlightedSourceUid: '',
      mobilePane: 'cut',
    };

    renderModal({ db, caseObj, allCases, resolvedSources, state });

    const closeBtn = dlg.querySelector('[data-hcut-close]');
    if (closeBtn) closeBtn.focus();
  } catch (err) {
    console.error('[HistoriansCut] Failed to open case:', err);
    dlg.innerHTML = `
      <div class="hh-hcut-error">
        <p><strong>Unable to load The Historian's Cut.</strong> Please try again.</p>
        <button type="button" class="hh-hcut-btn hh-hcut-btn-primary" onclick="this.closest('dialog').close()">Close</button>
      </div>
    `;
  }
}
