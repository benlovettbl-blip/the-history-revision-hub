/**
 * Classroom Desk-Locator Strip & Resource Menu Helpers
 * (Textbook Flipbook, Lesson/Unit Workbook PDFs, and Staff Homework/Cover links)
 */

import {
  getUnitCatalogEntrySync,
  canAccessUnitPdfs,
  getWorkbookPageAnchorSync as getWorkbookPageAnchor,
  getWorkbookTaskAnchorSync as getWorkbookTaskAnchor,
  getLessonTextbookLocatorSync as getLessonTextbookLocator,
} from '../data/unit_runtime_loader.js';
import { isVerifiedPdf } from '../verified_pdf_manifest.js';
import { resolveAqaHistoricEnvironmentPackInfo, resolveTaskPageSliceInfo } from './lesson_pdf_slicer.js';
import { resolvePdfUrl } from './assets.js';
import { isExerciseBookMode, isFrozenClassroomUnit } from './school_config.js';

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function injectClassroomLocatorAndSpotlightStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('hh-classroom-locator-spotlight-styles')) return;

  const style = document.createElement('style');
  style.id = 'hh-classroom-locator-spotlight-styles';
  style.textContent = `
    body.hh-mobile-pupil-mode:not(.staff-mode-active) .classroom-desk-locator-strip {
      display: none !important;
    }
    @media (max-width: 932px) {
      body:not(.staff-mode-active) .classroom-desk-locator-strip {
        display: none !important;
      }
    }
    body:not(.hh-staff-verified) .hh-hw-trigger-btn {
      display: none !important;
    }

    .classroom-desk-locator-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px 12px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 4px solid #0284c7;
      border-radius: 8px;
      padding: 6px 12px;
      margin: 0 0 12px 0;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }

    .cdl-kicker {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.71rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #475569;
      white-space: nowrap;
    }

    .cdl-pills-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
    }

    .cdl-pill-group {
      display: inline-flex;
      align-items: stretch;
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid #bae6fd;
      background: #e0f2fe;
    }

    .cdl-pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      font-size: 0.78rem;
      font-weight: 700;
      border-radius: 6px;
      cursor: pointer;
      text-decoration: none;
      transition: all 0.15s ease;
      white-space: nowrap;
      font-family: 'Inter', sans-serif;
      line-height: 1.25;
    }

    .cdl-pill-tb-main {
      background: #eff6ff;
      color: #1e3a8a;
      border: none;
      border-radius: 0;
    }
    .cdl-pill-tb-main:hover {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .cdl-pill-tb-pdf {
      background: #ffffff;
      color: #475569;
      border: none;
      border-left: 1px solid #bae6fd;
      padding: 4px 7px;
      font-size: 0.71rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      text-decoration: none;
    }
    .cdl-pill-tb-pdf:hover {
      background: #f1f5f9;
      color: #dc2626;
    }

    .cdl-pill-wb {
      background: #fffbeb;
      color: #92400e;
      border: 1px solid #fde68a;
    }
    .cdl-pill-wb:hover {
      background: #fef3c7;
      color: #78350f;
    }
    .cdl-pill-group-wb {
      border-color: #fde68a;
      background: #fffbeb;
    }
    .cdl-pill-wb-main {
      background: #fffbeb;
      color: #92400e;
      border: none;
      border-radius: 0;
    }
    .cdl-pill-wb-main:hover {
      background: #fef3c7;
      color: #78350f;
    }
    .cdl-pill-wb-full {
      background: #ffffff;
      color: #78350f;
      border: none;
      border-left: 1px solid #fde68a;
      padding: 4px 8px;
      font-size: 0.71rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      text-decoration: none;
      white-space: nowrap;
    }
    .cdl-pill-wb-full:hover {
      background: #fef3c7;
      color: #451a03;
    }

    .cdl-pill-ws {
      background: #f0fdf4;
      color: #166534;
      border: 1px solid #bbf7d0;
    }
    .cdl-pill-ws:hover {
      background: #dcfce7;
      color: #14532d;
    }
    .cdl-pill-hw {
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
    }
    .cdl-pill-hw:hover {
      background: #dbeafe;
      color: #1e3a8a;
    }
    .cdl-hero-hw-btn {
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: rgba(37, 99, 235, 0.22);
      border: 1px solid rgba(96, 165, 250, 0.55);
      border-radius: 999px;
      padding: 2px 9px;
      color: #eff6ff;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.72rem;
      font-weight: 800;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);
}

function resolveWorkbookPdfForLesson(unitId, tbLoc) {
  const cat = getUnitCatalogEntrySync(unitId);
  if (!cat || !cat.workbook) return '';
  const wb = cat.workbook;
  if (Array.isArray(wb.editions) && wb.editions.length > 0) {
    const matched =
      (tbLoc && wb.editions.find((e) => e.id === tbLoc.ktId)) || wb.editions[0];
    if (matched) {
      if (matched.pdfUrl && isVerifiedPdf(matched.pdfUrl)) return matched.pdfUrl;
      return matched.htmlUrl || '';
    }
  }
  if (wb.pdfUrl && isVerifiedPdf(wb.pdfUrl)) return wb.pdfUrl;
  return wb.htmlUrl || '';
}

function resolveLocatorPdfHref(rawUrl, pageNum = null) {
  if (!rawUrl) return '';
  const url = String(rawUrl).trim();
  if (!url) return '';
  const hashIdx = url.indexOf('#');
  const base = hashIdx >= 0 ? url.slice(0, hashIdx) : url;
  const existingHash = hashIdx >= 0 ? url.slice(hashIdx) : '';
  const resolved = /^\/?pdfs\//i.test(base) ? resolvePdfUrl(base) : base;
  if (pageNum && /\.pdf(\?|$)/i.test(resolved)) {
    return `${resolved}#page=${pageNum}`;
  }
  return existingHash ? `${resolved}${existingHash}` : resolved;
}

