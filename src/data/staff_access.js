/**
 * Lightweight Staff Access & Canonical PDF URL Helpers
 *
 * Extracted from `unit_resources_catalog.js` so entry points and lesson views
 * can check teacher/staff mode and resolve canonical PDF URLs without statically
 * bundling the 482 KB multi-unit `UNIT_RESOURCES_CATALOG`.
 */

import { hasVerifiedStaffSession } from '../engine/staff_auth.js';

export const STORAGE_TEACHER_VIEW = 'hh_teacher_view_v1';

export function isStaffModeActive() {
  if (typeof window === 'undefined') return false;
  try {
    // Keep < 740px mobile phones completely clean for independent pupil revision; tablets >= 740px, laptops & desktops can toggle Teacher Mode
    if (window.innerWidth < 740) {
      return false;
    }
    try {
      if (sessionStorage.getItem('hh_preview_as_pupil') === 'true') return false;
    } catch (e) {}
    const params = new URLSearchParams(window.location.search);
    const modeParam = (params.get('mode') || '').toLowerCase().trim();
    if (
      params.get('locked') === 'true' ||
      modeParam === 'pupil' ||
      params.get('safeguard') === 'true'
    ) {
      return false;
    }
    if (modeParam === 'teacher') {
      try {
        localStorage.setItem(STORAGE_TEACHER_VIEW, 'true');
      } catch (e) {}
      return true;
    }
    try {
      if (localStorage.getItem(STORAGE_TEACHER_VIEW) === 'true') return true;
    } catch (e) {}
    try {
      if (sessionStorage.getItem('hh_staff_session_passkey')) return true;
    } catch (e) {}
    // Clean Student View by default for all pupils & public visitors; teachers click "Teacher Mode" once (zero password).
    return false;
  } catch (e) {
    return false;
  }
}

export const PUBLIC_PDF_UNIT_ALLOWLIST = new Set(['ks2_ww2']);

export function canAccessAnyFullPdfs() {
  if (typeof window === 'undefined') return false;
  try {
    if (sessionStorage.getItem('hh_preview_as_pupil') === 'true') return false;
  } catch (_) {}
  return hasVerifiedStaffSession();
}

export function canAccessUnitPdfs(unitId = '') {
  if (canAccessAnyFullPdfs()) return true;
  return PUBLIC_PDF_UNIT_ALLOWLIST.has(String(unitId || '').trim());
}

// Runtime HTML -> PDF lookup populated incrementally by per-unit runtime slices
// and/or the full UNIT_RESOURCES_CATALOG whenever loaded.
const RUNTIME_HTML_TO_PDF_MAP = new Map();

export function registerHtmlToPdfMappings(mapObj) {
  if (!mapObj || typeof mapObj !== 'object') return;
  if (mapObj instanceof Map) {
    for (const [k, v] of mapObj.entries()) {
      if (k && v) RUNTIME_HTML_TO_PDF_MAP.set(k, v);
    }
    return;
  }
  for (const [k, v] of Object.entries(mapObj)) {
    if (k && v) RUNTIME_HTML_TO_PDF_MAP.set(k, v);
  }
}

export function buildHtmlToPdfMapForCatalogEntry(cfg) {
  const out = {};
  if (!cfg || typeof cfg !== 'object') return out;
  const buckets = [
    cfg.textbook,
    cfg.workbook,
    cfg.retrieval,
    cfg.literaryAnthology,
    cfg.revisionGuide,
    cfg.schemeOfWork,
  ];
  for (const b of buckets) {
    if (!b) continue;
    if (b.htmlUrl && b.pdfUrl) out[b.htmlUrl] = b.pdfUrl;
    if (b.markSchemeHtmlUrl && b.markSchemePdfUrl) out[b.markSchemeHtmlUrl] = b.markSchemePdfUrl;
    if (Array.isArray(b.editions)) {
      for (const ed of b.editions) {
        if (ed.htmlUrl && ed.pdfUrl) out[ed.htmlUrl] = ed.pdfUrl;
        if (ed.msHtmlUrl && ed.msPdfUrl) out[ed.msHtmlUrl] = ed.msPdfUrl;
      }
    }
  }
  if (Array.isArray(cfg.worksheets)) {
    for (const ws of cfg.worksheets) {
      if (ws.htmlUrl && ws.pdfUrl) out[ws.htmlUrl] = ws.pdfUrl;
    }
  }
  return out;
}

/**
 * Resolves the canonical PDF URL for any HTML booklet URL using loaded per-unit
 * slices, full catalog mappings (when loaded), and deterministic unit conventions.
 */
export function resolveCanonicalPdfUrl(url, explicitPdfUrl = null) {
  if (
    explicitPdfUrl &&
    explicitPdfUrl !== '#' &&
    explicitPdfUrl !== 'undefined' &&
    !explicitPdfUrl.endsWith('.html')
  ) {
    return explicitPdfUrl;
  }
  if (!url) return null;
  const clean = String(url).split('?')[0].split('#')[0];
  if (clean.endsWith('.pdf')) return clean;
  if (RUNTIME_HTML_TO_PDF_MAP.has(clean)) return RUNTIME_HTML_TO_PDF_MAP.get(clean);

  // Fallback for mock exams & unit booklets (/units/<uId>/<file>.html)
  const unitMatch = clean.match(/^\/units\/([^/]+)\/(.+)\.html$/);
  if (unitMatch) {
    const [, u, file] = unitMatch;
    if (file.startsWith('worksheets/')) {
      return `/pdfs/${u}/${file.split('/').pop()}.pdf`;
    }
    if (file.includes('mock') || file.includes('notebook')) {
      return `/pdfs/mocks/${u}/${file}.pdf`;
    }
    if (file === 'literary_companion') {
      return `/pdfs/${u}_literary_companion.pdf`;
    }
    if (file === `${u}_scheme_of_work` || file === 'scheme_of_work' || file.endsWith('_scheme_of_work')) {
      return `/pdfs/${u}_scheme_of_work.pdf`;
    }
    if (file.includes('retrieval') || file.includes('companion') || file === 'quiz_pack') {
      return `/pdfs/${u}_retrieval_companion.pdf`;
    }
    if (file.includes('pupil_workbook')) {
      return `/pdfs/${u}_${file}.pdf`;
    }
    if (file.includes('textbook')) {
      const cleanTb = file.replace(/_PUBLISHER$/, '');
      return `/pdfs/${u}_${cleanTb}.pdf`;
    }
  }
  return null;
}
