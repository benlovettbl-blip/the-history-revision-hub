/**
 * Lazy-Loaded "Go Deeper" Extension Sheet Overlay & 1-Page A4 Print Engine
 * (`extension_sheet_modal.js`)
 *
 * Dynamically imported ONLY when a pupil opens or prints a stretch sheet,
 * keeping cold-boot `main` and `lesson-core` bundle chunks lean.
 * Supports 9 distinct, non-repeating disciplinary formats with 1-page
 * monochrome A4 print parity, native `<dialog>` top-layer modal semantics,
 * `?extension=<slug>` URL synchronization, exact scroll restoration, and
 * strict KS2 safeguarding allow-list enforcement.
 */

import { getAssetUrl } from './engine/assets.js';
import { shareCurrentPage } from './engine/share_utils.js';
import {
  isExtensionAllowedByLocalPack,
  isExtensionBlockedContext,
  isKs2ExtensionEntry,
} from './extension_registry.js';
import {
  WAVE2_FORMATS,
  renderWave2BodyDialogHTML,
  renderWave2BodyPrintHTML,
  renderStancePromptDialogHTML,
  renderStancePromptPrintHTML,
  bindWave2InteractiveHandlers,
} from './extension_wave2_formats.js';

const sheetCache = new Map();
let activeRestoreContext = null;
let fallbackLightDismissBound = false;

function escHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHttpUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return '';
}

function resolvePrintAssetUrl(rawPath) {
  const resolved = getAssetUrl(rawPath);
  if (!resolved) return '';
  if (
    resolved.startsWith('/') &&
    typeof window !== 'undefined' &&
    window.location?.origin &&
    /^https?:/i.test(window.location.origin)
  ) {
    return `${window.location.origin}${resolved}`;
  }
  return resolved;
}

function readLocalVerdictDraft(slug) {
  try {
    if (typeof localStorage === 'undefined') return '';
    return localStorage.getItem(`hh_ext_verdict_${slug}`) || '';
  } catch (_) {
    return '';
  }
}

function writeLocalVerdictDraft(slug, value) {
  try {
    if (typeof localStorage === 'undefined') return;
    const clean = String(value || '');
    if (clean.trim()) {
      localStorage.setItem(`hh_ext_verdict_${slug}`, clean);
    } else {
      localStorage.removeItem(`hh_ext_verdict_${slug}`);
    }
  } catch (_) {}
}

function readLocalChecklistState(slug) {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(`hh_ext_checks_${slug}`);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function writeLocalChecklistState(slug, stateObj) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(`hh_ext_checks_${slug}`, JSON.stringify(stateObj || {}));
  } catch (_) {}
}

function resolveFormat(data) {
  return String(data?.format || 'historiography_debate').trim();
}

function resolveKeyStageFooterLabel(data) {
  if (data?.keyStageLabel) return String(data.keyStageLabel);
  const ks = String(data?.keyStage || '').trim().toUpperCase();
  if (ks === 'KS2') return 'Key Stage 2 History Detective';
  if (ks === 'GCSE' || ks === 'KS4') return 'GCSE Extension Reading';
  return 'Key Stage 3 Extension Reading';
}

function isKs2Format(fmt) {
  return fmt === 'ks2_detective' || fmt === 'ks2_postcard_magnifier';
}

function resolveKickerLabel(data) {
  if (data?.kickerLabel) return String(data.kickerLabel);
  const ks = String(data?.keyStage || '').trim().toUpperCase();
  if (ks === 'KS2' || isKs2Format(resolveFormat(data))) {
    return 'History Detective Sheet';
  }
  if (ks === 'GCSE' || ks === 'KS4') {
    return 'GCSE Go Deeper Sheet';
  }
  return 'Go Deeper Extension Sheet';
}

function renderSectionHead(num, eyebrow, title, idAttr = '') {
  return `
    <div class="hh-ext-section-head">
      <span class="hh-ext-section-num">${escHtml(num)}</span>
      <div>
        ${eyebrow ? `<span class="hh-ext-section-eyebrow">${escHtml(eyebrow)}</span>` : ''}
        <h2${idAttr ? ` id="${escHtml(idAttr)}"` : ''} class="hh-ext-section-title">${escHtml(title)}</h2>
      </div>
    </div>
  `;
}

