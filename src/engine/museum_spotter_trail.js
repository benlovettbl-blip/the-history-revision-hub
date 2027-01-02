/**
 * HistoryStep — Printable A4 "Real Museum Spotter Trail" Engine
 *
 * Generates a crisp, single-page A4 monochrome-friendly pocket sheet for families,
 * pupils, and school trips. Supports:
 *   1. Venue trails (up to 6 real HistoryStep objects/paintings at a UK museum)
 *   2. Blank Local Museum Detective Sheet (for any town/county museum in the UK)
 *
 * Guardrails:
 *  - Excludes solemn exhibits (`tone === 'solemn'` or `unitId === 'the_shoah'`).
 *  - Zero external fonts, CDNs, or server calls.
 *  - Popup-blocker fallback renders inside a native `<dialog>` overlay on-page.
 */

import { getAssetUrl } from './assets.js';

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clampPrompt(text, maxLen = 148) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^(?:look\s+closely(?:\s+for|\s+at)?[:\s—–-]+|take\s+a\s+close\s+look[:\s—–-]+)/i, '')
    .trim();
  if (!clean) return 'The shape, material, and tiny marks made by the hands that used this object.';
  const sentence = clean.charAt(0).toUpperCase() + clean.slice(1);
  if (sentence.length <= maxLen) return sentence;
  const slice = sentence.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > 80 ? slice.slice(0, lastSpace) : slice).replace(/[,;:\s-]+$/, '')}…`;
}

function resolveAbsoluteImg(rawPath, originBase = '') {
  const raw = String(rawPath || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  const assetUrl = getAssetUrl(raw.startsWith('/') ? raw : `/${raw}`);
  if (/^https?:\/\//i.test(assetUrl)) return assetUrl;
  const origin =
    originBase ||
    (typeof window !== 'undefined' && window.location ? window.location.origin : '');
  if (!origin) return assetUrl;
  try {
    return new URL(assetUrl, origin).href;
  } catch {
    return assetUrl;
  }
}

export function isTrailEligibleItem(item) {
  if (!item) return false;
  if (item.tone === 'solemn') return false;
  if (String(item.unitId || '').toLowerCase() === 'the_shoah') return false;
  if (Array.isArray(item.unitIds) && item.unitIds.includes('the_shoah')) return false;
  return true;
}

export function pickTrailHighlights(items = [], limit = 6) {
  const eligible = items.filter(isTrailEligibleItem);
  const scored = eligible.map((it, idx) => {
    let score = 0;
    if (it.lookCloselyPrompt && it.lookCloselyPrompt.length > 25) score += 4;
    if (it.image) score += 3;
    if (it.isCuratedV2) score += 2;
    if (it.sourceType === 'gallery') score += 1;
    return { it, idx, score };
  });
  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return {
    highlights: scored.slice(0, limit).map((x) => x.it),
    totalEligible: eligible.length,
  };
}

function buildSpotterBodyCss() {
  return `
    @page {
      size: A4 portrait;
      margin: 10mm 11mm 10mm 11mm;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      color: #000000;
      font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, Arial, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .trail-toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: #0f172a;
      color: #f8fafc;
      padding: 10px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 1px solid rgba(255,255,255,0.14);
    }
    .trail-toolbar-note {
      font-size: 13px;
      color: #cbd5e1;
    }
    .trail-toolbar-actions {
      display: flex;
      gap: 8px;
    }
    .trail-btn {
      font: 700 13px/1 'Inter', system-ui, sans-serif;
      padding: 9px 15px;
      border-radius: 7px;
      border: 1px solid rgba(255,255,255,0.22);
      background: transparent;
      color: #f8fafc;
      cursor: pointer;
    }
    .trail-btn-primary {
      background: #f5c85c;
      color: #0f172a;
      border-color: #f5c85c;
    }
    .trail-sheet {
      width: 210mm;
      min-height: 277mm;
      max-height: 277mm;
      margin: 14px auto;
      background: #ffffff;
      padding: 9mm 10mm;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.22);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 8px;
    }
    .trail-header {
      border-bottom: 2px solid #000000;
      padding-bottom: 7px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
    }
    .trail-kicker {
      font-size: 8pt;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #334155;
      margin-bottom: 2px;
    }
    .trail-title {
      font-family: 'Lora', Georgia, 'Times New Roman', serif;
      font-size: 18pt;
      line-height: 1.08;
      margin: 0;
      color: #000000;
    }
    .trail-sub {
      margin: 3px 0 0;
      font-size: 8.6pt;
      color: #334155;
      line-height: 1.3;
    }
    .trail-free-badge {
      display: inline-block;
      margin-left: 6px;
      padding: 1.5px 6px;
      border: 1.2px solid #000000;
      border-radius: 999px;
      font-size: 7.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      vertical-align: middle;
    }
    .trail-name-box {
      text-align: right;
      font-size: 8.5pt;
      color: #000000;
      white-space: nowrap;
      line-height: 1.9;
    }
    .trail-fill-line {
      display: inline-block;
      border-bottom: 1px solid #000000;
      min-width: 118px;
      margin-left: 4px;
    }
    .trail-fill-line.short {
      min-width: 72px;
    }
    .trail-intro {
      margin: 0;
      font-size: 8.5pt;
      color: #1e293b;
      line-height: 1.35;
    }
    .trail-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 11px;
      flex: 1 1 auto;
      align-content: start;
    }
    .trail-card {
      border: 1.25px solid #000000;
      border-radius: 6px;
      padding: 9px 10px 10px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 7px;
      break-inside: avoid;
      page-break-inside: avoid;
      background: #ffffff;
    }
    .trail-card-top {
      display: flex;
      gap: 9px;
      align-items: flex-start;
    }
    .trail-thumb {
      width: 78px;
      height: 78px;
      flex: 0 0 78px;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      background: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .trail-thumb img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .trail-card-head {
      min-width: 0;
      flex: 1;
    }
    .trail-num {
      font-size: 7.4pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #334155;
      margin-bottom: 1px;
    }
    .trail-item-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 9.8pt;
      font-weight: 700;
      line-height: 1.18;
      margin: 0;
      color: #000000;
    }
    .trail-item-meta {
      font-size: 7.5pt;
      color: #475569;
      margin-top: 2px;
      line-height: 1.2;
    }
    .trail-clue {
      font-size: 8.1pt;
      line-height: 1.32;
      color: #000000;
      padding: 4px 6px;
      border-left: 2.5px solid #000000;
      background: #f8fafc;
    }
    .trail-clue strong {
      font-weight: 800;
    }
    .trail-response {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding-top: 2px;
    }
    .trail-check-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 7.7pt;
      font-weight: 700;
      color: #000000;
    }
    .trail-checkbox {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .trail-box {
      display: inline-block;
      width: 11px;
      height: 11px;
      border: 1.4px solid #000000;
      border-radius: 2px;
    }
    .trail-line {
      border-bottom: 1px solid #64748b;
      height: 22px;
      width: 100%;
    }
    /* Blank Local Museum Detective Sheet (2x2 generous layout) */
    .trail-local-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      flex: 1 1 auto;
    }
    .trail-local-box {
      border: 1.4px solid #000000;
      border-radius: 6px;
      padding: 9px 10px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 7px;
      break-inside: avoid;
    }
    .trail-local-head {
      margin: 0;
      font-family: 'Lora', Georgia, serif;
      font-size: 11pt;
      font-weight: 700;
      color: #000000;
    }
    .trail-local-hint {
      margin: 2px 0 0;
      font-size: 8.3pt;
      color: #334155;
      line-height: 1.32;
    }
    .trail-sketch-frame {
      flex: 1 1 auto;
      min-height: 92px;
      border: 1px dashed #64748b;
      border-radius: 4px;
      padding: 4px 6px;
      font-size: 7.4pt;
      color: #64748b;
    }
    .trail-local-line {
      border-bottom: 1px solid #475569;
      height: 8.5mm;
    }
    .trail-footer {
      border-top: 1.5px solid #000000;
      padding-top: 6px;
      font-size: 7.5pt;
      color: #1e293b;
      line-height: 1.35;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
    }
    .trail-footer-note {
      flex: 1 1 auto;
    }
    .trail-footer-brand {
      font-weight: 800;
      text-align: right;
      white-space: nowrap;
      color: #000000;
    }
    @media print {
      html, body {
        background: #ffffff;
      }
      .trail-toolbar {
        display: none !important;
      }
      .trail-sheet {
        width: auto;
        min-height: 0;
        margin: 0;
        padding: 0;
        box-shadow: none;
      }
    }
  `;
}

export function buildSpotterTrailSheetHtml({
  venue = null,
  items = [],
  courseFilterLabel = '',
  isBlankLocal = false,
  originBase = '',
} = {}) {
  if (isBlankLocal) {
    const prompts = [
      {
        num: 'Challenge 1',
        title: 'The Oldest Object I Found',
        hint: 'What is it made from? Spot one clue that proves it is very old.',
      },
      {
        num: 'Challenge 2',
        title: 'A Hidden Detail Most Visitors Miss',
        hint: 'Look closer for a tiny crack, maker’s stamp, date, or worn handle.',
      },
      {
        num: 'Challenge 3',
        title: 'An Everyday Person’s Object',
        hint: 'Who held, wore, or used this? What does it show about daily life?',
      },
      {
        num: 'Challenge 4',
        title: 'My Question for the Past',
        hint: 'If you could ask the person who made or owned it one question, what would it be?',
      },
    ];

    return `
      <main class="trail-sheet" aria-label="My Local Museum Detective Trail">
        <header class="trail-header">
          <div>
            <div class="trail-kicker">HistoryStep &middot; Local Museum Detective Sheet</div>
            <h1 class="trail-title">My Local Museum Trail</h1>
            <p class="trail-sub">Works at any town, county, or castle museum in the UK — pick four real objects to investigate.</p>
          </div>
          <div class="trail-name-box">
            <div>Explorer:<span class="trail-fill-line"></span></div>
            <div>Museum:<span class="trail-fill-line"></span></div>
          </div>
        </header>

        <p class="trail-intro">
          Walk slowly. Choose one real object behind glass for each box below. Sketch it quickly, then write down what a historian could prove from it.
        </p>

        <section class="trail-local-grid" aria-label="Four museum detective challenges">
          ${prompts
            .map(
              (p) => `
            <article class="trail-local-box">
              <div>
                <div class="trail-num">${esc(p.num)} &middot; <span style="font-weight:600;">&#9744; Found it</span></div>
                <h2 class="trail-local-head">${esc(p.title)}</h2>
                <p class="trail-local-hint">${esc(p.hint)}</p>
              </div>
              <div class="trail-sketch-frame">Quick sketch of the object:</div>
              <div>
                <div class="trail-num">Object name &amp; date (from label):</div>
                <div class="trail-local-line"></div>
                <div class="trail-local-line"></div>
              </div>
            </article>`,
            )
            .join('')}
        </section>

        <footer class="trail-footer">
          <div class="trail-footer-note">
            <strong>Find local archaeological discoveries near you:</strong> finds.org.uk (Portable Antiquities Scheme) &middot;
            Remember to ask before taking photos, and keep sketches away from glass cases.
          </div>
          <div class="trail-footer-brand">historystep.co.uk<br /><span style="font-weight:400;">Free UK History Resource</span></div>
        </footer>
      </main>`;
  }

  const { highlights, totalEligible } = pickTrailHighlights(items, 6);
  const venueName = venue?.name || 'UK Museum';
  const venueLocation = venue?.location || venue?.city || 'UK';
  const isFree = /free\b/i.test(venueLocation);
  const visitUrl = venue?.visitUrl || venue?.url || '';
  const extraCountNote =
    totalEligible > highlights.length
      ? `${highlights.length} highlights from ${totalEligible} HistoryStep objects here — filter by course on HistoryStep for a topic-specific trail.`
      : `${highlights.length} real ${highlights.length === 1 ? 'object' : 'objects'} to spot from HistoryStep lessons.`;

  const subtitleParts = [
    venueLocation,
    courseFilterLabel ? `Course: ${courseFilterLabel}` : '',
  ].filter(Boolean);

  return `
    <main class="trail-sheet" aria-label="${esc(venueName)} Spotter Trail">
      <header class="trail-header">
        <div>
          <div class="trail-kicker">HistoryStep &middot; Real Museum Spotter Trail</div>
          <h1 class="trail-title">${esc(venueName)}${isFree ? '<span class="trail-free-badge">Free Entry</span>' : ''}</h1>
          <p class="trail-sub">${esc(subtitleParts.join(' · '))}</p>
        </div>
        <div class="trail-name-box">
          <div>Explorer:<span class="trail-fill-line"></span></div>
          <div>Date:<span class="trail-fill-line short"></span></div>
        </div>
      </header>

      <p class="trail-intro">
        <strong>Your mission:</strong> ${esc(extraCountNote)} Tick each object when you find it, then spot the clue before reading the museum label.
      </p>

      <section class="trail-grid" aria-label="Museum objects to spot">
        ${highlights
          .map((it, idx) => {
            const imgSrc = resolveAbsoluteImg(it.image, originBase);
            const metaParts = [it.date || '', it.unitTitleShort || it.unitTitle || ''].filter(Boolean);
            const clue = clampPrompt(it.lookCloselyPrompt || it.hook || it.wallLabel || '', 148);
            return `
            <article class="trail-card">
              <div class="trail-card-top">
                <div class="trail-thumb">
                  ${imgSrc ? `<img src="${esc(imgSrc)}" alt="${esc(it.title)}" />` : ''}
                </div>
                <div class="trail-card-head">
                  <div class="trail-num">Stop ${idx + 1}</div>
                  <h2 class="trail-item-title">${esc(it.title)}</h2>
                  <div class="trail-item-meta">${esc(metaParts.join(' · '))}</div>
                </div>
              </div>
              <div class="trail-clue"><strong>Look closely for:</strong> ${esc(clue)}</div>
              <div class="trail-response">
                <div class="trail-check-row">
                  <span class="trail-checkbox"><span class="trail-box" aria-hidden="true"></span> Spotted it!</span>
                  <span style="font-weight:500;color:#475569;">My detail or sketch:</span>
                </div>
                <div class="trail-line"></div>
                <div class="trail-line"></div>
              </div>
            </article>`;
          })
          .join('')}
      </section>

      <footer class="trail-footer">
        <div class="trail-footer-note">
          ${visitUrl ? `<strong>Plan your visit:</strong> ${esc(visitUrl)}<br />` : ''}
          Always check the museum’s website before travelling — museums sometimes rest objects for conservation or lend them to other galleries.
        </div>
        <div class="trail-footer-brand">historystep.co.uk<br /><span style="font-weight:400;">Free UK History Resource</span></div>
      </footer>
    </main>`;
}

export function buildSpotterTrailDocumentHtml(options = {}) {
  const title = options.isBlankLocal
    ? 'My Local Museum Detective Trail — HistoryStep'
    : `${options.venue?.name || 'Museum'} Spotter Trail — HistoryStep`;
  const sheetHtml = buildSpotterTrailSheetHtml(options);

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <style>${buildSpotterBodyCss()}</style>
</head>
<body>
  <div class="trail-toolbar">
    <span class="trail-toolbar-note"><strong>A4 Pocket Sheet Ready</strong> &mdash; Print portrait, single page (tick &ldquo;Background graphics&rdquo; off to save ink).</span>
    <div class="trail-toolbar-actions">
      <button type="button" class="trail-btn trail-btn-primary" onclick="window.print()">Print / Save PDF</button>
      <button type="button" class="trail-btn" onclick="window.close()">Close</button>
    </div>
  </div>
  ${sheetHtml}
</body>
</html>`;
}

