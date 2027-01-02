import { isVerifiedPdf } from '../verified_pdf_manifest.js';
import { resolvePdfUrl } from './assets.js';
import { hasVerifiedStaffSession } from './staff_auth.js';
import { resolvePostcardsForUnit } from '../data/postcards_helper.js';
import {
  getUnitCatalogEntrySync as getUnitCatalogEntry,
  isStaffModeActive,
  canAccessUnitPdfs,
  resolveCanonicalPdfUrl,
} from '../data/unit_runtime_loader.js';

/**
 * Unit Sticky Classroom Bar & On-Demand Resource Drawers
 *
 * Replaces the legacy 8-pill Hero Launchpad, duplicate "Visual Knowledge Architecture" strip,
 * giant Revision Guide promo banner, and orphan bottom Quizzing banner with ONE slim sticky bar:
 *   Left:  [ ▶ Resume Lesson ] + [ KT1 · KT2 · KT3 ] instant jump pills
 *   Right: [ 📄 PDFs & Booklets ▾ ] [ 🖼️ Infographics ▾ ] [ 🎮 Games, Quiz & Timeline ▾ ] [ 📝 Exam Practice ]
 */

export const CURRICULAR_PILLARS_CATALOG = new Proxy(
  {},
  {
    get(_target, prop) {
      return typeof prop === 'string' ? getUnitCatalogEntry(prop) : undefined;
    },
  },
);