export function renderClassroomDeskResourcesMenuItemsHTML({
  unitId,
  lesson,
  currentIndex,
  isKs2 = false,
  isTrip = false,
}) {
  if (isTrip || !unitId || unitId === 'trip_ypres') {
    return { items: [], hasLessonWorkbookPdf: false, hasFullWorkbookPdf: false };
  }

  const safeIdx = Math.max(0, Number(currentIndex) || 0);
  const tbLoc = getLessonTextbookLocator(unitId, safeIdx, lesson);
  const wbAnchor = getWorkbookPageAnchor(unitId, lesson, safeIdx);
  const wbTaskAnchor = getWorkbookTaskAnchor(unitId, lesson, safeIdx);
  const wbUrl = resolveWorkbookPdfForLesson(unitId, tbLoc);

  const items = [];
  let hasLessonWorkbookPdf = false;
  let hasFullWorkbookPdf = false;
  const allowFullPdfs = canAccessUnitPdfs(unitId);
  const exerciseBookOn = isExerciseBookMode(unitId);
  const canSliceTaskSlip =
    !isKs2 &&
    !isFrozenClassroomUnit(unitId) &&
    Boolean(resolveTaskPageSliceInfo(unitId, lesson, safeIdx));
  const safeUnitAttr = escHtml(unitId);
  const safeLessonIdJs = String(lesson?.id || `lesson_${safeIdx + 1}`).replace(/'/g, "\\'");

  const pushTaskSlipItems = () => {
    if (!canSliceTaskSlip) return;
    items.push(
      `<button type="button" class="hh-menu-item" onclick="window.openTaskSlipPdf && window.openTaskSlipPdf('${safeUnitAttr}', '${safeLessonIdJs}', ${safeIdx}, 'a5_2up', this)" title="Print 2 copies of the task page side-by-side on landscape A4 to trim &amp; glue into exercise books"><i class="fa-solid fa-scissors" style="color: #16a34a;"></i> <span>Task Slip (A5 2-per-A4 PDF)</span></button>`,
    );
    items.push(
      `<button type="button" class="hh-menu-item" onclick="window.openTaskSlipPdf && window.openTaskSlipPdf('${safeUnitAttr}', '${safeLessonIdJs}', ${safeIdx}, 'task_1p', this)" title="Print the single task page only (no unused ruled notes page)"><i class="fa-solid fa-file" style="color: #0f766e;"></i> <span>Task Page Only (1p A4 PDF)</span></button>`,
    );
  };

  if (tbLoc) {
    items.push(
      `<button type="button" class="hh-menu-item" onclick="if(window.openDigitalTextbookReader){window.openDigitalTextbookReader('${tbLoc.unitId}', '${tbLoc.ktId}', ${tbLoc.spreadIndex}, ${tbLoc.page});}else if(window.switchView){window.switchView('reader', '${tbLoc.unitId}:${tbLoc.ktId}:${tbLoc.spreadIndex}:${tbLoc.page}');}" title="Open Interactive 2-Page Flipbook Textbook directly at ${escHtml(tbLoc.pageLabel)}"><i class="fa-solid fa-book-open" style="color: #0284c7;"></i> <span>Textbook Flipbook (${escHtml(tbLoc.pageLabel)})</span></button>`,
    );
    if (allowFullPdfs && tbLoc.pdfUrl) {
      const tbPdfHref = resolveLocatorPdfHref(tbLoc.pdfUrl, tbLoc.page);
      items.push(
        `<a href="${escHtml(tbPdfHref)}" target="_blank" rel="noopener" class="hh-menu-item" title="Open Printable Textbook PDF at ${escHtml(tbLoc.pageLabel)}"><i class="fa-solid fa-file-pdf" style="color: #dc2626;"></i> <span>Textbook PDF (${escHtml(tbLoc.pageLabel)})</span></a>`,
      );
    }
  }

  if (exerciseBookOn) {
    pushTaskSlipItems();
  }

  const wbHref =
    wbUrl && wbAnchor
      ? resolveLocatorPdfHref(wbUrl, /\.pdf(\?|#|$)/i.test(wbUrl) ? wbAnchor.page : null)
      : resolveLocatorPdfHref(wbUrl);

  if (!isKs2) {
    const hePack = resolveAqaHistoricEnvironmentPackInfo(unitId, lesson, safeIdx);
    if (allowFullPdfs && hePack) {
      hasLessonWorkbookPdf = true;
      const packHref = resolvePdfUrl(hePack.packUrl);
      items.push(
        `<a href="${escHtml(packHref)}" target="_blank" rel="noopener" class="hh-menu-item" data-aqa-he-wb-link="menu" title="Open printable 8-page AQA ${escHtml(hePack.year)} Historic Environment Pack (pp. 1–8)"><i class="fa-solid fa-pen-to-square" style="color: #d97706;"></i> <span>AQA ${escHtml(hePack.year)} Site Pack (8p PDF)</span></a>`,
      );
    } else if (wbAnchor && wbTaskAnchor?.lessonPdf) {
      hasLessonWorkbookPdf = true;
      const inferredPgCount =
        wbTaskAnchor.lessonPageCount ||
        (wbTaskAnchor.endPage && wbTaskAnchor.page
          ? Math.max(1, wbTaskAnchor.endPage - wbTaskAnchor.page + 1)
          : 4);
      const pgLabel = `${inferredPgCount}p PDF`;
      items.push(
        `<a href="${escHtml(resolveLocatorPdfHref(wbTaskAnchor.lessonPdf))}" target="_blank" rel="noopener" class="hh-menu-item" title="Open printable ${inferredPgCount}-page Lesson Workbook (${escHtml(wbAnchor.shortLabel)})"><i class="fa-solid fa-pen-to-square" style="color: #d97706;"></i> <span>Workbook: ${escHtml(wbAnchor.shortLabel)} (${pgLabel})</span></a>`,
      );
    }

    if (allowFullPdfs && wbAnchor && wbHref) {
      hasFullWorkbookPdf = true;
      items.push(
        `<a href="${escHtml(wbHref)}" target="_blank" rel="noopener" class="hh-menu-item" title="Open full unit Pupil Workbook PDF at ${escHtml(wbAnchor.label)}"><i class="fa-solid fa-book-bookmark" style="color: #92400e;"></i> <span>Full Unit Workbook (PDF)</span></a>`,
      );
    }

    if (!exerciseBookOn) {
      pushTaskSlipItems();
    }
  }

  return { items, hasLessonWorkbookPdf, hasFullWorkbookPdf };
}

export function renderClassroomDeskLocatorHTML({
  unitId,
  lesson,
  currentIndex,
  isKs2 = false,
  isTrip = false,
  inlineHero = false,
}) {
  if (isTrip || !unitId || unitId === 'trip_ypres') return '';
  injectClassroomLocatorAndSpotlightStyles();

  const safeIdx = Math.max(0, Number(currentIndex) || 0);
  const tbLoc = getLessonTextbookLocator(unitId, safeIdx, lesson);
  const wbAnchor = getWorkbookPageAnchor(unitId, lesson, safeIdx);
  const wbTaskAnchor = getWorkbookTaskAnchor(unitId, lesson, safeIdx);
  const wbUrl = resolveWorkbookPdfForLesson(unitId, tbLoc);
  const allowFullPdfs = canAccessUnitPdfs(unitId);
  const exerciseBookOn = isExerciseBookMode(unitId);

  if (!tbLoc && (!wbAnchor || exerciseBookOn) && !inlineHero) return '';

  let wbDisplayLabel = '';
  if (wbAnchor) {
    const ktPrefix =
      tbLoc && tbLoc.ktId && tbLoc.ktId !== 'MAIN'
        ? tbLoc.ktId === 'western_front'
          ? 'WF '
          : tbLoc.ktId.startsWith('KT')
            ? `${tbLoc.ktId} `
            : ''
        : '';
    wbDisplayLabel = `${ktPrefix}Workbook: ${wbAnchor.shortLabel}`;
  }

  const wbHref =
    wbUrl && wbAnchor
      ? resolveLocatorPdfHref(wbUrl, /\.pdf(\?|#|$)/i.test(wbUrl) ? wbAnchor.page : null)
      : resolveLocatorPdfHref(wbUrl);

  if (inlineHero) {
    const quietLinks = [];
    if (tbLoc) {
      const compactTbLabel = String(tbLoc.fullLabel || `Textbook ${tbLoc.pageLabel}`)
        .replace(/:\s*Page\s+/i, ' p. ')
        .replace(/:\s*pp\.\s*/i, ' pp. ')
        .replace(/:\s*/, ' ');
      quietLinks.push(
        `<button type="button" class="cdl-hero-quiet-link" onclick="if(window.openDigitalTextbookReader){window.openDigitalTextbookReader('${tbLoc.unitId}', '${tbLoc.ktId}', ${tbLoc.spreadIndex}, ${tbLoc.page});}else if(window.switchView){window.switchView('reader', '${tbLoc.unitId}:${tbLoc.ktId}:${tbLoc.spreadIndex}:${tbLoc.page}');}" title="Open Interactive Textbook Flipbook at ${escHtml(tbLoc.pageLabel)} (PDFs in Resources menu)">${escHtml(compactTbLabel)}</button>`,
      );
    }
    const hePack = resolveAqaHistoricEnvironmentPackInfo(unitId, lesson, safeIdx);
    const activeHePack = allowFullPdfs ? hePack : null;
    const quietWbHref = activeHePack
      ? resolvePdfUrl(activeHePack.packUrl)
      : wbAnchor &&
        (wbTaskAnchor?.lessonPdf
          ? resolveLocatorPdfHref(wbTaskAnchor.lessonPdf)
          : allowFullPdfs
            ? wbHref
            : '');
    if (!exerciseBookOn && !isKs2 && (activeHePack || wbAnchor) && quietWbHref) {
      const compactWbLabel = activeHePack
        ? `AQA ${activeHePack.year} Pack (8p)`
        : String(wbDisplayLabel || `Workbook ${wbAnchor.shortLabel}`).replace(/:\s*/, ' ');
      const heAttr = activeHePack ? ' data-aqa-he-wb-link="hero"' : '';
      const heTitle = activeHePack
        ? `Open printable 8-page AQA ${activeHePack.year} Historic Environment Pack (pp. 1–8)`
        : `Open Pupil Workbook (${wbAnchor.label}) — all PDFs in Resources menu`;
      quietLinks.push(
        `<a href="${escHtml(quietWbHref)}" target="_blank" rel="noopener" class="cdl-hero-quiet-link"${heAttr} title="${escHtml(heTitle)}">${escHtml(compactWbLabel)}</a>`,
      );
    }
    if (isKs2 && lesson && lesson.id) {
      quietLinks.push(
        `<button type="button" class="cdl-hero-quiet-link" onclick="window.openKs2WorksheetModal && window.openKs2WorksheetModal('${escHtml(lesson.id)}', ${safeIdx}, '${escHtml(unitId)}')" title="Open Lesson ${safeIdx + 1} Worksheet &amp; Workbooks (PDF &amp; Print)">Worksheet L${safeIdx + 1}</button>`,
      );
    }
    const heroHwBtnHtml = `<button type="button" class="cdl-hero-hw-btn hh-hw-trigger-btn" onclick="event.stopPropagation(); window.openLessonHomeworkDrawer && window.openLessonHomeworkDrawer({ unitId: '${escHtml(unitId)}', lessonIndex: ${safeIdx} })" title="Set Homework or Revision Guide for VLE (Firefly, ClassCharts, Teams, Google Classroom)"><i class="fa-solid fa-clipboard-list" aria-hidden="true"></i> <span>HW</span></button><button type="button" class="cdl-hero-hw-btn hh-hw-trigger-btn" onclick="event.stopPropagation(); window.openCoverStudio && window.openCoverStudio({ unitId: '${escHtml(unitId)}', lessonIndex: ${safeIdx}, fromLesson: true })" title="Set this lesson as Cover in Cover Studio" style="margin-left:4px;border-color:#fcd34d;color:#b45309;background:#fffbeb;"><i class="fa-solid fa-envelope-open-text" aria-hidden="true"></i> <span>Cover</span></button>`;
    return `
      <div class="classroom-desk-locator-strip is-hero-inline no-print" role="region" aria-label="Classroom Desk Page Locator">
        ${
          quietLinks.length
            ? `<span class="cdl-kicker">
                <i class="fa-solid fa-book-open-reader" aria-hidden="true"></i>
                <span>Desk copies:</span>
              </span>
              <div class="cdl-hero-quiet-links">
                ${quietLinks.join('<span class="cdl-hero-sep" aria-hidden="true">&middot;</span>')}
                <span class="cdl-hero-sep hh-hw-trigger-btn" aria-hidden="true">&middot;</span>
                ${heroHwBtnHtml}
              </div>`
            : `<div class="cdl-hero-quiet-links">${heroHwBtnHtml}</div>`
        }
      </div>
    `;
  }

  const tbHtml = tbLoc
    ? `
      <span class="cdl-pill-group">
        <button type="button" class="cdl-pill-btn cdl-pill-tb-main" onclick="if(window.openDigitalTextbookReader){window.openDigitalTextbookReader('${tbLoc.unitId}', '${tbLoc.ktId}', ${tbLoc.spreadIndex}, ${tbLoc.page});}else if(window.switchView){window.switchView('reader', '${tbLoc.unitId}:${tbLoc.ktId}:${tbLoc.spreadIndex}:${tbLoc.page}');}" title="Open Interactive 2-Page Flipbook Textbook directly at ${escHtml(tbLoc.pageLabel)}">
          <i class="fa-solid fa-book-open" style="color: #0284c7;"></i>
          <span>${escHtml(tbLoc.fullLabel)}</span>
          <span style="font-size: 0.66rem; font-weight: 800; background: #0284c7; color: #ffffff; padding: 1px 5px; border-radius: 4px; margin-left: 2px;">Flipbook</span>
        </button>
        ${
          allowFullPdfs && tbLoc.pdfUrl
            ? `<a href="${tbLoc.pdfUrl}#page=${tbLoc.page}" target="_blank" rel="noopener" class="cdl-pill-tb-pdf" title="Open Printable Textbook PDF at ${escHtml(tbLoc.pageLabel)}">
                <i class="fa-solid fa-file-pdf" style="color: #dc2626;"></i> PDF
              </a>`
            : ''
        }
      </span>
    `
    : '';

  const inferredWbPgCount =
    wbTaskAnchor?.lessonPageCount ||
    (wbTaskAnchor?.endPage && wbTaskAnchor?.page
      ? Math.max(1, wbTaskAnchor.endPage - wbTaskAnchor.page + 1)
      : 4);

  const wbHtml = isKs2 || exerciseBookOn
    ? ''
    : wbAnchor && wbTaskAnchor?.lessonPdf
      ? `
        <span class="cdl-pill-group cdl-pill-group-wb">
          <a href="${escHtml(wbTaskAnchor.lessonPdf)}" target="_blank" rel="noopener" class="cdl-pill-btn cdl-pill-wb-main" title="Open printable ${inferredWbPgCount}-page Lesson Workbook (${escHtml(wbAnchor.shortLabel)}) — print 1 folded A3 sheet, or Page 3 only for exercise books">
            <i class="fa-solid fa-pen-to-square" style="color: #d97706;"></i>
            <span>${escHtml(wbDisplayLabel)}</span>
            <span style="font-size: 0.66rem; font-weight: 800; background: #d97706; color: #ffffff; padding: 1px 5px; border-radius: 4px; margin-left: 2px;">${inferredWbPgCount}p PDF</span>
          </a>
          ${
            allowFullPdfs && wbHref
              ? `<a href="${wbHref}" target="_blank" rel="noopener" class="cdl-pill-wb-full" title="Open full unit Pupil Workbook PDF at ${escHtml(wbAnchor.label)}">
                  <i class="fa-solid fa-book-bookmark" style="color: #92400e;"></i> Full 32p
                </a>`
              : ''
          }
        </span>
      `
      : allowFullPdfs && wbAnchor && wbHref
        ? `
        <a href="${wbHref}" target="_blank" rel="noopener" class="cdl-pill-btn cdl-pill-wb" title="Open Pupil Workbook at ${escHtml(wbAnchor.label)}">
          <i class="fa-solid fa-pen-to-square" style="color: #d97706;"></i>
          <span>${escHtml(wbDisplayLabel)}</span>
        </a>
      `
        : '';

  const wsHtml =
    isKs2 && lesson && lesson.id
      ? `
        <button type="button" class="cdl-pill-btn cdl-pill-ws" onclick="window.openKs2WorksheetModal && window.openKs2WorksheetModal('${escHtml(lesson.id)}', ${safeIdx}, '${escHtml(unitId)}')" title="Open Printable A4 Companion Worksheet for Lesson ${safeIdx + 1}">
          <i class="fa-solid fa-file-lines" style="color: #16a34a;"></i>
          <span>Worksheet: Lesson ${safeIdx + 1}</span>
        </button>
      `
      : '';

  return `
    <div class="classroom-desk-locator-strip no-print" role="region" aria-label="Classroom Desk Page Locator">
      <span class="cdl-kicker">
        <i class="fa-solid fa-compass" style="color: #0284c7;"></i>
        <span>Open Desk Copies To:</span>
      </span>
      <div class="cdl-pills-row">
        ${tbHtml}
        ${wbHtml}
        ${wsHtml}
        <button type="button" class="cdl-pill-btn cdl-pill-hw hh-hw-trigger-btn" onclick="window.openLessonHomeworkDrawer && window.openLessonHomeworkDrawer({ unitId: '${escHtml(unitId)}', lessonIndex: ${safeIdx} })" title="Set Homework or Revision Guide for VLE">
          <i class="fa-solid fa-clipboard-list" style="color: #2563eb;"></i>
          <span>Set HW</span>
        </button>
      </div>
    </div>
  `;
}
