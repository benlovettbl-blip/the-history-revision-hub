/**
 * Lazy-Loaded Research Lab: "Catch the AI" / Historical Claim Audit Modal
 *
 * Dynamically imported ONLY when a pupil or teacher clicks "Audit the AI Claim"
 * inside a KS3 or GCSE lesson, keeping cold-boot bundles lean.
 *
 * Uses native `<dialog closedby="any">` top-layer semantics with progressive
 * Safari light-dismiss fallback and zero body scroll-lock mutations.
 */

import './catch_the_ai_modal.css';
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

const STORAGE_PREFIX = 'hh_cai_completed_v1_';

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
    casesDataPromise = fetch('/data/catch_the_ai_cases.json').then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading Catch the AI cases`);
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
      (s.title && new RegExp(`^(?:Set\\s+)?Source\\s+${upper}\\b`, 'i').test(s.title)),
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
  // Strip only a trailing parenthetical date/location (keep full meaningful title with zero mid-phrase ellipsis)
  const trimmed = base.replace(/\s*\([^)]*\)\s*$/g, '').trim();
  return trimmed.length >= 6 ? trimmed : base;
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
    const cleanTitle = rawTitle.replace(/^(?:Set\s+)?Source\s+[A-G]\s*[:\-–—]?\s*/i, '').trim() || rawTitle;
    const shortCue = buildShortCue(cleanTitle, `Source ${ltr}`);
    const originRef = spansMultipleLessons ? `Lesson ${li + 1} · Source ${ltr}` : `Source ${ltr}`;
    const shortTag = `Evidence ${dossierNum}`;
    const pillLabel = `${originRef} · ${shortCue}`;
    return {
      uid,
      unitId: uId,
      lessonIndex: li,
      letter: ltr,
      dossierNum,
      shortTag,
      shortCue,
      pillLabel,
      originRef,
      title: cleanTitle,
      text: src?.text || src?.content || src?.quote || src?.extract || '',
      perspectivePair: src?.perspective_pair || null,
      image: src?.image || src?.image_url || '',
      caption: src?.caption || src?.image_caption || src?.context || '',
      citation: src?.citation || src?.provenance || '',
      lessonTitle: src?._lessonTitle || '',
    };
  });
}

function renderPerspectivePairHtml(pp) {
  if (!pp || (!pp.side_a && !pp.side_b)) return '';
  const sidesHtml = [pp.side_a, pp.side_b]
    .filter(Boolean)
    .map((side) => {
      const hasMeta = side.actor_badge || side.date;
      return `
        <div class="hh-cai-pp-side">
          ${
            hasMeta
              ? `<div class="hh-cai-pp-head">
                   ${side.actor_badge ? `<span class="hh-cai-pp-badge">${escHtml(side.actor_badge)}</span>` : ''}
                   ${side.date ? `<span class="hh-cai-pp-date">${escHtml(side.date)}</span>` : ''}
                 </div>`
              : ''
          }
          ${side.title ? `<div class="hh-cai-pp-title">${escHtml(side.title)}</div>` : ''}
          ${side.text ? `<blockquote class="hh-cai-pp-quote">${escHtml(side.text)}</blockquote>` : ''}
          ${side.provenance ? `<p class="hh-cai-pp-prov">${escHtml(side.provenance)}</p>` : ''}
        </div>
      `;
    })
    .join('');
  return `
    <div class="hh-cai-pp-wrap">
      ${pp.framing_note ? `<p class="hh-cai-pp-framing">${escHtml(pp.framing_note)}</p>` : ''}
      <div class="hh-cai-pp-grid">${sidesHtml}</div>
    </div>
  `;
}

function getCitePromptForVerdict(verdict, isKs2Case = false) {
  switch (verdict) {
    case 'accurate':
      return {
        heading: isKs2Case ? 'Step 2 · Show the clue (True Clue):' : 'Step 2 · Prove your verdict (Supported):',
        hint: isKs2Case ? 'Pick the clue(s) that show this is true (1+).' : 'Pick the source(s) that back this claim up (1+).',
      };
    case 'fact_slip':
      return {
        heading: isKs2Case ? 'Step 2 · Show the clue (Fact Mistake):' : 'Step 2 · Prove your verdict (Contradicted):',
        hint: isKs2Case ? 'Pick the clue(s) that prove the robot got this wrong (1+).' : 'Pick the source(s) that directly clash with this claim (1+).',
      };
    case 'too_sweeping':
      return {
        heading: isKs2Case ? 'Step 2 · Show the clue (Goes Too Far):' : 'Step 2 · Prove your verdict (Overstated):',
        hint: isKs2Case ? 'Pick the clue(s) showing the robot went too far (1+).' : 'Pick the source(s) showing the exception or other side (1+).',
      };
    case 'missing_voice':
      return {
        heading: isKs2Case ? 'Step 2 · Show the clue (Missing Voice):' : "Step 2 · Prove why it's Beyond the Archive:",
        hint: isKs2Case ? 'Pick the clue(s) that leave ordinary people out (1+).' : 'Pick the official or one-sided source(s) here that leave ordinary voices out (1+).',
      };
    default:
      return null;
  }
}

function getOrCreateDialog() {
  if (dialogEl && document.body.contains(dialogEl)) return dialogEl;
  const dlg = document.createElement('dialog');
  dlg.id = 'hh-catch-the-ai-dialog';
  dlg.className = 'hh-cai-dialog';
  dlg.setAttribute('closedby', 'any');
  dlg.setAttribute('aria-labelledby', 'hh-cai-modal-title');
  document.body.appendChild(dlg);
  dialogEl = dlg;

  // Fallback light-dismiss for Safari where `closedby="any"` is not yet supported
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

export function closeCatchTheAiModal({ fromPopstate = false } = {}) {
  const dlg = dialogEl;
  if (!dlg || !dlg.open) return;
  if (fromPopstate && activeRestoreContext) {
    activeRestoreContext.fromPopstate = true;
  }
  dlg.close();
}

if (typeof window !== 'undefined') {
  window.__hhCloseCatchTheAiModal = closeCatchTheAiModal;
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

function renderModal({ db, caseObj, unitCases, resolvedSources, state }) {
  const dlg = getOrCreateDialog();
  const prevClaimsScroll = dlg.querySelector('.hh-cai-claims-pane')?.scrollTop ?? 0;
  const prevSourcesScroll = dlg.querySelector('.hh-cai-sources-pane')?.scrollTop ?? 0;
  const prevGuideDetails = dlg.querySelector('.hh-cai-guide-details');
  if (prevGuideDetails) state.guideOpen = prevGuideDetails.open;
  const isSolemn = Boolean(caseObj.isSolemn);
  const isKs2Case = caseObj.keyStage === 'KS2' || String(caseObj.unitId || '').startsWith('ks2_');
  dlg.classList.toggle('is-solemn', isSolemn);
  dlg.classList.toggle('is-ks2-clue', isKs2Case);

  const rawErrorTags = db?.meta?.error_tags || {};
  const errorTags = isKs2Case
    ? {
        fact_slip: {
          ...(rawErrorTags.fact_slip || {}),
          label: 'Fact Mistake',
          short: 'Fact Mistake',
          desc: 'Does not match a fact, date, or clue in the evidence.',
        },
        too_sweeping: {
          ...(rawErrorTags.too_sweeping || {}),
          label: 'Goes Too Far',
          short: 'Goes Too Far',
          desc: 'Uses words like all, only, or never when the clues show exceptions.',
        },
        missing_voice: {
          ...(rawErrorTags.missing_voice || {}),
          label: 'Missing Voice',
          short: 'Missing Voice',
          desc: 'Only listens to rulers or officials and leaves ordinary people out.',
        },
      }
    : rawErrorTags;
  const supportedLabel = isKs2Case ? 'True Clue' : 'Supported';
  const sentences = Array.isArray(caseObj.sentences) ? caseObj.sentences : [];
  const isSentenceReady = (s) => {
    if (!state.verdicts[s.id]) return false;
    const needsCite = Array.isArray(s.validSourceUids) && s.validSourceUids.length > 0;
    return !needsCite || (state.citations[s.id] || []).length > 0;
  };
  const readyCount = sentences.filter((s) => isSentenceReady(s)).length;
  const allReady = readyCount === sentences.length && sentences.length > 0;
  const allChecked =
    sentences.length > 0 && sentences.every((s) => Boolean(state.checked || state.checkedIds?.[s.id]));
  if (allChecked && !state.checked) {
    state.checked = true;
  }
  const sourceByUid = new Map(resolvedSources.map((s) => [s.uid, s]));

  const tagKeys = ['fact_slip', 'too_sweeping', 'missing_voice'];

  let verdictScore = 0;
  let exactLabelScore = 0;
  let adjacentFlawCount = 0;
  let citationMatches = 0;
  let totalCitationsPossible = 0;

  const sentencesHtml = sentences
    .map((s, idx) => {
      const chosenVerdict = state.verdicts[s.id] || '';
      const chosenCites = state.citations[s.id] || [];
      const expectedVerdict = s.isFlawed ? s.expectedTag : 'accurate';
      const acceptedTags = Array.isArray(s.acceptedTags) ? s.acceptedTags : [expectedVerdict];
      const validUids = Array.isArray(s.validSourceUids) ? s.validSourceUids : [];
      if (validUids.length > 0) totalCitationsPossible++;

      const isSentenceChecked = Boolean(state.checked || state.checkedIds?.[s.id]);
      const exactMatch = isSentenceChecked && acceptedTags.includes(chosenVerdict);
      const spottedFlawWrongTag =
        isSentenceChecked && s.isFlawed && Boolean(chosenVerdict) && chosenVerdict !== 'accurate' && !exactMatch;

      let cardStateClass = state.activeSentenceId === s.id && !isSentenceChecked ? 'is-active' : '';
      let feedbackHtml = '';

      const hasValidCite = chosenCites.some((u) => validUids.includes(u));
      const hasExtraWrongCite = chosenCites.some((u) => !validUids.includes(u));
      const cleanCiteMatch = hasValidCite && !hasExtraWrongCite;

      if (isSentenceChecked) {
        if (exactMatch) {
          verdictScore++;
          exactLabelScore++;
        } else if (spottedFlawWrongTag) {
          verdictScore++;
          adjacentFlawCount++;
        }

        if (cleanCiteMatch) citationMatches++;

        cardStateClass = exactMatch ? 'is-correct' : spottedFlawWrongTag ? 'is-partial' : 'is-wrong';

        const statusLabel = exactMatch
          ? chosenVerdict !== expectedVerdict
            ? `✓ Verdict Spot-On (also matches: ${errorTags[expectedVerdict]?.short || expectedVerdict})`
            : '✓ Verdict Spot-On'
          : spottedFlawWrongTag
            ? `✓ Flaw Caught — Sharpest Label: ${errorTags[expectedVerdict]?.short || expectedVerdict}`
            : expectedVerdict === 'accurate'
              ? isKs2Case ? '✗ Actually a True Clue' : '✗ Actually Supported by the Archive'
              : `✗ Missed — ${errorTags[expectedVerdict]?.label || expectedVerdict}`;
        const statusCls = exactMatch ? 'ok' : spottedFlawWrongTag ? 'partial' : 'miss';

        const citeFeedback =
          validUids.length === 0
            ? ''
            : cleanCiteMatch
              ? '<span style="color:#15803d;">✓ Evidence Spot-On</span>'
              : hasValidCite
                ? '<span style="color:#b45309;">~ Right source included, plus an unrelated one</span>'
                : chosenCites.length > 0
                  ? '<span style="color:#b45309;">Check best supporting evidence below</span>'
                  : '<span style="color:#64748b;">Tip: Pick 1+ source next time to back up your verdict</span>';

        const jumpBtns = validUids
          .map((uid) => {
            const srcObj = sourceByUid.get(uid);
            const lbl = srcObj ? srcObj.pillLabel : uid;
            return `<button type="button" class="hh-cai-jump-source-btn" data-cai-jump-source="${escHtml(uid)}">${escHtml(lbl)}</button>`;
          })
          .join('');

        feedbackHtml = `
          <div class="hh-cai-feedback">
            <div class="hh-cai-feedback-head">
              <span class="hh-cai-feedback-status ${statusCls}">${escHtml(statusLabel)}</span>
              ${citeFeedback}
            </div>
            <p class="hh-cai-feedback-note">${escHtml(s.historianNote || '')}</p>
            ${
              s.correctedSentence
                ? `<div class="hh-cai-correction">
                     <strong>Historian's Corrected Rewrite</strong>
                     ${escHtml(s.correctedSentence)}
                   </div>`
                : ''
            }
            ${
              jumpBtns
                ? `<div class="hh-cai-valid-sources-inline">
                     <span>Key evidence:</span> ${jumpBtns}
                   </div>`
                : ''
            }
          </div>
        `;
      }

      const verdictBtns = [
        { key: 'accurate', label: supportedLabel, icon: 'fa-circle-check', title: isKs2Case ? 'Backed up cleanly by the clues.' : 'Backed up cleanly by the primary sources.' },
        ...tagKeys.map((k) => ({
          key: k,
          label: errorTags[k]?.short || k,
          icon: errorTags[k]?.icon || 'fa-triangle-exclamation',
          title: errorTags[k]?.desc || '',
        })),
      ]
        .map((opt) => {
          const isChosen = chosenVerdict === opt.key;
          let checkedCls = '';
          let markHtml = '';
          if (isSentenceChecked) {
            if (isChosen) {
              checkedCls = exactMatch
                ? 'is-verdict-correct'
                : spottedFlawWrongTag
                  ? 'is-verdict-partial'
                  : 'is-verdict-wrong';
              const markChar = exactMatch ? '✓' : spottedFlawWrongTag ? '~' : '✗';
              markHtml = `<span class="hh-cai-verdict-mark" aria-hidden="true">${markChar}</span>`;
            } else if (opt.key === expectedVerdict && !exactMatch) {
              checkedCls = 'is-verdict-expected';
              markHtml = `<span class="hh-cai-verdict-key-tag">${spottedFlawWrongTag ? 'Best fit' : 'Answer'}</span>`;
            } else {
              checkedCls = 'is-verdict-muted';
            }
          }
          return `
            <button type="button"
              class="hh-cai-verdict-btn ${checkedCls}"
              data-cai-verdict="${escHtml(opt.key)}"
              data-verdict="${escHtml(opt.key)}"
              data-sentence-id="${escHtml(s.id)}"
              title="${escHtml(opt.title)}"
              aria-pressed="${isChosen ? 'true' : 'false'}"
              ${isSentenceChecked ? 'disabled' : ''}>
              <i class="fa-solid ${escHtml(opt.icon)}" aria-hidden="true"></i> ${escHtml(opt.label)}${markHtml}
            </button>
          `;
        })
        .join('');

      const unusedValidLabel = cleanCiteMatch ? 'Also valid' : 'Key source';
      const citePills = resolvedSources
        .map((src) => {
          const isCited = chosenCites.includes(src.uid);
          const isValid = validUids.includes(src.uid);

          if (isSentenceChecked) {
            let pillCls = 'is-cite-unused';
            let badgeHtml = String(src.dossierNum);
            let statusTagHtml = '';
            if (isCited && isValid) {
              pillCls = 'is-cite-correct';
              badgeHtml = '<i class="fa-solid fa-check"></i>';
              statusTagHtml = '<span class="hh-cai-cite-status-tag is-ok">Right</span>';
            } else if (isCited && !isValid) {
              pillCls = 'is-cite-wrong';
              badgeHtml = '<i class="fa-solid fa-xmark"></i>';
              statusTagHtml = '<span class="hh-cai-cite-status-tag is-bad">Wrong</span>';
            } else if (!isCited && isValid) {
              pillCls = 'is-cite-missed';
              statusTagHtml = `<span class="hh-cai-cite-status-tag is-missed">${unusedValidLabel}</span>`;
            }
            return `
              <button type="button"
                class="hh-cai-cite-pill ${pillCls}"
                data-cai-jump-source="${escHtml(src.uid)}"
                title="Jump to ${escHtml(src.shortTag)} (${escHtml(src.originRef)}): ${escHtml(src.title)}">
                <span class="hh-cai-cite-pill-num" aria-hidden="true">${badgeHtml}</span>
                <span class="hh-cai-cite-pill-body">
                  <span class="hh-cai-cite-pill-ref">${escHtml(src.originRef)}</span>
                  <span class="hh-cai-cite-pill-text">${escHtml(src.shortCue || src.title)}</span>
                </span>
                ${statusTagHtml}
              </button>
            `;
          }

          return `
            <button type="button"
              class="hh-cai-cite-pill"
              data-cai-cite="${escHtml(src.uid)}"
              data-sentence-id="${escHtml(s.id)}"
              aria-pressed="${isCited ? 'true' : 'false'}"
              title="Toggle ${escHtml(src.shortTag)} (${escHtml(src.originRef)}): ${escHtml(src.title)}">
              <span class="hh-cai-cite-pill-num" aria-hidden="true">${isCited ? '<i class="fa-solid fa-check"></i>' : src.dossierNum}</span>
              <span class="hh-cai-cite-pill-body">
                <span class="hh-cai-cite-pill-ref">${escHtml(src.originRef)}</span>
                <span class="hh-cai-cite-pill-text">${escHtml(src.shortCue || src.title)}</span>
              </span>
            </button>
          `;
        })
        .join('');

      const citePrompt = getCitePromptForVerdict(chosenVerdict, isKs2Case);
      const citeHeaderHtml = isSentenceChecked
        ? `
          <div class="hh-cai-cite-prompt hh-cai-cite-prompt-checked">
            <strong class="hh-cai-cite-heading">Your evidence choices:</strong>
            <span class="hh-cai-cite-key">
              <span class="hh-cai-cite-status-tag is-ok">✓ Right</span>
              <span class="hh-cai-cite-status-tag is-bad">✗ Wrong</span>
              <span class="hh-cai-cite-status-tag is-missed">${unusedValidLabel}</span>
            </span>
          </div>
        `
        : citePrompt
          ? `
            <div class="hh-cai-cite-prompt">
              <strong class="hh-cai-cite-heading">${escHtml(citePrompt.heading)}</strong>
              <span class="hh-cai-cite-hint">${escHtml(citePrompt.hint)}</span>
            </div>
          `
          : '';
      const needsEvidenceFirst = validUids.length > 0 && chosenCites.length === 0;
      const perClaimCheckHtml =
        !isSentenceChecked && Boolean(chosenVerdict)
          ? `
            <div class="hh-cai-card-check-row">
              <span class="hh-cai-card-check-hint">${
                needsEvidenceFirst
                  ? 'Select 1+ source above to prove your verdict'
                  : `${chosenCites.length} source${chosenCites.length === 1 ? '' : 's'} selected · locks this claim when checked`
              }</span>
              <button type="button" class="hh-cai-card-check-btn" data-cai-check-sentence="${escHtml(s.id)}" ${needsEvidenceFirst ? 'disabled' : ''} title="${needsEvidenceFirst ? 'Pick at least 1 source above to prove your verdict' : `Check and lock Claim ${idx + 1}`}">
                <i class="fa-solid fa-check-double" aria-hidden="true"></i> Check Claim ${idx + 1}
              </button>
            </div>
          `
          : '';
      const citeBlockHtml =
        isSentenceChecked || citePrompt
          ? `
            <div class="hh-cai-cite-box" role="group" aria-label="Supporting evidence for claim ${idx + 1}">
              ${citeHeaderHtml}
              <div class="hh-cai-cite-pills">
                ${citePills}
              </div>
              ${perClaimCheckHtml}
            </div>
          `
          : `
            <div class="hh-cai-cite-placeholder">
              <i class="fa-solid fa-arrow-up" aria-hidden="true"></i>
              Step 1: Choose a verdict above first — then pick the source(s) that prove your verdict.
            </div>
          `;

      return `
        <article class="hh-cai-sentence-card ${cardStateClass}" data-cai-card="${escHtml(s.id)}">
          <div class="hh-cai-sentence-top">
            <span class="hh-cai-sentence-num" aria-hidden="true">${idx + 1}</span>
            <p class="hh-cai-sentence-text">${escHtml(s.text)}</p>
          </div>
          <div class="hh-cai-verdict-row" role="group" aria-label="Audit verdict for sentence ${idx + 1}">
            ${verdictBtns}
          </div>
          ${citeBlockHtml}
          ${feedbackHtml}
        </article>
      `;
    })
    .join('');

  let summaryHtml = '';
  if (state.checked) {
    saveCaseCompletion(caseObj.id, verdictScore, sentences.length);
    const cleanParagraph = sentences.map((s) => s.correctedSentence || s.text).join(' ');
    summaryHtml = `
      <section class="hh-cai-summary-box" aria-label="Audit Results">
        <p class="hh-cai-summary-score">
          Audit Complete: ${verdictScore} / ${sentences.length} claims accurately judged${
            adjacentFlawCount > 0 ? ` (${exactLabelScore} exact · ${adjacentFlawCount} flaw caught with adjacent label)` : ''
          }${
            totalCitationsPossible > 0 ? ` · ${citationMatches} / ${totalCitationsPossible} evidence citations matched` : ''
          }
        </p>
        <div class="hh-cai-clean-para">
          <div style="font-family:'Inter',sans-serif;font-size:0.72rem;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;color:#475569;margin-bottom:6px;">
            Historian's Corrected Paragraph
          </div>
          ${escHtml(cleanParagraph)}
        </div>
        ${
          caseObj.missingVoicesPrompt
            ? `<div class="hh-cai-missing-voices">
                 <strong><i class="fa-solid fa-ear-listen" aria-hidden="true"></i> Archive Silence &amp; Missing Voices:</strong>
                 ${escHtml(caseObj.missingVoicesPrompt)}
               </div>`
            : ''
        }
        ${renderLabFeedbackStripHtml({
          labId: 'evidence-audit',
          caseId: caseObj.id,
          title: 'Rate this Evidence Audit case',
          compact: true,
          profile: 'analytical',
          isSensitive: isSolemn,
        })}
      </section>
    `;
  }

  const midCaseFeedbackHtml =
    !state.checked && isLabFeedbackAllowed()
      ? `
        <details class="hh-rlab-fb-mini-details">
          <summary>Report a glitch or rate this lab</summary>
          ${renderLabFeedbackStripHtml({
            labId: 'evidence-audit',
            caseId: caseObj.id,
            title: 'Rate this Evidence Audit case',
            compact: true,
            profile: 'analytical',
            isSensitive: isSolemn,
          })}
        </details>
      `
      : '';

  const activeIdx = sentences.findIndex((s) => s.id === state.activeSentenceId);
  const activeSentence = activeIdx >= 0 ? sentences[activeIdx] : sentences[0] || null;
  const activeSentenceNum = activeIdx >= 0 ? activeIdx + 1 : 1;
  const activeVerdict = activeSentence ? state.verdicts[activeSentence.id] || '' : '';
  const activeCitations = activeSentence ? state.citations[activeSentence.id] || [] : [];
  const isActiveSentenceChecked = Boolean(
    state.checked || (activeSentence && state.checkedIds?.[activeSentence.id]),
  );

  const sourcesHtml = resolvedSources
    .map((src) => {
      const imgUrl = src.image ? getAssetUrl(src.image, src.unitId) : '';
      const isHighlighted = state.highlightedSourceUid === src.uid;
      const isCitedForActive = activeSentence && activeCitations.includes(src.uid);
      const citeActionHtml =
        !isActiveSentenceChecked && activeSentence && activeVerdict
          ? `<button type="button"
               class="hh-cai-source-cite-btn ${isCitedForActive ? 'is-cited' : ''}"
               data-cai-cite="${escHtml(src.uid)}"
               data-sentence-id="${escHtml(activeSentence.id)}"
               aria-pressed="${isCitedForActive ? 'true' : 'false'}">
               <i class="fa-solid ${isCitedForActive ? 'fa-check' : 'fa-plus'}" aria-hidden="true"></i>
               ${isCitedForActive ? `Proves Claim ${activeSentenceNum} Verdict` : `Prove Verdict (Claim ${activeSentenceNum})`}
             </button>`
          : '';
      return `
        <article class="hh-cai-source-card ${isHighlighted ? 'is-highlighted' : ''} ${isCitedForActive ? 'is-cited-card' : ''}" data-cai-source-card="${escHtml(src.uid)}">
          <div class="hh-cai-source-head">
            <div class="hh-cai-source-title-wrap">
              <div class="hh-cai-source-meta-row">
                <span class="hh-cai-source-badge">${escHtml(src.shortTag)}</span>
                <span class="hh-cai-source-origin">${escHtml(src.originRef)}</span>
              </div>
              <span class="hh-cai-source-title">${escHtml(src.title)}</span>
            </div>
            ${citeActionHtml}
          </div>
          ${
            imgUrl
              ? `<div class="hh-cai-source-img-wrap">
                   <img src="${escHtml(imgUrl)}" alt="${escHtml(src.title)}" class="hh-cai-source-img" data-cai-zoom-src="${escHtml(imgUrl)}" data-cai-zoom-caption="${escHtml(src.caption || src.title)}" loading="lazy" />
                 </div>`
              : ''
          }
          ${src.text ? `<blockquote class="hh-cai-source-text">${escHtml(src.text)}</blockquote>` : ''}
          ${src.perspectivePair ? renderPerspectivePairHtml(src.perspectivePair) : ''}
          ${src.caption ? `<p class="hh-cai-source-caption">${escHtml(src.caption)}</p>` : ''}
          ${src.citation ? `<p class="hh-cai-source-citation">${escHtml(src.citation)}</p>` : ''}
        </article>
      `;
    })
    .join('');

  const switcherHtml =
    unitCases.length > 1
      ? `<select class="hh-cai-case-select" data-cai-switch-case aria-label="Switch Research Lab case in this unit">
           ${unitCases
             .map(
               (uc) =>
                 `<option value="${escHtml(uc.id)}" ${uc.id === caseObj.id ? 'selected' : ''}>${escHtml(uc.title)}</option>`,
             )
             .join('')}
         </select>`
      : '';

  const legendItems = [
    {
      key: 'accurate',
      label: supportedLabel,
      icon: 'fa-circle-check',
      bg: '#dcfce7',
      color: '#15803d',
      desc: isKs2Case ? 'Backed up cleanly by the clues.' : 'Backed up cleanly by the primary sources.',
    },
    ...tagKeys
      .map((k) => {
        const t = errorTags[k];
        if (!t) return null;
        return {
          key: k,
          label: t.label,
          icon: t.icon,
          bg: t.bg,
          color: t.color,
          desc: t.desc,
        };
      })
      .filter(Boolean),
  ];

  const legendHtml = legendItems
    .map(
      (item) => `<button type="button" class="hh-cai-legend-chip" data-cai-legend-key="${escHtml(item.key)}" aria-pressed="${state.activeLegendKey === item.key ? 'true' : 'false'}" style="background:${escHtml(item.bg)};color:${escHtml(item.color)};" title="${escHtml(item.desc)}">
                   <i class="fa-solid ${escHtml(item.icon)}" aria-hidden="true"></i> ${escHtml(item.label)}
                 </button>`,
    )
    .join('');

  const activeLegendItem = state.activeLegendKey
    ? legendItems.find((item) => item.key === state.activeLegendKey) || null
    : null;
  const legendExplainHtml = activeLegendItem
    ? `<div class="hh-cai-legend-explain" role="status">
         <div class="hh-cai-legend-explain-text">
           <span class="hh-cai-legend-chip is-static" style="background:${escHtml(activeLegendItem.bg)};color:${escHtml(activeLegendItem.color)};">
             <i class="fa-solid ${escHtml(activeLegendItem.icon)}" aria-hidden="true"></i> ${escHtml(activeLegendItem.label)}
           </span>
           <span>${escHtml(activeLegendItem.desc)}</span>
         </div>
         <button type="button" class="hh-cai-legend-explain-close" data-cai-legend-close aria-label="Hide verdict explanation">
           <i class="fa-solid fa-xmark" aria-hidden="true"></i>
         </button>
       </div>`
    : '';

  dlg.innerHTML = `
    <header class="hh-cai-header">
      <div class="hh-cai-header-main">
        <div class="hh-cai-kicker-row">
          <span class="hh-cai-badge">
            <i class="fa-solid ${isKs2Case ? 'fa-magnifying-glass' : 'fa-scale-balanced'}" aria-hidden="true"></i>
            ${isKs2Case ? 'Clue Detective' : 'Research Lab · Evidence Audit'}
          </span>
          ${caseObj.unitLabel ? `<span class="hh-cai-meta-pill">${escHtml(caseObj.unitLabel)}</span>` : ''}
          ${!isKs2Case && caseObj.examLink ? `<span class="hh-cai-meta-pill">${escHtml(caseObj.examLink)}</span>` : ''}
        </div>
        <h1 id="hh-cai-modal-title" class="hh-cai-title">${escHtml(caseObj.title)}</h1>
      </div>
      <div class="hh-cai-header-actions">
        ${switcherHtml}
        <button type="button" class="hh-cai-share-btn" data-cai-share title="Copy direct link to this Evidence Audit task" aria-label="Share direct link to this Evidence Audit task">
          <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
          <span>Share</span>
        </button>
        <button type="button" class="hh-cai-close-btn" data-cai-close aria-label="Close Research Lab">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
    </header>

    <div class="hh-cai-toolbar">
      <div class="hh-cai-legend">${legendHtml}</div>
      <div class="hh-cai-toolbar-right">
        <span class="hh-cai-progress-pill">${readyCount} / ${sentences.length} Audited</span>
        <button type="button" class="hh-cai-btn hh-cai-btn-ghost" data-cai-reset>
          <i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Reset
        </button>
        ${
          state.checked
            ? `<button type="button" class="hh-cai-btn hh-cai-btn-primary" data-cai-reset>
                 <i class="fa-solid fa-play" aria-hidden="true"></i> Audit Again
               </button>`
            : `<button type="button" class="hh-cai-btn hh-cai-btn-primary" data-cai-check ${allReady ? '' : 'disabled'} title="${allReady ? 'Check your audit against the historian mark scheme' : 'Choose a verdict and at least 1 source for all 4 claims first'}">
                 <i class="fa-solid fa-clipboard-check" aria-hidden="true"></i> Check My Audit
               </button>`
        }
      </div>
    </div>
    ${legendExplainHtml}

    <div class="hh-cai-mobile-tabs" role="tablist" aria-label="Research Lab panels">
      <button type="button" role="tab" class="hh-cai-mobile-tab ${state.mobilePane === 'claims' ? 'active' : ''}" aria-selected="${state.mobilePane === 'claims'}" data-cai-mobile-tab="claims">
        1. AI Claim (${readyCount}/${sentences.length})
      </button>
      <button type="button" role="tab" class="hh-cai-mobile-tab ${state.mobilePane === 'sources' ? 'active' : ''}" aria-selected="${state.mobilePane === 'sources'}" data-cai-mobile-tab="sources">
        2. Primary Sources (${resolvedSources.length})
      </button>
    </div>

    <div class="hh-cai-workspace" data-mobile-pane="${escHtml(state.mobilePane)}">
      <section class="hh-cai-pane hh-cai-claims-pane" aria-label="AI Claim to Audit">
        <div class="hh-cai-pane-head">
          <h2 class="hh-cai-pane-title">
            <i class="fa-solid fa-file-lines" aria-hidden="true"></i> AI-Generated Summary (4 Sentences)
          </h2>
        </div>
        <div class="hh-cai-intro-note">
          <p style="margin:0;">
            <strong>How to audit:</strong> <strong>1.</strong> Check each claim against the Evidence Dossier and pick a verdict. <strong>2.</strong> Select 1+ source that proves your verdict. <strong>Tip:</strong> The same source can back up more than one claim, and some sources are distractors.
          </p>
          <details class="hh-cai-guide-details" ${state.guideOpen ? 'open' : ''}>
            <summary>What do the 4 verdicts mean?</summary>
            <ul class="hh-cai-guide-list">
              <li><strong>${escHtml(supportedLabel)}:</strong> ${isKs2Case ? 'Matches the clues cleanly.' : 'Backed up cleanly by the primary sources.'}</li>
              <li><strong>${escHtml(errorTags.fact_slip?.label || 'Contradicted')}:</strong> ${escHtml(errorTags.fact_slip?.desc || 'Directly clashes with a fact, date, person, or event in the sources.')}</li>
              <li><strong>${escHtml(errorTags.too_sweeping?.label || 'Overstated')}:</strong> ${escHtml(errorTags.too_sweeping?.desc || 'Contains a grain of truth, but goes too far (all / only / never) or ignores exceptions.')}</li>
              <li><strong>${escHtml(errorTags.missing_voice?.label || 'Beyond the Archive')}:</strong> ${escHtml(errorTags.missing_voice?.desc || 'Claims elite or official records tell the whole story and leaves out missing voices.')}</li>
            </ul>
            <p class="hh-cai-guide-tip">
              <em>Borderline?</em> Some overstated claims are also partly contradicted — catching the flaw still earns credit, and we’ll show the sharpest historian label.
            </p>
          </details>
        </div>
        <div class="hh-cai-sentence-list">
          ${sentencesHtml}
        </div>
        ${summaryHtml}
        ${midCaseFeedbackHtml}
      </section>

      <aside class="hh-cai-pane hh-cai-sources-pane" aria-label="Primary Evidence Dossier">
        <div class="hh-cai-pane-head">
          <h2 class="hh-cai-pane-title">
            <i class="fa-solid fa-box-archive" aria-hidden="true"></i> Primary Evidence Dossier (${resolvedSources.length} Sources)
          </h2>
        </div>
        <div class="hh-cai-source-list">
          ${sourcesHtml}
        </div>
      </aside>
    </div>
  `;

  // Bind delegated interactions for this render pass
  bindLabFeedbackContainer(dlg);
  dlg.onclick = (e) => {
    const shareBtn = e.target.closest('[data-cai-share]');
    if (shareBtn) {
      shareResearchLabCase({
        lab: 'evidence-audit',
        caseId: caseObj.id,
        title: caseObj.title,
        btnEl: shareBtn,
      });
      return;
    }

    const closeBtn = e.target.closest('[data-cai-close]');
    if (closeBtn) {
      dlg.close();
      return;
    }

    const legendBtn = e.target.closest('[data-cai-legend-key]');
    if (legendBtn) {
      const key = legendBtn.dataset.caiLegendKey || '';
      state.activeLegendKey = state.activeLegendKey === key ? '' : key;
      renderModal({ db, caseObj, unitCases, resolvedSources, state });
      return;
    }

    const legendCloseBtn = e.target.closest('[data-cai-legend-close]');
    if (legendCloseBtn) {
      state.activeLegendKey = '';
      renderModal({ db, caseObj, unitCases, resolvedSources, state });
      return;
    }

    const mobileTab = e.target.closest('[data-cai-mobile-tab]');
    if (mobileTab) {
      state.mobilePane = mobileTab.dataset.caiMobileTab || 'claims';
      renderModal({ db, caseObj, unitCases, resolvedSources, state });
      return;
    }

    const verdictBtn = e.target.closest('[data-cai-verdict]');
    if (verdictBtn && !state.checked) {
      const sid = verdictBtn.dataset.sentenceId;
      if (state.checkedIds?.[sid]) return;
      const verdict = verdictBtn.dataset.caiVerdict;
      state.activeSentenceId = sid;
      state.verdicts[sid] = verdict;
      renderModal({ db, caseObj, unitCases, resolvedSources, state });
      return;
    }

    const citeBtn = e.target.closest('[data-cai-cite]');
    if (citeBtn && !state.checked) {
      const sid = citeBtn.dataset.sentenceId;
      if (state.checkedIds?.[sid]) return;
      const uid = citeBtn.dataset.caiCite;
      state.activeSentenceId = sid;
      const list = new Set(state.citations[sid] || []);
      if (list.has(uid)) list.delete(uid);
      else list.add(uid);
      state.citations[sid] = Array.from(list);
      state.highlightedSourceUid = uid;
      renderModal({ db, caseObj, unitCases, resolvedSources, state });
      scrollToSourceCard(dlg, uid);
      return;
    }

    const checkSentenceBtn = e.target.closest('[data-cai-check-sentence]');
    if (checkSentenceBtn && !checkSentenceBtn.disabled && !state.checked) {
      const sid = checkSentenceBtn.dataset.caiCheckSentence;
      if (sid && state.verdicts[sid]) {
        state.checkedIds = state.checkedIds || {};
        state.checkedIds[sid] = true;
        const allNowChecked = sentences.every((s) => Boolean(state.checkedIds[s.id]));
        if (allNowChecked) {
          state.checked = true;
        } else {
          const nextUnchecked = sentences.find((s) => !state.checkedIds[s.id]);
          if (nextUnchecked) state.activeSentenceId = nextUnchecked.id;
        }
        renderModal({ db, caseObj, unitCases, resolvedSources, state });
        if (state.checked) {
          const summaryEl = dlg.querySelector('.hh-cai-summary-box');
          if (summaryEl) summaryEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
      return;
    }

    const jumpBtn = e.target.closest('[data-cai-jump-source]');
    if (jumpBtn) {
      const uid = jumpBtn.dataset.caiJumpSource;
      state.highlightedSourceUid = uid;
      state.mobilePane = 'sources';
      renderModal({ db, caseObj, unitCases, resolvedSources, state });
      scrollToSourceCard(dlg, uid);
      return;
    }

    const checkBtn = e.target.closest('[data-cai-check]');
    if (checkBtn && !checkBtn.disabled) {
      state.checked = true;
      state.checkedIds = Object.fromEntries(sentences.map((s) => [s.id, true]));
      renderModal({ db, caseObj, unitCases, resolvedSources, state });
      const summaryEl = dlg.querySelector('.hh-cai-summary-box');
      if (summaryEl) summaryEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    const resetBtn = e.target.closest('[data-cai-reset]');
    if (resetBtn) {
      state.verdicts = {};
      state.citations = {};
      state.checked = false;
      state.checkedIds = {};
      state.activeSentenceId = sentences[0]?.id || '';
      state.highlightedSourceUid = '';
      state.activeLegendKey = '';
      renderModal({ db, caseObj, unitCases, resolvedSources, state });
      const claimsPane = dlg.querySelector('.hh-cai-claims-pane');
      if (claimsPane) claimsPane.scrollTop = 0;
      const sourcesPane = dlg.querySelector('.hh-cai-sources-pane');
      if (sourcesPane) sourcesPane.scrollTop = 0;
      return;
    }

    const zoomImg = e.target.closest('[data-cai-zoom-src]');
    if (zoomImg && typeof window.openModal === 'function') {
      window.openModal(zoomImg.dataset.caiZoomSrc, zoomImg.dataset.caiZoomCaption || '');
      return;
    }

    const cardClick = e.target.closest('[data-cai-card]');
    if (cardClick && !state.checked) {
      const sid = cardClick.dataset.caiCard;
      if (sid && sid !== state.activeSentenceId) {
        state.activeSentenceId = sid;
        renderModal({ db, caseObj, unitCases, resolvedSources, state });
      }
    }
  };

  const selectEl = dlg.querySelector('[data-cai-switch-case]');
  if (selectEl) {
    selectEl.onchange = () => {
      const nextId = selectEl.value;
      if (nextId && nextId !== caseObj.id) {
        openCatchTheAiCase(nextId, { unitId: caseObj.unitId, replaceHistory: true });
      }
    };
  }

  const nextClaimsPane = dlg.querySelector('.hh-cai-claims-pane');
  if (nextClaimsPane && prevClaimsScroll > 0) nextClaimsPane.scrollTop = prevClaimsScroll;
  const nextSourcesPane = dlg.querySelector('.hh-cai-sources-pane');
  if (nextSourcesPane && prevSourcesScroll > 0) nextSourcesPane.scrollTop = prevSourcesScroll;
}

function scrollToSourceCard(dlg, uid) {
  const card = dlg.querySelector(`[data-cai-source-card="${CSS.escape(uid)}"]`);
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

export async function openCatchTheAiCase(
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
    <div class="hh-cai-loading">
      <i class="fa-solid fa-spinner fa-spin" style="font-size:1.4rem;margin-bottom:8px;display:block;color:#4c1d95;"></i>
      Loading Research Lab case &amp; primary sources...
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
        : null;

    if (!caseObj) {
      dlg.innerHTML = `
        <div class="hh-cai-error">
          <p><strong>We couldn't find that exact Evidence Audit task.</strong> Browse all Research Labs below.</p>
          <button type="button" class="hh-cai-btn hh-cai-btn-primary" onclick="this.closest('dialog').close()">Browse Research Labs</button>
        </div>
      `;
      return;
    }

    if (typeof document !== 'undefined') {
      document.title = `${caseObj.title} — Evidence Audit | HistoryStep`;
    }

    if (typeof window !== 'undefined' && window.history) {
      try {
        const nextUrl = new URL('/', window.location.origin);
        nextUrl.searchParams.set('view', 'research-labs');
        nextUrl.searchParams.set('lab', 'evidence-audit');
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
          opts: { lab: 'evidence-audit', caseId: caseObj.id },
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

    const unitCases = allCases.filter((c) => c.unitId === caseObj.unitId);
    const resolvedSources = await resolveCaseSources(caseObj);

    const state = {
      verdicts: {},
      citations: {},
      checked: false,
      checkedIds: {},
      activeSentenceId: caseObj.sentences?.[0]?.id || '',
      highlightedSourceUid: '',
      mobilePane: 'claims',
      activeLegendKey: '',
      guideOpen: false,
    };

    renderModal({ db, caseObj, unitCases, resolvedSources, state });

    const closeBtn = dlg.querySelector('[data-cai-close]');
    if (closeBtn) closeBtn.focus();
  } catch (err) {
    console.error('[CatchTheAI] Failed to open case:', err);
    dlg.innerHTML = `
      <div class="hh-cai-error">
        <p><strong>Unable to load Research Lab case.</strong> Please try again.</p>
        <button type="button" class="hh-cai-btn hh-cai-btn-primary" onclick="this.closest('dialog').close()">Close</button>
      </div>
    `;
  }
}
