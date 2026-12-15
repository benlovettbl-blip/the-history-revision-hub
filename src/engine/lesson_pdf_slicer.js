/**
 * Lazy Browser 2-Page PDF Lesson Slicer & School-Name Stamper
 * Slices the exact double-page spread for any lesson directly from the unit's
 * verified workbook PDF using `pdf-lib` (loaded lazily on click — 0 KB upfront)
 * and stamps the active school's name cleanly into the top margin.
 */

import { getWorkbookTaskAnchor } from './workbook_page_map.js';
import { getUnitCatalogEntry } from '../data/unit_resources_catalog.js';
import { isVerifiedPdf } from '../verified_pdf_manifest.js';
import { getActiveSchoolConfig } from './school_config.js';
import { resolvePdfUrl } from './assets.js';

const pdfBytesCache = new Map();
const MAX_CACHED_PDFS = 8;

const DEFAULT_IGNORED_SCHOOL_NAMES = new Set([
  'the history department',
  'historystep — full catalogue demo',
  'historystep - full catalogue demo',
  'the history revision hub — full catalogue demo',
  'the history revision hub - full catalogue demo',
]);

function matchWorkbookEditionPdf(wb, bookletLabel) {
  if (!wb) return null;
  if (!Array.isArray(wb.editions) || wb.editions.length === 0) {
    return wb.pdfUrl || null;
  }

  const label = String(bookletLabel || '').toLowerCase();
  const eds = wb.editions;

  const ktMatch = label.match(/key\s*topic\s*(\d)/i) || label.match(/part\s*(\d)/i);
  if (ktMatch) {
    const targetId = `kt${ktMatch[1]}`;
    const hit = eds.find((e) => String(e.id || '').toLowerCase() === targetId);
    if (hit?.pdfUrl) return hit.pdfUrl;
  }

  const keywordPairs = [
    ['medieval', (e) => String(e.id || '').toLowerCase().includes('medieval')],
    ['renaissance', (e) => String(e.id || '').toLowerCase().includes('renaissance')],
    ['early modern', (e) => String(e.id || '').toLowerCase().includes('early_modern')],
    [
      '18th',
      (e) => {
        const id = String(e.id || '').toLowerCase();
        return id.includes('18th') || id.includes('nineteenth');
      },
    ],
    [
      '19th',
      (e) => {
        const id = String(e.id || '').toLowerCase();
        return id.includes('18th') || id.includes('nineteenth');
      },
    ],
    ['industrial', (e) => String(e.id || '').toLowerCase().includes('nineteenth')],
    ['modern', (e) => String(e.id || '').toLowerCase().includes('modern')],
    ['western front', (e) => String(e.id || '').toLowerCase().includes('western_front')],
    ['notting hill', (e) => String(e.id || '').toLowerCase().includes('notting_hill')],
    ['london', (e) => String(e.id || '').toLowerCase().includes('london')],
    [
      'historic environment',
      (e) => {
        const id = String(e.id || '').toLowerCase();
        return id.startsWith('he_') || id.includes('historic');
      },
    ],
    [
      'whitechapel',
      (e) => {
        const id = String(e.id || '').toLowerCase();
        return id.includes('whitechapel') || id === 'kt5';
      },
    ],
  ];

  for (const [needle, matcher] of keywordPairs) {
    if (label.includes(needle)) {
      const hit = eds.find(matcher);
      if (hit?.pdfUrl) return hit.pdfUrl;
    }
  }

  const nonMaster = eds.find(
    (e) => e.pdfUrl && !String(e.id || '').toLowerCase().includes('master'),
  );
  return nonMaster?.pdfUrl || eds[0]?.pdfUrl || null;
}

const AQA_HE_SITE_PACK_MAP = {
  aqa_elizabethan_england: {
    '2027': '/pdfs/aqa_elizabethan_england/aqa_he_elizabeth_2027_spanish_armada_pack.pdf',
    '2028': '/pdfs/aqa_elizabethan_england/aqa_he_elizabeth_2028_kenilworth_castle_pack.pdf',
    '2029': '/pdfs/aqa_elizabethan_england/aqa_he_elizabeth_2029_burghleys_almshouses_pack.pdf',
  },
  aqa_norman_england: {
    '2027': '/pdfs/aqa_norman_england/aqa_he_norman_2027_battle_of_hastings_pack.pdf',
    '2028': '/pdfs/aqa_norman_england/aqa_he_norman_2028_white_tower_pack.pdf',
    '2029': '/pdfs/aqa_norman_england/aqa_he_norman_2029_castle_acre_priory_pack.pdf',
  },
};

