/**
 * Lazy-Loaded "Go Deeper" Extension Sheet Overlay & 1-Page A4 Print Engine
 * (`extension_sheet_modal.js`)
 *
 * Dynamically imported ONLY when a pupil opens or prints a stretch sheet,
 * keeping cold-boot `main` and `lesson-core` bundle chunks lean.
 * Uses native `<dialog>` top-layer modal semantics with light-dismiss fallback,
 * `?extension=<slug>` URL synchronization, exact scroll restoration, and an
 * isolated monochrome A4 print iframe.
 */

import { getAssetUrl } from './engine/assets.js';
import { isExtensionBlockedContext } from './extension_registry.js';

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

export async function loadExtensionSheetData(slug) {
  const cleanSlug = String(slug || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanSlug) throw new Error('Missing extension sheet identifier.');
  if (sheetCache.has(cleanSlug)) return sheetCache.get(cleanSlug);

  const url = getAssetUrl(`/data/extensions/${cleanSlug}.json`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Extension sheet "${cleanSlug}" could not be loaded (${res.status}).`);
  }
  const data = await res.json();
  if (isExtensionBlockedContext(data?.unitId)) {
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

function renderDebateSectionsHTML(sections = []) {
  if (!Array.isArray(sections) || sections.length === 0) return '';
  return `
    <section class="hh-ext-section" aria-labelledby="hh-ext-debate-heading">
      <div class="hh-ext-section-head">
        <span class="hh-ext-section-num">02</span>
        <div>
          <span class="hh-ext-section-eyebrow">The Historical Debate</span>
          <h2 id="hh-ext-debate-heading" class="hh-ext-section-title">Two Views — and Why Historians Still Argue</h2>
        </div>
      </div>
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

function renderPrimaryCluesHTML(clues = []) {
  if (!Array.isArray(clues) || clues.length === 0) return '';
  return `
    <section class="hh-ext-section" aria-labelledby="hh-ext-clues-heading">
      <div class="hh-ext-section-head">
        <span class="hh-ext-section-num">03</span>
        <div>
          <span class="hh-ext-section-eyebrow">Archival Detective Work</span>
          <h2 id="hh-ext-clues-heading" class="hh-ext-section-title">Three Verified Primary Clues</h2>
        </div>
      </div>
      <div class="hh-ext-clues-stack">
        ${clues
          .map((clue, idx) => {
            const clueCode = clue.label || `Clue ${idx + 1}`;
            return `
              <article class="hh-ext-clue-card">
                <div class="hh-ext-clue-meta">
                  <span class="hh-ext-clue-badge"><i class="fa-solid fa-scroll" aria-hidden="true"></i> ${escHtml(clueCode)}</span>
                  ${clue.date ? `<span class="hh-ext-clue-date">${escHtml(clue.date)}</span>` : ''}
                  ${clue.sourceAttribution ? `<span class="hh-ext-clue-origin">${escHtml(clue.sourceAttribution)}</span>` : ''}
                </div>
                <h3 class="hh-ext-clue-title">${escHtml(clue.title || '')}</h3>
                <blockquote class="hh-ext-clue-quote">${escHtml(clue.quoteOrSummary || '')}</blockquote>
                ${
                  clue.whyItMatters
                    ? `<p class="hh-ext-clue-analysis"><strong>Detective check:</strong> ${escHtml(clue.whyItMatters)}</p>`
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

function renderVerdictSectionHTML(verdict, slug) {
  if (!verdict || !verdict.question) return '';
  const stems = Array.isArray(verdict.starterStems) ? verdict.starterStems : [];
  const savedDraft = readLocalVerdictDraft(slug);
  const inputId = `hh-ext-verdict-notes-${escHtml(slug)}`;
  const hintId = `hh-ext-verdict-hint-${escHtml(slug)}`;

  return `
    <section class="hh-ext-section hh-ext-verdict-card" aria-labelledby="hh-ext-verdict-heading">
      <div class="hh-ext-section-head">
        <span class="hh-ext-section-num">04</span>
        <div>
          <span class="hh-ext-section-eyebrow">Think Like a Historian</span>
          <h2 id="hh-ext-verdict-heading" class="hh-ext-section-title">${escHtml(verdict.heading || "Your Historian's Verdict")}</h2>
        </div>
      </div>
      <p class="hh-ext-verdict-question">${escHtml(verdict.question)}</p>
      ${
        stems.length > 0
          ? `<div class="hh-ext-stems-wrap">
              <div class="hh-ext-stems-label">Optional starter stems (tap one to try it out):</div>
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
        <label for="${inputId}" class="hh-ext-verdict-label">Your short reflection (optional)</label>
        <p id="${hintId}" class="hh-ext-verdict-hint">Saved only on this device so you can keep your thoughts straight — not submitted or marked.</p>
        <textarea
          id="${inputId}"
          class="hh-ext-verdict-textarea"
          rows="3"
          aria-describedby="${hintId}"
          placeholder="Jot 2–3 sentences explaining where you stand on the evidence..."
        >${escHtml(savedDraft)}</textarea>
      </div>
    </section>
  `;
}

function renderCuriositySectionHTML(items = []) {
  if (!Array.isArray(items) || items.length === 0) return '';
  return `
    <section class="hh-ext-section hh-ext-curiosity-section" aria-labelledby="hh-ext-curiosity-heading">
      <div class="hh-ext-section-head">
        <span class="hh-ext-section-num">05</span>
        <div>
          <span class="hh-ext-section-eyebrow">Keep Investigating</span>
          <h2 id="hh-ext-curiosity-heading" class="hh-ext-section-title">Further Curiosity</h2>
        </div>
      </div>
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
  return `
    <div class="hh-ext-dialog-shell">
      <header class="hh-ext-topbar">
        <div class="hh-ext-topbar-meta">
          <span class="hh-ext-brand-tag">The History Revision Hub</span>
          ${data.badge ? `<span class="hh-ext-badge">${escHtml(data.badge)}</span>` : ''}
          <span class="hh-ext-time-pill"><i class="fa-regular fa-clock" aria-hidden="true"></i> ${mins}-min read</span>
        </div>
        <div class="hh-ext-topbar-actions">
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
          <div class="hh-ext-kicker-pill"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Go Deeper Extension Sheet</div>
          <h1 id="hh-ext-dialog-title" class="hh-ext-main-title">${escHtml(data.title || '')}</h1>
          ${data.subtitle ? `<p class="hh-ext-main-subtitle">${escHtml(data.subtitle)}</p>` : ''}
        </div>

        ${
          data.mysteryHook
            ? `<section class="hh-ext-hook-card" aria-label="The Mystery Hook">
                <div class="hh-ext-hook-label">01 &bull; The Mystery Hook</div>
                <p class="hh-ext-hook-text">${escHtml(data.mysteryHook)}</p>
              </section>`
            : ''
        }

        ${renderDebateSectionsHTML(data.debateSections)}
        ${renderPrimaryCluesHTML(data.primaryClues)}
        ${renderVerdictSectionHTML(data.verdictPrompt, slug)}
        ${renderCuriositySectionHTML(data.furtherCuriosity)}

        <footer class="hh-ext-bottom-bar">
          <div class="hh-ext-bottom-note">
            The History Revision Hub &bull; Key Stage 3 Extension Reading${data.provenanceNote ? ` &bull; ${escHtml(data.provenanceNote)}` : ''}
          </div>
          <div class="hh-ext-bottom-actions">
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

export function buildExtensionPrintDocumentHTML(data, savedNote = '') {
  const sections = Array.isArray(data.debateSections) ? data.debateSections : [];
  const topPair = sections.slice(0, 2);
  const synthesis = sections[2] || null;
  const clues = Array.isArray(data.primaryClues) ? data.primaryClues.slice(0, 3) : [];
  const stems = Array.isArray(data.verdictPrompt?.starterStems) ? data.verdictPrompt.starterStems : [];
  const curiosity = Array.isArray(data.furtherCuriosity) ? data.furtherCuriosity : [];
  const cleanNote = String(savedNote || '').trim();

  const renderSectionHtml = (sec) => {
    const paras = Array.isArray(sec.paragraphs)
      ? sec.paragraphs.map((p) => `<p>${escHtml(p)}</p>`).join('')
      : sec.text
        ? `<p>${escHtml(sec.text)}</p>`
        : '';
    return `
      <div class="p-debate-box">
        <div class="p-debate-head">
          ${sec.roleLabel ? `<span class="p-role-tag">${escHtml(sec.roleLabel)}</span>` : ''}
          <h3>${escHtml(sec.heading || '')}</h3>
        </div>
        ${paras}
      </div>
    `;
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escHtml(data.title || 'Extension Sheet')} — A4 Print Sheet</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 8mm 10.5mm;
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
      font-size: 8.3pt;
      line-height: 1.3;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      width: 100%;
      max-width: 189mm;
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
      padding-bottom: 1.3mm;
      margin-bottom: 1.8mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 6.9pt;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .masthead-badge {
      border: 0.8pt solid #000000;
      padding: 0.5mm 1.8mm;
      border-radius: 1.2mm;
    }
    .title-block h1 {
      margin: 0 0 0.7mm 0;
      font-size: 13.2pt;
      line-height: 1.13;
      font-weight: 700;
    }
    .subtitle {
      margin: 0 0 1.6mm 0;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 8pt;
      color: #222222;
    }
    .hook-box {
      border: 0.9pt solid #000000;
      border-left: 2.8pt solid #000000;
      background: #f5f5f5;
      padding: 1.5mm 2.3mm;
      margin-bottom: 1.9mm;
    }
    .hook-label {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 6.6pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 0.4mm;
    }
    .hook-box p {
      margin: 0;
      font-size: 8pt;
      line-height: 1.28;
    }
    .sec-title {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 7.4pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      border-bottom: 0.75pt solid #000000;
      padding-bottom: 0.5mm;
      margin: 0 0 1.4mm 0;
    }
    .debate-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.2mm;
      margin-bottom: 1.7mm;
    }
    .p-debate-box {
      border: 0.7pt solid #444444;
      padding: 1.5mm 2mm;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .p-debate-head {
      margin-bottom: 0.7mm;
    }
    .p-role-tag {
      display: inline-block;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 6pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border: 0.6pt solid #000000;
      padding: 0.2mm 1.3mm;
      margin-bottom: 0.45mm;
    }
    .p-debate-head h3 {
      margin: 0;
      font-size: 8.5pt;
      line-height: 1.16;
    }
    .p-debate-box p {
      margin: 0 0 0.9mm 0;
      font-size: 7.65pt;
      line-height: 1.27;
    }
    .p-debate-box p:last-child {
      margin-bottom: 0;
    }
    .synthesis-wrap {
      margin-bottom: 1.9mm;
    }
    .clues-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2mm;
      margin-bottom: 1.9mm;
    }
    .clue-box {
      border: 0.7pt solid #000000;
      padding: 1.4mm 1.8mm;
      break-inside: avoid;
      page-break-inside: avoid;
      display: flex;
      flex-direction: column;
    }
    .clue-tag {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 6.1pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-bottom: 0.45mm;
    }
    .clue-box h4 {
      margin: 0 0 0.65mm 0;
      font-size: 7.7pt;
      line-height: 1.15;
    }
    .clue-quote {
      margin: 0 0 0.75mm 0;
      padding-left: 1.4mm;
      border-left: 1.3pt solid #000000;
      font-style: italic;
      font-size: 7.2pt;
      line-height: 1.24;
    }
    .clue-note {
      margin: auto 0 0 0;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 6.8pt;
      line-height: 1.22;
      color: #111111;
    }
    .clue-attr {
      margin-top: 0.65mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 6pt;
      color: #333333;
    }
    .verdict-box {
      border: 0.9pt solid #000000;
      padding: 1.5mm 2.3mm 1.8mm 2.3mm;
      margin-bottom: 1.5mm;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .verdict-q {
      margin: 0 0 0.7mm 0;
      font-size: 7.9pt;
      font-weight: 700;
    }
    .verdict-stems {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 6.8pt;
      color: #222222;
      margin: 0 0 1mm 0;
    }
    .ruled-lines {
      display: flex;
      flex-direction: column;
    }
    .ruled-line {
      height: 5.9mm;
      border-bottom: 0.6pt solid #444444;
      width: 100%;
    }
    .typed-note {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 7.9pt;
      line-height: 1.36;
      padding: 1mm 0;
      border-top: 0.5pt dashed #666666;
      border-bottom: 0.5pt dashed #666666;
      white-space: pre-wrap;
    }
    .footer-line {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 3mm;
      border-top: 0.75pt solid #000000;
      padding-top: 1mm;
      margin: 0;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 6.3pt;
      line-height: 1.25;
      color: #222222;
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="masthead">
      <span>The History Revision Hub &bull; Go Deeper Extension Sheet</span>
      <span class="masthead-badge">${escHtml(data.badge || 'Stretch Reading')} &bull; ${Number(data.readingMinutes) || 5}-Min Read</span>
    </header>

    <section class="title-block">
      <h1>${escHtml(data.title || '')}</h1>
      ${data.subtitle ? `<p class="subtitle">${escHtml(data.subtitle)}</p>` : ''}
    </section>

    ${
      data.mysteryHook
        ? `<section class="hook-box">
            <div class="hook-label">The Mystery Hook</div>
            <p>${escHtml(data.mysteryHook)}</p>
          </section>`
        : ''
    }

    <section>
      <h2 class="sec-title">Two Sides of the Debate</h2>
      ${topPair.length > 0 ? `<div class="debate-grid">${topPair.map(renderSectionHtml).join('')}</div>` : ''}
      ${synthesis ? `<div class="synthesis-wrap">${renderSectionHtml(synthesis)}</div>` : ''}
    </section>

    <section>
      <h2 class="sec-title">Three Verified Primary Clues</h2>
      <div class="clues-grid">
        ${clues
          .map(
            (c, i) => `
          <article class="clue-box">
            <div class="clue-tag">${escHtml(c.label || `Clue ${i + 1}`)}${c.date ? ` &bull; ${escHtml(c.date)}` : ''}</div>
            <h4>${escHtml(c.title || '')}</h4>
            <p class="clue-quote">${escHtml(c.quoteOrSummary || '')}</p>
            ${c.whyItMatters ? `<p class="clue-note"><strong>Check:</strong> ${escHtml(c.whyItMatters)}</p>` : ''}
            ${c.sourceAttribution ? `<div class="clue-attr">${escHtml(c.sourceAttribution)}</div>` : ''}
          </article>
        `,
          )
          .join('')}
      </div>
    </section>

    <section class="verdict-box">
      <h2 class="sec-title" style="border-bottom: none; margin-bottom: 1mm;">Your Historian&rsquo;s Verdict (Optional 3&ndash;4 Line Reflection)</h2>
      <p class="verdict-q">${escHtml(data.verdictPrompt?.question || '')}</p>
      ${
        stems.length > 0
          ? `<p class="verdict-stems"><strong>Starter ideas:</strong> ${stems.map((s) => `&ldquo;${escHtml(s)}&rdquo;`).join(' &bull; ')}</p>`
          : ''
      }
      ${
        cleanNote
          ? `<div class="typed-note">${escHtml(cleanNote)}</div>`
          : `<div class="ruled-lines" aria-hidden="true">
              <div class="ruled-line"></div>
              <div class="ruled-line"></div>
              <div class="ruled-line"></div>
              <div class="ruled-line"></div>
            </div>`
      }
    </section>

    <footer class="footer-line">
      <span><strong>The History Revision Hub</strong> &bull; Key Stage 3 Extension Reading</span>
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
  if (isExtensionBlockedContext(options.unitId || data.unitId)) return;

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
      if (!win) return;
      win.addEventListener('afterprint', cleanup, { once: true });
      setTimeout(() => {
        try {
          win.focus();
          win.print();
        } catch (_) {}
      }, 60);
    } catch (_) {
      cleanup();
    }
  };

  iframe.srcdoc = printHtml;
}

export async function openExtensionSheetModal(slug, options = {}) {
  if (typeof document === 'undefined') return;
  if (isExtensionBlockedContext(options.unitId)) return;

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
          <span class="hh-ext-brand-tag">The History Revision Hub</span>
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
        <span>Opening stretch reading sheet...</span>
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

    document.title = `${data.title} | The History Revision Hub`;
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
  } catch (err) {
    if (!dialog.open) return;
    dialog.innerHTML = `
      <div class="hh-ext-dialog-shell">
        <div class="hh-ext-topbar">
          <div class="hh-ext-topbar-meta">
            <span class="hh-ext-brand-tag">The History Revision Hub</span>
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
