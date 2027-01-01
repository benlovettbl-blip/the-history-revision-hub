/**
 * Shared Praise Postcards unit-to-pack resolver & contextual link sync.
 * Leaf module (zero circular imports).
 *
 * Safeguarding rule:
 * - Any `ks1_*` unit resolves to the dedicated `ks1_primary_history` pack.
 * - NEVER map any `ks2_*` unit to a GCSE or KS3 pack; `ks2_*` units without
 *   their own verified postcard deck fall back strictly to `series1`.
 */

import { isVerifiedPdf } from '../verified_pdf_manifest.js';
import { resolvePdfUrl } from '../engine/assets.js';

export const SISTER_PACK_MAP = Object.freeze({
  igcse_edexcel_germany: 'weimar_nazi_germany',
  cie_germany: 'weimar_nazi_germany',
  igcse_edexcel_cold_war: 'gcse_cold_war',
  cold_war: 'gcse_cold_war',
  cie_20c_core: 'gcse_cold_war',
  igcse_edexcel_medicine: 'edexcel_medicine',
  igcse_edexcel_usa: 'usa',
  cie_usa: 'usa',
  us_civil_rights: 'usa',
  igcse_edexcel_ww1: 'great_war_part2',
  cie_ww1: 'great_war_part2',
  aqa_conflict_ww1: 'great_war_part2',
  great_war: 'great_war_part2',
  ks3_migration_britain: 'aqa_migration_empires',
  stuarts_civil_war: 'monarchy_religion_power',
  medieval_lives_and_wars: 'medieval_england',
});

export function normalizePostcardUnitId(unitId = '') {
  const raw = String(unitId || '').trim();
  if (!raw) return '';
  if (raw === 'gcse_middle_east_1945_1995') return 'cme_new';
  return raw;
}

export function resolvePostcardsForUnit(unitId = '') {
  const canonicalId = normalizePostcardUnitId(unitId);

  let packId = 'series1';
  let isDirectUnitPack = false;
  let isSisterMatch = false;

  if (canonicalId) {
    const directPdfPath = `/pdfs/postcards/${canonicalId}_praise_postcards.pdf`;
    if (isVerifiedPdf(directPdfPath)) {
      packId = canonicalId;
      isDirectUnitPack = true;
    } else if (canonicalId.startsWith('ks1_')) {
      const ks1Path = '/pdfs/postcards/ks1_primary_history_praise_postcards.pdf';
      if (isVerifiedPdf(ks1Path)) {
        packId = 'ks1_primary_history';
        isDirectUnitPack = true;
      }
    } else if (!canonicalId.startsWith('ks2_')) {
      const sister = SISTER_PACK_MAP[canonicalId];
      if (sister && isVerifiedPdf(`/pdfs/postcards/${sister}_praise_postcards.pdf`)) {
        packId = sister;
        isSisterMatch = true;
      }
    }
  }

  const isUnitPack = packId !== 'series1';
  const cardCount = isUnitPack ? 8 : 16;
  const pdfPath = isUnitPack
    ? `/pdfs/postcards/${packId}_praise_postcards.pdf`
    : '/pdfs/history_praise_postcards_series1.pdf';
  const studioUrl = isUnitPack
    ? `/praise-postcards/?pack=${encodeURIComponent(packId)}`
    : '/praise-postcards/';
  const directPdfUrl = resolvePdfUrl(pdfPath);

  const label = isDirectUnitPack
    ? 'Open & Print 8-Card Unit Praise Postcards (A4 Duplex)'
    : isSisterMatch
      ? 'Open & Print Matched 8-Card Praise Postcards (A4 Duplex)'
      : 'Open & Print Universal Series I Praise Postcards (16 Museum Plates)';

  const shortLabel = isDirectUnitPack
    ? 'Unit Postcards (8)'
    : isSisterMatch
      ? 'Topic Postcards (8)'
      : 'Postcards (16)';

  return {
    packId,
    isDirectUnitPack,
    isSisterMatch,
    cardCount,
    studioUrl,
    directPdfUrl,
    label,
    shortLabel,
  };
}

export function syncContextualPostcardsLinks(unitId = null) {
  if (typeof document === 'undefined') return;
  const hasUnit = Boolean(unitId && String(unitId).trim());
  const pc = resolvePostcardsForUnit(hasUnit ? unitId : '');
  const isContextual = hasUnit && (pc.isDirectUnitPack || pc.isSisterMatch);
  const labelText = isContextual ? 'Praise Postcards (This Unit)' : 'Praise Postcards';

  const headerLink = document.getElementById('btn-header-praise-postcards');
  if (headerLink) {
    headerLink.setAttribute('href', pc.studioUrl);
    headerLink.setAttribute('title', pc.label);
    const txtEl = headerLink.querySelector('.btn-text');
    if (txtEl) txtEl.textContent = labelText;
  }

  const sidebarLink = document.getElementById('nav-praise-postcards');
  if (sidebarLink) {
    sidebarLink.setAttribute('href', pc.studioUrl);
    sidebarLink.setAttribute('title', pc.label);
    const spanEl = sidebarLink.querySelector('span');
    if (spanEl) spanEl.textContent = labelText;
  }
}