if (typeof window !== 'undefined') {
  window.openCurricularPillar = function (htmlUrl, title, pdfUrl, badge) {
    const resolvedPdf = resolveCanonicalPdfUrl(htmlUrl, pdfUrl);
    const isLivePreviewHtml =
      typeof htmlUrl === 'string' &&
      (/\/worksheets\//i.test(htmlUrl) ||
        /\/visual_sheets\//i.test(htmlUrl) ||
        /\/retrieval_answers\.html/i.test(htmlUrl) ||
        /_answers\.html/i.test(htmlUrl) ||
        /\/history_revision_hub_guidance\//i.test(htmlUrl));
    if (!isLivePreviewHtml && resolvedPdf && isVerifiedPdf(resolvedPdf)) {
      window.open(resolvePdfUrl(resolvedPdf), '_blank', 'noopener');
      return;
    }
    if (typeof window.openTeacherPrintPreview === 'function') {
      window.openTeacherPrintPreview(htmlUrl, title, resolvedPdf);
      return;
    }
    if (
      typeof window.openInPagePreview === 'function' &&
      document.getElementById('inpage-preview-console')
    ) {
      window.openInPagePreview(htmlUrl, title, resolvedPdf, { badge: badge || 'DOCUMENT' });
      return;
    }
    window.open(htmlUrl, '_blank');
  };

  window.toggleUnitResourceDrawer = function (panelKey) {
    const shell = document.getElementById('unit-sticky-drawer-shell');
    if (!shell) return;
    const current = shell.getAttribute('data-open-panel') || '';
    const next = current === panelKey ? '' : panelKey;
    shell.setAttribute('data-open-panel', next);
    shell.style.display = next ? 'block' : 'none';

    ['booklets', 'infographics', 'practice'].forEach((k) => {
      const panel = document.getElementById(`unit-drawer-panel-${k}`);
      const btn = document.getElementById(`unit-bar-btn-${k}`);
      if (panel) panel.style.display = k === next ? 'block' : 'none';
      if (btn) {
        if (k === next) {
          btn.style.background = k === 'infographics' ? '#d97706' : '#2563eb';
          btn.style.borderColor = k === 'infographics' ? '#fde68a' : '#60a5fa';
          btn.style.color = '#ffffff';
        } else if (k === 'infographics') {
          btn.style.background = 'linear-gradient(135deg, rgba(245, 158, 11, 0.22), rgba(234, 88, 12, 0.18))';
          btn.style.borderColor = 'rgba(251, 191, 36, 0.65)';
          btn.style.color = '#fef3c7';
        } else {
          btn.style.background = '#1e293b';
          btn.style.borderColor = '#475569';
          btn.style.color = '#f8fafc';
        }
      }
    });
  };

  window.openUnitResourceDrawer = function (unitId, panelKey = 'booklets') {
    const bar = document.getElementById('unit-sticky-classroom-bar');
    if (bar && window.currentLessonIndex === null) {
      const shell = document.getElementById('unit-sticky-drawer-shell');
      if (shell && shell.getAttribute('data-open-panel') !== panelKey) {
        window.toggleUnitResourceDrawer(panelKey);
      }
      return;
    }
    if (typeof window.switchView === 'function') {
      Promise.resolve(window.switchView('lessons', unitId)).then(() => {
        setTimeout(() => {
          window.toggleUnitResourceDrawer(panelKey);
        }, 120);
      });
    }
  };

  if (!window.__urbEscBound) {
    window.__urbEscBound = true;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const shell = document.getElementById('unit-sticky-drawer-shell');
        if (shell && shell.getAttribute('data-open-panel')) {
          window.toggleUnitResourceDrawer('');
        }
      }
    });
  }

  window.onDrawerEditionSelect = function (selectEl, unitId, bucketKey) {
    const cfg = getUnitCatalogEntry(unitId);
    const bucket = cfg && cfg[bucketKey];
    if (!bucket || !Array.isArray(bucket.editions)) return;
    const ed = bucket.editions.find((e) => e.id === selectEl.value) || bucket.editions[0];
    const card = selectEl.closest('.urb-booklet-card');
    if (!card || !ed) return;

    const pagesEl = card.querySelector('.urb-pages-badge');
    const readBtn = card.querySelector('.urb-btn-read');
    const openPdfLink = card.querySelector('.urb-btn-open-pdf');
    const flipBtn = card.querySelector('.urb-btn-flipbook');
    const pdfLink = card.querySelector('.urb-btn-pdf');
    const answersLink = card.querySelector('.urb-btn-answers');
    const msBtn = card.querySelector('.urb-btn-ms');

    if (pagesEl && ed.pages) pagesEl.textContent = ed.pages;
    const safeTitle = String(ed.label || bucket.title || '').replace(/'/g, "\\'");

    if (flipBtn && bucketKey === 'textbook') {
      flipBtn.onclick = () => {
        if (typeof window.openDigitalTextbookReader === 'function') {
          window.openDigitalTextbookReader(unitId, ed.id || 'MAIN', 0);
        } else if (typeof window.switchView === 'function') {
          window.switchView('reader', `${unitId}:${ed.id || 'MAIN'}:0`);
        }
      };
    }

    const hasEdPdf = Boolean(
      ed.pdfUrl && (isVerifiedPdf(ed.pdfUrl) || bucketKey === 'literaryAnthology' || bucket.optionalBadge),
    );
    if (openPdfLink && hasEdPdf) {
      openPdfLink.href = resolvePdfUrl(ed.pdfUrl);
    }

    if (readBtn) {
      readBtn.onclick = () => {
        window.openCurricularPillar(ed.htmlUrl, ed.label || bucket.title, ed.pdfUrl, bucket.label.toUpperCase());
      };
    }

    if (pdfLink) {
      if (hasEdPdf) {
        pdfLink.href = resolvePdfUrl(ed.pdfUrl);
        pdfLink.setAttribute('download', ed.downloadName || ed.pdfUrl.split('/').pop());
        pdfLink.target = '_blank';
        pdfLink.onclick = null;
        pdfLink.innerHTML = '<i class="fa-solid fa-file-pdf" style="color:#dc2626;"></i> <span>PDF ↓</span>';
      } else {
        pdfLink.href = '#';
        pdfLink.removeAttribute('download');
        pdfLink.target = '';
        pdfLink.onclick = (ev) => {
          ev.preventDefault();
          window.openCurricularPillar(ed.htmlUrl, safeTitle, null, bucket.label.toUpperCase());
        };
        pdfLink.innerHTML = '<i class="fa-solid fa-print" style="color:#2563eb;"></i> <span>Print</span>';
      }
    }

    if (answersLink) {
      if (ed.msHtmlUrl) {
        answersLink.href = ed.msHtmlUrl;
        answersLink.style.display = 'inline-flex';
      } else {
        answersLink.style.display = 'none';
      }
    }

    if (msBtn) {
      const staffNow = isStaffModeActive();
      const canShowMs = staffNow && (bucketKey === 'retrieval' ? Boolean(ed.msPdfUrl) : Boolean(ed.msHtmlUrl || ed.msPdfUrl));
      if (canShowMs) {
        msBtn.style.display = 'inline-flex';
        msBtn.onclick = () => {
          if (ed.msPdfUrl && isVerifiedPdf(ed.msPdfUrl)) {
            window.open(resolvePdfUrl(ed.msPdfUrl), '_blank');
          } else if (ed.msHtmlUrl) {
            window.openCurricularPillar(ed.msHtmlUrl, `${ed.label} — Mark Scheme`, ed.msPdfUrl, 'MARK_SCHEME');
          }
        };
      } else {
        msBtn.style.display = 'none';
      }
    }
  };

  window.onDrawerWorksheetSelect = function (selectEl, unitId) {
    const cfg = getUnitCatalogEntry(unitId);
    if (!cfg || !Array.isArray(cfg.worksheets)) return;
    const ws = cfg.worksheets.find((w) => w.id === selectEl.value) || cfg.worksheets[0];
    const card = selectEl.closest('.urb-booklet-card');
    if (!card || !ws) return;
    const readBtn = card.querySelector('.urb-btn-read');
    const pdfLink = card.querySelector('.urb-btn-pdf');
    if (readBtn) {
      readBtn.onclick = () => window.openCurricularPillar(ws.htmlUrl, ws.label, ws.pdfUrl, 'WORKSHEET');
    }
    if (pdfLink && ws.pdfUrl) {
      pdfLink.href = resolvePdfUrl(ws.pdfUrl);
      pdfLink.setAttribute('download', ws.pdfUrl.split('/').pop());
    }
  };

  window.jumpToKeyTopicSection = function (ktId) {
    const el = document.getElementById(`kt-section-${ktId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
}

/**
 * Legacy Hero Curricular Launchpad retired so the Hero photograph stays clean and uncluttered.
 */
export function renderHeroCurricularLaunchpad() {
  return '';
}

export function openTextbookEditionPicker(unitId) {
  if (typeof window !== 'undefined' && window.openUnitResourceDrawer) {
    window.openUnitResourceDrawer(unitId, 'booklets');
  }
}

function renderBookletCard(unitId, bucketKey, bucket, accentColor, badgeClass, staffActive) {
  if (!bucket) return '';
  if (bucket.staffOnly && !staffActive) return '';
  if (bucket.passkeyOnly && !hasVerifiedStaffSession()) return '';

  const hasEditions = Array.isArray(bucket.editions) && bucket.editions.length > 1;
  const defaultItem = hasEditions ? bucket.editions[0] : bucket;
  const htmlUrl = defaultItem.htmlUrl || bucket.htmlUrl;
  const pdfUrl = defaultItem.pdfUrl || bucket.pdfUrl;
  const isDirectPdfOnly = !htmlUrl || String(htmlUrl).toLowerCase().trim().endsWith('.pdf');
  const dlName = defaultItem.downloadName || bucket.downloadName || (pdfUrl ? pdfUrl.split('/').pop() : 'booklet.pdf');
  const pages = defaultItem.pages || bucket.pages || 'Booklet';
  const safeTitle = String(defaultItem.label || bucket.title || bucket.label).replace(/'/g, "\\'");
  const hasPdf = Boolean(
    pdfUrl && (isVerifiedPdf(pdfUrl) || bucketKey === 'literaryAnthology' || bucket.optionalBadge),
  );
  const badgeLabel = bucket.passkeyOnly
    ? 'STAFF PASSKEY · SERIES 2'
    : bucket.staffOnly
    ? 'STAFF GUIDE'
    : bucket.optionalBadge || (bucketKey === 'literaryAnthology' ? 'OPTIONAL ANTHOLOGY' : 'PDF BOOKLET');

  const msHtml = defaultItem.msHtmlUrl || bucket.markSchemeHtmlUrl || '';
  const msPdf = defaultItem.msPdfUrl || bucket.markSchemePdfUrl || '';
  const isRetrieval = bucketKey === 'retrieval';
  const showMs = staffActive && (isRetrieval ? Boolean(msPdf) : Boolean(msHtml || msPdf));

  const selectHtml = hasEditions
    ? `
      <select class="urb-edition-select" aria-label="Select Key Topic or Era" onchange="window.onDrawerEditionSelect(this, '${unitId}', '${bucketKey}')" style="margin-top: 8px; width: 100%; padding: 6px 8px; font-size: 0.75rem; font-weight: 700; color: #0f172a; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; cursor: pointer;">
        ${bucket.editions.map((ed) => `<option value="${ed.id}">${ed.label}</option>`).join('')}
      </select>
    `
    : '';

  const pdfActionHtml = hasPdf
    ? `<a href="${resolvePdfUrl(pdfUrl)}" download="${dlName}" target="_blank" class="urb-btn-pdf" style="flex: 1; padding: 7px 10px; border-radius: 6px; font-size: 0.76rem; font-weight: 700; background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;" title="Download PDF (${dlName})"><i class="fa-solid fa-file-pdf" style="color: #dc2626;"></i> <span>PDF ↓</span></a>`
    : `<a href="#" onclick="event.preventDefault(); window.openCurricularPillar('${htmlUrl}', '${safeTitle}', null, '${bucket.label.toUpperCase()}');" class="urb-btn-pdf" style="flex: 1; padding: 7px 10px; border-radius: 6px; font-size: 0.76rem; font-weight: 700; background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;" title="Open printable booklet"><i class="fa-solid fa-print" style="color: #2563eb;"></i> <span>Print</span></a>`;

  const answersActionHtml = isRetrieval && msHtml
    ? `<a href="${msHtml}" target="_blank" rel="noopener" class="urb-btn-answers" style="padding: 7px 9px; border-radius: 6px; font-size: 0.74rem; font-weight: 700; background: #ecfdf5; color: #065f46; border: 1px solid #6ee7b7; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 4px;" title="Open Interactive Tap-to-Reveal Answer Key"><i class="fa-solid fa-check-double"></i> <span>Answers</span></a>`
    : '';

  const msActionHtml = `
    <button type="button" class="urb-btn-ms" onclick="${msPdf && isVerifiedPdf(msPdf) ? `window.open('${resolvePdfUrl(msPdf)}', '_blank')` : `window.openCurricularPillar('${msHtml}', '${safeTitle} — Mark Scheme', '${msPdf}', 'MARK_SCHEME')`}" style="display: ${showMs ? 'inline-flex' : 'none'}; padding: 7px 9px; border-radius: 6px; font-size: 0.74rem; font-weight: 700; background: ${isRetrieval ? '#f1f5f9' : '#ecfdf5'}; color: ${isRetrieval ? '#1e293b' : '#065f46'}; border: 1px solid ${isRetrieval ? '#cbd5e1' : '#6ee7b7'}; cursor: pointer; align-items: center; justify-content: center; gap: 4px;" title="${isRetrieval ? 'Staff Only: Open Printable Answer Key PDF' : 'Staff Only: Open Workbook Mark Scheme & WAGOLLs'}">
      <i class="fa-solid fa-key"></i> <span>${isRetrieval ? 'Key PDF' : 'Key'}</span>
    </button>
  `;

  const staffPrintNote =
    staffActive && bucket.printSpec
      ? `<div style="margin-top: 7px; font-size: 0.68rem; color: #64748b; background: #f8fafc; padding: 4px 7px; border-radius: 4px; border: 1px dashed #cbd5e1;"><i class="fa-solid fa-print" style="margin-right: 4px; color: #475569;"></i>${bucket.printSpec}</div>`
      : '';

  return `
    <div class="urb-booklet-card" style="background: #ffffff; border: 1.5px solid #e2e8f0; border-top: 3.5px solid ${accentColor}; border-radius: 10px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; box-shadow: 0 2px 6px rgba(15,23,42,0.03);">
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 7px;">
          <span style="font-size: 0.65rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 2px 7px; border-radius: 4px; ${badgeClass}">
            ${badgeLabel}
          </span>
          <span class="urb-pages-badge" style="font-size: 0.69rem; font-weight: 700; color: #475569; background: #f8fafc; border: 1px solid #e2e8f0; padding: 2px 7px; border-radius: 4px;">${pages}</span>
        </div>
        <h4 style="margin: 0 0 4px 0; font-size: 0.92rem; font-weight: 800; color: #0f172a; line-height: 1.25;">${bucket.label}</h4>
        <p style="margin: 0; font-size: 0.76rem; line-height: 1.42; color: #475569;">${bucket.desc || ''}</p>
        ${selectHtml}
        ${staffPrintNote}
      </div>
      <div style="display: flex; align-items: center; gap: 6px; padding-top: 8px; border-top: 1px solid #f1f5f9; flex-wrap: wrap;">
        ${
          bucketKey === 'textbook'
            ? `<button type="button" class="urb-btn-flipbook" onclick="if(window.openDigitalTextbookReader){window.openDigitalTextbookReader('${unitId}', '${defaultItem.id || 'MAIN'}', 0);}else if(window.switchView){window.switchView('reader', '${unitId}:${defaultItem.id || 'MAIN'}:0');}" style="flex: 1.25; padding: 7px 10px; border-radius: 6px; font-size: 0.76rem; font-weight: 800; background: #0284c7; color: #ffffff; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px;" title="Open Interactive 2-Page Flipbook Textbook Reader">
                <i class="fa-solid fa-book-open"></i> <span>Flipbook</span>
              </button>`
            : ''
        }
        ${
          hasPdf
            ? `<a href="${resolvePdfUrl(pdfUrl)}" target="_blank" rel="noopener" class="urb-btn-open-pdf" style="flex: 1.15; padding: 7px 10px; border-radius: 6px; font-size: 0.76rem; font-weight: 700; background: #0f172a; color: #ffffff; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;" title="Open or download PDF (${dlName})">
                <i class="fa-solid fa-file-pdf" style="color: #f87171;"></i> <span>Open PDF</span>
              </a>`
            : `<button type="button" class="urb-btn-read" onclick="window.openCurricularPillar('${htmlUrl}', '${safeTitle}', '${pdfUrl || ''}', '${bucket.label.toUpperCase()}')" style="flex: 1.05; padding: 7px 10px; border-radius: 6px; font-size: 0.76rem; font-weight: 700; background: #0f172a; color: #ffffff; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px;">
                <i class="fa-solid fa-book-open-reader"></i> <span>Read</span>
              </button>
              ${pdfActionHtml}`
        }
        ${answersActionHtml}
        ${msActionHtml}
      </div>
    </div>
  `;
}

function renderPostcardsBookletCard(unitId) {
  const pc = resolvePostcardsForUnit(unitId);
  const badgeText = pc.isDirectUnitPack
    ? 'FREE · 8 PLATES'
    : pc.isSisterMatch
      ? 'FREE · MATCHED (8)'
      : 'FREE · SERIES I (16)';
  const pagesLabel = pc.cardCount === 8 ? '4p A4 Duplex' : '8p A4 Duplex';
  const desc = pc.isDirectUnitPack
    ? 'Museum-grade Public Domain praise postcards for this unit with scannable audio-story QR codes.'
    : pc.isSisterMatch
      ? 'Topic-matched Public Domain praise postcards ready for A4 duplex printing.'
      : 'Universal Series I Historian’s Collection — 16 museum-grade praise postcards.';
  return `
    <div class="urb-booklet-card" style="background: #ffffff; border: 1.5px solid #fde68a; border-top: 3.5px solid #d97706; border-radius: 10px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; box-shadow: 0 2px 6px rgba(15,23,42,0.03);">
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 7px;">
          <span style="font-size: 0.65rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 2px 7px; border-radius: 4px; background: #fffbeb; color: #92400e; border: 1px solid #fcd34d;">
            ${badgeText}
          </span>
          <span class="urb-pages-badge" style="font-size: 0.69rem; font-weight: 700; color: #475569; background: #f8fafc; border: 1px solid #e2e8f0; padding: 2px 7px; border-radius: 4px;">${pagesLabel}</span>
        </div>
        <h4 style="margin: 0 0 4px 0; font-size: 0.92rem; font-weight: 800; color: #0f172a; line-height: 1.25;">Praise Postcards</h4>
        <p style="margin: 0; font-size: 0.76rem; line-height: 1.42; color: #475569;">${desc}</p>
      </div>
      <div style="display: flex; align-items: center; gap: 6px; padding-top: 8px; border-top: 1px solid #f1f5f9; flex-wrap: wrap;">
        <a href="${pc.studioUrl}" target="_blank" rel="noopener" style="flex: 1.15; padding: 7px 10px; border-radius: 6px; font-size: 0.76rem; font-weight: 700; background: #b45309; color: #ffffff; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;" title="${pc.label}">
          <i class="fa-solid fa-award"></i> <span>Open &amp; Print</span>
        </a>
        <a href="${pc.directPdfUrl}" target="_blank" rel="noopener" style="flex: 1; padding: 7px 10px; border-radius: 6px; font-size: 0.76rem; font-weight: 700; background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;" title="Download ready-to-print A4 duplex PDF">
          <i class="fa-solid fa-file-pdf" style="color: #dc2626;"></i> <span>PDF ↓</span>
        </a>
      </div>
    </div>
  `;
}

function renderWorksheetsCard(unitId, worksheets) {
  if (!Array.isArray(worksheets) || worksheets.length === 0) return '';
  const first = worksheets[0];
  const safeTitle = String(first.label).replace(/'/g, "\\'");
  return `
    <div class="urb-booklet-card" style="background: #ffffff; border: 1.5px solid #e2e8f0; border-top: 3.5px solid #0284c7; border-radius: 10px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px;">
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 7px;">
          <span style="font-size: 0.65rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 2px 7px; border-radius: 4px; background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd;">A4 WORKSHEETS</span>
          <span style="font-size: 0.69rem; font-weight: 700; color: #475569; background: #f8fafc; border: 1px solid #e2e8f0; padding: 2px 7px; border-radius: 4px;">11 Lessons</span>
        </div>
        <h4 style="margin: 0 0 4px 0; font-size: 0.92rem; font-weight: 800; color: #0f172a;">Single-Lesson Worksheets</h4>
        <p style="margin: 0; font-size: 0.76rem; line-height: 1.42; color: #475569;">Individual 2–3 page A4 companion worksheets with optional craft sheets.</p>
        <select aria-label="Select Lesson Worksheet" onchange="window.onDrawerWorksheetSelect(this, '${unitId}')" style="margin-top: 8px; width: 100%; padding: 6px 8px; font-size: 0.75rem; font-weight: 700; color: #0f172a; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; cursor: pointer;">
          ${worksheets.map((w) => `<option value="${w.id}">${w.label}</option>`).join('')}
        </select>
      </div>
      <div style="display: flex; align-items: center; gap: 6px; padding-top: 8px; border-top: 1px solid #f1f5f9;">
        <button type="button" class="urb-btn-read" onclick="window.openCurricularPillar('${first.htmlUrl}', '${safeTitle}', '${first.pdfUrl}', 'WORKSHEET')" style="flex: 1.15; padding: 7px 10px; border-radius: 6px; font-size: 0.76rem; font-weight: 700; background: #0f172a; color: #ffffff; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px;">
          <i class="fa-solid fa-book-open-reader"></i> <span>Read</span>
        </button>
        <a href="${resolvePdfUrl(first.pdfUrl)}" download="${first.pdfUrl.split('/').pop()}" target="_blank" class="urb-btn-pdf" style="flex: 1; padding: 7px 10px; border-radius: 6px; font-size: 0.76rem; font-weight: 700; background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;">
          <i class="fa-solid fa-file-pdf" style="color: #dc2626;"></i> <span>PDF ↓</span>
        </a>
      </div>
    </div>
  `;
}

export function renderStickyUnitResourceBar(unitId, unitData) {
  if (!unitId || unitId === 'trip_ypres' || unitData?.type === 'trip') return '';
  const cfg = getUnitCatalogEntry(unitId) || {};
  const staffActive = isStaffModeActive();
  const isKs1 = String(unitId || '').toLowerCase().startsWith('ks1_') || Boolean(unitData?.is_ks1);
  const isKs2 = !isKs1 && (unitId === 'ks2_ww2' || String(unitId).startsWith('ks2'));
  const hasStartHereStrip =
    !isKs1 &&
    !isKs2 &&
    unitData?.type !== 'trip' &&
    unitId !== 'trip_ypres';

  // 1. Check last visited lesson on this device for 1-click Resume (or Start Lesson 1)
  let resumePillHtml = '';
  const lessons = Array.isArray(unitData?.lessons) ? unitData.lessons : [];
  const hasL0 = lessons[0] && (lessons[0].id === 'lesson_0' || /KT\s*1\.0/i.test(lessons[0].title || ''));
  if (typeof window !== 'undefined' && lessons.length > 0) {
    try {
      const savedIdxRaw = localStorage.getItem(`hh_last_lesson_${unitId}`);
      if (savedIdxRaw !== null) {
        const idx = parseInt(savedIdxRaw, 10);
        if (!isNaN(idx) && idx >= 0 && idx < lessons.length) {
          const numLabel = hasL0 ? (idx === 0 ? 'Intro' : `Lesson ${idx}`) : `Lesson ${idx + 1}`;
          resumePillHtml = `
            <button type="button" onclick="window.viewLessonDetail && window.viewLessonDetail(${idx})" style="background: #047857; color: #ffffff; border: 1px solid #34d399; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap;" title="Continue where you left off (${(lessons[idx].title || '').replace(/"/g, '&quot;')})">
              <i class="fa-solid fa-play" style="font-size: 0.68rem;"></i>
              <span>Resume: ${numLabel}</span>
            </button>
          `;
        }
      }
    } catch (e) {}
    if (!resumePillHtml) {
      const startLabel = hasL0 ? 'Start Intro' : 'Start Lesson 1';
      resumePillHtml = `
        <button type="button" onclick="window.viewLessonDetail && window.viewLessonDetail(0)" style="background: #047857; color: #ffffff; border: 1px solid #34d399; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap;" title="Open ${startLabel} (${(lessons[0].title || '').replace(/"/g, '&quot;')})">
          <i class="fa-solid fa-play" style="font-size: 0.68rem;"></i>
          <span>${startLabel}</span>
        </button>
      `;
    }
  }

  // 2. Key Topic instant jump pills (GCSE courses)
  const ktPillsInner = Array.isArray(cfg.keyTopics)
    ? cfg.keyTopics
        .map(
          (kt) => `
        <button type="button" onclick="window.jumpToKeyTopicSection('${kt.id}')" title="Jump to ${kt.label}" style="background: #1e293b; color: #e2e8f0; border: 1px solid #475569; border-radius: 7px; padding: 6px 10px; font-size: 0.76rem; font-weight: 700; cursor: pointer; white-space: nowrap; transition: all 0.15s ease;" onmouseover="this.style.background='#2563eb';this.style.borderColor='#60a5fa';this.style.color='#fff';" onmouseout="this.style.background='#1e293b';this.style.borderColor='#475569';this.style.color='#e2e8f0';">
          ${kt.shortLabel}
        </button>
      `,
        )
        .join('')
    : '';
  const ktPillsHtml = ktPillsInner
    ? `<span style="font-size: 0.68rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #94a3b8; margin-left: 6px; margin-right: 2px;">Jump to:</span>${ktPillsInner}`
    : '';

  // 3. Build Printable Booklets Panel
  const allowPdfs = canAccessUnitPdfs(unitId);
  const isKs2OrKs3 = isKs2 || cfg.stage === 'ks2' || cfg.stage === 'ks3';
  const bookletCards = !allowPdfs
    ? []
    : [
    renderBookletCard(unitId, 'textbook', cfg.textbook, '#2563eb', 'background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;', staffActive),
    renderBookletCard(unitId, 'workbook', cfg.workbook, '#d97706', 'background:#fffbeb;color:#b45309;border:1px solid #fde68a;', staffActive),
    renderBookletCard(unitId, 'retrieval', cfg.retrieval, '#7c3aed', 'background:#f5f3ff;color:#6d28d9;border:1px solid #ddd6fe;', staffActive),
    cfg.quickStoryPack && cfg.quickStoryPack.pdfUrl && isVerifiedPdf(cfg.quickStoryPack.pdfUrl)
      ? renderBookletCard(
          unitId,
          'quickStoryPack',
          { ...cfg.quickStoryPack, optionalBadge: 'QUICK STORY PACK' },
          '#0284c7',
          'background:#e0f2fe;color:#0369a1;border:1px solid #bae6fd;',
          staffActive,
        )
      : '',
    cfg.rapidRevisionPack && cfg.rapidRevisionPack.pdfUrl && isVerifiedPdf(cfg.rapidRevisionPack.pdfUrl)
      ? renderBookletCard(
          unitId,
          'rapidRevisionPack',
          { ...cfg.rapidRevisionPack, optionalBadge: '1-MIN REVISION PACK' },
          '#059669',
          'background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;',
          staffActive,
        )
      : '',
    cfg.rapidRevisionCards && cfg.rapidRevisionCards.pdfUrl && isVerifiedPdf(cfg.rapidRevisionCards.pdfUrl)
      ? renderBookletCard(
          unitId,
          'rapidRevisionCards',
          { ...cfg.rapidRevisionCards, optionalBadge: 'REVISION CARDS' },
          '#0f766e',
          'background:#f0fdfa;color:#115e59;border:1px solid #99f6e4;',
          staffActive,
        )
      : '',
    cfg.visualAtlas && cfg.visualAtlas.pdfUrl && isVerifiedPdf(cfg.visualAtlas.pdfUrl)
      ? renderBookletCard(
          unitId,
          'visualAtlas',
          { ...cfg.visualAtlas, optionalBadge: 'STAFF PASSKEY · SERIES 2' },
          '#4338ca',
          'background:#eef2ff;color:#3730a3;border:1px solid #c7d2fe;',
          staffActive,
        )
      : '',
    isKs2OrKs3
      ? renderBookletCard(
          unitId,
          'literaryAnthology',
          cfg.literaryAnthology,
          '#4f46e5',
          'background:#eef2ff;color:#3730a3;border:1px solid #c7d2fe;',
          staffActive,
        )
      : '',
    renderBookletCard(unitId, 'revisionGuide', cfg.revisionGuide, '#0d9488', 'background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;', staffActive),
    renderWorksheetsCard(unitId, cfg.worksheets),
    renderBookletCard(unitId, 'schemeOfWork', cfg.schemeOfWork, '#be185d', 'background:#fdf2f8;color:#9d174d;border:1px solid #fbcfe8;', staffActive),
    renderPostcardsBookletCard(unitId),
    cfg.sourceBibliography && cfg.sourceBibliography.pdfUrl && isVerifiedPdf(cfg.sourceBibliography.pdfUrl)
      ? renderBookletCard(
          unitId,
          'sourceBibliography',
          {
            ...cfg.sourceBibliography,
            desc:
              cfg.sourceBibliography.desc ||
              'Verified archival image provenance, holding collections & commercial rights register.',
            optionalBadge: 'PROVENANCE',
          },
          '#475569',
          'background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;',
          staffActive,
        )
      : '',
  ].filter(Boolean);

  // 4. Build HistoryStep Playlist + Infographics Panel
  const manifest = (typeof window !== 'undefined' && window.__INFOGRAPHICS_MANIFEST__) || {};
  const rawManifestItems = Array.isArray(manifest[unitId])
    ? manifest[unitId].filter((it) => it && (isKs2 ? it.type === 'visual_story_sheet' : (it.image || it.interactiveUrl)))
    : [];
  const storyItems = rawManifestItems.filter((it) => it && it.type === 'visual_story_sheet' && it.interactiveUrl);
  const nonStoryManifestItems = rawManifestItems.filter((it) => it && it.type !== 'visual_story_sheet');

  let qsProgress = {};
  if (typeof window !== 'undefined') {
    try {
      const store = JSON.parse(localStorage.getItem('hh_quick_story_progress_v1') || '{}');
      qsProgress = store[unitId] || {};
    } catch (_) {}
  }

  const extractStepKt = (it, idx) => {
    const src = `${it.ktBadge || ''} ${it.topic || ''}`;
    const m = src.match(/\bKT\s*(\d+)/i);
    if (m) return `KT${m[1]}`;
    const pm = src.match(/\bPart\s*(\d+)/i);
    if (pm) return `Part ${pm[1]}`;
    return storyItems.length > 8 ? `Part ${Math.floor(idx / 4) + 1}` : 'All';
  };

  const playlistHtml = (() => {
    if (!storyItems.length) return '';
    const totalSec = storyItems.reduce((s, it) => s + (Number(it.durationSec) || 165), 0);
    const totalMins = Math.max(1, Math.round(totalSec / 60));
    const watchedCount = storyItems.filter((it) => qsProgress[it.lessonId]?.watched).length;
    const pct = Math.round((watchedCount / storyItems.length) * 100);
    const firstUnwatchedIdx = Math.max(0, storyItems.findIndex((it) => !qsProgress[it.lessonId]?.watched));
    const hasProgress = watchedCount > 0 && watchedCount < storyItems.length;
    const unitNounSingular = isKs2 ? 'Story' : 'Step';
    const unitNounPlural = isKs2 ? 'Stories' : 'Steps';

    const ktSet = [];
    storyItems.forEach((it, idx) => {
      const kt = extractStepKt(it, idx);
      if (kt !== 'All' && !ktSet.includes(kt)) ktSet.push(kt);
    });

    if (typeof window !== 'undefined') {
      window.__hhPlaylistItems = window.__hhPlaylistItems || {};
      window.__hhPlaylistItems[unitId] = storyItems;
      window.__hhLaunchPlaylistScope = (uId, ktFilter = 'ALL', startIdx = 0) => {
        const all = (window.__hhPlaylistItems && window.__hhPlaylistItems[uId]) || [];
        const subset = ktFilter === 'ALL' ? all : all.filter((it, idx) => extractStepKt(it, idx) === ktFilter);
        if (!subset.length) return;
        if (typeof window.openHistoryStepPlaylist === 'function') {
          window.openHistoryStepPlaylist({ unitId: uId, items: subset, startIndex: startIdx, autoplay: true });
        } else if (typeof window.openInfographicModal === 'function') {
          window.openInfographicModal({ unitId: uId, items: subset, startIndex: startIdx, initialMode: 'interactive' });
        }
      };
      window.__hhCopyCinemaPlaylistLink = (uId, btnEl) => {
        const shareUrl = `${window.location.origin}/?unit=${encodeURIComponent(uId)}&view=cinema`;
        const markCopied = () => {
          if (!btnEl) return;
          if (!btnEl.dataset.origHtml) btnEl.dataset.origHtml = btnEl.innerHTML;
          btnEl.innerHTML = '<i class="fa-solid fa-check" style="color:#34d399;"></i> <span>Link Copied</span>';
          setTimeout(() => {
            if (btnEl && btnEl.dataset.origHtml) btnEl.innerHTML = btnEl.dataset.origHtml;
          }, 1800);
        };
        const fallbackCopy = () => {
          try {
            const ta = document.createElement('textarea');
            ta.value = shareUrl;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            markCopied();
          } catch (_) {}
        };
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(shareUrl).then(markCopied).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
      };
      window.__hhOpenStepSummary = (uId, idx) => {
        const all = (window.__hhPlaylistItems && window.__hhPlaylistItems[uId]) || [];
        const item = all[idx];
        if (!item || typeof window.openInfographicModal !== 'function') return;
        window.openInfographicModal({
          items: [item],
          startIndex: 0,
          initialMode: 'interactive',
          initialCinemaView: 'sheet',
        });
      };
      window.__hhFilterPlaylistDrawer = (uId, ktFilter = 'ALL') => {
        const host = document.getElementById(`hh-playlist-host-${uId}`);
        if (!host) return;
        const nounPlural = host.getAttribute('data-is-ks2') === '1' ? 'Stories' : 'Steps';
        host.setAttribute('data-kt-filter', ktFilter);
        host.querySelectorAll('.hh-pl-kt-btn').forEach((b) => {
          const active = b.getAttribute('data-kt') === ktFilter;
          b.style.background = active ? '#0284c7' : '#e2e8f0';
          b.style.color = active ? '#ffffff' : '#334155';
        });
        let visibleCount = 0;
        host.querySelectorAll('.hh-pl-row').forEach((row) => {
          const match = ktFilter === 'ALL' || row.getAttribute('data-kt') === ktFilter;
          row.style.display = match ? 'flex' : 'none';
          if (match) visibleCount++;
        });
        const ktPlayBtn = host.querySelector('.hh-pl-play-scope-btn');
        if (ktPlayBtn) {
          ktPlayBtn.setAttribute('onclick', `window.__hhLaunchPlaylistScope('${uId}', '${ktFilter}', 0)`);
          ktPlayBtn.innerHTML = `<i class="fa-solid fa-play"></i> <span>${ktFilter === 'ALL' ? `Play All (${visibleCount} ${nounPlural})` : `Play ${ktFilter} (${visibleCount} ${nounPlural})`}</span>`;
        }
      };
      if (!window.__hhPlaylistProgressListenerBound) {
        window.__hhPlaylistProgressListenerBound = true;
        window.addEventListener('hh-quick-story-progress-updated', (ev) => {
          const uId = ev?.detail?.unitId;
          if (!uId) return;
          const host = document.getElementById(`hh-playlist-host-${uId}`);
          if (!host) return;
          const hostIsKs2 = host.getAttribute('data-is-ks2') === '1';
          try {
            const store = JSON.parse(localStorage.getItem('hh_quick_story_progress_v1') || '{}');
            const pMap = store[uId] || {};
            const rows = Array.from(host.querySelectorAll('.hh-pl-row'));
            let done = 0;
            rows.forEach((row) => {
              const lid = row.getAttribute('data-lesson-id');
              const rec = pMap[lid];
              const badge = row.querySelector('.hh-pl-status');
              if (rec?.watched) done++;
              if (badge) {
                if (typeof rec?.quickCheckScore === 'number') {
                  badge.innerHTML = `<span style="background:#dcfce7;color:#166534;padding:2px 8px;border-radius:999px;font-size:0.68rem;font-weight:800;">✓ ${rec.quickCheckScore}/${rec.quickCheckTotal || 3}</span>`;
                } else if (rec?.watched) {
                  badge.innerHTML = `<span style="background:#e0f2fe;color:#0369a1;padding:2px 8px;border-radius:999px;font-size:0.68rem;font-weight:800;">✓ Watched</span>`;
                }
              }
            });
            const bar = host.querySelector('.hh-pl-prog-fill');
            const lbl = host.querySelector('.hh-pl-prog-lbl');
            if (bar) bar.style.width = `${Math.round((done / Math.max(1, rows.length)) * 100)}%`;
            if (lbl) lbl.textContent = `${done} / ${rows.length} ${hostIsKs2 ? 'Stories Watched' : 'Steps Completed'}`;
          } catch (_) {}
        });
      }
    }

    const fmtSec = (s) => {
      const n = Math.max(30, Math.round(Number(s) || 165));
      return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
    };

    const rowsHtml = storyItems
      .map((it, idx) => {
        const sNum = it.stepNum || idx + 1;
        const kt = extractStepKt(it, idx);
        const rec = qsProgress[it.lessonId];
        const statusHtml =
          typeof rec?.quickCheckScore === 'number'
            ? `<span style="background:#dcfce7;color:#166534;padding:2px 8px;border-radius:999px;font-size:0.68rem;font-weight:800;">✓ ${rec.quickCheckScore}/${rec.quickCheckTotal || 3}</span>`
            : rec?.watched
              ? `<span style="background:#e0f2fe;color:#0369a1;padding:2px 8px;border-radius:999px;font-size:0.68rem;font-weight:800;">✓ Watched</span>`
              : `<span style="color:#94a3b8;font-size:0.68rem;font-weight:700;">Up next</span>`;
        return `
          <div class="hh-pl-row" data-kt="${kt}" data-lesson-id="${it.lessonId || ''}" onclick="window.__hhLaunchPlaylistScope('${unitId}', 'ALL', ${idx})" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;background:#ffffff;border:1px solid #e2e8f0;border-radius:9px;cursor:pointer;transition:border-color 0.15s ease;" onmouseover="this.style.borderColor='#0284c7'" onmouseout="this.style.borderColor='#e2e8f0'">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
              <span style="background:#0f172a;color:#fbbf24;font-size:0.68rem;font-weight:900;padding:3px 8px;border-radius:6px;white-space:nowrap;flex-shrink:0;">${isKs2 ? 'STORY' : 'STEP'} ${sNum}</span>
              <div style="min-width:0;flex:1;">
                <div style="font-size:0.84rem;font-weight:800;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${it.title}</div>
                ${!isKs2 && it.examStem ? `<div style="font-size:0.71rem;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🎯 ${it.examStem}</div>` : ''}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
              <span class="hh-pl-status">${statusHtml}</span>
              <span style="font-size:0.72rem;font-weight:700;color:#475569;font-variant-numeric:tabular-nums;">${fmtSec(it.durationSec)}</span>
              <button type="button" onclick="event.stopPropagation(); window.__hhOpenStepSummary('${unitId}', ${idx})" title="Open 1-Page Summary &amp; Test Me" style="background:#f8fafc;color:#1e293b;border:1px solid #cbd5e1;border-radius:6px;padding:4px 8px;font-size:0.7rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
                <i class="fa-solid fa-table-cells-large" style="color:#0284c7;"></i> <span>Summary</span>
              </button>
              <span style="width:26px;height:26px;border-radius:50%;background:#eff6ff;color:#0284c7;display:inline-flex;align-items:center;justify-content:center;font-size:0.7rem;"><i class="fa-solid fa-play"></i></span>
            </div>
          </div>`;
      })
      .join('');

    return `
      <div id="hh-playlist-host-${unitId}" data-kt-filter="ALL" data-is-ks2="${isKs2 ? '1' : '0'}" style="display:flex;flex-direction:column;gap:12px;">
        <div style="background:linear-gradient(135deg,#0f172a 0%,#172554 100%);color:#f8fafc;border-radius:12px;padding:14px 16px;border:1.5px solid #1e3a8a;display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div>
              <div style="font-size:0.68rem;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:#fbbf24;">${isKs2 ? 'Storytime Cinema Playlist' : 'HistoryStep Audio-Visual Playlist'} • ~${totalMins} mins total</div>
              <div style="font-size:1.05rem;font-weight:800;color:#ffffff;margin-top:2px;">${isKs2 ? `Watch &amp; Listen Straight Through: Story 1 to Story ${storyItems.length}` : `Listen Straight Through: Step 1 to Step ${storyItems.length}`}</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="hh-pl-play-scope-btn" onclick="window.__hhLaunchPlaylistScope('${unitId}', 'ALL', 0)" style="background:linear-gradient(135deg,#f59e0b,#ea580c);color:#0f172a;border:1px solid #fde68a;border-radius:8px;padding:8px 14px;font-size:0.8rem;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                <i class="fa-solid fa-play"></i> <span>Play All (${storyItems.length} ${unitNounPlural})</span>
              </button>
              ${
                hasProgress
                  ? `<button type="button" onclick="window.__hhLaunchPlaylistScope('${unitId}', 'ALL', ${firstUnwatchedIdx})" style="background:#0284c7;color:#ffffff;border:1px solid #38bdf8;border-radius:8px;padding:8px 13px;font-size:0.78rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                      <i class="fa-solid fa-forward"></i> <span>Continue from ${unitNounSingular} ${firstUnwatchedIdx + 1}</span>
                    </button>`
                  : ''
              }
              <button type="button" onclick="window.__hhCopyCinemaPlaylistLink('${unitId}', this)" style="background:rgba(255,255,255,0.08);color:#e2e8f0;border:1px solid rgba(148,163,184,0.38);border-radius:8px;padding:8px 12px;font-size:0.76rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:5px;" title="Copy shareable Course Cinema link">
                <i class="fa-solid fa-link"></i> <span>Copy Link</span>
              </button>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="flex:1;height:7px;background:rgba(255,255,255,0.14);border-radius:999px;overflow:hidden;">
              <div class="hh-pl-prog-fill" style="height:100%;width:${pct}%;background:linear-gradient(90deg,#f59e0b,#34d399);border-radius:999px;"></div>
            </div>
            <span class="hh-pl-prog-lbl" style="font-size:0.74rem;font-weight:800;color:#cbd5e1;white-space:nowrap;">${watchedCount} / ${storyItems.length} ${isKs2 ? 'Stories Watched' : 'Steps Completed'}</span>
          </div>
        </div>

        ${
          ktSet.length > 1
            ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span style="font-size:0.7rem;font-weight:800;text-transform:uppercase;color:#64748b;margin-right:2px;">Filter:</span>
                <button type="button" class="hh-pl-kt-btn" data-kt="ALL" onclick="window.__hhFilterPlaylistDrawer('${unitId}', 'ALL')" style="background:#0284c7;color:#ffffff;border:none;border-radius:999px;padding:4px 11px;font-size:0.73rem;font-weight:800;cursor:pointer;">All (${storyItems.length})</button>
                ${ktSet.map((kt) => `<button type="button" class="hh-pl-kt-btn" data-kt="${kt}" onclick="window.__hhFilterPlaylistDrawer('${unitId}', '${kt}')" style="background:#e2e8f0;color:#334155;border:none;border-radius:999px;padding:4px 11px;font-size:0.73rem;font-weight:800;cursor:pointer;">${kt}</button>`).join('')}
              </div>`
            : ''
        }

        <div style="display:flex;flex-direction:column;gap:7px;">
          ${rowsHtml}
        </div>
      </div>`;
  })();

  const storySlugSet = new Set(storyItems.map((it) => it.slug).filter(Boolean));
  const filteredCatalogInfos = (Array.isArray(cfg.courseInfographics) ? cfg.courseInfographics : []).filter((info) => {
    if (!info || !info.slug) return false;
    if (storySlugSet.has(info.slug)) return false;
    if (storyItems.length > 0 && /_visual_story_sheet$/i.test(String(info.slug))) return false;
    return true;
  });
  const courseInfos = filteredCatalogInfos.length > 0
    ? filteredCatalogInfos
    : nonStoryManifestItems.slice(0, 4).map((it) => ({
        slug: it.slug,
        label: it.title,
        desc: it.topic || '',
        thumbUrl: it.thumbUrl || it.image || '',
      }));
  const hasInfographics = courseInfos.length > 0 || storyItems.length > 0;

  const infographicCardsHtml = courseInfos
    .map(
      (info) => `
      <div onclick="if(window.openInfographicModal){window.openInfographicModal('${info.slug}');}" style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 10px; overflow: hidden; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; transition: transform 0.15s ease, box-shadow 0.15s ease;" onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 8px 18px rgba(15,23,42,0.08)';" onmouseout="this.style.transform='none';this.style.boxShadow='none';">
        <div style="height: 112px; background-image: url('${info.thumbUrl}'); background-size: cover; background-position: top center; position: relative; border-bottom: 1px solid #e2e8f0;">
          <span style="position: absolute; bottom: 7px; right: 7px; background: rgba(15, 23, 42, 0.88); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.45); font-size: 0.62rem; font-weight: 800; text-transform: uppercase; padding: 2px 7px; border-radius: 4px;">Visual Overview</span>
        </div>
        <div style="padding: 11px 13px; display: flex; flex-direction: column; gap: 6px; flex: 1; justify-content: space-between;">
          <div>
            <h4 style="margin: 0 0 3px 0; font-size: 0.86rem; font-weight: 800; color: #0f172a; line-height: 1.25;">${info.label}</h4>
            <p style="margin: 0; font-size: 0.73rem; color: #64748b; line-height: 1.38;">${info.desc || ''}</p>
          </div>
          <span style="font-size: 0.75rem; font-weight: 700; color: #0284c7; display: inline-flex; align-items: center; gap: 5px;">
            <i class="fa-solid fa-magnifying-glass-plus"></i> Open Visual
          </span>
        </div>
      </div>
    `,
    )
    .join('');

  // 5. Build Games, Quiz & Timeline Panel (enabled across all 26 active curriculum units)
  const hasTimeline = Boolean(unitId);
  const individualsCount = Array.isArray(unitData?.key_individuals) ? unitData.key_individuals.length : 0;

  const hasExamHub = Boolean(
    !isKs2 &&
      (cfg.stage === 'gcse' ||
        (Array.isArray(unitData?.mock_exams) && unitData.mock_exams.length > 0)),
  );
  const hasRapidMap = Boolean(
    !isKs1 &&
      !isKs2 &&
      typeof window !== 'undefined' &&
      typeof window.hasRapidMapUnit === 'function' &&
      window.hasRapidMapUnit(unitId),
  );
  const fallbackRapidCount = Array.isArray(unitData?.lessons) ? unitData.lessons.length : 16;
  const rapidMapCount =
    typeof window !== 'undefined' && typeof window.getRapidMapCount === 'function'
      ? window.getRapidMapCount(unitId, fallbackRapidCount)
      : fallbackRapidCount;

  // Mobile Pupil Zero-PDF Quick Study Bar (Hidden on Desktop >= 933px & Staff Mode via CSS)
  const mobileLessonCount = Array.isArray(unitData?.lessons) ? unitData.lessons.length : 0;
  let mobileResumeIdx = 0;
  let mobileHasSavedResume = false;
  if (typeof window !== 'undefined') {
    try {
      const rawSaved = localStorage.getItem(`hh_last_lesson_${unitId}`);
      if (rawSaved !== null) {
        const parsedIdx = parseInt(rawSaved, 10);
        if (!isNaN(parsedIdx) && parsedIdx >= 0 && parsedIdx < Math.max(1, mobileLessonCount)) {
          mobileResumeIdx = parsedIdx;
          mobileHasSavedResume = true;
        }
      }
    } catch (e) {}
  }
  const hasAnyCloze = Array.isArray(unitData?.lessons) && unitData.lessons.some((l) => typeof l?.vocab_cloze_text === 'string' && l.vocab_cloze_text.includes('['));
  const mobileFirstStoryLessonId =
    (Array.isArray(unitData?.lessons) &&
      (unitData.lessons[mobileResumeIdx]?.id || unitData.lessons[0]?.id)) ||
    'lesson_1';

  const mobilePupilStripHtml = isKs1
    ? `
    <div id="hh-mobile-unit-strip" class="hh-mobile-unit-strip no-print">
      <div class="hh-mus-scroll">
        <button type="button" class="hh-mus-pill hh-mus-pill-primary" onclick="window.viewLessonDetail && window.viewLessonDetail(${mobileResumeIdx})">
          <i class="fa-solid fa-play"></i>
          <span>${mobileHasSavedResume ? `Resume L${mobileResumeIdx + 1}` : 'Start Lesson 1'}</span>
        </button>
        <button type="button" class="hh-mus-pill" onclick="window.switchView && window.switchView('interactive', '${unitId}')">
          <i class="fa-solid fa-star" style="color:#fbbf24;"></i>
          <span>Picture Quiz</span>
        </button>
        <button type="button" class="hh-mus-pill" onclick="window.switchView && window.switchView('timeline', '${unitId}')">
          <i class="fa-solid fa-compass" style="color:#2dd4bf;"></i>
          <span>Story Timeline</span>
        </button>
        ${
          individualsCount > 0
            ? `<button type="button" class="hh-mus-pill" onclick="window.switchView && window.switchView('individuals', '${unitId}')">
                <i class="fa-solid fa-users" style="color:#38bdf8;"></i>
                <span>People</span>
              </button>`
            : ''
        }
        <a class="hh-mus-pill" href="/units/${encodeURIComponent(unitId)}/textbook.html" target="_blank" rel="noopener" style="text-decoration:none;">
          <i class="fa-solid fa-book-open-reader" style="color:#fbbf24;"></i>
          <span>Storybook</span>
        </a>
      </div>
    </div>
  `
    : `
    <div id="hh-mobile-unit-strip" class="hh-mobile-unit-strip no-print">
      <div class="hh-mus-scroll">
        <button type="button" class="hh-mus-pill hh-mus-pill-primary" onclick="window.viewLessonDetail && window.viewLessonDetail(${mobileResumeIdx})">
          <i class="fa-solid fa-play"></i>
          <span>${mobileHasSavedResume ? `Resume L${mobileResumeIdx + 1}` : 'Start Lesson 1'}</span>
        </button>
        ${
          hasExamHub
            ? `<button type="button" class="hh-mus-pill hh-mus-pill-revise" onclick="window.hhOpenGcseGuidedRevision && window.hhOpenGcseGuidedRevision('${unitId}')">
                <i class="fa-solid fa-stopwatch" style="color:#fde047;"></i>
                <span>10-Min Revision</span>
              </button>`
            : hasInfographics
              ? `<button type="button" class="hh-mus-pill" onclick="if(window.openHistoryStepPlaylist && window.__hhPlaylistItems?.['${unitId}']?.length){window.openHistoryStepPlaylist({ unitId: '${unitId}', items: window.__hhPlaylistItems['${unitId}'], startIndex: ${mobileResumeIdx}, autoplay: true });}else if(window.openLessonInfographicModal){window.openLessonInfographicModal('${mobileFirstStoryLessonId}', '${unitId}');}">
                  <i class="fa-solid fa-film" style="color:#fbbf24;"></i>
                  <span>${isKs2 ? 'Storytime Cinema' : '2-Min Stories'}</span>
                </button>`
              : ''
        }
        ${
          hasRapidMap
            ? `<button type="button" class="hh-mus-pill" style="border-color: rgba(52, 211, 153, 0.65); background: rgba(6, 78, 59, 0.35);" onclick="window.openRapidMapModal && window.openRapidMapModal('${unitId}', null, { autoNext: true })">
                <i class="fa-solid fa-bolt" style="color:#34d399;"></i>
                <span>1-Min Recaps</span>
              </button>`
            : ''
        }
        <button type="button" class="hh-mus-pill" onclick="window.switchView && window.switchView('interactive', '${unitId}', false, { mode: 'mcq' })">
          <i class="fa-solid fa-bolt" style="color:#fbbf24;"></i>
          <span>Quiz</span>
        </button>
        ${
          hasExamHub
            ? `<button type="button" class="hh-mus-pill hh-mus-pill-exam" onclick="window.switchView && window.switchView('exam-trainer', '${unitId}')">
                <i class="fa-solid fa-bullseye" style="color:#a5b4fc;"></i>
                <span>Exam Practice</span>
              </button>`
            : `<button type="button" class="hh-mus-pill" onclick="if(window.launchUnitArcade){window.launchUnitArcade('${unitId}', 'all', 'lobby');}else if(window.switchView){window.switchView('arcade', '${unitId}');}">
                <i class="fa-solid fa-gamepad" style="color:#34d399;"></i>
                <span>${isKs2 ? 'Challenges' : 'Games'}</span>
              </button>`
        }
        <button type="button" class="hh-mus-pill" popovertarget="hh-mus-more-popover-${unitId}" aria-haspopup="true" onclick="if(!Object.hasOwn(HTMLElement.prototype,'popover')){const p=document.getElementById('hh-mus-more-popover-${unitId}');if(p)p.classList.toggle(':popover-open');}">
          <span>More</span>
          <i class="fa-solid fa-chevron-down" style="font-size:0.65rem;opacity:0.8;"></i>
        </button>
      </div>
      <div id="hh-mus-more-popover-${unitId}" popover="auto" class="hh-mus-more-popover" role="region" aria-label="More study tools">
        <div class="hh-mus-more-head">
          <span>More Ways to Revise</span>
          <button type="button" class="hh-mus-more-close" aria-label="Close" popovertarget="hh-mus-more-popover-${unitId}" popovertargetaction="hide" onclick="if(!Object.hasOwn(HTMLElement.prototype,'popover')){const p=document.getElementById('hh-mus-more-popover-${unitId}');if(p)p.classList.remove(':popover-open');}">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="hh-mus-more-grid">
          ${
            hasExamHub && hasInfographics
              ? `<button type="button" class="hh-mus-more-item" onclick="document.getElementById('hh-mus-more-popover-${unitId}')?.hidePopover?.();if(window.openHistoryStepPlaylist && window.__hhPlaylistItems?.['${unitId}']?.length){window.openHistoryStepPlaylist({ unitId: '${unitId}', items: window.__hhPlaylistItems['${unitId}'], startIndex: ${mobileResumeIdx}, autoplay: true });}else if(window.openLessonInfographicModal){window.openLessonInfographicModal('${mobileFirstStoryLessonId}', '${unitId}');}">
                  <i class="fa-solid fa-film" style="color:#fbbf24;"></i>
                  <span>2-Min Stories</span>
                </button>`
              : ''
          }
          ${
            hasAnyCloze
              ? `<button type="button" class="hh-mus-more-item" onclick="document.getElementById('hh-mus-more-popover-${unitId}')?.hidePopover?.();window.switchView && window.switchView('interactive', '${unitId}', false, { mode: 'cloze' })">
                  <i class="fa-solid fa-puzzle-piece" style="color:#38bdf8;"></i>
                  <span>Gap Fill</span>
                </button>`
              : ''
          }
          ${
            hasExamHub
              ? `<button type="button" class="hh-mus-more-item" onclick="document.getElementById('hh-mus-more-popover-${unitId}')?.hidePopover?.();if(window.launchUnitArcade){window.launchUnitArcade('${unitId}', 'all', 'lobby');}else if(window.switchView){window.switchView('arcade', '${unitId}');}">
                  <i class="fa-solid fa-gamepad" style="color:#34d399;"></i>
                  <span>Games</span>
                </button>`
              : ''
          }
          <button type="button" class="hh-mus-more-item" onclick="document.getElementById('hh-mus-more-popover-${unitId}')?.hidePopover?.();window.switchView && window.switchView('timeline', '${unitId}')">
            <i class="fa-solid fa-clock-rotate-left" style="color:#2dd4bf;"></i>
            <span>${isKs2 ? 'Story Timeline' : 'Timeline'}</span>
          </button>
          <button type="button" class="hh-mus-more-item" onclick="document.getElementById('hh-mus-more-popover-${unitId}')?.hidePopover?.();window.switchView && window.switchView('mindmap', '${unitId}')">
            <i class="fa-solid fa-diagram-project" style="color:#fbbf24;"></i>
            <span>Mind Map</span>
          </button>
        </div>
      </div>
      ${
        ktPillsHtml
          ? `<div class="hh-mus-kt-row">${ktPillsHtml}</div>`
          : ''
      }
    </div>
  `;

  if (typeof window !== 'undefined' && !(window.__INFOGRAPHICS_MANIFEST__ && Array.isArray(window.__INFOGRAPHICS_MANIFEST__[unitId]))) {
    window.__hhStickyManifestHook = { unitId, unitData };
    if (!window.__hhStickyManifestListenerBound) {
      window.__hhStickyManifestListenerBound = true;
      window.addEventListener('hh-infographics-manifest-ready', () => {
        const hook = window.__hhStickyManifestHook;
        if (!hook) return;
        const wrapper = document.getElementById('unit-sticky-bar-wrapper');
        if (!wrapper || wrapper.getAttribute('data-unit-id') !== hook.unitId) return;
        const openPanel = document.getElementById('unit-sticky-drawer-shell')?.getAttribute('data-open-panel') || '';
        wrapper.outerHTML = renderStickyUnitResourceBar(hook.unitId, hook.unitData);
        if (openPanel && typeof window.toggleUnitResourceDrawer === 'function') {
          window.toggleUnitResourceDrawer(openPanel);
        }
      });
    }
  }

  if (typeof window !== 'undefined' && !window.__hhOpenUnitTopBarAtlas) {
    window.__hhOpenUnitTopBarAtlas = function (uId) {
      const id = String(uId || '').trim();
      if (!id) return;
      if (id.startsWith('ocr_')) {
        import('../ocr_ancient_atlas.js').then((m) => m.openOcrAncientAtlasModal?.(id, 'all'));
        return;
      }
      if (id === 'first_british_empire') {
        import('../fbe_empire_atlas.js').then((m) => m.openFbeEmpireAtlasModal?.({ lessonIndex: 0 }));
        return;
      }
      if (id === 'cme_new') {
        import('../cme_theater_map.js').then((m) => m.openCmeTheaterMapModal?.({ lessonIndex: 0 }));
        return;
      }
      if (id === 'american_west') {
        import('../aw_frontier_atlas.js').then((m) => m.openAwFrontierAtlasModal?.({ lessonIndex: 0 }));
        return;
      }
      if (id === 'crime_punishment') {
        import('../cp_britain_whitechapel_atlas.js').then((m) => m.openCpBritainAtlasModal?.({ lessonIndex: 16 }));
        return;
      }
      import('../unit_era_atlas_modal.js').then((m) => m.openUnitEraAtlasModal?.(id, { lessonIndex: 0 }));
    };
  }

  return `
    <div id="unit-sticky-bar-wrapper" data-unit-id="${unitId}" class="no-print" style="position: sticky; top: 0; z-index: 45;">
      ${mobilePupilStripHtml}
      <div id="unit-sticky-classroom-bar" style="background: #0f172a; border-bottom: 1px solid #334155; padding: 9px 26px;">
        <div style="max-width: 100%; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <!-- Left: Daily Lesson Speed Launch -->
          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            ${hasStartHereStrip ? '' : resumePillHtml}
            ${ktPillsHtml}
            ${
              hasStartHereStrip && !ktPillsHtml
                ? `<span style="font-size: 0.76rem; font-weight: 700; color: #94a3b8; letter-spacing: 0.03em;">Course Tools</span>`
                : !hasStartHereStrip && !resumePillHtml && !ktPillsHtml
                  ? `<span style="font-size: 0.76rem; font-weight: 700; color: #94a3b8; letter-spacing: 0.03em;"><i class="fa-solid fa-compass" style="color:#38bdf8;margin-right:5px;"></i>Select an enquiry below to begin</span>`
                  : ''
            }
          </div>

          <!-- Right: Single-Home On-Demand Resource Drawers (Unique Unit Actions Only) -->
          <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
            ${
              hasRapidMap
                ? `
              <button type="button" id="unit-bar-btn-rapid-map" onclick="window.openRapidMapModal && window.openRapidMapModal('${unitId}', null, { autoNext: true })" style="background: linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(5, 150, 105, 0.18)); color: #ecfdf5; border: 1px solid rgba(52, 211, 153, 0.72); border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;" title="Open 1-minute recaps (3 key points + verdict + Hide &amp; Blurt)">
                <i class="fa-solid fa-bolt" style="color: #34d399;"></i>
                <span>1-Min Recaps (${rapidMapCount})</span>
              </button>`
                : ''
            }
            ${
              storyItems.length > 0
                ? `
              <button type="button" id="unit-bar-btn-infographics" onclick="window.toggleUnitResourceDrawer('infographics')" style="background: linear-gradient(135deg, rgba(245, 158, 11, 0.22), rgba(234, 88, 12, 0.18)); color: #fef3c7; border: 1px solid rgba(251, 191, 36, 0.65); border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                <i class="fa-solid fa-film" style="color: #fbbf24;"></i>
                <span>${isKs2 ? 'Storytime Cinema' : '2-Min Stories'} (${storyItems.length})</span>
                <i class="fa-solid fa-chevron-down" style="font-size: 0.65rem; opacity: 0.8;"></i>
              </button>`
                : ''
            }
            ${
              isKs1
                ? `
              <button type="button" onclick="window.switchView && window.switchView('interactive', '${unitId}')" style="background: #1e293b; color: #fef3c7; border: 1px solid #f59e0b; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                <i class="fa-solid fa-star" style="color: #fbbf24;"></i>
                <span>Picture Quiz &amp; Star Words</span>
              </button>
              <button type="button" onclick="window.switchView && window.switchView('timeline', '${unitId}')" style="background: #1e293b; color: #f8fafc; border: 1px solid #475569; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                <i class="fa-solid fa-compass" style="color: #2dd4bf;"></i>
                <span>Story Timeline</span>
              </button>
              <a href="/units/${encodeURIComponent(unitId)}/textbook.html" target="_blank" rel="noopener" style="background: #1e293b; color: #f8fafc; border: 1px solid #475569; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; text-decoration: none;">
                <i class="fa-solid fa-book-open-reader" style="color: #fbbf24;"></i>
                <span>Read-Aloud Storybook</span>
              </a>`
                : ''
            }
            ${
              bookletCards.length > 0
                ? `
              <button type="button" id="unit-bar-btn-booklets" onclick="window.toggleUnitResourceDrawer('booklets')" style="background: #1e293b; color: #f8fafc; border: 1px solid #475569; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                <i class="fa-solid fa-file-pdf" style="color: #f87171;"></i>
                <span>${isKs1 ? 'Classroom Packs' : 'PDFs &amp; Booklets'} (${bookletCards.length})</span>
                <i class="fa-solid fa-chevron-down" style="font-size: 0.65rem; opacity: 0.75;"></i>
              </button>`
                : ''
            }
            ${
              cfg.hasPrescribedSourcesVault || String(unitId).startsWith('ocr_')
                ? `
              <button type="button" onclick="window.openOcrPrescribedSourcesVault && window.openOcrPrescribedSourcesVault('${unitId}')" style="background: #7c2d12; color: #ffedd5; border: 1px solid #f97316; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;" title="Open Prescribed Ancient Sources, Coins &amp; Authors Time-Gap Vault">
                <i class="fa-solid fa-scroll" style="color: #fdba74;"></i>
                <span>Sources &amp; Authors Vault</span>
              </button>`
                : ''
            }
            ${
              unitId === 'american_west'
                ? `
              <button type="button" onclick="window.__hhOpenUnitTopBarAtlas && window.__hhOpenUnitTopBarAtlas('${unitId}')" style="background: #78350f; color: #fef3c7; border: 1px solid #f59e0b; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;" title="Open Interactive 3-Era American West Frontier Atlas (M)">
                <i class="fa-solid fa-map-location-dot" style="color: #fbbf24;"></i>
                <span>Frontier Era Atlas</span>
              </button>`
                : unitId === 'crime_punishment'
                  ? `
              <button type="button" onclick="window.__hhOpenUnitTopBarAtlas && window.__hhOpenUnitTopBarAtlas('${unitId}')" style="background: #312e81; color: #fef3c7; border: 1px solid #f59e0b; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;" title="Open Whitechapel Historic Environment Street &amp; Booth 1889 Explorer (M)">
                <i class="fa-solid fa-map-location-dot" style="color: #fbbf24;"></i>
                <span>Whitechapel Street Map</span>
              </button>`
                  : String(unitId).startsWith('ocr_')
                    ? `
              <button type="button" onclick="window.__hhOpenUnitTopBarAtlas && window.__hhOpenUnitTopBarAtlas('${unitId}')" style="background: #0c4a6e; color: #e0f2fe; border: 1px solid #38bdf8; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;" title="Open Interactive Ancient History Atlas &amp; Campaign Tour">
                <i class="fa-solid fa-map-location-dot" style="color: #38bdf8;"></i>
                <span>Atlas</span>
              </button>`
                    : unitId === 'first_british_empire' ||
                        unitId === 'cme_new' ||
                        (Array.isArray(cfg.eraAtlases) && cfg.eraAtlases.length > 0)
                      ? `
              <button type="button" onclick="window.__hhOpenUnitTopBarAtlas && window.__hhOpenUnitTopBarAtlas('${unitId}')" style="background: #0c4a6e; color: #e0f2fe; border: 1px solid #38bdf8; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;" title="Open Interactive Unit Maps (M)">
                <i class="fa-solid fa-map-location-dot" style="color: #38bdf8;"></i>
                <span>Atlas</span>
              </button>`
                      : ''
            }
            ${
              (() => {
                const pc = resolvePostcardsForUnit(unitId);
                return `<a href="${pc.studioUrl}" target="_blank" rel="noopener" class="hh-staff-only-sticky-btn" style="display: ${staffActive ? 'inline-flex' : 'none'}; background: #78350f; color: #fef3c7; border: 1px solid #f59e0b; border-radius: 7px; padding: 6px 11px; font-size: 0.78rem; font-weight: 700; text-decoration: none; align-items: center; gap: 6px;" title="${pc.label}">
                  <i class="fa-solid fa-award" style="color: #fbbf24;"></i>
                  <span>Postcards</span>
                </a>`;
              })()
            }
            ${
              !isKs1
                ? `<button type="button" class="hh-hw-trigger-btn" onclick="window.openLessonHomeworkDrawer && window.openLessonHomeworkDrawer({ unitId: '${unitId}', lessonIndex: null, initialTab: 'revision' })" style="background: #1e3a8a; color: #eff6ff; border: 1px solid #60a5fa; border-radius: 7px; padding: 6px 12px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;" title="Set Unit Revision Homework or Homework Diary for VLE">
              <i class="fa-solid fa-clipboard-list" style="color: #93c5fd;"></i>
              <span>Set HW</span>
            </button>`
                : ''
            }
          </div>
        </div>
      </div>

      <!-- Collapsible On-Demand Drawer Shell (Pinned beneath sticky bar even when scrolled mid-page) -->
      <div id="unit-sticky-drawer-shell" data-open-panel="" style="display: none; background: #f8fafc; border-bottom: 1.5px solid #cbd5e1; padding: 18px 26px; max-height: calc(100vh - 56px); overflow-y: auto; box-shadow: 0 14px 28px rgba(15, 23, 42, 0.16);">
      <div style="max-width: 100%; margin: 0 auto;">
        <!-- Panel 1: PDFs & Booklets -->
        <div id="unit-drawer-panel-booklets" style="display: none;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
            <span style="font-size: 0.78rem; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.04em;">
              <i class="fa-solid fa-file-pdf" style="color: #dc2626; margin-right: 6px;"></i>Printable Course Booklets${staffActive ? ' <span style="color:#059669;margin-left:6px;">(Staff Mode: Mark Schemes &amp; Print Notes Visible)</span>' : ''}
            </span>
            <button type="button" onclick="window.toggleUnitResourceDrawer('')" style="background: transparent; border: none; color: #64748b; font-size: 0.78rem; font-weight: 700; cursor: pointer;"><i class="fa-solid fa-xmark"></i> Close</button>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(235px, 1fr)); gap: 14px;">
            ${bookletCards.join('')}
          </div>
        </div>

        <!-- Panel 2: HistoryStep Playlist & Visual Overviews -->
        <div id="unit-drawer-panel-infographics" style="display: none;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
            <span style="font-size: 0.78rem; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.04em;">
              <i class="fa-solid fa-film" style="color: #d97706; margin-right: 6px;"></i>${playlistHtml ? (isKs2 ? 'Storytime Cinema Playlist' : '2-Min Stories Playlist') : '2-Min Stories &amp; Visual Overviews'}
            </span>
            <button type="button" onclick="window.toggleUnitResourceDrawer('')" style="background: transparent; border: none; color: #64748b; font-size: 0.78rem; font-weight: 700; cursor: pointer;"><i class="fa-solid fa-xmark"></i> Close</button>
          </div>
          ${playlistHtml}
          ${
            courseInfos.length > 0
              ? `<div style="${playlistHtml ? 'margin-top:16px;padding-top:14px;border-top:1px solid #cbd5e1;' : ''}display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px;">
                  ${infographicCardsHtml}
                </div>`
              : ''
          }
        </div>

        <!-- Panel 3: Games, Quiz & Timeline -->
        <div id="unit-drawer-panel-practice" style="display: none;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
            <span style="font-size: 0.78rem; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.04em;">
              <i class="fa-solid fa-bolt" style="color: #059669; margin-right: 6px;"></i>Digital Revision, Retrieval Games &amp; Chronology
            </span>
            <button type="button" onclick="window.toggleUnitResourceDrawer('')" style="background: transparent; border: none; color: #64748b; font-size: 0.78rem; font-weight: 700; cursor: pointer;"><i class="fa-solid fa-xmark"></i> Close</button>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px;">
            <button type="button" onclick="if(window.launchUnitArcade){window.launchUnitArcade('${unitId}', 'all', 'lobby');}else if(window.switchView){window.switchView('arcade', '${unitId}');}" style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 13px 15px; display: flex; align-items: center; gap: 12px; cursor: pointer; text-align: left;">
              <div style="width: 38px; height: 38px; border-radius: 8px; background: #f0f9ff; color: #0284c7; display: flex; align-items: center; justify-content: center; font-size: 1.05rem; flex-shrink: 0;"><i class="fa-solid fa-gamepad"></i></div>
              <div>
                <div style="font-size: 0.86rem; font-weight: 800; color: #0f172a;">Games</div>
                <div style="font-size: 0.73rem; color: #64748b;">Retrieval games &amp; boss sprints</div>
              </div>
            </button>

            <button type="button" onclick="window.switchView && window.switchView('interactive', '${unitId}')" style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 13px 15px; display: flex; align-items: center; gap: 12px; cursor: pointer; text-align: left;">
              <div style="width: 38px; height: 38px; border-radius: 8px; background: #fffbeb; color: #d97706; display: flex; align-items: center; justify-content: center; font-size: 1.05rem; flex-shrink: 0;"><i class="fa-solid fa-circle-question"></i></div>
              <div>
                <div style="font-size: 0.86rem; font-weight: 800; color: #0f172a;">${isKs2 ? 'Class Quiz &amp; Flashcards' : 'Quiz &amp; Flashcards'}</div>
                <div style="font-size: 0.73rem; color: #64748b;">Self-marking quiz &amp; smart flashcards</div>
              </div>
            </button>

            ${
              hasTimeline
                ? `
                <button type="button" onclick="window.switchView && window.switchView('timeline', '${unitId}')" style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 13px 15px; display: flex; align-items: center; gap: 12px; cursor: pointer; text-align: left;">
                  <div style="width: 38px; height: 38px; border-radius: 8px; background: #ecfdf5; color: #059669; display: flex; align-items: center; gap: 12px; justify-content: center; font-size: 1.05rem; flex-shrink: 0;"><i class="fa-solid fa-clock-rotate-left"></i></div>
                  <div>
                    <div style="font-size: 0.86rem; font-weight: 800; color: #0f172a;">${isKs2 ? 'Story Timeline' : 'Living Timeline'}</div>
                    <div style="font-size: 0.73rem; color: #64748b;">Explore turning-point milestones</div>
                  </div>
                </button>`
                : ''
            }

            <button type="button" onclick="window.switchView && window.switchView('mindmap', '${unitId}')" style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 13px 15px; display: flex; align-items: center; gap: 12px; cursor: pointer; text-align: left;">
              <div style="width: 38px; height: 38px; border-radius: 8px; background: #fef3c7; color: #d97706; display: flex; align-items: center; justify-content: center; font-size: 1.05rem; flex-shrink: 0;"><i class="fa-solid fa-diagram-project"></i></div>
              <div>
                <div style="font-size: 0.86rem; font-weight: 800; color: #0f172a;">Mind Map Studio</div>
                <div style="font-size: 0.73rem; color: #64748b;">5-ring interactive &amp; printable map</div>
              </div>
            </button>

            ${
              individualsCount > 0
                ? `
              <button type="button" onclick="window.switchView && window.switchView('individuals', '${unitId}')" style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 13px 15px; display: flex; align-items: center; gap: 12px; cursor: pointer; text-align: left;">
                <div style="width: 38px; height: 38px; border-radius: 8px; background: #eff6ff; color: #2563eb; display: flex; align-items: center; justify-content: center; font-size: 1.05rem; flex-shrink: 0;"><i class="fa-solid fa-users-rectangle"></i></div>
                <div>
                  <div style="font-size: 0.86rem; font-weight: 800; color: #0f172a;">People &amp; Organisations (${individualsCount})</div>
                  <div style="font-size: 0.73rem; color: #64748b;">Biographical &amp; organisation dossiers</div>
                </div>
              </button>`
                : ''
            }
          </div>
        </div>
      </div>
    </div>
    </div>
  `;
}