function openTrailFallbackDialog(options) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('hh-spotter-fallback-dialog');
  if (existing) existing.remove();

  const styleId = 'hh-spotter-fallback-style';
  if (!document.getElementById(styleId)) {
    const st = document.createElement('style');
    st.id = styleId;
    st.textContent = `
      #hh-spotter-fallback-dialog {
        width: min(920px, 96vw);
        max-height: 94vh;
        padding: 0;
        border: 1px solid rgba(255,255,255,0.2);
        border-radius: 12px;
        background: #cbd5e1;
        color: #000000;
        overflow: auto;
      }
      #hh-spotter-fallback-dialog::backdrop {
        background: rgba(2, 6, 23, 0.8);
      }
      #hh-spotter-fallback-dialog .trail-sheet {
        width: auto;
        max-width: 210mm;
        margin: 12px auto;
      }
      @media print {
        body.hh-printing-spotter > *:not(#hh-spotter-fallback-dialog) {
          display: none !important;
        }
        body.hh-printing-spotter #hh-spotter-fallback-dialog {
          position: static !important;
          width: 100% !important;
          max-height: none !important;
          border: none !important;
          background: #ffffff !important;
          overflow: visible !important;
          display: block !important;
        }
      }
    `;
    document.head.appendChild(st);
  }

  const dlg = document.createElement('dialog');
  dlg.id = 'hh-spotter-fallback-dialog';
  dlg.setAttribute('aria-label', 'Printable Museum Spotter Trail');
  dlg.innerHTML = `
    <div class="trail-toolbar">
      <span class="trail-toolbar-note"><strong>A4 Pocket Sheet Ready</strong> &mdash; Print portrait, single page.</span>
      <div class="trail-toolbar-actions">
        <button type="button" class="trail-btn trail-btn-primary" id="hh-spotter-dlg-print">Print / Save PDF</button>
        <form method="dialog" style="margin:0;">
          <button type="submit" class="trail-btn">Close</button>
        </form>
      </div>
    </div>
    ${buildSpotterTrailSheetHtml(options)}
  `;
  document.body.appendChild(dlg);
  dlg.addEventListener('close', () => {
    document.body.classList.remove('hh-printing-spotter');
    dlg.remove();
  });
  dlg.querySelector('#hh-spotter-dlg-print')?.addEventListener('click', () => {
    document.body.classList.add('hh-printing-spotter');
    setTimeout(() => {
      window.print();
      setTimeout(() => document.body.classList.remove('hh-printing-spotter'), 600);
    }, 50);
  });
  dlg.showModal();
}

export function openPrintableSpotterTrail(options = {}) {
  if (typeof window === 'undefined') return false;
  const html = buildSpotterTrailDocumentHtml(options);
  let popup = null;
  try {
    popup = window.open('', '_blank', 'width=900,height=1050');
  } catch {
    popup = null;
  }
  if (popup && popup.document) {
    try {
      popup.document.open();
      popup.document.write(html);
      popup.document.close();
      return true;
    } catch {
      try {
        popup.close();
      } catch {}
    }
  }
  openTrailFallbackDialog(options);
  return true;
}
