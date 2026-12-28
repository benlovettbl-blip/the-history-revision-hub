/**
 * Shared Key Stage 1 Infant-Friendly UI & Strict Safeguarding Mode Helper (`ks1_mode.js`)
 *
 * Centralises detection and child-friendly label translation for Ages 5–7 (Years 1–2)
 * without mutating KS2/KS3/GCSE screens, Studio TTS SHA-256 audio hashes, or printed PDFs.
 */

export function isKs1UnitId(unitId, unitData = null) {
  const id = String(unitId || unitData?.id || '').trim().toLowerCase();
  if (id.startsWith('ks1_')) return true;
  if (unitData && (unitData.is_ks1 || unitData.keyStage === 'KS1' || unitData.key_stage === 'KS1')) {
    return true;
  }
  return false;
}

export function isKs1PortalSession() {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const stageParam = String(params.get('stage') || params.get('portal') || '').toLowerCase();
    if (stageParam === 'ks1') return true;
    if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('hh_portal') === 'ks1') {
      return true;
    }
  } catch (_) {}
  return false;
}

export function hasOnlyKs1PinnedUnits() {
  try {
    if (typeof localStorage === 'undefined') return false;
    const raw = localStorage.getItem('hh_pinned_units');
    if (!raw) return false;
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr) || arr.length === 0) return false;
    return arr.every((id) => isKs1UnitId(id));
  } catch (_) {
    return false;
  }
}

export function getCurrentActiveUnitIdForKs1() {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = String(params.get('unit') || '').trim();
    if (fromUrl && fromUrl.toLowerCase() !== 'all') return fromUrl;
  } catch (_) {}
  const fallback = String(
    window.currentUnitId ||
      window.state?.selectedUnitId ||
      window.state?.currentUnitId ||
      window.appStore?.state?.currentUnitId ||
      window.appStore?.state?.selectedUnitId ||
      '',
  ).trim();
  return fallback.toLowerCase() === 'all' ? '' : fallback;
}

/**
 * Returns true whenever the active unit, URL session, or pinned-only pupil state is KS1.
 */
export function isKs1ActiveContext(explicitUnitId = '', explicitUnitData = null) {
  if (explicitUnitId || explicitUnitData) {
    if (isKs1UnitId(explicitUnitId, explicitUnitData)) return true;
  }
  // Explicit ?unit=<id> in URL takes precedence over portal fallback
  if (typeof window !== 'undefined') {
    try {
      const urlUnit = String(new URLSearchParams(window.location.search).get('unit') || '').trim();
      if (urlUnit && urlUnit.toLowerCase() !== 'all') {
        return isKs1UnitId(urlUnit, explicitUnitData || window.currentUnitData || null);
      }
    } catch (_) {}
  }
  if (isKs1PortalSession()) return true;
  const activeId = getCurrentActiveUnitIdForKs1();
  if (activeId) {
    return isKs1UnitId(activeId, explicitUnitData || (typeof window !== 'undefined' ? window.currentUnitData : null));
  }
  if (hasOnlyKs1PinnedUnits()) return true;
  return false;
}

/**
 * Translates any disciplinary source badge into warm, simple Ages 5–7 Detective language.
 */
export function translateKs1SourceBadge(rawBadge) {
  const b = String(rawBadge || '').trim();
  if (!b) return 'Real Clue';
  const upper = b.toUpperCase();
  if (upper.includes('DIARY') || upper.includes('WRIT') || upper.includes('EYEWIT')) return 'Diary Clue';
  if (upper.includes('MAP')) return 'Map Clue';
  if (upper.includes('CHANG') || upper.includes('THEN')) return 'What Changed?';
  if (upper.includes('MATTER') || upper.includes('SIGNIF') || upper.includes('REMEMB')) return 'Why It Matters';
  if (upper.includes('SPOT') || upper.includes('LOOK')) return 'Spot the Clue';
  if (upper.includes('PICTURE') || upper.includes('PHOTO') || upper.includes('PAINT')) return 'Old Picture';
  return b.length <= 20 ? b : 'Real Clue';
}

export function extractKs1ShortHook(rawText, maxWords = 55) {
  const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const words = clean.split(/\s+/);
  if (words.length <= maxWords) return clean;
  // Sentence-aware trimming so KS1 children never see broken mid-clause "…" cutoffs
  const sentences = clean.match(/[^.!?]+[.!?]+/g) || [clean];
  const picked = [];
  let count = 0;
  for (const s of sentences) {
    const trimmed = s.trim();
    const w = trimmed.split(/\s+/).filter(Boolean).length;
    if (picked.length > 0 && count + w > maxWords) break;
    picked.push(trimmed);
    count += w;
  }
  return picked.join(' ');
}