export function resolveAqaHistoricEnvironmentPackInfo(unitId, lessonOrId = null, lessonIndex = 0) {
  if (!unitId) return null;
  const isL13 =
    Number(lessonIndex) === 12 ||
    String(lessonOrId?.id || lessonOrId || '').toLowerCase() === 'lesson_13';
  const hePacks = AQA_HE_SITE_PACK_MAP[unitId];
  if (!isL13 || !hePacks) return null;

  let yr = '';
  if (typeof window !== 'undefined') {
    try {
      const urlYear = new URLSearchParams(window.location.search).get('site');
      if (urlYear && hePacks[urlYear]) yr = urlYear;
      if (!yr) {
        const storedYear = localStorage.getItem(`hh_aqa_he_year_${unitId}`);
        if (storedYear && hePacks[storedYear]) yr = storedYear;
      }
    } catch (_) {}
  }
  if (!yr) yr = '2027';
  const packUrl = hePacks[yr];
  if (!packUrl || !isVerifiedPdf(packUrl)) return null;
  return { year: yr, packUrl };
}

export function resolveLessonPdfSliceInfo(unitId, lessonOrId, lessonIndex = 0) {
  if (!unitId) return null;

  const hePack = resolveAqaHistoricEnvironmentPackInfo(unitId, lessonOrId, lessonIndex);
  if (hePack) {
    return {
      unitId,
      sourcePdfUrl: hePack.packUrl,
      startPage: 1,
      endPage: 8,
      pageCount: 8,
      spread: 'pp. 1–8',
      booklet: `AQA ${hePack.year} Historic Environment Pack`,
      downloadFilename: `aqa_he_${unitId}_${hePack.year}_pack.pdf`,
      isPreSliced: true,
    };
  }

  const anchor = getWorkbookTaskAnchor(unitId, lessonOrId, lessonIndex);
  const wb = getUnitCatalogEntry(unitId)?.workbook;

  if (anchor?.lessonPdf && isVerifiedPdf(anchor.lessonPdf)) {
    return {
      unitId,
      sourcePdfUrl: anchor.lessonPdf,
      startPage: 1,
      endPage: anchor.lessonPageCount || 4,
      pageCount: anchor.lessonPageCount || 4,
      spread: anchor.spread || `pp. ${anchor.page}–${anchor.endPage}`,
      booklet: anchor.booklet || 'Lesson Workbook',
      isPreSliced: true,
    };
  }

  if (anchor) {
    const editionUrl = matchWorkbookEditionPdf(wb, anchor.booklet);
    const candidateUrl = editionUrl || anchor.unitPdf || wb?.pdfUrl || null;
    if (!candidateUrl || !isVerifiedPdf(candidateUrl)) return null;
    const startPage = Math.max(1, Number(anchor.page) || 2);
    const endPage = Math.max(startPage, Number(anchor.endPage) || startPage + 1);
    return {
      unitId,
      sourcePdfUrl: candidateUrl,
      startPage,
      endPage,
      pageCount: endPage - startPage + 1,
      spread: anchor.spread || `pp. ${startPage}–${endPage}`,
      booklet: anchor.booklet || 'Pupil Workbook',
      isPreSliced: false,
    };
  }

  if (wb) {
    const candidateUrl = wb.pdfUrl || wb.editions?.[0]?.pdfUrl || null;
    if (!candidateUrl || !isVerifiedPdf(candidateUrl)) return null;
    const startPage = 2 + Math.max(0, Number(lessonIndex) || 0) * 2;
    const endPage = startPage + 1;
    return {
      unitId,
      sourcePdfUrl: candidateUrl,
      startPage,
      endPage,
      pageCount: 2,
      spread: `pp. ${startPage}–${endPage}`,
      booklet: 'Pupil Workbook',
      isPreSliced: false,
    };
  }

  return null;
}

function toWinAnsiSafeText(raw) {
  return String(raw || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '|')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .trim();
}