export async function loadExtensionSheetData(slug) {
  const cleanSlug = String(slug || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanSlug) throw new Error('Missing extension sheet identifier.');
  if (sheetCache.has(cleanSlug)) {
    const cached = sheetCache.get(cleanSlug);
    if (!isExtensionAllowedByLocalPack(cached)) {
      throw new Error('This regional local history sheet is currently turned off in School Controls.');
    }
    if (isExtensionBlockedContext(cached?.unitId, cached)) {
      throw new Error('This extension sheet is outside the active Key Stage 2 boundary.');
    }
    return cached;
  }

  const url = getAssetUrl(`/data/extensions/${cleanSlug}.json`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Extension sheet "${cleanSlug}" could not be loaded (${res.status}).`);
  }
  const data = await res.json();
  if (!isExtensionAllowedByLocalPack(data)) {
    throw new Error('This regional local history sheet is currently turned off in School Controls.');
  }
  if (isExtensionBlockedContext(data?.unitId, data)) {
    throw new Error('This extension sheet is outside the active Key Stage 2 boundary.');
  }
  sheetCache.set(cleanSlug, data);
  return data;
}

function bindLightDismissFallback(dialog) {
  if (fallbackLightDismissBound || !dialog) return;
  if ('closedBy' in HTMLDialogElement.prototype) return;
  fallbackLightDismissBound = true;

  const isOutside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = e.target === dialog && isOutside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && e.target === dialog && isOutside(e)) {
      dialog.close('backdrop');
    }
    pressedOutside = false;
  });
}

function ensureExtensionDialog() {
  let dialog = document.getElementById('hh-extension-sheet-dialog');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'hh-extension-sheet-dialog';
    dialog.className = 'hh-ext-dialog';
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'hh-ext-dialog-title');
    document.body.appendChild(dialog);
    bindLightDismissFallback(dialog);

    dialog.addEventListener('close', () => {
      const ctx = activeRestoreContext;
      activeRestoreContext = null;
      dialog.returnValue = '';

      if (!ctx) return;

      if (ctx.prevTitle) {
        document.title = ctx.prevTitle;
      }

      const pushed = Boolean(window.__hhExtensionPushedHistory);
      window.__hhExtensionPushedHistory = false;

      if (!ctx.fromPopstate) {
        try {
          if (pushed) {
            window.__hhSuppressPopstateOnce = true;
            window.history.back();
          } else {
            const cleanUrl = new URL(window.location.href);
            if (cleanUrl.searchParams.has('extension')) {
              cleanUrl.searchParams.delete('extension');
              window.history.replaceState(
                { ...(window.history.state || {}) },
                '',
                cleanUrl.pathname + cleanUrl.search + cleanUrl.hash,
              );
            }
          }
        } catch (_) {}
      }

      const restoreY = typeof ctx.savedScrollY === 'number' ? ctx.savedScrollY : 0;
      const restoreScroll = () => {
        try {
          window.scrollTo({ top: restoreY, left: 0, behavior: 'instant' });
        } catch (_) {
          window.scrollTo(0, restoreY);
        }
      };
      requestAnimationFrame(() => {
        restoreScroll();
        requestAnimationFrame(restoreScroll);
      });
    });
  }
  return dialog;
}

function closeExtensionDialog({ fromPopstate = false } = {}) {
  const dialog = document.getElementById('hh-extension-sheet-dialog');
  if (!dialog || !dialog.open) return;
  if (activeRestoreContext) {
    activeRestoreContext.fromPopstate = Boolean(fromPopstate);
  }
  dialog.close(fromPopstate ? 'popstate' : 'close-btn');
}

if (typeof window !== 'undefined') {
  window.__hhCloseExtensionSheet = closeExtensionDialog;
}

/* =========================================================================
   DIGITAL DIALOG SECTION RENDERERS (ALL 9 FORMATS)
   ========================================================================= */

function renderDebateSectionsHTML(sections = [], data = {}) {
  if (!Array.isArray(sections) || sections.length === 0) return '';
  return `
    <section class="hh-ext-section" aria-labelledby="hh-ext-debate-heading">
      ${renderSectionHead('02', data.debateEyebrow || 'The Historical Debate', data.debateHeading || 'Two Views — and Why Historians Still Argue', 'hh-ext-debate-heading')}
      <div class="hh-ext-debate-grid">
        ${sections
          .map((sec, idx) => {
            const tone =
              sec.tone === 'challenge'
                ? 'is-challenge'
                : sec.tone === 'synthesis'
                  ? 'is-synthesis'
                  : 'is-traditional';
            const paras = Array.isArray(sec.paragraphs)
              ? sec.paragraphs.map((p) => `<p>${escHtml(p)}</p>`).join('')
              : sec.text
                ? `<p>${escHtml(sec.text)}</p>`
                : '';
            return `
              <article class="hh-ext-debate-card ${tone}${idx === 2 ? ' is-full-span' : ''}">
                <div class="hh-ext-debate-card-top">
                  ${sec.roleLabel ? `<span class="hh-ext-role-pill">${escHtml(sec.roleLabel)}</span>` : ''}
                  <h3>${escHtml(sec.heading || '')}</h3>
                </div>
                <div class="hh-ext-debate-prose">${paras}</div>
              </article>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

function renderPrimaryCluesHTML(clues = [], num = '03', eyebrow = 'Archival Detective Work', title = 'Three Verified Primary Clues', helperNote = 'Click each archival clue below to run the Detective Check against the record.') {
  if (!Array.isArray(clues) || clues.length === 0) return '';
  return `
    <section class="hh-ext-section" aria-labelledby="hh-ext-clues-heading">
      ${renderSectionHead(num, eyebrow, title, 'hh-ext-clues-heading')}
      <div class="hh-w2-tray-bar">
        <p class="hh-w2-helper-note" style="margin:0;">${escHtml(helperNote)}</p>
        <span class="hh-w2-counter" data-w1-clue-counter="1">Clues Checked: 0 / ${clues.length}</span>
      </div>
      <div class="hh-ext-clues-stack">
        ${clues
          .map((clue, idx) => {
            const clueCode = clue.label || `Clue ${idx + 1}`;
            return `
              <article class="hh-ext-clue-card" data-w1-clue-wrap="${idx}">
                <div class="hh-ext-clue-meta">
                  <span class="hh-ext-clue-badge"><i class="fa-solid fa-scroll" aria-hidden="true"></i> ${escHtml(clueCode)}</span>
                  ${clue.date ? `<span class="hh-ext-clue-date">${escHtml(clue.date)}</span>` : ''}
                  ${clue.sourceAttribution ? `<span class="hh-ext-clue-origin">${escHtml(clue.sourceAttribution)}</span>` : ''}
                </div>
                <h3 class="hh-ext-clue-title">${escHtml(clue.title || '')}</h3>
                <blockquote class="hh-ext-clue-quote">${escHtml(clue.quoteOrSummary || '')}</blockquote>
                ${
                  clue.whyItMatters
                    ? `<div class="hh-w1-reveal-wrap">
                        <button type="button" class="hh-w1-reveal-btn" data-w1-clue-toggle="${idx}" aria-expanded="false">
                          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Run Detective Check
                        </button>
                        <div class="hh-w1-reveal-panel" hidden>
                          <strong>Detective check:</strong> ${escHtml(clue.whyItMatters)}
                        </div>
                      </div>`
                    : ''
                }
                ${
                  clue.rightsTier
                    ? `<div class="hh-ext-clue-rights">${escHtml(clue.rightsTier)}</div>`
                    : ''
                }
              </article>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

function renderArchivalLedgerHTML(data) {
  const ledger = data.ledgerExtract;
  const profiles = Array.isArray(data.parallelProfiles) ? data.parallelProfiles : [];
  const rowInsights = Array.isArray(ledger?.rowInsights) ? ledger.rowInsights : [];
  let html = '';

  if (ledger && Array.isArray(ledger.columns) && Array.isArray(ledger.rows)) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-ledger-heading">
        ${renderSectionHead('02', ledger.eyebrow || 'Primary Register Extract', ledger.heading || 'Inside the Original Archival Ledger', 'hh-ext-ledger-heading')}
        ${
          rowInsights.length > 0
            ? `<div class="hh-w2-tray-bar">
                <p class="hh-w2-helper-note" style="margin:0;">${escHtml(ledger.helperNote || 'Click any passenger row in the 1783 register to look beyond the clerk’s cold ink.')}</p>
                <span class="hh-w2-counter" data-w1-ledger-counter="1">Rows Inspected: 0 / ${ledger.rows.length}</span>
              </div>`
            : ''
        }
        <div class="hh-ext-ledger-wrap">
          <div class="hh-ext-ledger-headbar">
            <strong>${escHtml(ledger.documentTitle || '')}</strong>
            ${ledger.archiveRef ? `<span>${escHtml(ledger.archiveRef)}</span>` : ''}
          </div>
          <div class="hh-ext-table-scroll">
            <table class="hh-ext-ledger-table">
              <thead>
                <tr>${ledger.columns.map((c) => `<th scope="col">${escHtml(c)}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${ledger.rows
                  .map((row, rIdx) => {
                    const hasInsight = Boolean(rowInsights[rIdx]);
                    return `<tr${hasInsight ? ` class="hh-w1-ledger-row" data-w1-ledger-row="${rIdx}" tabindex="0" role="button" aria-pressed="false"` : ''}>${row
                      .map((cell, cIdx) => {
                        if (hasInsight && cIdx === 0) {
                          return `<td><strong>${escHtml(cell)}</strong> <span class="hh-w1-row-pill">Inspect</span></td>`;
                        }
                        return `<td>${escHtml(cell)}</td>`;
                      })
                      .join('')}</tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
          ${
            rowInsights.length > 0
              ? `<div class="hh-w2-lens-box hh-w1-ledger-lens" data-w1-ledger-readout="1" aria-live="polite" hidden>
                  <div class="hh-w2-lens-eyebrow"><i class="fa-solid fa-eye" aria-hidden="true"></i> <span data-w1-ledger-person="1"></span></div>
                  <p data-w1-ledger-body="1"></p>
                </div>`
              : ''
          }
          ${ledger.caption ? `<p class="hh-ext-ledger-caption">${escHtml(ledger.caption)}</p>` : ''}
        </div>
      </section>
    `;
  }

  if (profiles.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-profiles-heading">
        ${renderSectionHead('03', data.profilesEyebrow || 'Forgotten Voices Restored', data.profilesHeading || 'Two Parallel Journeys Beyond the Ledger', 'hh-ext-profiles-heading')}
        <div class="hh-ext-two-col">
          ${profiles
            .map(
              (p, i) => `
              <article class="hh-ext-profile-card ${i === 1 ? 'is-alt' : ''}">
                <div class="hh-ext-profile-top">
                  ${p.badge ? `<span class="hh-ext-role-pill">${escHtml(p.badge)}</span>` : ''}
                  <h3>${escHtml(p.name || '')}</h3>
                  ${p.origin ? `<div class="hh-ext-profile-sub">${escHtml(p.origin)}</div>` : ''}
                </div>
                <div class="hh-ext-debate-prose">
                  ${(p.paragraphs || []).map((para) => `<p>${escHtml(para)}</p>`).join('')}
                </div>
                ${p.aftermathTag ? `<div class="hh-ext-profile-foot"><strong>${escHtml(p.aftermathLabel || data.aftermathLabel || 'After 1783')}:</strong> ${escHtml(p.aftermathTag)}</div>` : ''}
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  return html;
}

function renderObjectBiographyHTML(data) {
  const profile = data.objectProfile;
  const objImg = data.objectImage && data.objectImage.src ? data.objectImage : null;
  const callouts = Array.isArray(data.anatomyCallouts) ? data.anatomyCallouts : [];
  const clash = Array.isArray(data.knowledgeClash) ? data.knowledgeClash : [];
  let html = '';

  if (profile || objImg || callouts.length > 0) {
    const objCounterLabel = data.anatomyCounterLabel || 'Chart Clues';
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-obj-heading">
        ${renderSectionHead('02', data.anatomyEyebrow || 'Anatomy of an Artefact', data.anatomyHeading || 'Four Ways to Read This Historical Object', 'hh-ext-obj-heading')}
        ${
          profile
            ? `<div class="hh-ext-obj-strip">
                ${profile.museumRef ? `<span><strong>Archive:</strong> ${escHtml(profile.museumRef)}</span>` : ''}
                ${profile.date ? `<span><strong>Date:</strong> ${escHtml(profile.date)}</span>` : ''}
                ${profile.medium ? `<span><strong>Medium:</strong> ${escHtml(profile.medium)}</span>` : ''}
                ${profile.provenanceTrail ? `<span><strong>Journey:</strong> ${escHtml(profile.provenanceTrail)}</span>` : ''}
              </div>`
            : ''
        }
        ${
          callouts.length > 0
            ? `<div class="hh-w2-tray-bar">
                <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.anatomyHelperNote || 'Click each chart hotspot below to uncover how Tupaia’s Pacific chart actually works.')}</p>
                <span class="hh-w2-counter" data-w1-obj-counter="1" data-w1-obj-counter-label="${escHtml(objCounterLabel)}">${escHtml(objCounterLabel)}: 0 / ${callouts.length}</span>
              </div>`
            : ''
        }
        ${
          objImg
            ? `<figure class="hh-ext-obj-plate">
                <div class="hh-ext-obj-stage">
                  <img
                    class="hh-ext-obj-img"
                    src="${escHtml(getAssetUrl(objImg.src))}"
                    alt="${escHtml(objImg.alt || data.title || 'Historical artefact')}"
                    ${objImg.width ? `width="${Number(objImg.width)}"` : ''}
                    ${objImg.height ? `height="${Number(objImg.height)}"` : ''}
                    decoding="async"
                  />
                  ${callouts
                    .map((c, idx) => {
                      if (typeof c.pinX !== 'number' || typeof c.pinY !== 'number') return '';
                      const pinText = c.pinLabel || String(idx + 1).padStart(2, '0');
                      const pinAria = `${c.code || `Clue ${idx + 1}`}: ${c.label || ''}`;
                      return `<button
                        type="button"
                        class="hh-ext-obj-pin"
                        data-w1-obj-pin="${idx}"
                        style="left:${c.pinX}%;top:${c.pinY}%;"
                        aria-label="${escHtml(pinAria)}"
                        aria-pressed="false"
                        title="${escHtml(pinAria)}"
                      ><span class="hh-ext-obj-pin-num">${escHtml(pinText)}</span></button>`;
                    })
                    .join('')}
                </div>
                ${objImg.caption ? `<figcaption class="hh-ext-obj-caption">${escHtml(objImg.caption)}</figcaption>` : ''}
              </figure>`
            : ''
        }
        <div class="hh-ext-quad-grid">
          ${callouts
            .map(
              (c, idx) => `
              <button type="button" class="hh-ext-quad-card hh-w1-tap-card" data-w1-obj-card="${idx}" aria-pressed="false">
                <div class="hh-ext-quad-head">
                  <span class="hh-ext-quad-code">${escHtml(c.code || `Feature ${idx + 1}`)}</span>
                  <span class="hh-w1-tap-pill">Tap to inspect</span>
                  <h3>${escHtml(c.label || '')}</h3>
                </div>
                <p class="hh-w1-card-detail" hidden>${escHtml(c.detail || '')}</p>
              </button>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  if (clash.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-clash-heading">
        ${renderSectionHead('03', data.clashEyebrow || 'Two Knowledge Systems on One Sheet', data.clashHeading || 'How Two Navigators Read the Same Ocean Differently', 'hh-ext-clash-heading')}
        <div class="hh-ext-two-col">
          ${clash
            .map(
              (side, idx) => `
              <article class="hh-ext-debate-card ${idx === 1 ? 'is-challenge' : 'is-traditional'}">
                <div class="hh-ext-debate-card-top">
                  ${side.roleLabel ? `<span class="hh-ext-role-pill">${escHtml(side.roleLabel)}</span>` : ''}
                  <h3>${escHtml(side.heading || '')}</h3>
                </div>
                <div class="hh-ext-debate-prose">
                  ${(side.paragraphs || []).map((p) => `<p>${escHtml(p)}</p>`).join('')}
                </div>
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  return html;
}

function renderGlobalLocalBridgeHTML(data) {
  const nodes = Array.isArray(data.supplyChainNodes) ? data.supplyChainNodes : [];
  const scale = data.scaleComparison;
  const local = data.localTrace;
  let html = '';

  if (nodes.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-pipeline-heading">
        ${renderSectionHead('02', data.pipelineEyebrow || 'Global-to-Local Pipeline', data.pipelineHeading || 'From World Forests to Hampshire Steam Power', 'hh-ext-pipeline-heading')}
        <div class="hh-w2-tray-bar">
          <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.pipelineHelperNote || 'Trace each stage below to uncover how empire timber powered Portsmouth’s 45 machines.')}</p>
          <span class="hh-w2-counter" data-w1-stage-counter="1">Stages Traced: 0 / ${nodes.length}</span>
        </div>
        <div class="hh-ext-pipeline-grid">
          ${nodes
            .map(
              (n, i) => `
              <article class="hh-ext-pipeline-node" data-w1-stage-wrap="${i}">
                <div class="hh-ext-pipeline-step">${escHtml(n.step || `Stage ${i + 1}`)} &bull; ${escHtml(n.location || '')}</div>
                <h3>${escHtml(n.title || '')}</h3>
                <p>${escHtml(n.detail || '')}</p>
                ${
                  n.globalLink
                    ? `<button type="button" class="hh-w1-reveal-btn" data-w1-stage="${i}" aria-expanded="false">
                        <i class="fa-solid fa-route" aria-hidden="true"></i> Trace Global Link
                      </button>
                      <div class="hh-ext-pipeline-link" hidden><strong>Global link:</strong> ${escHtml(n.globalLink)}</div>`
                    : ''
                }
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  if (scale || local) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-scale-heading">
        ${renderSectionHead('03', scale?.eyebrow || 'Industrial Scale & Local Evidence', scale?.heading || '100 Years Before Henry Ford', 'hh-ext-scale-heading')}
        <div class="hh-ext-two-col">
          ${
            scale
              ? `<article class="hh-ext-scale-card" data-w1-scale-box="1">
                  <div class="hh-w1-scale-controls" role="group" aria-label="Compare before and after evidence">
                    <button type="button" class="hh-w1-scale-btn is-active" data-w1-scale-mode="before">${escHtml(scale.beforeBtnLabel || scale.beforeLabel || '1803 Hand-Carving')}</button>
                    <button type="button" class="hh-w1-scale-btn" data-w1-scale-mode="after">${escHtml(scale.afterBtnLabel || scale.afterLabel || '1808 Steam Mills')}</button>
                    <button type="button" class="hh-w1-scale-btn" data-w1-scale-mode="both">Compare Both</button>
                  </div>
                  <div class="hh-ext-scale-pair">
                    <div class="hh-ext-scale-col" data-w1-scale-panel="before">
                      <span class="hh-ext-scale-label">${escHtml(scale.beforeLabel || 'Before')}</span>
                      <div class="hh-ext-scale-num">${escHtml(scale.beforeStat || '')}</div>
                      <p>${escHtml(scale.beforeNote || '')}</p>
                    </div>
                    <div class="hh-ext-scale-col is-after" data-w1-scale-panel="after" hidden>
                      <span class="hh-ext-scale-label">${escHtml(scale.afterLabel || 'After')}</span>
                      <div class="hh-ext-scale-num">${escHtml(scale.afterStat || '')}</div>
                      <p>${escHtml(scale.afterNote || '')}</p>
                    </div>
                  </div>
                  ${scale.takeaway ? `<p class="hh-ext-scale-takeaway" data-w1-scale-takeaway="1" hidden>${escHtml(scale.takeaway)}</p>` : ''}
                </article>`
              : ''
          }
          ${
            local
              ? `<article class="hh-ext-local-card">
                  <span class="hh-ext-role-pill">Surviving Landmark</span>
                  <h3>${escHtml(local.siteName || '')}</h3>
                  ${local.location ? `<div class="hh-ext-profile-sub">${escHtml(local.location)}</div>` : ''}
                  <p>${escHtml(local.whatSurvives || '')}</p>
                  ${local.archiveNote ? `<div class="hh-ext-clue-rights">${escHtml(local.archiveNote)}</div>` : ''}
                </article>`
              : ''
          }
        </div>
      </section>
    `;
  }

  return html;
}

function renderForensicCasefileHTML(data) {
  const exhibits = Array.isArray(data.evidenceExhibits) ? data.evidenceExhibits : [];
  const debrief = data.forensicDebrief;
  let html = '';

  if (exhibits.length > 0) {
    const exhibitBtnText = data.exhibitRevealLabel || 'Run CID Test';
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-forensic-heading">
        ${renderSectionHead('02', data.exhibitsEyebrow || 'Scotland Yard Evidence Desk', data.exhibitsHeading || 'Testing Three Contested 1888 Exhibits', 'hh-ext-forensic-heading')}
        <div class="hh-w2-tray-bar">
          <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.exhibitsHelperNote || 'Read the chain of custody, then run the CID test on each 1888 exhibit.')}</p>
          <span class="hh-w2-counter" data-w1-exhibit-counter="1">Exhibits Tested: 0 / ${exhibits.length}</span>
        </div>
        <div class="hh-ext-three-col">
          ${exhibits
            .map(
              (ex, i) => `
              <article class="hh-ext-exhibit-card" data-w1-exhibit-wrap="${i}">
                <div class="hh-ext-exhibit-top">
                  <span class="hh-ext-clue-badge">${escHtml(ex.code || `Exhibit ${i + 1}`)}</span>
                  ${ex.date ? `<span class="hh-ext-clue-date">${escHtml(ex.date)}</span>` : ''}
                </div>
                <h3>${escHtml(ex.title || '')}</h3>
                ${ex.quoteOrExtract ? `<blockquote class="hh-ext-clue-quote">${escHtml(ex.quoteOrExtract)}</blockquote>` : ''}
                <div class="hh-ext-exhibit-rows">
                  ${ex.custodyCheck ? `<p><strong>${escHtml(ex.custodyLabel || data.custodyLabel || 'Chain of custody')}:</strong> ${escHtml(ex.custodyCheck)}</p>` : ''}
                </div>
                <button type="button" class="hh-w1-reveal-btn" data-w1-exhibit-test="${i}" aria-expanded="false">
                  <i class="fa-solid fa-microscope" aria-hidden="true"></i> ${escHtml(exhibitBtnText)}
                </button>
                <div class="hh-w1-reveal-panel" hidden>
                  ${ex.forensicClue ? `<p style="margin:0 0 6px 0;"><strong>${escHtml(ex.forensicCheckLabel || data.forensicCheckLabel || 'Forensic test')}:</strong> ${escHtml(ex.forensicClue)}</p>` : ''}
                  ${ex.verdictTag ? `<div class="hh-ext-exhibit-verdict">${escHtml(ex.verdictTag)}</div>` : ''}
                </div>
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  if (debrief) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-debrief-heading">
        ${renderSectionHead('03', debrief.eyebrow || 'Archival Verdict', debrief.heading || 'Why 1888 Detectives Hit a Brick Wall', 'hh-ext-debrief-heading')}
        <article class="hh-ext-debate-card is-synthesis">
          <div class="hh-ext-debate-prose">
            ${(debrief.paragraphs || []).map((p) => `<p>${escHtml(p)}</p>`).join('')}
          </div>
        </article>
      </section>
    `;
  }

  return html;
}

function renderScholarshipStretchHTML(data) {
  const ladder = Array.isArray(data.spectrumLadder) ? data.spectrumLadder : [];
  const quickClassify = Array.isArray(data.quickClassify) ? data.quickClassify : [];
  const scholars = Array.isArray(data.historianPerspectives) ? data.historianPerspectives : [];
  let html = '';

  if (ladder.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-ladder-heading">
        ${renderSectionHead('02', data.ladderEyebrow || 'University Analytical Framework', data.ladderHeading || 'The Four-Tier Spectrum of Dissent Under Dictatorship', 'hh-ext-ladder-heading')}
        <div class="hh-ext-ladder-grid">
          ${ladder
            .map(
              (tier, idx) => `
              <article class="hh-ext-ladder-step tier-${idx + 1}">
                <div class="hh-ext-ladder-top">
                  <span class="hh-ext-ladder-num">${escHtml(tier.tierBadge || `Tier ${tier.tierNum || idx + 1}`)}</span>
                  ${tier.germanTerm ? `<span class="hh-ext-ladder-term">${escHtml(tier.germanTerm)}</span>` : ''}
                </div>
                <h3>${escHtml(tier.label || '')}</h3>
                <p class="hh-ext-ladder-def">${escHtml(tier.definition || '')}</p>
                ${tier.examples ? `<div class="hh-ext-ladder-ex"><strong>${escHtml(tier.examplesLabel || data.examplesLabel || 'Examples')}:</strong> ${escHtml(tier.examples)}</div>` : ''}
              </article>
            `,
            )
            .join('')}
        </div>
        ${
          quickClassify.length > 0
            ? `<div class="hh-w1-sorter-box">
                <div class="hh-w2-tray-bar">
                  <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.classifyHelperNote || 'Test Peukert’s framework: click Tier 1–4 for each real 1933–1939 case.')}</p>
                  <span class="hh-w2-counter" data-w1-sort-counter="1">Cases Classified: 0 / ${quickClassify.length}</span>
                </div>
                <div class="hh-w1-sorter-grid">
                  ${quickClassify
                    .map(
                      (item, i) => `
                      <div class="hh-w1-sorter-card" data-w1-sort-card="${i}">
                        <p class="hh-w1-sorter-scenario">${escHtml(item.scenario || '')}</p>
                        <div class="hh-w1-tier-row" role="group" aria-label="Choose tier for case ${i + 1}">
                          ${[1, 2, 3, 4]
                            .map(
                              (t) =>
                                `<button type="button" class="hh-w1-tier-btn" data-w1-tier-item="${i}" data-w1-tier-val="${t}" aria-pressed="false">${escHtml(data.tierBtnPrefix || 'Tier')} ${t}</button>`,
                            )
                            .join('')}
                        </div>
                        <div class="hh-w1-sort-feedback" hidden></div>
                      </div>
                    `,
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }
      </section>
    `;
  }

  if (scholars.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-scholars-heading">
        ${renderSectionHead('03', data.scholarsEyebrow || 'Grade 8/9 Historiography', data.scholarsHeading || 'How Leading Historians Disagree', 'hh-ext-scholars-heading')}
        <div class="hh-ext-two-col">
          ${scholars
            .map(
              (sc, i) => `
              <article class="hh-ext-debate-card ${i === 1 ? 'is-challenge' : 'is-traditional'}">
                <div class="hh-ext-debate-card-top">
                  ${sc.stanceLabel ? `<span class="hh-ext-role-pill">${escHtml(sc.stanceLabel)}</span>` : ''}
                  <h3>${escHtml(sc.scholar || '')}</h3>
                  ${sc.workAndYear ? `<div class="hh-ext-profile-sub">${escHtml(sc.workAndYear)}</div>` : ''}
                </div>
                <div class="hh-ext-debate-prose">
                  <p>${escHtml(sc.argument || '')}</p>
                </div>
                ${sc.critiqueNote ? `<p class="hh-ext-clue-analysis" style="margin-top:8px;"><strong>${escHtml(sc.critiqueLabel || data.critiqueLabel || 'Paper 3 Q3(d) edge')}:</strong> ${escHtml(sc.critiqueNote)}</p>` : ''}
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  return html;
}

function renderDiplomaticCrossroadsHTML(data) {
  const matrix = Array.isArray(data.commitmentMatrix) ? data.commitmentMatrix : [];
  const ctx = data.crossroadsContext;
  let html = '';

  if (matrix.length > 0) {
    const catchBtnLabel = data.catchRevealLabel || 'Expose Diplomatic Catch';
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-matrix-heading">
        ${renderSectionHead('02', data.matrixEyebrow || 'Side-by-Side Clause Audit', data.matrixHeading || 'Three Wartime Commitments on One Strip of Land', 'hh-ext-matrix-heading')}
        <div class="hh-w2-tray-bar">
          <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.matrixHelperNote || 'Read what each pledge seemed to say, then expose its hidden diplomatic catch.')}</p>
          <span class="hh-w2-counter" data-w1-catch-counter="1">Clauses Audited: 0 / ${matrix.length}</span>
        </div>
        <div class="hh-ext-three-col">
          ${matrix
            .map(
              (m, i) => `
              <article class="hh-ext-exhibit-card" data-w1-catch-wrap="${i}">
                <div class="hh-ext-exhibit-top">
                  <span class="hh-ext-clue-badge">${escHtml(m.date || '')}</span>
                  ${m.recipient ? `<span class="hh-ext-clue-origin">${escHtml(m.recipient)}</span>` : ''}
                </div>
                <h3>${escHtml(m.document || '')}</h3>
                ${m.exactQuote ? `<blockquote class="hh-ext-clue-quote">${escHtml(m.exactQuote)}</blockquote>` : ''}
                <div class="hh-ext-exhibit-rows">
                  ${m.promiseSummary ? `<p><strong>${escHtml(m.promiseLabel || data.promiseLabel || 'What it appeared to promise')}:</strong> ${escHtml(m.promiseSummary)}</p>` : ''}
                </div>
                ${
                  m.catchOrAmbiguity
                    ? `<button type="button" class="hh-w1-reveal-btn" data-w1-catch-toggle="${i}" aria-expanded="false">
                        <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i> ${escHtml(catchBtnLabel)}
                      </button>
                      <div class="hh-w1-reveal-panel is-amber" hidden>
                        <strong>${escHtml(m.catchLabel || data.catchLabel || 'The diplomatic catch')}:</strong> ${escHtml(m.catchOrAmbiguity)}
                      </div>`
                    : ''
                }
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  if (ctx) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-cross-heading">
        ${renderSectionHead('03', ctx.eyebrow || 'Whitehall’s 1922 Trap', ctx.heading || 'Wartime Improvisation or Contradictory Imperialism?', 'hh-ext-cross-heading')}
        <article class="hh-ext-debate-card is-synthesis">
          <div class="hh-ext-debate-prose">
            ${(ctx.paragraphs || []).map((p) => `<p>${escHtml(p)}</p>`).join('')}
          </div>
        </article>
      </section>
    `;
  }

  return html;
}

function renderCipherDecodeHTML(data) {
  const puzzle = data.cipherPuzzle;
  const options = Array.isArray(data.cabinetOptions) ? data.cabinetOptions : [];
  let html = '';

  if (puzzle) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-cipher-heading">
        ${renderSectionHead('02', puzzle.eyebrow || 'Walsingham’s Codebreaking Desk', puzzle.heading || 'Crack the 1586 Beer-Barrel Cipher', 'hh-ext-cipher-heading')}
        <div class="hh-ext-cipher-box">
          ${puzzle.contextNote ? `<p class="hh-ext-cipher-intro">${escHtml(puzzle.contextNote)}</p>` : ''}
          <div class="hh-ext-cipher-key">
            ${(puzzle.keyChips || [])
              .map(
                (k) =>
                  `<span class="hh-ext-cipher-chip"><span class="hh-ext-cipher-sym">${escHtml(k.symbol)}</span> = <strong>${escHtml(k.letter)}</strong></span>`,
              )
              .join('')}
          </div>
          <div class="hh-ext-cipher-code">
            <span class="hh-ext-cipher-label">Intercepted Cipher Snippet:</span>
            <code>${escHtml(puzzle.encodedSnippet || '')}</code>
          </div>
          <div class="hh-ext-cipher-reveal-row">
            <button type="button" class="hh-ext-stem-chip" data-ext-cipher-toggle="1" aria-expanded="false">
              <i class="fa-solid fa-key" aria-hidden="true"></i> Reveal Decoded Phrase
            </button>
            <div class="hh-ext-cipher-answer" hidden>
              <strong>Decoded:</strong> &ldquo;${escHtml(puzzle.decodedPlaintext || '')}&rdquo;
              ${puzzle.phelippesNote ? `<div class="hh-ext-cipher-note">${escHtml(puzzle.phelippesNote)}</div>` : ''}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (options.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-cabinet-heading">
        ${renderSectionHead('03', data.cabinetEyebrow || 'Privy Council Crossroads (1586–1587)', data.cabinetHeading || 'Four Impossible Choices on Elizabeth I’s Desk', 'hh-ext-cabinet-heading')}
        <div class="hh-w2-tray-bar">
          <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.cabinetHelperNote || 'Read the upside of each course of action, then click to weigh its fatal risk.')}</p>
          <span class="hh-w2-counter" data-w1-cabinet-counter="1">Options Weighed: 0 / ${options.length}</span>
        </div>
        <div class="hh-ext-quad-grid">
          ${options
            .map(
              (opt, idx) => `
              <article class="hh-ext-quad-card" data-w1-cabinet-wrap="${idx}">
                <div class="hh-ext-quad-head">
                  <span class="hh-ext-quad-code">Option ${idx + 1}</span>
                  <h3>${escHtml(opt.optionLabel || '')}</h3>
                </div>
                <p><strong>Upside:</strong> ${escHtml(opt.upside || '')}</p>
                ${
                  opt.fatalRisk
                    ? `<button type="button" class="hh-w1-reveal-btn" data-w1-cabinet-opt="${idx}" aria-expanded="false">
                        <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Weigh Fatal Risk
                      </button>
                      <div class="hh-w1-reveal-panel is-amber" hidden>
                        <strong>Fatal risk:</strong> ${escHtml(opt.fatalRisk)}
                      </div>`
                    : ''
                }
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  return html;
}

function renderKs2DetectiveHTML(data, slug) {
  const cards = Array.isArray(data.clueCards) ? data.clueCards : [];
  const checklist = data.tickChecklist;
  const savedChecks = readLocalChecklistState(slug);
  let html = '';

  if (cards.length > 0) {
    const ks2CounterLabel = data.cluesCounterLabel || 'Treasures Checked';
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-ks2-clues-heading">
        ${renderSectionHead('02', data.cluesEyebrow || 'Treasure Clues From Mound 1', data.cluesHeading || 'Four Real Objects Found Inside the Ghost Ship', 'hh-ext-ks2-clues-heading')}
        <div class="hh-w2-tray-bar">
          <p class="hh-w2-helper-note" style="margin:0;">${escHtml(data.cluesHelperNote || 'Tap each treasure card to open the History Detective clue inside!')}</p>
          <span class="hh-w2-counter is-ks2" data-w1-ks2-counter="1" data-w1-ks2-counter-label="${escHtml(ks2CounterLabel)}">${escHtml(ks2CounterLabel)}: 0 / ${cards.length}</span>
        </div>
        <div class="hh-ext-quad-grid">
          ${cards
            .map(
              (c, i) => `
              <button type="button" class="hh-ext-quad-card is-ks2-clue hh-w1-tap-card is-ks2" data-w1-ks2-clue="${i}" aria-pressed="false">
                <div class="hh-ext-quad-head">
                  <span class="hh-ext-quad-code">${escHtml(c.clueNum || `Clue ${i + 1}`)}</span>
                  <span class="hh-w2-stamp-pill">${escHtml(data.clueTapPill || 'Tap for clue')}</span>
                  ${c.originTag ? `<span class="hh-ext-clue-origin">${escHtml(c.originTag)}</span>` : ''}
                  <h3>${escHtml(c.title || '')}</h3>
                </div>
                <p>${escHtml(c.whatWasFound || '')}</p>
                ${c.detectiveHint ? `<p class="hh-ext-ks2-hint" hidden><strong>Detective clue:</strong> ${escHtml(c.detectiveHint)}</p>` : ''}
              </button>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  if (checklist && Array.isArray(checklist.items) && checklist.items.length > 0) {
    html += `
      <section class="hh-ext-section" aria-labelledby="hh-ext-ks2-check-heading">
        ${renderSectionHead('03', checklist.eyebrow || 'Crack the Mystery', checklist.heading || 'Tick the Clues That Point to King Raedwald', 'hh-ext-ks2-check-heading')}
        <div class="hh-ext-checklist-box">
          ${checklist.items
            .map((item, idx) => {
              const checked = savedChecks[idx] ? 'checked' : '';
              return `
                <label class="hh-ext-check-row">
                  <input type="checkbox" data-ext-check-idx="${idx}" ${checked} />
                  <span>${escHtml(item)}</span>
                </label>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  return html;
}

function renderFormatBodyDialogHTML(data, slug) {
  const fmt = resolveFormat(data);
  if (WAVE2_FORMATS.has(fmt)) {
    return renderWave2BodyDialogHTML(data, slug, { escHtml, renderSectionHead });
  }
  switch (fmt) {
    case 'archival_ledger':
      return renderArchivalLedgerHTML(data);
    case 'object_biography':
      return renderObjectBiographyHTML(data);
    case 'global_local_bridge':
      return renderGlobalLocalBridgeHTML(data);
    case 'forensic_casefile':
      return renderForensicCasefileHTML(data);
    case 'scholarship_stretch':
      return renderScholarshipStretchHTML(data);
    case 'diplomatic_crossroads':
      return renderDiplomaticCrossroadsHTML(data);
    case 'cipher_decode':
      return renderCipherDecodeHTML(data);
    case 'ks2_detective':
      return renderKs2DetectiveHTML(data, slug);
    case 'historiography_debate':
    default:
      return `${renderDebateSectionsHTML(data.debateSections, data)}${renderPrimaryCluesHTML(data.primaryClues, '03', data.cluesEyebrow || 'Archival Detective Work', data.cluesHeading || 'Three Verified Primary Clues', data.cluesHelperNote || 'Click each archival clue below to run the Detective Check against the record.')}`;
  }
}

function renderVerdictSectionHTML(verdict, slug, data) {
  if (!verdict || !verdict.question) return '';
  const isKs2 = isKs2ExtensionEntry(data) || resolveFormat(data) === 'ks2_detective';
  const stems = Array.isArray(verdict.starterStems) ? verdict.starterStems : [];
  const savedDraft = readLocalVerdictDraft(slug);
  const inputId = `hh-ext-verdict-notes-${escHtml(slug)}`;
  const hintId = `hh-ext-verdict-hint-${escHtml(slug)}`;
  const weakClaim = verdict.weakClaimToUpgrade || '';

  return `
    <section class="hh-ext-section hh-ext-verdict-card${isKs2 ? ' is-ks2-verdict' : ''}" aria-labelledby="hh-ext-verdict-heading">
      ${renderSectionHead(
        '04',
        verdict.eyebrow || (isKs2 ? 'Your Detective Conclusion' : 'Think Like a Historian'),
        verdict.heading || (isKs2 ? 'What Is Your Verdict?' : "Your Historian's Verdict"),
        'hh-ext-verdict-heading',
      )}
      ${
        weakClaim
          ? `<div class="hh-ext-weak-claim"><strong>Weak binary claim to upgrade:</strong> &ldquo;${escHtml(weakClaim)}&rdquo;</div>`
          : ''
      }
      <p class="hh-ext-verdict-question">${escHtml(verdict.question)}</p>
      ${
        stems.length > 0
          ? `<div class="hh-ext-stems-wrap">
              <div class="hh-ext-stems-label">${isKs2 ? 'Helpful sentence starters (tap one to try it):' : 'Optional starter stems (tap one to try it out):'}</div>
              <div class="hh-ext-stems-list">
                ${stems
                  .map(
                    (stem) =>
                      `<button type="button" class="hh-ext-stem-chip" data-ext-stem="${escHtml(stem)}">${escHtml(stem)}</button>`,
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
      <div class="hh-ext-verdict-pad">
        <label for="${inputId}" class="hh-ext-verdict-label">${isKs2 ? 'Write 1–2 sentences (optional)' : 'Your short reflection (optional)'}</label>
        <p id="${hintId}" class="hh-ext-verdict-hint">Saved only on this device so you can keep your thoughts straight — not submitted or marked.</p>
        <textarea
          id="${inputId}"
          class="hh-ext-verdict-textarea"
          rows="3"
          aria-describedby="${hintId}"
          placeholder="${isKs2 ? 'Write your detective answer here...' : 'Jot 2–3 sentences explaining where you stand on the evidence...'}"
        >${escHtml(savedDraft)}</textarea>
      </div>
    </section>
  `;
}

function renderCuriositySectionHTML(items = [], isKs2 = false) {
  if (!Array.isArray(items) || items.length === 0) return '';
  return `
    <section class="hh-ext-section hh-ext-curiosity-section" aria-labelledby="hh-ext-curiosity-heading">
      ${renderSectionHead('05', isKs2 ? 'Explore More' : 'Keep Investigating', isKs2 ? 'Real Museums & Treasures to Spot' : 'Further Curiosity', 'hh-ext-curiosity-heading')}
      <ul class="hh-ext-curiosity-list">
        ${items
          .map((item) => {
            const safeUrl = sanitizeHttpUrl(item.url);
            return `
              <li class="hh-ext-curiosity-item">
                <div class="hh-ext-curiosity-main">
                  <strong>${escHtml(item.title || '')}</strong>
                  ${item.archiveOrMuseum ? `<span class="hh-ext-curiosity-place"> &bull; ${escHtml(item.archiveOrMuseum)}</span>` : ''}
                  ${item.note ? `<p>${escHtml(item.note)}</p>` : ''}
                </div>
                ${
                  safeUrl
                    ? `<a class="hh-ext-curiosity-link" href="${escHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">
                        <span>Visit Archive</span>
                        <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                      </a>`
                    : ''
                }
              </li>
            `;
          })
          .join('')}
      </ul>
    </section>
  `;
}

export function renderExtensionSheetDialogHTML(data) {
  const slug = escHtml(data.slug || '');
  const mins = Number(data.readingMinutes) || 5;
  const isKs2 = isKs2ExtensionEntry(data) || isKs2Format(resolveFormat(data));
  const ksFooter = resolveKeyStageFooterLabel(data);
  const kicker = resolveKickerLabel(data);
  const hookLabel = data.hookLabel || (isKs2 ? '01 • The Detective Mystery' : '01 • The Mystery Hook');
  const section04Html = data.stancePrompt
    ? renderStancePromptDialogHTML(data.stancePrompt, data.slug || '', isKs2, { escHtml, renderSectionHead })
    : renderVerdictSectionHTML(data.verdictPrompt, data.slug || '', data);
  const rawPdfUrl = String(data.pdfUrl || '').trim();
  const safePdfHref =
    rawPdfUrl && (/^\/pdfs\//i.test(rawPdfUrl) || /^https?:\/\//i.test(rawPdfUrl))
      ? escHtml(getAssetUrl(rawPdfUrl))
      : '';
  const pdfDownloadBtnHtml = safePdfHref
    ? `<a class="hh-ext-btn-print" href="${safePdfHref}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;">
            <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
            <span>${escHtml(data.pdfLabel || 'Download PDF Pack')}</span>
          </a>`
    : '';

  return `
    <div class="hh-ext-dialog-shell${isKs2 ? ' is-ks2-shell' : ''}">
      <header class="hh-ext-topbar">
        <div class="hh-ext-topbar-meta">
          <span class="hh-ext-brand-tag">HistoryStep</span>
          ${data.badge ? `<span class="hh-ext-badge">${escHtml(data.badge)}</span>` : ''}
          <span class="hh-ext-time-pill"><i class="fa-regular fa-clock" aria-hidden="true"></i> ${mins}-min read</span>
        </div>
        <div class="hh-ext-topbar-actions">
          <button type="button" class="hh-ext-btn-share" data-ext-share="1" title="Copy direct link to this extension sheet" aria-label="Share direct link to this extension sheet">
            <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
            <span>Share</span>
          </button>
          ${pdfDownloadBtnHtml}
          <button type="button" class="hh-ext-btn-print" data-ext-print="${slug}">
            <i class="fa-solid fa-print" aria-hidden="true"></i>
            <span>Print A4 Sheet</span>
          </button>
          <button type="button" class="hh-ext-btn-close" data-ext-close="1" autofocus>
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            <span>Back to Lesson</span>
          </button>
        </div>
      </header>

      <article class="hh-ext-article">
        <div class="hh-ext-hero">
          <div class="hh-ext-kicker-pill"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> ${escHtml(kicker)}</div>
          <h1 id="hh-ext-dialog-title" class="hh-ext-main-title">${escHtml(data.title || '')}</h1>
          ${data.subtitle ? `<p class="hh-ext-main-subtitle">${escHtml(data.subtitle)}</p>` : ''}
        </div>

        ${
          data.mysteryHook
            ? `<section class="hh-ext-hook-card" aria-label="Opening Hook">
                <div class="hh-ext-hook-label">${escHtml(hookLabel)}</div>
                <p class="hh-ext-hook-text">${escHtml(data.mysteryHook)}</p>
              </section>`
            : ''
        }

        ${renderFormatBodyDialogHTML(data, data.slug || '')}
        ${section04Html}
        ${renderCuriositySectionHTML(data.furtherCuriosity, isKs2)}

        <footer class="hh-ext-bottom-bar">
          <div class="hh-ext-bottom-note">
            HistoryStep &bull; ${escHtml(ksFooter)}${data.provenanceNote ? ` &bull; ${escHtml(data.provenanceNote)}` : ''}
          </div>
          <div class="hh-ext-bottom-actions">
            ${pdfDownloadBtnHtml}
            <button type="button" class="hh-ext-btn-print" data-ext-print="${slug}">
              <i class="fa-solid fa-print" aria-hidden="true"></i>
              <span>Print A4 Sheet</span>
            </button>
            <button type="button" class="hh-ext-btn-close" data-ext-close="1">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
              <span>Back to Lesson</span>
            </button>
          </div>
        </footer>
      </article>
    </div>
  `;
}

/* =========================================================================
   MONOCHROME 1-PAGE A4 PRINT RENDERERS (ALL 9 FORMATS)
   ========================================================================= */

function renderPrintSectionBox(sec) {
  const paras = Array.isArray(sec.paragraphs)
    ? sec.paragraphs.map((p) => `<p>${escHtml(p)}</p>`).join('')
    : sec.text
      ? `<p>${escHtml(sec.text)}</p>`
      : '';
  return `
    <div class="p-box">
      <div class="p-box-head">
        ${sec.roleLabel ? `<span class="p-tag">${escHtml(sec.roleLabel)}</span>` : ''}
        <h3>${escHtml(sec.heading || '')}</h3>
      </div>
      ${paras}
    </div>
  `;
}

function renderFormatBodyPrintHTML(data) {
  const fmt = resolveFormat(data);
  if (WAVE2_FORMATS.has(fmt)) {
    return renderWave2BodyPrintHTML(data, { escHtml });
  }

  if (fmt === 'archival_ledger') {
    const ledger = data.ledgerExtract;
    const profiles = Array.isArray(data.parallelProfiles) ? data.parallelProfiles.slice(0, 2) : [];
    return `
      ${
        ledger
          ? `<section class="p-sec">
              <h2 class="sec-title">${escHtml(ledger.heading || 'Primary Register Extract')} — ${escHtml(ledger.archiveRef || '')}</h2>
              <table class="p-table">
                <thead><tr>${(ledger.columns || []).map((c) => `<th>${escHtml(c)}</th>`).join('')}</tr></thead>
                <tbody>
                  ${(ledger.rows || [])
                    .map((r) => `<tr>${r.map((cell) => `<td>${escHtml(cell)}</td>`).join('')}</tr>`)
                    .join('')}
                </tbody>
              </table>
              ${ledger.caption ? `<p class="p-caption">${escHtml(ledger.caption)}</p>` : ''}
            </section>`
          : ''
      }
      ${
        profiles.length > 0
          ? `<section class="p-sec">
              <h2 class="sec-title">${escHtml(data.profilesHeading || 'Two Parallel Journeys Beyond the Ledger')}</h2>
              <div class="grid-2">
                ${profiles
                  .map(
                    (p) => `
                    <article class="p-box">
                      <div class="p-box-head">
                        ${p.badge ? `<span class="p-tag">${escHtml(p.badge)}</span>` : ''}
                        <h3>${escHtml(p.name || '')}</h3>
                        ${p.origin ? `<div class="p-sub">${escHtml(p.origin)}</div>` : ''}
                      </div>
                      ${(p.paragraphs || []).map((para) => `<p>${escHtml(para)}</p>`).join('')}
                      ${p.aftermathTag ? `<p class="p-foot-note"><strong>${escHtml(p.aftermathLabel || data.aftermathLabel || 'After 1783')}:</strong> ${escHtml(p.aftermathTag)}</p>` : ''}
                    </article>
                  `,
                  )
                  .join('')}
              </div>
            </section>`
          : ''
      }
    `;
  }

  if (fmt === 'object_biography') {
    const profile = data.objectProfile;
    const objImg = data.objectImage && data.objectImage.src ? data.objectImage : null;
    const callouts = Array.isArray(data.anatomyCallouts) ? data.anatomyCallouts.slice(0, 4) : [];
    const clash = Array.isArray(data.knowledgeClash) ? data.knowledgeClash.slice(0, 2) : [];
    const imgRatio =
      objImg && Number(objImg.width) > 0 && Number(objImg.height) > 0
        ? `${Number(objImg.width)} / ${Number(objImg.height)}`
        : '1280 / 860';
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.anatomyHeading || 'Anatomy of the Artefact')}</h2>
        ${
          profile
            ? `<div class="p-meta-strip">
                <span><strong>Archive:</strong> ${escHtml(profile.museumRef || '')}</span>
                <span><strong>Date:</strong> ${escHtml(profile.date || '')}</span>
                <span><strong>Medium:</strong> ${escHtml(profile.medium || '')}</span>
              </div>`
            : ''
        }
        ${
          objImg
            ? `<div class="p-obj-split">
                <figure class="p-obj-plate">
                  <div class="p-obj-stage">
                    <img
                      class="p-obj-img"
                      src="${escHtml(resolvePrintAssetUrl(objImg.src))}"
                      alt="${escHtml(objImg.alt || data.title || 'Historical artefact')}"
                      style="aspect-ratio: ${imgRatio};"
                    />
                    ${callouts
                      .map((c, i) => {
                        if (typeof c.pinX !== 'number' || typeof c.pinY !== 'number') return '';
                        const pinText = c.pinLabel || String(i + 1).padStart(2, '0');
                        return `<span class="p-obj-pin" style="left:${c.pinX}%;top:${c.pinY}%;">${escHtml(pinText)}</span>`;
                      })
                      .join('')}
                  </div>
                  ${objImg.printCaption || objImg.caption ? `<figcaption class="p-obj-cap">${escHtml(objImg.printCaption || objImg.caption)}</figcaption>` : ''}
                </figure>
                <div class="p-obj-clues">
                  ${callouts
                    .map(
                      (c, i) => `
                      <article class="p-box p-obj-clue">
                        <div class="p-box-head">
                          <span class="p-tag">${escHtml(c.code || `Feature ${i + 1}`)}</span>
                          <h3>${escHtml(c.label || '')}</h3>
                        </div>
                        <p>${escHtml(c.detail || '')}</p>
                      </article>
                    `,
                    )
                    .join('')}
                </div>
              </div>`
            : `<div class="grid-2">
                ${callouts
                  .map(
                    (c, i) => `
                    <article class="p-box">
                      <div class="p-box-head">
                        <span class="p-tag">${escHtml(c.code || `Feature ${i + 1}`)}</span>
                        <h3>${escHtml(c.label || '')}</h3>
                      </div>
                      <p>${escHtml(c.detail || '')}</p>
                    </article>
                  `,
                  )
                  .join('')}
              </div>`
        }
      </section>
      ${
        clash.length > 0
          ? `<section class="p-sec">
              <h2 class="sec-title">${escHtml(data.clashHeading || 'Two Knowledge Systems on One Sheet')}</h2>
              <div class="grid-2">${clash.map(renderPrintSectionBox).join('')}</div>
            </section>`
          : ''
      }
    `;
  }

  if (fmt === 'global_local_bridge') {
    const nodes = Array.isArray(data.supplyChainNodes) ? data.supplyChainNodes.slice(0, 3) : [];
    const scale = data.scaleComparison;
    const local = data.localTrace;
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.pipelineHeading || 'Global-to-Local Supply Chain')}</h2>
        <div class="grid-3">
          ${nodes
            .map(
              (n, i) => `
              <article class="p-box">
                <div class="p-box-head">
                  <span class="p-tag">${escHtml(n.step || `Stage ${i + 1}`)} &bull; ${escHtml(n.location || '')}</span>
                  <h3>${escHtml(n.title || '')}</h3>
                </div>
                <p>${escHtml(n.detail || '')}</p>
                ${n.globalLink ? `<p class="p-foot-note"><strong>Link:</strong> ${escHtml(n.globalLink)}</p>` : ''}
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(scale?.heading || 'Industrial Scale & Local Evidence')}</h2>
        <div class="grid-2">
          ${
            scale
              ? `<article class="p-box">
                  <div class="p-scale-pair">
                    <div>
                      <span class="p-tag">${escHtml(scale.beforeLabel || 'Before')}</span>
                      <div class="p-scale-stat">${escHtml(scale.beforeStat || '')}</div>
                      <p>${escHtml(scale.beforeNote || '')}</p>
                    </div>
                    <div>
                      <span class="p-tag">${escHtml(scale.afterLabel || 'After')}</span>
                      <div class="p-scale-stat">${escHtml(scale.afterStat || '')}</div>
                      <p>${escHtml(scale.afterNote || '')}</p>
                    </div>
                  </div>
                  ${scale.takeaway ? `<p class="p-foot-note">${escHtml(scale.takeaway)}</p>` : ''}
                </article>`
              : ''
          }
          ${
            local
              ? `<article class="p-box">
                  <div class="p-box-head">
                    <span class="p-tag">Surviving Landmark</span>
                    <h3>${escHtml(local.siteName || '')}</h3>
                    ${local.location ? `<div class="p-sub">${escHtml(local.location)}</div>` : ''}
                  </div>
                  <p>${escHtml(local.whatSurvives || '')}</p>
                  ${local.archiveNote ? `<p class="p-caption">${escHtml(local.archiveNote)}</p>` : ''}
                </article>`
              : ''
          }
        </div>
      </section>
    `;
  }

  if (fmt === 'forensic_casefile') {
    const exhibits = Array.isArray(data.evidenceExhibits) ? data.evidenceExhibits.slice(0, 3) : [];
    const debrief = data.forensicDebrief;
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.printExhibitsHeading || data.exhibitsHeading || 'Scotland Yard Evidence Desk — Three Exhibits')}</h2>
        <div class="grid-3">
          ${exhibits
            .map(
              (ex, i) => `
              <article class="p-box p-flex-col">
                <div class="p-box-head">
                  <span class="p-tag">${escHtml(ex.code || `Exhibit ${i + 1}`)}${ex.date ? ` • ${escHtml(ex.date)}` : ''}</span>
                  <h3>${escHtml(ex.title || '')}</h3>
                </div>
                ${ex.quoteOrExtract ? `<p class="p-quote">${escHtml(ex.quoteOrExtract)}</p>` : ''}
                ${ex.custodyCheck ? `<p><strong>${escHtml(ex.custodyLabel || data.custodyLabel || 'Custody')}:</strong> ${escHtml(ex.custodyCheck)}</p>` : ''}
                ${ex.forensicClue ? `<p><strong>${escHtml(ex.printForensicLabel || data.printForensicLabel || 'Test')}:</strong> ${escHtml(ex.forensicClue)}</p>` : ''}
                ${ex.verdictTag ? `<div class="p-verdict-pill">${escHtml(ex.verdictTag)}</div>` : ''}
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
      ${
        debrief
          ? `<section class="p-sec">
              <h2 class="sec-title">${escHtml(debrief.heading || 'Forensic Summary')}</h2>
              <article class="p-box">${(debrief.paragraphs || []).map((p) => `<p>${escHtml(p)}</p>`).join('')}</article>
            </section>`
          : ''
      }
    `;
  }

  if (fmt === 'scholarship_stretch') {
    const ladder = Array.isArray(data.spectrumLadder) ? data.spectrumLadder.slice(0, 4) : [];
    const scholars = Array.isArray(data.historianPerspectives) ? data.historianPerspectives.slice(0, 2) : [];
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.ladderHeading || 'Four-Tier Spectrum of Dissent')}</h2>
        <div class="grid-4">
          ${ladder
            .map(
              (t, i) => `
              <article class="p-box">
                <div class="p-box-head">
                  <span class="p-tag">Tier ${escHtml(t.tierNum || i + 1)}${t.germanTerm ? ` • ${escHtml(t.germanTerm)}` : ''}</span>
                  <h3>${escHtml(t.label || '')}</h3>
                </div>
                <p>${escHtml(t.definition || '')}</p>
                ${t.examples ? `<p class="p-foot-note"><strong>Eg:</strong> ${escHtml(t.examples)}</p>` : ''}
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.scholarsHeading || 'Leading Historians in Debate')}</h2>
        <div class="grid-2">
          ${scholars
            .map(
              (sc) => `
              <article class="p-box">
                <div class="p-box-head">
                  ${sc.stanceLabel ? `<span class="p-tag">${escHtml(sc.stanceLabel)}</span>` : ''}
                  <h3>${escHtml(sc.scholar || '')}${sc.workAndYear ? ` (${escHtml(sc.workAndYear)})` : ''}</h3>
                </div>
                <p>${escHtml(sc.argument || '')}</p>
                ${sc.critiqueNote ? `<p class="p-foot-note"><strong>${escHtml(sc.printCritiqueLabel || data.printCritiqueLabel || 'Grade 9 edge')}:</strong> ${escHtml(sc.critiqueNote)}</p>` : ''}
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  if (fmt === 'diplomatic_crossroads') {
    const matrix = Array.isArray(data.commitmentMatrix) ? data.commitmentMatrix.slice(0, 3) : [];
    const ctx = data.crossroadsContext;
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.matrixHeading || 'Three Wartime Commitments Compared')}</h2>
        <div class="grid-3">
          ${matrix
            .map(
              (m) => `
              <article class="p-box p-flex-col">
                <div class="p-box-head">
                  <span class="p-tag">${escHtml(m.date || '')} &bull; ${escHtml(m.recipient || '')}</span>
                  <h3>${escHtml(m.document || '')}</h3>
                </div>
                ${m.exactQuote ? `<p class="p-quote">${escHtml(m.exactQuote)}</p>` : ''}
                ${m.promiseSummary ? `<p><strong>${escHtml(m.printPromiseLabel || data.printPromiseLabel || 'Promise')}:</strong> ${escHtml(m.promiseSummary)}</p>` : ''}
                ${m.catchOrAmbiguity ? `<p class="p-foot-note"><strong>${escHtml(m.printCatchLabel || data.printCatchLabel || 'Catch')}:</strong> ${escHtml(m.catchOrAmbiguity)}</p>` : ''}
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
      ${
        ctx
          ? `<section class="p-sec">
              <h2 class="sec-title">${escHtml(ctx.heading || 'Whitehall’s 1922 Crossroads')}</h2>
              <article class="p-box">${(ctx.paragraphs || []).map((p) => `<p>${escHtml(p)}</p>`).join('')}</article>
            </section>`
          : ''
      }
    `;
  }

  if (fmt === 'cipher_decode') {
    const puzzle = data.cipherPuzzle;
    const options = Array.isArray(data.cabinetOptions) ? data.cabinetOptions.slice(0, 4) : [];
    return `
      ${
        puzzle
          ? `<section class="p-sec">
              <h2 class="sec-title">${escHtml(puzzle.heading || 'Crack the 1586 Cipher')}</h2>
              <div class="p-cipher-box">
                ${puzzle.contextNote ? `<p>${escHtml(puzzle.contextNote)}</p>` : ''}
                <div class="p-cipher-key">${(puzzle.keyChips || []).map((k) => `<span><strong>${escHtml(k.symbol)}</strong>=${escHtml(k.letter)}</span>`).join(' ')}</div>
                <div class="p-cipher-code"><strong>Cipher:</strong> <code>${escHtml(puzzle.encodedSnippet || '')}</code></div>
                <div class="p-cipher-decode-line"><strong>Your decode:</strong> <span class="p-inline-rule"></span></div>
                <div class="p-cipher-foot">
                  ${puzzle.phelippesNote ? `<p class="p-caption" style="margin:0 !important;">${escHtml(puzzle.phelippesNote)}</p>` : ''}
                  ${puzzle.decodedPlaintext ? `<span class="p-upside-down">Key: ${escHtml(puzzle.decodedPlaintext)}</span>` : ''}
                </div>
              </div>
            </section>`
          : ''
      }
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.cabinetHeading || 'Privy Council Crossroads — Four Options')}</h2>
        <div class="grid-2">
          ${options
            .map(
              (opt, idx) => `
              <article class="p-box">
                <div class="p-box-head">
                  <span class="p-tag">Option ${idx + 1}</span>
                  <h3>${escHtml(opt.optionLabel || '')}</h3>
                </div>
                <p><strong>Upside:</strong> ${escHtml(opt.upside || '')}</p>
                <p><strong>Risk:</strong> ${escHtml(opt.fatalRisk || '')}</p>
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
    `;
  }

  if (fmt === 'ks2_detective') {
    const cards = Array.isArray(data.clueCards) ? data.clueCards.slice(0, 4) : [];
    const checklist = data.tickChecklist;
    return `
      <section class="p-sec">
        <h2 class="sec-title">${escHtml(data.printCluesHeading || data.cluesHeading || 'Four Real Treasures Found in Mound 1')}</h2>
        <div class="grid-2">
          ${cards
            .map(
              (c, i) => `
              <article class="p-box p-ks2-box">
                <div class="p-box-head">
                  <span class="p-tag">${escHtml(c.clueNum || `Clue ${i + 1}`)}${c.originTag ? ` • ${escHtml(c.originTag)}` : ''}</span>
                  <h3>${escHtml(c.title || '')}</h3>
                </div>
                <p>${escHtml(c.whatWasFound || '')}</p>
                ${c.detectiveHint ? `<p class="p-foot-note"><strong>Clue:</strong> ${escHtml(c.detectiveHint)}</p>` : ''}
              </article>
            `,
            )
            .join('')}
        </div>
      </section>
      ${
        checklist && Array.isArray(checklist.items)
          ? `<section class="p-sec">
              <h2 class="sec-title">${escHtml(checklist.heading || 'Detective Tick-List')}</h2>
              <div class="p-checklist-grid">
                ${checklist.items.map((item) => `<div class="p-check-item"><span class="p-checkbox">&#9744;</span> <span>${escHtml(item)}</span></div>`).join('')}
              </div>
            </section>`
          : ''
      }
    `;
  }

  // Default: historiography_debate (Henry Cort & future debate sheets)
  const sections = Array.isArray(data.debateSections) ? data.debateSections : [];
  const topPair = sections.slice(0, 2);
  const synthesis = sections[2] || null;
  const clues = Array.isArray(data.primaryClues) ? data.primaryClues.slice(0, 3) : [];
  return `
    <section class="p-sec">
      <h2 class="sec-title">${escHtml(data.printDebateHeading || 'Two Sides of the Debate')}</h2>
      ${topPair.length > 0 ? `<div class="grid-2">${topPair.map(renderPrintSectionBox).join('')}</div>` : ''}
      ${synthesis ? `<div style="margin-top:1.5mm;">${renderPrintSectionBox(synthesis)}</div>` : ''}
    </section>
    <section class="p-sec">
      <h2 class="sec-title">${escHtml(data.printCluesHeading || data.cluesHeading || 'Three Verified Primary Clues')}</h2>
      <div class="grid-3">
        ${clues
          .map(
            (c, i) => `
            <article class="p-box p-flex-col">
              <div class="p-box-head">
                <span class="p-tag">${escHtml(c.label || `Clue ${i + 1}`)}${c.date ? ` • ${escHtml(c.date)}` : ''}</span>
                <h3>${escHtml(c.title || '')}</h3>
              </div>
              <p class="p-quote">${escHtml(c.quoteOrSummary || '')}</p>
              ${c.whyItMatters ? `<p class="p-foot-note"><strong>Check:</strong> ${escHtml(c.whyItMatters)}</p>` : ''}
              ${c.sourceAttribution ? `<div class="p-caption">${escHtml(c.sourceAttribution)}</div>` : ''}
            </article>
          `,
          )
          .join('')}
      </div>
    </section>
  `;
}

export function buildExtensionPrintDocumentHTML(data, savedNote = '') {
  const stems = Array.isArray(data.verdictPrompt?.starterStems) ? data.verdictPrompt.starterStems : [];
  const curiosity = Array.isArray(data.furtherCuriosity) ? data.furtherCuriosity : [];
  const cleanNote = String(savedNote || '').trim();
  const fmt = resolveFormat(data);
  const density = String(data?.printDensity || '').trim().toLowerCase();
  const isDenseDebate = fmt === 'historiography_debate' || density === 'dense';
  const isVeryCompact = density === 'compact' || ['sidcup_tin_noses_1917', 'john_snow_two_outliers'].includes(String(data?.slug || ''));
  const isWave2Spacious = density === 'spacious' || isVeryCompact || ['montgomery_strategy_switchboard', 'darius_behistun_alibi', 'stalin_famine_red_pen', 'ks2_vindolanda_birthday_invite'].includes(String(data?.slug || ''));
  const isKs2 = isKs2ExtensionEntry(data) || isKs2Format(fmt);
  const ksFooter = resolveKeyStageFooterLabel(data);
  const kicker = resolveKickerLabel(data);
  const weakClaim = data.verdictPrompt?.weakClaimToUpgrade || '';
  const ruledLineCount = Number(data.verdictPrompt?.printLines) || (isKs2 ? 3 : 4);

  const baseFontPt = isDenseDebate ? '8.15pt' : isKs2 ? '9.6pt' : isVeryCompact ? '9.75pt' : isWave2Spacious ? '9.35pt' : '8.8pt';
  const baseLineHeight = isDenseDebate ? '1.28' : isKs2 ? '1.44' : isVeryCompact ? '1.48' : isWave2Spacious ? '1.42' : '1.36';
  const h1FontPt = isDenseDebate ? '13pt' : isKs2 ? '15.2pt' : isWave2Spacious ? '14.8pt' : '14.2pt';
  const subtitlePt = isDenseDebate ? '7.9pt' : isKs2 ? '9.2pt' : isWave2Spacious ? '8.9pt' : '8.5pt';
  const hookFontPt = isDenseDebate ? '7.9pt' : isKs2 ? '9.3pt' : isVeryCompact ? '9.4pt' : isWave2Spacious ? '9.1pt' : '8.5pt';
  const secMarginMm = isDenseDebate ? '1.8mm' : isVeryCompact ? '6mm' : isWave2Spacious ? '4.5mm' : '3.2mm';
  const boxPad = isDenseDebate ? '1.4mm 1.9mm' : isKs2 ? '2.8mm 3.2mm' : isVeryCompact ? '3.6mm 3.4mm' : isWave2Spacious ? '2.9mm 3.2mm' : '2.2mm 2.6mm';
  const boxH3Pt = isDenseDebate ? '8.2pt' : isKs2 ? '9.8pt' : isVeryCompact ? '10pt' : isWave2Spacious ? '9.5pt' : '9pt';
  const boxBodyPt = isDenseDebate ? '7.5pt' : isKs2 ? '9.2pt' : isVeryCompact ? '9.3pt' : isWave2Spacious ? '8.9pt' : '8.4pt';
  const boxBodyLh = isDenseDebate ? '1.25' : isKs2 ? '1.42' : isVeryCompact ? '1.45' : isWave2Spacious ? '1.38' : '1.34';
  const ruledHeightMm = isDenseDebate ? '5.8mm' : isKs2 ? '8.2mm' : isWave2Spacious ? '8.2mm' : '7.4mm';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escHtml(data.title || 'Extension Sheet')} — A4 Print Sheet</title>
  <style>
    @page {
      size: A4 portrait;
      margin: ${isDenseDebate ? '8mm 10mm' : '9mm 11mm'};
    }
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #000000;
      font-family: Georgia, "Times New Roman", serif;
      font-size: ${baseFontPt};
      line-height: ${baseLineHeight};
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      width: 100%;
      max-width: ${isDenseDebate ? '190mm' : '188mm'};
      margin: 0 auto;
      break-inside: avoid;
      page-break-inside: avoid;
      page-break-after: avoid;
      break-after: avoid;
    }
    .masthead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.4pt solid #000000;
      padding-bottom: ${isDenseDebate ? '1.2mm' : '1.6mm'};
      margin-bottom: ${isDenseDebate ? '1.6mm' : '2.6mm'};
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isDenseDebate ? '6.9pt' : '7.3pt'};
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .masthead-badge {
      border: 0.8pt solid #000000;
      padding: 0.5mm 2mm;
      border-radius: 1.2mm;
    }
    .title-block h1 {
      margin: 0 0 ${isDenseDebate ? '0.6mm' : '1.1mm'} 0;
      font-size: ${h1FontPt};
      line-height: 1.15;
      font-weight: 700;
    }
    .subtitle {
      margin: 0 0 ${isDenseDebate ? '1.5mm' : '2.4mm'} 0;
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${subtitlePt};
      color: #222222;
    }
    .hook-box {
      border: 0.9pt solid #000000;
      border-left: 3pt solid #000000;
      background: #f5f5f5;
      padding: ${isDenseDebate ? '1.4mm 2.2mm' : '2.2mm 2.8mm'};
      margin-bottom: ${secMarginMm};
    }
    .hook-label {
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isDenseDebate ? '6.6pt' : '7pt'};
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 0.5mm;
    }
    .hook-box p {
      margin: 0;
      font-size: ${hookFontPt};
      line-height: ${isDenseDebate ? '1.28' : '1.36'};
    }
    .p-sec {
      margin-bottom: ${secMarginMm};
    }
    .sec-title {
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isDenseDebate ? '7.3pt' : '7.9pt'};
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.055em;
      border-bottom: 0.8pt solid #000000;
      padding-bottom: 0.6mm;
      margin: 0 0 ${isDenseDebate ? '1.3mm' : '2mm'} 0;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: ${isDenseDebate ? '2mm' : '2.8mm'};
    }
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: ${isDenseDebate ? '1.8mm' : '2.4mm'};
    }
    .grid-4 {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: ${isDenseDebate ? '1.6mm' : '2.1mm'};
    }
    .p-box {
      border: 0.75pt solid #333333;
      padding: ${boxPad};
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .p-ks2-box {
      padding: 2.6mm 3mm;
    }
    .p-flex-col {
      display: flex;
      flex-direction: column;
    }
    .p-box-head {
      margin-bottom: ${isDenseDebate ? '0.6mm' : '1mm'};
    }
    .p-tag {
      display: inline-block;
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isDenseDebate ? '5.9pt' : '6.4pt'};
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.045em;
      border: 0.6pt solid #000000;
      padding: 0.25mm 1.4mm;
      margin-bottom: 0.5mm;
    }
    .p-box-head h3 {
      margin: 0;
      font-size: ${boxH3Pt};
      line-height: 1.18;
    }
    .p-sub {
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isDenseDebate ? '6.5pt' : '7.1pt'};
      color: #333333;
      margin-top: 0.35mm;
    }
    .p-box p {
      margin: 0 0 ${isDenseDebate ? '0.75mm' : '1.1mm'} 0;
      font-size: ${boxBodyPt};
      line-height: ${boxBodyLh};
    }
    .p-box p:last-child {
      margin-bottom: 0;
    }
    .p-quote {
      margin: 0 0 ${isDenseDebate ? '0.7mm' : '1.1mm'} 0 !important;
      padding-left: 1.6mm;
      border-left: 1.4pt solid #000000;
      font-style: italic;
      font-size: ${isDenseDebate ? '7.1pt' : '7.8pt'} !important;
      line-height: 1.28 !important;
    }
    .p-foot-note {
      margin-top: auto !important;
      padding-top: 0.8mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isDenseDebate ? '6.8pt' : isKs2 ? '8.1pt' : '7.4pt'} !important;
      line-height: 1.26 !important;
      color: #111111;
    }
    .p-caption {
      margin: 0.9mm 0 0 0 !important;
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isDenseDebate ? '6.2pt' : '6.8pt'} !important;
      color: #333333;
    }
    .p-obj-split {
      display: grid;
      grid-template-columns: 78mm 1fr;
      gap: 2.8mm;
      align-items: start;
    }
    .p-obj-plate {
      margin: 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .p-obj-stage {
      position: relative;
      width: 100%;
      border: 0.75pt solid #000000;
      background: #ffffff;
      overflow: hidden;
    }
    .p-obj-img {
      display: block;
      width: 100%;
      height: auto;
    }
    .p-obj-pin {
      position: absolute;
      transform: translate(-50%, -50%);
      width: 4.6mm;
      height: 4.6mm;
      border-radius: 999px;
      background: #000000;
      color: #ffffff;
      border: 0.8pt solid #ffffff;
      box-shadow: 0 0 0 0.45pt #000000;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 5.8pt;
      font-weight: 700;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .p-obj-cap {
      margin: 1mm 0 0 0;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 6.5pt;
      line-height: 1.28;
      color: #222222;
    }
    .p-obj-clues {
      display: flex;
      flex-direction: column;
      gap: 1.5mm;
    }
    .p-obj-clue {
      padding: 1.5mm 2mm !important;
    }
    .p-obj-clue .p-box-head {
      margin-bottom: 0.45mm !important;
    }
    .p-obj-clue .p-box-head h3 {
      font-size: 7.9pt !important;
      line-height: 1.16 !important;
    }
    .p-obj-clue p {
      font-size: 7.2pt !important;
      line-height: 1.24 !important;
    }
    .p-table {
      width: 100%;
      border-collapse: collapse;
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isDenseDebate ? '6.9pt' : '7.7pt'};
      line-height: 1.3;
    }
    .p-table th, .p-table td {
      border: 0.65pt solid #000000;
      padding: ${isDenseDebate ? '1mm 1.4mm' : '1.5mm 2mm'};
      text-align: left;
      vertical-align: top;
    }
    .p-table th {
      background: #eeeeee;
      font-weight: 700;
      text-transform: uppercase;
      font-size: ${isDenseDebate ? '6.2pt' : '6.8pt'};
      letter-spacing: 0.04em;
    }
    .p-meta-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 4mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 7.4pt;
      background: #f5f5f5;
      border: 0.65pt solid #333333;
      padding: 1.3mm 2.2mm;
      margin-bottom: 2mm;
    }
    .p-scale-pair {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.5mm;
      margin-bottom: 1.2mm;
    }
    .p-scale-stat {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 12pt;
      font-weight: 800;
      margin: 0.6mm 0;
    }
    .p-verdict-pill {
      margin-top: auto;
      padding-top: 1mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      border-top: 0.6pt dashed #555555;
    }
    .p-cipher-box {
      border: 0.85pt solid #000000;
      padding: 2.2mm 2.8mm;
      background: #fafafa;
    }
    .p-cipher-box p {
      margin: 0 0 1.2mm 0;
      font-size: 8.2pt;
    }
    .p-cipher-key {
      display: flex;
      flex-wrap: wrap;
      gap: 1.8mm 2.8mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 7.7pt;
      margin-bottom: 1.6mm;
    }
    .p-cipher-key span {
      border: 0.6pt solid #444444;
      padding: 0.45mm 1.5mm;
      background: #ffffff;
    }
    .p-cipher-code {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 8.4pt;
      margin-bottom: 1.6mm;
    }
    .p-cipher-code code {
      font-family: "Courier New", monospace;
      font-size: 9.6pt;
      font-weight: 700;
      letter-spacing: 0.09em;
    }
    .p-cipher-decode-line {
      display: flex;
      align-items: baseline;
      gap: 2mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 8pt;
      margin-bottom: 1.2mm;
    }
    .p-inline-rule {
      flex: 1;
      border-bottom: 0.75pt solid #000000;
      height: 5mm;
    }
    .p-cipher-foot {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 3mm;
    }
    .p-upside-down {
      display: inline-block;
      transform: rotate(180deg);
      font-family: Arial, Helvetica, sans-serif;
      font-size: 6.2pt;
      color: #444444;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .p-checklist-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.8mm 3.5mm;
      border: 0.75pt solid #333333;
      padding: 2.2mm 2.6mm;
    }
    .p-check-item {
      display: flex;
      align-items: flex-start;
      gap: 1.6mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 8.5pt;
      line-height: 1.34;
    }
    .p-checkbox {
      font-size: 10.5pt;
      line-height: 1;
    }
    .p-strike {
      text-decoration: line-through;
      color: #333333;
    }
    .p-jury-scale {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 2mm;
      border: 0.75pt solid #333333;
      padding: 1.8mm 2.4mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 7.4pt;
      font-weight: 700;
    }
    .p-stance-list {
      display: flex;
      flex-direction: column;
      gap: 1.4mm;
    }
    .p-stance-item {
      display: flex;
      align-items: flex-start;
      gap: 1.6mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isKs2 ? '8.5pt' : isWave2Spacious ? '8.2pt' : '7.7pt'};
      line-height: 1.32;
    }
    .p-stance-notes-label {
      margin-top: 2mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 7pt;
      font-weight: 700;
      color: #333333;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .verdict-box.is-dense-stance {
      padding: 1.3mm 2.1mm 1.5mm 2.1mm;
      margin-bottom: 1.2mm;
    }
    .verdict-box.is-dense-stance .verdict-q {
      font-size: 7.4pt;
      margin-bottom: 0.7mm;
    }
    .verdict-box.is-dense-stance .p-stance-list {
      gap: 0.85mm;
    }
    .verdict-box.is-dense-stance .p-stance-item {
      font-size: 6.9pt;
      line-height: 1.24;
    }
    .verdict-box.is-dense-stance .p-stance-notes-label {
      margin-top: 1.1mm;
      font-size: 6.3pt;
    }
    .verdict-box.is-dense-stance .ruled-line {
      height: 5mm;
    }
    .verdict-box {
      border: 0.9pt solid #000000;
      padding: ${isDenseDebate ? '1.4mm 2.2mm 1.7mm 2.2mm' : '2.2mm 2.8mm 2.4mm 2.8mm'};
      margin-bottom: ${isDenseDebate ? '1.4mm' : '2.4mm'};
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .weak-claim {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 7.7pt;
      background: #f5f5f5;
      border-left: 2.2pt solid #000000;
      padding: 1mm 1.8mm;
      margin-bottom: 1.1mm;
    }
    .verdict-q {
      margin: 0 0 ${isDenseDebate ? '0.65mm' : '1.1mm'} 0;
      font-size: ${isDenseDebate ? '7.8pt' : isKs2 ? '9pt' : '8.4pt'};
      font-weight: 700;
    }
    .verdict-stems {
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isDenseDebate ? '6.7pt' : isKs2 ? '7.8pt' : '7.3pt'};
      color: #222222;
      margin: 0 0 ${isDenseDebate ? '0.9mm' : '1.3mm'} 0;
    }
    .ruled-lines {
      display: flex;
      flex-direction: column;
    }
    .ruled-line {
      height: ${ruledHeightMm};
      border-bottom: 0.65pt solid #444444;
      width: 100%;
    }
    .typed-note {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 8.2pt;
      line-height: 1.38;
      padding: 1.2mm 0;
      border-top: 0.5pt dashed #666666;
      border-bottom: 0.5pt dashed #666666;
      white-space: pre-wrap;
    }
    .footer-line {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 3mm;
      border-top: 0.8pt solid #000000;
      padding-top: ${isDenseDebate ? '0.9mm' : '1.4mm'};
      margin: 0;
      font-family: Arial, Helvetica, sans-serif;
      font-size: ${isDenseDebate ? '6.2pt' : '6.7pt'};
      line-height: 1.28;
      color: #222222;
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="masthead">
      <span>HistoryStep &bull; ${escHtml(kicker)}</span>
      <span class="masthead-badge">${escHtml(data.badge || 'Stretch Reading')} &bull; ${Number(data.readingMinutes) || 5}-Min Read</span>
    </header>

    <section class="title-block">
      <h1>${escHtml(data.title || '')}</h1>
      ${data.subtitle ? `<p class="subtitle">${escHtml(data.subtitle)}</p>` : ''}
    </section>

    ${
      data.mysteryHook
        ? `<section class="hook-box">
            <div class="hook-label">${escHtml(isKs2 ? 'The Detective Mystery' : 'The Mystery Hook')}</div>
            <p>${escHtml(data.mysteryHook)}</p>
          </section>`
        : ''
    }

    ${renderFormatBodyPrintHTML(data)}

    ${
      data.stancePrompt
        ? renderStancePromptPrintHTML(data.stancePrompt, isKs2, { escHtml }, { isSpacious: isWave2Spacious, isDense: isDenseDebate })
        : `<section class="verdict-box">
      <h2 class="sec-title" style="border-bottom: none; margin-bottom: 0.8mm;">${escHtml(data.verdictPrompt?.heading || (isKs2 ? 'Your Detective Conclusion (Optional)' : 'Your Historian’s Verdict (Optional 3–4 Line Reflection)'))}</h2>
      ${weakClaim ? `<div class="weak-claim"><strong>Claim to upgrade:</strong> &ldquo;${escHtml(weakClaim)}&rdquo;</div>` : ''}
      <p class="verdict-q">${escHtml(data.verdictPrompt?.question || '')}</p>
      ${
        stems.length > 0
          ? `<p class="verdict-stems"><strong>Starter ideas:</strong> ${stems.map((s) => `&ldquo;${escHtml(s)}&rdquo;`).join(' &bull; ')}</p>`
          : ''
      }
      ${
        cleanNote
          ? `<div class="typed-note">${escHtml(cleanNote)}</div>`
          : `<div class="ruled-lines" aria-hidden="true">${'<div class="ruled-line"></div>'.repeat(ruledLineCount)}</div>`
      }
    </section>`
    }

    <footer class="footer-line">
      <span><strong>HistoryStep</strong> &bull; ${escHtml(ksFooter)}</span>
      <span>${
        curiosity.length > 0
          ? `Further Curiosity: ${curiosity.map((c) => escHtml(c.archiveOrMuseum ? `${c.title} — ${c.archiveOrMuseum}` : c.title)).join(' | ')}`
          : ''
      }</span>
    </footer>
  </main>
</body>
</html>`;
}

export async function printExtensionSheetBySlug(slug, options = {}) {
  if (typeof document === 'undefined') return;
  const data = await loadExtensionSheetData(slug);
  if (isExtensionBlockedContext(options.unitId || data.unitId, data)) return;

  const note = readLocalVerdictDraft(data.slug || slug);
  const printHtml = buildExtensionPrintDocumentHTML(data, note);

  const prevFrame = document.getElementById('hh-extension-print-frame');
  if (prevFrame) prevFrame.remove();

  const iframe = document.createElement('iframe');
  iframe.id = 'hh-extension-print-frame';
  iframe.title = `${data.title || 'Extension Sheet'} Print Frame`;
  iframe.style.cssText =
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;';
  document.body.appendChild(iframe);

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.isConnected) iframe.remove();
    }, 1500);
  };

  iframe.onload = () => {
    try {
      const win = iframe.contentWindow;
      const doc = iframe.contentDocument || win?.document;
      if (!win) return;
      win.addEventListener('afterprint', cleanup, { once: true });
      const triggerPrint = () => {
        try {
          win.focus();
          win.print();
        } catch (_) {}
      };
      const imgs = doc ? Array.from(doc.querySelectorAll('img')) : [];
      if (imgs.length === 0) {
        setTimeout(triggerPrint, 60);
        return;
      }
      let printed = false;
      const safePrint = () => {
        if (printed) return;
        printed = true;
        triggerPrint();
      };
      const imgReady = imgs.map((img) => {
        if (img.complete) {
          return typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve();
        }
        return new Promise((resolve) => {
          img.addEventListener('load', () => resolve(), { once: true });
          img.addEventListener('error', () => resolve(), { once: true });
        });
      });
      Promise.allSettled(imgReady).then(() => setTimeout(safePrint, 60));
      setTimeout(safePrint, 800);
    } catch (_) {
      cleanup();
    }
  };

  iframe.srcdoc = printHtml;
}

export function bindWave1InteractiveHandlers(dialog, data) {
  if (!dialog || !data) return;

  const bindPanelReveal = (btnSel, wrapSel, counterSel, countPrefix, closedHtml, openHtml) => {
    const btns = dialog.querySelectorAll(btnSel);
    if (btns.length === 0) return;
    const counter = dialog.querySelector(counterSel);
    const opened = new Set();
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute(btnSel.slice(1, -1));
        const wrap = btn.closest(wrapSel);
        const panel = wrap?.querySelector('.hh-w1-reveal-panel, .hh-ext-pipeline-link');
        const willOpen = panel ? panel.hasAttribute('hidden') : false;
        if (panel) {
          if (willOpen) panel.removeAttribute('hidden');
          else panel.setAttribute('hidden', '');
        }
        btn.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        btn.innerHTML = willOpen ? openHtml : closedHtml;
        if (willOpen) opened.add(idx);
        else opened.delete(idx);
        if (counter) counter.textContent = `${countPrefix}: ${opened.size} / ${btns.length}`;
      });
    });
  };

  // 1. Henry Cort (historiography_debate)
  bindPanelReveal(
    '[data-w1-clue-toggle]',
    '[data-w1-clue-wrap]',
    '[data-w1-clue-counter]',
    'Clues Checked',
    '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Run Detective Check',
    '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i> Hide Detective Check',
  );

  // 2. Whitechapel 1888 / Forensic Casefile
  const exhibitRevealBtnHtml = `<i class="fa-solid fa-microscope" aria-hidden="true"></i> ${escHtml(data.exhibitRevealLabel || 'Run CID Test')}`;
  const exhibitHideBtnHtml = `<i class="fa-solid fa-eye-slash" aria-hidden="true"></i> ${escHtml(data.exhibitHideLabel || 'Hide CID Result')}`;
  bindPanelReveal(
    '[data-w1-exhibit-test]',
    '[data-w1-exhibit-wrap]',
    '[data-w1-exhibit-counter]',
    'Exhibits Tested',
    exhibitRevealBtnHtml,
    exhibitHideBtnHtml,
  );

  // 3. Mandate Three Letters / Diplomatic Crossroads
  const catchRevealBtnHtml = `<i class="fa-solid fa-scale-balanced" aria-hidden="true"></i> ${escHtml(data.catchRevealLabel || 'Expose Diplomatic Catch')}`;
  const catchHideBtnHtml = `<i class="fa-solid fa-eye-slash" aria-hidden="true"></i> ${escHtml(data.catchHideLabel || 'Hide Diplomatic Catch')}`;
  bindPanelReveal(
    '[data-w1-catch-toggle]',
    '[data-w1-catch-wrap]',
    '[data-w1-catch-counter]',
    'Clauses Audited',
    catchRevealBtnHtml,
    catchHideBtnHtml,
  );

  // 4. Babington Cipher Cabinet Options (cipher_decode)
  bindPanelReveal(
    '[data-w1-cabinet-opt]',
    '[data-w1-cabinet-wrap]',
    '[data-w1-cabinet-counter]',
    'Options Weighed',
    '<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Weigh Fatal Risk',
    '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i> Hide Fatal Risk',
  );

  // 5. Portsmouth Block Mills Pipeline & Scale Toggle (global_local_bridge)
  bindPanelReveal(
    '[data-w1-stage]',
    '[data-w1-stage-wrap]',
    '[data-w1-stage-counter]',
    'Stages Traced',
    '<i class="fa-solid fa-route" aria-hidden="true"></i> Trace Global Link',
    '<i class="fa-solid fa-check" aria-hidden="true"></i> Link Traced',
  );

  const scaleBtns = dialog.querySelectorAll('[data-w1-scale-mode]');
  if (scaleBtns.length > 0) {
    const beforePanel = dialog.querySelector('[data-w1-scale-panel="before"]');
    const afterPanel = dialog.querySelector('[data-w1-scale-panel="after"]');
    const takeaway = dialog.querySelector('[data-w1-scale-takeaway]');
    scaleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-w1-scale-mode');
        scaleBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        if (beforePanel) {
          if (mode === 'after') beforePanel.setAttribute('hidden', '');
          else beforePanel.removeAttribute('hidden');
        }
        if (afterPanel) {
          if (mode === 'before') afterPanel.setAttribute('hidden', '');
          else afterPanel.removeAttribute('hidden');
        }
        if (takeaway) {
          if (mode === 'both') takeaway.removeAttribute('hidden');
          else takeaway.setAttribute('hidden', '');
        }
      });
    });
  }

  // 6. Book of Negroes Ledger Row Inspection (archival_ledger)
  const ledgerRows = dialog.querySelectorAll('[data-w1-ledger-row]');
  const rowInsights = Array.isArray(data.ledgerExtract?.rowInsights) ? data.ledgerExtract.rowInsights : [];
  if (ledgerRows.length > 0 && rowInsights.length > 0) {
    const counter = dialog.querySelector('[data-w1-ledger-counter]');
    const readout = dialog.querySelector('[data-w1-ledger-readout]');
    const personEl = dialog.querySelector('[data-w1-ledger-person]');
    const bodyEl = dialog.querySelector('[data-w1-ledger-body]');
    const inspected = new Set();

    const selectRow = (row) => {
      const idx = Number(row.getAttribute('data-w1-ledger-row'));
      const insight = rowInsights[idx];
      if (!insight) return;
      ledgerRows.forEach((r) => {
        const active = r === row;
        r.classList.toggle('is-active', active);
        r.setAttribute('aria-pressed', active ? 'true' : 'false');
        const pill = r.querySelector('.hh-w1-row-pill');
        if (pill) pill.textContent = active ? 'Open' : inspected.has(r.getAttribute('data-w1-ledger-row')) ? 'Checked' : 'Inspect';
      });
      inspected.add(String(idx));
      if (counter) counter.textContent = `Rows Inspected: ${inspected.size} / ${ledgerRows.length}`;
      if (readout && personEl && bodyEl) {
        personEl.textContent = `Beyond the Ink: ${insight.person || ''}`;
        bodyEl.textContent = insight.beyondTheInk || '';
        readout.removeAttribute('hidden');
      }
    };

    ledgerRows.forEach((row) => {
      row.addEventListener('click', () => selectRow(row));
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectRow(row);
        }
      });
    });
  }

  // 7. Tupaia Chart / Object Biography Hotspot Cards & Map Pins (object_biography)
  const objCards = dialog.querySelectorAll('[data-w1-obj-card]');
  const objPins = dialog.querySelectorAll('[data-w1-obj-pin]');
  if (objCards.length > 0) {
    const counter = dialog.querySelector('[data-w1-obj-counter]');
    const counterLabel = counter?.getAttribute('data-w1-obj-counter-label') || 'Chart Clues';
    const checked = new Set();
    let activeIdx = null;

    const getCardByIdx = (idx) => dialog.querySelector(`[data-w1-obj-card="${idx}"]`);
    const getPinByIdx = (idx) => dialog.querySelector(`[data-w1-obj-pin="${idx}"]`);

    const syncActiveHighlights = () => {
      objCards.forEach((c) => c.classList.toggle('is-active', activeIdx !== null && c.getAttribute('data-w1-obj-card') === activeIdx));
      objPins.forEach((p) => p.classList.toggle('is-active', activeIdx !== null && p.getAttribute('data-w1-obj-pin') === activeIdx));
    };

    const setCardState = (idx, isOpen, { setActive = true, scrollCard = false } = {}) => {
      const card = getCardByIdx(idx);
      const pin = getPinByIdx(idx);
      if (!card) return;
      const detail = card.querySelector('.hh-w1-card-detail');
      const pill = card.querySelector('.hh-w1-tap-pill');
      card.classList.toggle('is-inspected', isOpen);
      card.setAttribute('aria-pressed', isOpen ? 'true' : 'false');
      if (detail) {
        if (isOpen) detail.removeAttribute('hidden');
        else detail.setAttribute('hidden', '');
      }
      if (pill) pill.textContent = isOpen ? 'Inspected' : 'Tap to inspect';
      if (pin) {
        pin.classList.toggle('is-inspected', isOpen);
        pin.setAttribute('aria-pressed', isOpen ? 'true' : 'false');
      }
      if (isOpen) checked.add(idx);
      else checked.delete(idx);
      if (setActive) {
        activeIdx = isOpen ? idx : activeIdx === idx ? null : activeIdx;
      }
      syncActiveHighlights();
      if (counter) counter.textContent = `${counterLabel}: ${checked.size} / ${objCards.length}`;
      if (scrollCard && isOpen) {
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    };

    objCards.forEach((card) => {
      card.addEventListener('click', () => {
        const idx = card.getAttribute('data-w1-obj-card');
        const isCurrentlyOpen = card.classList.contains('is-inspected');
        setCardState(idx, !isCurrentlyOpen, { setActive: true, scrollCard: false });
      });
    });

    objPins.forEach((pin) => {
      pin.addEventListener('click', () => {
        const idx = pin.getAttribute('data-w1-obj-pin');
        const card = getCardByIdx(idx);
        const isCurrentlyOpen = Boolean(card && card.classList.contains('is-inspected'));
        if (!isCurrentlyOpen) {
          setCardState(idx, true, { setActive: true, scrollCard: true });
        } else if (activeIdx !== idx) {
          setCardState(idx, true, { setActive: true, scrollCard: true });
        } else {
          setCardState(idx, false, { setActive: true, scrollCard: false });
        }
      });
    });
  }

  // 8. Weimar Dissent 4-Tier Quick Classifier (scholarship_stretch)
  const tierBtns = dialog.querySelectorAll('[data-w1-tier-item]');
  const quickClassify = Array.isArray(data.quickClassify) ? data.quickClassify : [];
  if (tierBtns.length > 0 && quickClassify.length > 0) {
    const counter = dialog.querySelector('[data-w1-sort-counter]');
    const answered = new Set();
    tierBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const itemIdx = Number(btn.getAttribute('data-w1-tier-item'));
        const chosenTier = Number(btn.getAttribute('data-w1-tier-val'));
        const item = quickClassify[itemIdx];
        const card = btn.closest('[data-w1-sort-card]');
        if (!item || !card) return;
        const isCorrect = chosenTier === Number(item.correctTier);
        card.querySelectorAll('[data-w1-tier-val]').forEach((b) => {
          const isTarget = b === btn;
          b.setAttribute('aria-pressed', isTarget ? 'true' : 'false');
          b.classList.toggle('is-correct', isTarget && isCorrect);
          b.classList.toggle('is-wrong', isTarget && !isCorrect);
        });
        const fb = card.querySelector('.hh-w1-sort-feedback');
        if (fb) {
          fb.classList.toggle('is-correct', isCorrect);
          fb.classList.toggle('is-retry', !isCorrect);
          fb.innerHTML = isCorrect
            ? `<strong>Spot on:</strong> ${escHtml(item.feedback || '')}`
            : `<strong>Check the ladder:</strong> ${escHtml(item.feedback || '')}`;
          fb.removeAttribute('hidden');
        }
        answered.add(itemIdx);
        if (counter) counter.textContent = `Cases Classified: ${answered.size} / ${quickClassify.length}`;
      });
    });
  }

  // 9. KS2 History Detective Clues (ks2_detective)
  const ks2Cards = dialog.querySelectorAll('[data-w1-ks2-clue]');
  if (ks2Cards.length > 0) {
    const counter = dialog.querySelector('[data-w1-ks2-counter]');
    const counterLabel = counter?.getAttribute('data-w1-ks2-counter-label') || 'Treasures Checked';
    const tapLabel = data.clueTapPill || 'Tap for clue';
    const doneLabel = data.clueDonePill || 'Found!';
    const checked = new Set();
    ks2Cards.forEach((card) => {
      card.addEventListener('click', () => {
        const idx = card.getAttribute('data-w1-ks2-clue');
        const hint = card.querySelector('.hh-ext-ks2-hint');
        const pill = card.querySelector('.hh-w2-stamp-pill');
        const willOpen = !card.classList.contains('is-inspected');
        card.classList.toggle('is-inspected', willOpen);
        card.setAttribute('aria-pressed', willOpen ? 'true' : 'false');
        if (hint) {
          if (willOpen) hint.removeAttribute('hidden');
          else hint.setAttribute('hidden', '');
        }
        if (pill) pill.textContent = willOpen ? doneLabel : tapLabel;
        if (willOpen) checked.add(idx);
        else checked.delete(idx);
        if (counter) counter.textContent = `${counterLabel}: ${checked.size} / ${ks2Cards.length}`;
      });
    });
  }
}

export async function openExtensionSheetModal(slug, options = {}) {
  if (typeof document === 'undefined') return;

  const dialog = ensureExtensionDialog();
  const savedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
  const prevTitle = document.title;

  activeRestoreContext = {
    savedScrollY,
    prevTitle,
    fromPopstate: false,
    fromUrlBoot: Boolean(options.fromUrlBoot),
  };

  dialog.innerHTML = `
    <div class="hh-ext-dialog-shell hh-ext-loading">
      <div class="hh-ext-topbar">
        <div class="hh-ext-topbar-meta">
          <span class="hh-ext-brand-tag">HistoryStep</span>
        </div>
        <div class="hh-ext-topbar-actions">
          <button type="button" class="hh-ext-btn-close" data-ext-close="1" autofocus>
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            <span>Back to Lesson</span>
          </button>
        </div>
      </div>
      <div class="hh-ext-loading-body">
        <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
        <span>Opening extension reading sheet...</span>
      </div>
    </div>
  `;

  dialog.querySelectorAll('[data-ext-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeExtensionDialog());
  });

  if (!dialog.open) {
    dialog.showModal();
  }

  try {
    const data = await loadExtensionSheetData(slug);
    if (!dialog.open) return;

    if (!options.fromUrlBoot && typeof window !== 'undefined' && window.history?.pushState) {
      try {
        const nextUrl = new URL(window.location.href);
        if (nextUrl.searchParams.get('extension') !== data.slug) {
          nextUrl.searchParams.set('extension', data.slug);
          window.history.pushState(
            {
              ...(window.history.state || {}),
              hhNav: true,
              hhModal: true,
              extensionSlug: data.slug,
              scrollY: savedScrollY,
            },
            '',
            nextUrl.pathname + nextUrl.search + nextUrl.hash,
          );
          window.__hhExtensionPushedHistory = true;
        }
      } catch (_) {}
    }

    document.title = `${data.title} | HistoryStep`;
    dialog.innerHTML = renderExtensionSheetDialogHTML(data);
    dialog.scrollTop = 0;

    dialog.querySelectorAll('[data-ext-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeExtensionDialog());
    });

    dialog.querySelectorAll('[data-ext-print]').forEach((btn) => {
      btn.addEventListener('click', () => {
        printExtensionSheetBySlug(data.slug, { unitId: data.unitId });
      });
    });

    dialog.querySelectorAll('[data-ext-share]').forEach((btn) => {
      btn.addEventListener('click', () => {
        shareCurrentPage(btn);
      });
    });

    const cipherBtn = dialog.querySelector('[data-ext-cipher-toggle]');
    if (cipherBtn) {
      const answerEl = dialog.querySelector('.hh-ext-cipher-answer');
      cipherBtn.addEventListener('click', () => {
        if (!answerEl) return;
        const willShow = answerEl.hasAttribute('hidden');
        if (willShow) {
          answerEl.removeAttribute('hidden');
          cipherBtn.setAttribute('aria-expanded', 'true');
          cipherBtn.innerHTML = '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i> Hide Decoded Phrase';
        } else {
          answerEl.setAttribute('hidden', '');
          cipherBtn.setAttribute('aria-expanded', 'false');
          cipherBtn.innerHTML = '<i class="fa-solid fa-key" aria-hidden="true"></i> Reveal Decoded Phrase';
        }
      });
    }

    const checkInputs = dialog.querySelectorAll('[data-ext-check-idx]');
    if (checkInputs.length > 0) {
      const state = readLocalChecklistState(data.slug);
      checkInputs.forEach((inp) => {
        inp.addEventListener('change', () => {
          const idx = inp.getAttribute('data-ext-check-idx');
          state[idx] = Boolean(inp.checked);
          writeLocalChecklistState(data.slug, state);
        });
      });
    }

    const textarea = dialog.querySelector('.hh-ext-verdict-textarea');
    if (textarea) {
      textarea.addEventListener('input', () => {
        writeLocalVerdictDraft(data.slug, textarea.value);
      });
      dialog.querySelectorAll('[data-ext-stem]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const stem = chip.getAttribute('data-ext-stem') || '';
          const cur = textarea.value.trim();
          textarea.value = cur ? `${cur}\n${stem} ` : `${stem} `;
          writeLocalVerdictDraft(data.slug, textarea.value);
          textarea.focus();
          chip.classList.add('is-selected');
        });
      });
    }

    bindWave1InteractiveHandlers(dialog, data);
    bindWave2InteractiveHandlers(dialog, data);
  } catch (err) {
    if (!dialog.open) return;
    dialog.innerHTML = `
      <div class="hh-ext-dialog-shell">
        <div class="hh-ext-topbar">
          <div class="hh-ext-topbar-meta">
            <span class="hh-ext-brand-tag">HistoryStep</span>
          </div>
          <div class="hh-ext-topbar-actions">
            <button type="button" class="hh-ext-btn-close" data-ext-close="1" autofocus>
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
              <span>Back to Lesson</span>
            </button>
          </div>
        </div>
        <div class="hh-ext-error-body">
          <h2>Extension Sheet Unavailable</h2>
          <p>${escHtml(err?.message || 'Unable to load this extension sheet right now.')}</p>
        </div>
      </div>
    `;
    dialog.querySelectorAll('[data-ext-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeExtensionDialog());
    });
  }
}
