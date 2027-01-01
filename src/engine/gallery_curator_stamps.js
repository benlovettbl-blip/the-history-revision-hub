/**
 * Lightweight localStorage persistence for Gallery Curator Stamps (`hh_unit_museum_v1`).
 *
 * Extracted from `museum_archive.js` so `masterpiece_studio.js` (and the dashboard
 * "Today's Painting" spotlight) can check/record stamps without pulling the entire
 * Museum v1 archive (~970 KB of unit relics + `museum_archive.css`) into the dashboard.
 */

const MUSEUM_STORAGE_KEY = 'hh_unit_museum_v1';

function readRawMuseumState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(MUSEUM_STORAGE_KEY) || 'null');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}

function sanitizeStampList(list) {
  if (!Array.isArray(list)) return [];
  return Array.from(
    new Set(
      list
        .map((x) => String(x || '').trim())
        .filter((x) => /^[a-z0-9_]{3,56}$/.test(x)),
    ),
  ).slice(0, 120);
}

export function getGalleryCuratorStamps() {
  const raw = readRawMuseumState();
  return sanitizeStampList(raw.galleryStamps);
}

export function hasGalleryCuratorStamp(masterpieceId) {
  const clean = String(masterpieceId || '').trim();
  if (!clean) return false;
  return getGalleryCuratorStamps().includes(clean);
}

export function recordGalleryCuratorStamp(masterpieceId) {
  const clean = String(masterpieceId || '').trim();
  if (!/^[a-z0-9_]{3,56}$/.test(clean) || clean.startsWith('dynamic_')) {
    return { newlyEarned: false, totalStamps: getGalleryCuratorStamps().length };
  }
  const raw = readRawMuseumState();
  const current = sanitizeStampList(raw.galleryStamps);
  const newlyEarned = !current.includes(clean);
  if (newlyEarned) {
    const nextStamps = [...current, clean].slice(0, 120);
    const nextState = {
      byUnit: raw.byUnit && typeof raw.byUnit === 'object' ? raw.byUnit : {},
      cloudIds: Array.isArray(raw.cloudIds) ? raw.cloudIds : [],
      debates: raw.debates && typeof raw.debates === 'object' ? raw.debates : {},
      inspectedIds: Array.isArray(raw.inspectedIds) ? raw.inspectedIds : [],
      hypothesisPicks:
        raw.hypothesisPicks && typeof raw.hypothesisPicks === 'object'
          ? raw.hypothesisPicks
          : {},
      ...raw,
      galleryStamps: nextStamps,
    };
    try {
      localStorage.setItem(MUSEUM_STORAGE_KEY, JSON.stringify(nextState));
    } catch (_) {}
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try {
        window.dispatchEvent(
          new CustomEvent('hrh-gallery-stamp-earned', {
            detail: { id: clean, totalStamps: nextStamps.length },
          }),
        );
      } catch (_) {}
    }
    return { newlyEarned: true, totalStamps: nextStamps.length };
  }
  return { newlyEarned: false, totalStamps: current.length };
}