export async function sliceAndStampPdfBytes(sourceBytes, info, schoolName = '') {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const srcDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const totalSrcPages = srcDoc.getPageCount();
  if (totalSrcPages === 0) {
    throw new Error('Source workbook PDF has 0 pages.');
  }

  const outDoc = await PDFDocument.create();
  let pageIndices = [];
  if (info?.isPreSliced) {
    pageIndices = Array.from({ length: totalSrcPages }, (_, idx) => idx);
  } else {
    const startIdx = Math.min(totalSrcPages - 1, Math.max(0, (Number(info?.startPage) || 1) - 1));
    const endIdx = Math.min(totalSrcPages - 1, Math.max(startIdx, (Number(info?.endPage) || startIdx + 1) - 1));
    for (let i = startIdx; i <= endIdx; i++) {
      pageIndices.push(i);
    }
  }

  const copiedPages = await outDoc.copyPages(srcDoc, pageIndices);
  copiedPages.forEach((p) => outDoc.addPage(p));

  const cleanSchool = toWinAnsiSafeText(schoolName);
  const shouldStamp =
    Boolean(cleanSchool) && !DEFAULT_IGNORED_SCHOOL_NAMES.has(cleanSchool.toLowerCase());

  if (shouldStamp) {
    const font = await outDoc.embedFont(StandardFonts.HelveticaBold);
    const stampText = `${cleanSchool.toUpperCase()}  |  HISTORYSTEP`;
    const fontSize = 7.2;

    outDoc.getPages().forEach((page) => {
      const { width, height } = page.getSize();
      const textWidth = font.widthOfTextAtSize(stampText, fontSize);
      const padX = 6;
      const boxW = textWidth + padX * 2;
      const boxH = 12;
      const boxX = Math.max(16, width - boxW - 18);
      const boxY = height - 17;

      page.drawRectangle({
        x: boxX,
        y: boxY,
        width: boxW,
        height: boxH,
        color: rgb(0.96, 0.97, 0.99),
        borderColor: rgb(0.82, 0.86, 0.93),
        borderWidth: 0.5,
      });

      page.drawText(stampText, {
        x: boxX + padX,
        y: boxY + 3.2,
        size: fontSize,
        font,
        color: rgb(0.18, 0.26, 0.42),
      });
    });
  }

  return outDoc.save();
}

async function fetchSourcePdfBytes(url) {
  const targetUrl = resolvePdfUrl(url);
  if (pdfBytesCache.has(targetUrl)) {
    return pdfBytesCache.get(targetUrl);
  }
  const res = await fetch(targetUrl);
  if (!res.ok) {
    throw new Error(`Could not load workbook PDF (${res.status})`);
  }
  const buf = await res.arrayBuffer();
  if (pdfBytesCache.size >= MAX_CACHED_PDFS) {
    const oldestKey = pdfBytesCache.keys().next().value;
    if (oldestKey) pdfBytesCache.delete(oldestKey);
  }
  pdfBytesCache.set(targetUrl, buf);
  return buf;
}

export async function openSlicedLessonPdf(unitId, lessonOrId, lessonIndex = 0, triggerBtn = null) {
  const info = resolveLessonPdfSliceInfo(unitId, lessonOrId, lessonIndex);
  if (!info) return false;

  const prevHtml = triggerBtn ? triggerBtn.innerHTML : '';
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.innerHTML =
      '<i class="fa-solid fa-spinner fa-spin" style="color:#2563eb;"></i> <span>Preparing PDF...</span>';
  }

  try {
    const srcBytes = await fetchSourcePdfBytes(info.sourcePdfUrl);
    const schoolCfg = getActiveSchoolConfig();
    const outBytes = await sliceAndStampPdfBytes(srcBytes, info, schoolCfg?.schoolName || '');
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(blob);

    const fileNum = String(Math.max(1, Number(lessonIndex) + 1)).padStart(2, '0');
    const filename = info.downloadFilename || `${unitId}_lesson_${fileNum}_worksheet.pdf`;

    const opened = window.open(blobUrl, '_blank', 'noopener');
    if (!opened) {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    setTimeout(() => {
      try {
        URL.revokeObjectURL(blobUrl);
      } catch (_) {}
    }, 60000);
    return true;
  } catch (err) {
    console.warn('[LessonPdfSlicer] Falling back to full workbook URL:', err);
    window.open(resolvePdfUrl(info.sourcePdfUrl), '_blank', 'noopener');
    return false;
  } finally {
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.innerHTML = prevHtml;
    }
  }
}

if (typeof window !== 'undefined') {
  window.openSlicedLessonPdf = openSlicedLessonPdf;
}
