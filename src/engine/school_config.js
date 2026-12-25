/**
 * Multi-School Tenant Configuration, Branding & Feature Guards
 * Leaf module (zero circular imports) — hydrated synchronously from localStorage
 * and refreshed non-blockingly from `/api/school_config` (with seamless localhost mock fallback).
 */

import {
  sha256HexSync,
  computeStaffDigest,
  verifyStaffPasskeySync,
  getStaffSyncAuthHeader,
  setVerifiedStaffSessionPasskey,
  hasVerifiedStaffSession,
} from './staff_auth.js';
import { isStaffModeActive } from '../data/unit_resources_catalog.js';

export const ARCADE_GAME_CATALOG_META = [
  { id: 'siege', emoji: '🏰', title: 'Siege Defence' },
  { id: 'timeline', emoji: '⏳', title: 'Timeline Blitz' },
  { id: 'connections', emoji: '🧩', title: 'Connections Wall' },
  { id: 'sprint', emoji: '⚡', title: '60s Boss Sprint' },
  { id: 'detective', emoji: '🔍', title: 'Archive Detective' },
  { id: 'red_pen', emoji: '🖊️', title: "Examiner's Red Pen" },
  { id: 'domino_chain', emoji: '⛓️', title: 'Domino Chain' },
  { id: 'lexicon_forge', emoji: '⚒️', title: 'Lexicon Forge' },
];

const VALID_GAME_ID_SET = new Set(ARCADE_GAME_CATALOG_META.map((g) => g.id));

export const LOCAL_HISTORY_PACKS_CATALOG = [
  {
    id: 'solent_hampshire',
    emoji: '⚓',
    title: 'Solent & South Hampshire',
    regionLabel: 'Hampshire & Solent Coast',
    description:
      'Unlocks Solent & South Hampshire Go Deeper studies and local fieldwork maps (Fareham Red Brick & clay pits, Titchfield Abbey, Pompey Pals & Stubbington) while keeping the national core clean for other regions.',
  },
];

const VALID_LOCAL_HISTORY_PACK_ID_SET = new Set(LOCAL_HISTORY_PACKS_CATALOG.map((p) => p.id));
const VALID_BOOK_FORMAT_SET = new Set(['workbook', 'exercise_book']);
const EXERCISE_BOOK_LOCAL_KEY = 'hh_staff_exercise_book_mode_v1';

// Classroom-frozen KS3 units (actively being taught with printed desk copies).
// Excluded from Exercise Book Mode overrides until explicitly lifted.
export const FROZEN_KS3_UNIT_IDS = new Set([
  'medieval_england',
  'monarchy_religion_power',
  'great_war_part2',
]);

export const SCHOOL_CONFIG_CACHE_PREFIX = 'hh_school_cfg_cache_v1:';
export const LOCAL_MOCK_STORE_KEY = 'hh_local_school_registry_v1';

const SESSION_SLUG_KEY = 'hh_session_school_slug';
const ACTIVE_SLUG_KEY = 'hh_active_school_slug';
const UNLOCKED_CODES_KEY = 'hh_unlocked_school_codes_v1';
const STAFF_SHOW_ALL_KEY = 'hh_staff_show_all_units';
const SCHOOL_STAFF_SESSION_KEY = 'hh_school_staff_session_v1';
const STAFF_DIGEST_KEY = 'history_staff_auth_digest';
const SCHOOL_CODE_SALT_PREFIX = 'hrh_school_code_v1:';

const RESERVED_PREFIXES = new Set([
  'www',
  'historyrevisionhub',
  'pages',
  'api',
  'media',
  'cdn',
  'localhost',
]);

export function normalizeSchoolSlug(raw) {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  if (!cleaned || RESERVED_PREFIXES.has(cleaned)) return '';
  return cleaned;
}

function buildDefaultConfig(slug = 'default') {
  if (slug === 'demo') {
    return {
      slug: 'demo',
      schoolName: 'HistoryStep — Full Catalogue Demo',
      enabledUnits: null,
      gamesHubEnabled: true,
      allowedGames: null,
      escapeRoomsEnabled: true,
      chessClubEnabled: true,
      rankingsBannerEnabled: false,
      vivaEnabled: false,
      localHistoryPacks: [],
      classroomBookFormat: 'workbook',
      requireAccessCode: false,
      hasCustomStaffKey: false,
      hasAccessCode: false,
      updatedAt: 0,
    };
  }
  const cleanSlug = slug || 'default';
  return {
    slug: cleanSlug,
    schoolName: 'The History Department',
    enabledUnits: null,
    gamesHubEnabled: true,
    allowedGames: null,
    escapeRoomsEnabled: true,
    chessClubEnabled: true,
    rankingsBannerEnabled: false,
    vivaEnabled: false,
    localHistoryPacks: cleanSlug === 'default' ? ['solent_hampshire'] : [],
    classroomBookFormat: 'workbook',
    requireAccessCode: false,
    hasCustomStaffKey: false,
    hasAccessCode: false,
    updatedAt: 0,
  };
}

function sanitizeClientConfig(raw, slug) {
  const base = buildDefaultConfig(slug);
  if (!raw || typeof raw !== 'object') return base;
  return {
    slug: normalizeSchoolSlug(raw.slug) || slug,
    schoolName:
      typeof raw.schoolName === 'string' && raw.schoolName.trim()
        ? raw.schoolName.trim().slice(0, 80)
        : base.schoolName,
    enabledUnits: Array.isArray(raw.enabledUnits)
      ? raw.enabledUnits.filter((u) => typeof u === 'string' && /^[a-z0-9_]+$/.test(u))
      : null,
    gamesHubEnabled: raw.gamesHubEnabled !== false,
    allowedGames: Array.isArray(raw.allowedGames)
      ? raw.allowedGames.filter((g) => VALID_GAME_ID_SET.has(g))
      : null,
    escapeRoomsEnabled: raw.escapeRoomsEnabled !== false,
    chessClubEnabled: raw.chessClubEnabled !== false,
    rankingsBannerEnabled: false,
    vivaEnabled: false,
    localHistoryPacks: Array.isArray(raw.localHistoryPacks)
      ? Array.from(
          new Set(
            raw.localHistoryPacks.filter(
              (p) => typeof p === 'string' && VALID_LOCAL_HISTORY_PACK_ID_SET.has(p),
            ),
          ),
        )
      : [...base.localHistoryPacks],
    classroomBookFormat: VALID_BOOK_FORMAT_SET.has(raw.classroomBookFormat)
      ? raw.classroomBookFormat
      : 'workbook',
    requireAccessCode: Boolean(raw.requireAccessCode),
    hasCustomStaffKey: Boolean(raw.hasCustomStaffKey),
    hasAccessCode: Boolean(raw.hasAccessCode),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
  };
}

function isLocalHostEnv() {
  if (typeof window === 'undefined' || !window.location) return false;
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1';
}

function getApiBaseUrl() {
  return '/api/school_config';
}

export function getActiveSchoolSlug() {
  if (typeof window === 'undefined') return 'default';
  try {
    const params = new URLSearchParams(window.location.search || '');
    const qSchool = params.get('school');
    if (qSchool !== null) {
      const lowerQ = qSchool.trim().toLowerCase();
      if (lowerQ === 'reset' || lowerQ === 'default') {
        try {
          sessionStorage.removeItem(SESSION_SLUG_KEY);
          localStorage.removeItem(ACTIVE_SLUG_KEY);
        } catch (_) {}
        return 'default';
      }
      const normQ = normalizeSchoolSlug(lowerQ);
      if (normQ) {
        try {
          sessionStorage.setItem(SESSION_SLUG_KEY, normQ);
        } catch (_) {}
        return normQ;
      }
    }

    const host = (window.location.hostname || '').toLowerCase();
    for (const suffix of ['.historystep.co.uk', '.historyrevisionhub.co.uk']) {
      if (host.endsWith(suffix)) {
        const sub = host.slice(0, -suffix.length);
        const leftmost = sub.split('.')[0];
        const normSub = normalizeSchoolSlug(leftmost);
        if (normSub) return normSub;
      }
    }

    const sessSlug = normalizeSchoolSlug(sessionStorage.getItem(SESSION_SLUG_KEY) || '');
    if (sessSlug) return sessSlug;

    const storedSlug = normalizeSchoolSlug(localStorage.getItem(ACTIVE_SLUG_KEY) || '');
    if (storedSlug) return storedSlug;
  } catch (_) {}
  return 'default';
}

function readCachedConfig(slug) {
  if (typeof window === 'undefined') return buildDefaultConfig(slug);
  try {
    const raw = localStorage.getItem(`${SCHOOL_CONFIG_CACHE_PREFIX}${slug}`);
    if (raw) {
      return sanitizeClientConfig(JSON.parse(raw), slug);
    }
  } catch (_) {}
  return buildDefaultConfig(slug);
}

function writeCachedConfig(slug, cfg) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${SCHOOL_CONFIG_CACHE_PREFIX}${slug}`, JSON.stringify(cfg));
  } catch (_) {}
}

let activeSlug = getActiveSchoolSlug();
let activeConfig = readCachedConfig(activeSlug);
let lastLoadSource = 'cache';

if (typeof window !== 'undefined') {
  window.__hhSchoolConfig = activeConfig;
}

export function getSchoolConfigSource() {
  return lastLoadSource;
}

export function getActiveSchoolConfig() {
  return activeConfig || buildDefaultConfig(activeSlug);
}

// ============================================================================
// Localhost Mock Registry (Seamless Offline / Vite Dev Support)
// ============================================================================

function computeAccessCodeDigestSync(rawCode) {
  const norm = String(rawCode || '').trim().toUpperCase();
  if (!norm) return '';
  return sha256HexSync(SCHOOL_CODE_SALT_PREFIX + norm);
}

function readLocalRegistry() {
  try {
    const raw = localStorage.getItem(LOCAL_MOCK_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (!parsed.default) parsed.default = buildDefaultConfig('default');
        return parsed;
      }
    }
  } catch (_) {}
  return { default: buildDefaultConfig('default') };
}

function writeLocalRegistry(reg) {
  try {
    localStorage.setItem(LOCAL_MOCK_STORE_KEY, JSON.stringify(reg));
  } catch (_) {}
}

function toLocalPublic(rec, slug) {
  const clean = sanitizeClientConfig(rec, slug);
  clean.hasCustomStaffKey = Array.isArray(rec?.staffKeyDigests) && rec.staffKeyDigests.length > 0;
  clean.hasAccessCode = Boolean(rec?.accessCodeDigest);
  clean.requireAccessCode = Boolean(rec?.requireAccessCode && rec?.accessCodeDigest);
  return clean;
}

function syncMemoryConfig(slug, config, source = 'kv') {
  activeSlug = slug;
  activeConfig = sanitizeClientConfig(config, slug);
  lastLoadSource = source;
  writeCachedConfig(slug, activeConfig);
  if (typeof window !== 'undefined') {
    window.__hhSchoolConfig = activeConfig;
    window.dispatchEvent(
      new CustomEvent('hh:school-config-updated', {
        detail: { slug: activeSlug, config: activeConfig },
      }),
    );
  }
}

export async function initSchoolConfig(overrideSlug = '') {
  const targetSlug = normalizeSchoolSlug(overrideSlug) || getActiveSchoolSlug();
  activeSlug = targetSlug;
  activeConfig = readCachedConfig(targetSlug);
  if (typeof window !== 'undefined') {
    window.__hhSchoolConfig = activeConfig;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 2500) : null;

  try {
    const res = await fetch(`${getApiBaseUrl()}?school=${encodeURIComponent(targetSlug)}`, {
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    });
    if (timer) clearTimeout(timer);
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data && data.ok && data.config) {
        syncMemoryConfig(targetSlug, data.config, data.source || 'kv');
        return activeConfig;
      }
    }
  } catch (_) {
    if (timer) clearTimeout(timer);
  }

  if (isLocalHostEnv()) {
    const reg = readLocalRegistry();
    const rec = reg[targetSlug] || buildDefaultConfig(targetSlug);
    syncMemoryConfig(targetSlug, toLocalPublic(rec, targetSlug), 'local');
  }
  return activeConfig;
}

// ============================================================================
// Staff Override & Feature Guards
// ============================================================================

export function isStaffShowAllOverride() {
  if (typeof window === 'undefined' || !isStaffModeActive()) return false;
  try {
    return sessionStorage.getItem(STAFF_SHOW_ALL_KEY) === 'true';
  } catch (_) {
    return false;
  }
}

export function setStaffShowAllOverride(enabled) {
  if (typeof window === 'undefined') return;
  try {
    if (enabled) {
      sessionStorage.setItem(STAFF_SHOW_ALL_KEY, 'true');
    } else {
      sessionStorage.removeItem(STAFF_SHOW_ALL_KEY);
    }
  } catch (_) {}
}

export function isUnitAllowedForSchool(unitId, { ignoreStaffOverride = false } = {}) {
  if (!unitId) return true;
  if (!ignoreStaffOverride && isStaffShowAllOverride()) return true;
  const cfg = getActiveSchoolConfig();
  if (!cfg || !Array.isArray(cfg.enabledUnits)) return true;
  return cfg.enabledUnits.includes(unitId);
}

export function isGamesHubEnabledForSchool({ ignoreStaffOverride = false } = {}) {
  if (!ignoreStaffOverride && isStaffShowAllOverride()) return true;
  const cfg = getActiveSchoolConfig();
  return cfg ? cfg.gamesHubEnabled !== false : true;
}

export function isArcadeGameAllowedForSchool(gameId, { ignoreStaffOverride = false } = {}) {
  if (!isGamesHubEnabledForSchool({ ignoreStaffOverride })) return false;
  if (!ignoreStaffOverride && isStaffShowAllOverride()) return true;
  if (!gameId) return true;
  const cfg = getActiveSchoolConfig();
  if (!cfg || !Array.isArray(cfg.allowedGames)) return true;
  return cfg.allowedGames.includes(gameId);
}

export function isEscapeRoomsEnabledForSchool({ ignoreStaffOverride = false } = {}) {
  if (!ignoreStaffOverride && isStaffShowAllOverride()) return true;
  const cfg = getActiveSchoolConfig();
  return cfg ? cfg.escapeRoomsEnabled !== false : true;
}

export function isChessClubEnabledForSchool({ ignoreStaffOverride = false } = {}) {
  if (!ignoreStaffOverride && isStaffShowAllOverride()) return true;
  const cfg = getActiveSchoolConfig();
  return cfg ? cfg.chessClubEnabled !== false : true;
}

export function isVivaEnabledForSchool() {
  return false;
}

export function getEnabledLocalHistoryPacksForSchool() {
  const cfg = getActiveSchoolConfig();
  return Array.isArray(cfg?.localHistoryPacks) ? [...cfg.localHistoryPacks] : [];
}

/**
 * Checks whether a regional Local History pack (e.g. 'solent_hampshire') is enabled
 * for the active school profile. National content (empty/falsy packId) is always allowed.
 * Intentionally does NOT bypass via Staff "Show All Units" override so teachers can
 * preview the exact national vs regional toggle live in School Controls.
 */
export function isLocalHistoryPackEnabledForSchool(packId) {
  const cleanPack = String(packId || '').trim();
  if (!cleanPack) return true;
  const cfg = getActiveSchoolConfig();
  if (!cfg || !Array.isArray(cfg.localHistoryPacks)) return false;
  return cfg.localHistoryPacks.includes(cleanPack);
}

export function isFrozenClassroomUnit(unitId = '') {
  const uid = String(unitId || '').trim();
  return Boolean(uid && FROZEN_KS3_UNIT_IDS.has(uid));
}

export function getLocalExerciseBookOverride() {
  if (typeof window === 'undefined') return '';
  try {
    const val = String(localStorage.getItem(EXERCISE_BOOK_LOCAL_KEY) || '').trim();
    return VALID_BOOK_FORMAT_SET.has(val) ? val : '';
  } catch (_) {
    return '';
  }
}

export function isExerciseBookMode(unitId = '') {
  const resolvedUid = String(
    unitId || (typeof window !== 'undefined' ? window.currentUnitId : '') || '',
  ).trim();
  if (isFrozenClassroomUnit(resolvedUid)) return false;
  if (/^ks[12]_/i.test(resolvedUid)) return false;
  const localOverride = getLocalExerciseBookOverride();
  if (localOverride === 'exercise_book') return true;
  if (localOverride === 'workbook') return false;
  const cfg = getActiveSchoolConfig();
  return cfg?.classroomBookFormat === 'exercise_book';
}

export function setLocalExerciseBookOverride(mode) {
  if (typeof window === 'undefined') return '';
  const clean = String(mode || '').trim();
  try {
    if (VALID_BOOK_FORMAT_SET.has(clean)) {
      localStorage.setItem(EXERCISE_BOOK_LOCAL_KEY, clean);
    } else {
      localStorage.removeItem(EXERCISE_BOOK_LOCAL_KEY);
    }
  } catch (_) {}
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('hh-exercise-book-mode', isExerciseBookMode());
  }
  window.dispatchEvent(new CustomEvent('hh-exercise-book-mode-changed'));
  return clean;
}

if (typeof window !== 'undefined') {
  window.isExerciseBookMode = isExerciseBookMode;
  window.isFrozenClassroomUnit = isFrozenClassroomUnit;
  window.setLocalExerciseBookOverride = setLocalExerciseBookOverride;
}

// ============================================================================
// DOM Branding & Navigation Guards
// ============================================================================

export function applySchoolBrandingAndNavGuards() {
  if (typeof document === 'undefined') return;
  const cfg = getActiveSchoolConfig();
  const customBrand =
    cfg?.schoolName && cfg.schoolName !== 'The History Department' ? cfg.schoolName : '';
  const topPillLabel =
    cfg?.slug === 'demo' && customBrand.startsWith('HistoryStep')
      ? 'Full Catalogue Demo'
      : customBrand;

  const sidebarSub = document.querySelector('#sidebar-logo span');
  if (sidebarSub) {
    sidebarSub.textContent = topPillLabel || 'History Portal';
  }

  const topBrandPill = document.getElementById('hh-top-school-brand-pill');
  const topBrandText = document.getElementById('hh-top-school-brand-text');
  if (topBrandPill && topBrandText) {
    if (topPillLabel) {
      topBrandText.textContent = topPillLabel;
      topBrandPill.style.display = 'inline-flex';
    } else {
      topBrandText.textContent = '';
      topBrandPill.style.display = 'none';
    }
  }

  document.querySelectorAll('.school-brand-target').forEach((el) => {
    el.textContent = cfg?.schoolName || 'The History Department';
  });

  if (document.body) {
    document.body.classList.toggle('hh-exercise-book-mode', isExerciseBookMode());
  }

  const gamesOn = isGamesHubEnabledForSchool();
  const escapeOn = isEscapeRoomsEnabledForSchool();
  const chessOn = isChessClubEnabledForSchool();

  const toggleEl = (id, show) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (show) {
      if (el.dataset.hhHiddenBySchool === '1' || el.style.display === 'none') {
        if (el.dataset.hhHiddenByKs2 !== '1') {
          el.style.display = '';
        }
        delete el.dataset.hhHiddenBySchool;
      }
    } else {
      el.dataset.hhHiddenBySchool = '1';
      el.style.display = 'none';
    }
  };

  toggleEl('nav-global-games-hub', gamesOn);
  toggleEl('hh-bnav-arcade', gamesOn);
  toggleEl('nav-global-escape-rooms', escapeOn);
  toggleEl('nav-global-research-labs', escapeOn);
  toggleEl('nav-unit-escape-rooms', escapeOn);
  toggleEl('nav-unit-research-labs', escapeOn);
  toggleEl('nav-chess', chessOn);

  const navArcade = document.getElementById('nav-arcade');
  if (navArcade && !gamesOn) {
    navArcade.dataset.hhHiddenBySchool = '1';
    navArcade.style.display = 'none';
  }

  const isGcseWs = Boolean(
    document.getElementById('sidebar-unit-workspace')?.classList.contains('is-gcse-workspace'),
  );
  const playGroupLbl = document.getElementById('sidebar-unit-group-play');
  if (playGroupLbl) {
    playGroupLbl.style.display = isGcseWs || gamesOn ? '' : 'none';
  }
  const exploreGroupLbl = document.getElementById('sidebar-unit-group-explore');
  if (exploreGroupLbl) {
    const labsEl = document.getElementById('nav-unit-research-labs');
    const labsVis = Boolean(labsEl && labsEl.style.display !== 'none');
    exploreGroupLbl.style.display = isGcseWs ? 'none' : labsVis ? '' : 'none';
  }
}

// ============================================================================
// Auth & API Client Methods (Cloudflare API + Localhost Fallback)
// ============================================================================

export function getSavedSchoolStaffSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(SCHOOL_STAFF_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.staffKey && parsed.role) return parsed;
  } catch (_) {}
  return null;
}

export function clearSavedSchoolStaffSession() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(SCHOOL_STAFF_SESSION_KEY);
  } catch (_) {}
}

function saveSchoolStaffSession(sessionObj) {
  if (typeof window === 'undefined' || !sessionObj) return;
  try {
    sessionStorage.setItem(SCHOOL_STAFF_SESSION_KEY, JSON.stringify(sessionObj));
    if (sessionObj.staffKey && sessionObj.role === 'super_admin') {
      setVerifiedStaffSessionPasskey(sessionObj.staffKey);
    }
    try {
      localStorage.removeItem(STAFF_DIGEST_KEY);
    } catch (_) {}
  } catch (_) {}
}

function getAuthHeaders(slug) {
  const headers = { 'Content-Type': 'application/json' };
  const sess = getSavedSchoolStaffSession();
  const auth = sess?.staffKey ? sess.staffKey : getStaffSyncAuthHeader();
  if (auth) headers['X-Staff-Auth'] = auth;
  if (slug) headers['X-School-Slug'] = slug;
  return headers;
}

async function postApiOrNull(payload, slug) {
  try {
    const res = await fetch(getApiBaseUrl(), {
      method: 'POST',
      headers: getAuthHeaders(slug),
      body: JSON.stringify(payload),
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      return { networkUnavailable: true, status: res.status };
    }
    const data = await res.json();
    return { networkUnavailable: false, status: res.status, data };
  } catch (_) {
    return { networkUnavailable: true, status: 0 };
  }
}

export async function verifySchoolStaffKey(slug, rawKey) {
  const targetSlug = normalizeSchoolSlug(slug) || getActiveSchoolSlug();
  const res = await postApiOrNull(
    { action: 'verify_staff', slug: targetSlug, staffKey: rawKey },
    targetSlug,
  );
  if (!res.networkUnavailable) {
    if (res.data?.ok) {
      const sess = { role: res.data.role, slug: res.data.slug || targetSlug, staffKey: String(rawKey || '').trim() };
      saveSchoolStaffSession(sess);
      return { ok: true, role: sess.role, slug: sess.slug, source: 'kv' };
    }
    return { ok: false, error: res.data?.error || 'Staff key not recognised.' };
  }

  if (isLocalHostEnv()) {
    const digest = computeStaffDigest(rawKey);
    if (verifyStaffPasskeySync(rawKey, { persist: true })) {
      const sess = { role: 'super_admin', slug: targetSlug, staffKey: String(rawKey || '').trim() };
      saveSchoolStaffSession(sess);
      return { ok: true, role: sess.role, slug: sess.slug, source: 'local' };
    }
    const reg = readLocalRegistry();
    const rec = reg[targetSlug];
    if (rec && Array.isArray(rec.staffKeyDigests) && rec.staffKeyDigests.includes(digest)) {
      const sess = { role: 'school_staff', slug: targetSlug, staffKey: String(rawKey || '').trim() };
      saveSchoolStaffSession(sess);
      return { ok: true, role: sess.role, slug: sess.slug, source: 'local' };
    }
  }
  return { ok: false, error: 'Staff key not recognised.' };
}

export async function fetchSchoolConfigDirect(slug) {
  const targetSlug = normalizeSchoolSlug(slug) || 'default';
  try {
    const res = await fetch(`${getApiBaseUrl()}?school=${encodeURIComponent(targetSlug)}`, {
      cache: 'no-store',
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data?.ok && data?.config) {
        return { ok: true, config: sanitizeClientConfig(data.config, targetSlug), source: data.source || 'kv' };
      }
    }
  } catch (_) {}

  if (isLocalHostEnv()) {
    const reg = readLocalRegistry();
    const rec = reg[targetSlug] || buildDefaultConfig(targetSlug);
    return { ok: true, config: toLocalPublic(rec, targetSlug), source: 'local' };
  }
  return { ok: false, error: 'Could not load school configuration.' };
}

export async function saveSchoolConfig(slug, patch) {
  const targetSlug = normalizeSchoolSlug(slug) || getActiveSchoolSlug();
  const res = await postApiOrNull(
    { action: 'save_config', slug: targetSlug, patch },
    targetSlug,
  );
  if (!res.networkUnavailable) {
    if (res.data?.ok && res.data?.config) {
      if (targetSlug === activeSlug) {
        syncMemoryConfig(targetSlug, res.data.config, 'kv');
      } else {
        writeCachedConfig(targetSlug, sanitizeClientConfig(res.data.config, targetSlug));
      }
      return { ok: true, config: res.data.config, source: 'kv' };
    }
    return { ok: false, error: res.data?.error || 'Could not save school configuration.' };
  }

  if (isLocalHostEnv()) {
    const reg = readLocalRegistry();
    const cur = reg[targetSlug] || buildDefaultConfig(targetSlug);
    const next = { ...cur };
    if (typeof patch?.schoolName === 'string' && patch.schoolName.trim()) {
      next.schoolName = patch.schoolName.trim().slice(0, 80);
    }
    if (patch?.enabledUnits === null || Array.isArray(patch?.enabledUnits)) {
      next.enabledUnits = patch.enabledUnits ? [...patch.enabledUnits] : null;
    }
    if (typeof patch?.gamesHubEnabled === 'boolean') next.gamesHubEnabled = patch.gamesHubEnabled;
    if (patch?.allowedGames === null || Array.isArray(patch?.allowedGames)) {
      next.allowedGames = patch.allowedGames ? [...patch.allowedGames] : null;
    }
    if (typeof patch?.escapeRoomsEnabled === 'boolean') next.escapeRoomsEnabled = patch.escapeRoomsEnabled;
    if (typeof patch?.chessClubEnabled === 'boolean') next.chessClubEnabled = patch.chessClubEnabled;
    if (Array.isArray(patch?.localHistoryPacks)) {
      next.localHistoryPacks = Array.from(
        new Set(
          patch.localHistoryPacks.filter(
            (p) => typeof p === 'string' && VALID_LOCAL_HISTORY_PACK_ID_SET.has(p),
          ),
        ),
      );
    }
    if (typeof patch?.rankingsBannerEnabled === 'boolean') {
      next.rankingsBannerEnabled = patch.rankingsBannerEnabled;
    }
    if (typeof patch?.courseMatchedCallsigns === 'boolean') {
      next.courseMatchedCallsigns = patch.courseMatchedCallsigns;
    }
    if (patch?.callsignGcseUnits === null || Array.isArray(patch?.callsignGcseUnits)) {
      next.callsignGcseUnits = patch.callsignGcseUnits ? [...patch.callsignGcseUnits] : null;
    }
    if (typeof patch?.newStaffKey === 'string' && patch.newStaffKey.trim()) {
      if (patch.newStaffKey.trim().length < 4) {
        return { ok: false, error: 'Staff key must be at least 4 characters.' };
      }
      next.staffKeyDigests = [computeStaffDigest(patch.newStaffKey)];
    } else if (patch?.clearCustomStaffKey) {
      next.staffKeyDigests = [];
    }
    if (patch?.clearAccessCode) {
      next.accessCodeDigest = '';
      next.requireAccessCode = false;
    } else if (typeof patch?.newAccessCode === 'string' && patch.newAccessCode.trim()) {
      if (patch.newAccessCode.trim().length < 3) {
        return { ok: false, error: 'School access code must be at least 3 characters.' };
      }
      next.accessCodeDigest = computeAccessCodeDigestSync(patch.newAccessCode);
    }
    if (typeof patch?.requireAccessCode === 'boolean') {
      if (patch.requireAccessCode && !next.accessCodeDigest) {
        return { ok: false, error: 'Set a Pupil School Access Code before requiring it.' };
      }
      next.requireAccessCode = patch.requireAccessCode;
    }
    next.updatedAt = Date.now();
    reg[targetSlug] = next;
    writeLocalRegistry(reg);
    const pub = toLocalPublic(next, targetSlug);
    if (targetSlug === activeSlug) {
      syncMemoryConfig(targetSlug, pub, 'local');
    } else {
      writeCachedConfig(targetSlug, pub);
    }
    return { ok: true, config: pub, source: 'local' };
  }

  return { ok: false, error: 'Cloudflare school API unavailable.' };
}

export async function listSchools() {
  const res = await postApiOrNull({ action: 'list_schools', slug: activeSlug }, activeSlug);
  if (!res.networkUnavailable) {
    if (res.data?.ok && Array.isArray(res.data?.schools)) {
      return { ok: true, schools: res.data.schools, source: 'kv' };
    }
    return { ok: false, error: res.data?.error || 'Could not list schools.' };
  }

  if (isLocalHostEnv()) {
    const reg = readLocalRegistry();
    const schools = Object.keys(reg).map((slug) => {
      const pub = toLocalPublic(reg[slug], slug);
      return {
        ...pub,
        enabledUnitsCount: Array.isArray(pub.enabledUnits) ? pub.enabledUnits.length : null,
      };
    });
    return { ok: true, schools, source: 'local' };
  }
  return { ok: false, error: 'Cloudflare school API unavailable.' };
}

export async function createSchool(payload) {
  const slug = normalizeSchoolSlug(payload?.slug);
  if (!slug || slug === 'default' || slug === 'demo') {
    return { ok: false, error: 'Choose a valid slug (letters, numbers, hyphens; not default/demo).' };
  }
  const res = await postApiOrNull({ action: 'create_school', ...payload, slug }, slug);
  if (!res.networkUnavailable) {
    if (res.data?.ok) {
      return { ok: true, slug, config: res.data.config, source: 'kv' };
    }
    return { ok: false, error: res.data?.error || 'Could not create pilot school.' };
  }

  if (isLocalHostEnv()) {
    const reg = readLocalRegistry();
    if (reg[slug]) return { ok: false, error: `School "${slug}" already exists.` };
    const rec = {
      ...buildDefaultConfig(slug),
      schoolName: (payload?.schoolName || slug).trim().slice(0, 80),
      localHistoryPacks: Array.isArray(payload?.localHistoryPacks)
        ? Array.from(
            new Set(
              payload.localHistoryPacks.filter(
                (p) => typeof p === 'string' && VALID_LOCAL_HISTORY_PACK_ID_SET.has(p),
              ),
            ),
          )
        : [],
      staffKeyDigests: payload?.staffKey ? [computeStaffDigest(payload.staffKey)] : [],
      accessCodeDigest: payload?.accessCode ? computeAccessCodeDigestSync(payload.accessCode) : '',
      requireAccessCode: Boolean(payload?.requireAccessCode && payload?.accessCode),
      updatedAt: Date.now(),
    };
    reg[slug] = rec;
    writeLocalRegistry(reg);
    return { ok: true, slug, config: toLocalPublic(rec, slug), source: 'local' };
  }
  return { ok: false, error: 'Cloudflare school API unavailable.' };
}

export async function deleteSchool(slug) {
  const clean = normalizeSchoolSlug(slug);
  if (!clean || clean === 'default' || clean === 'demo') {
    return { ok: false, error: 'Cannot delete default or demo portals.' };
  }
  const res = await postApiOrNull({ action: 'delete_school', slug: clean }, clean);
  if (!res.networkUnavailable) {
    if (res.data?.ok) return { ok: true, deleted: clean };
    return { ok: false, error: res.data?.error || 'Could not delete school.' };
  }

  if (isLocalHostEnv()) {
    const reg = readLocalRegistry();
    delete reg[clean];
    writeLocalRegistry(reg);
    try {
      localStorage.removeItem(`${SCHOOL_CONFIG_CACHE_PREFIX}${clean}`);
    } catch (_) {}
    return { ok: true, deleted: clean };
  }
  return { ok: false, error: 'Cloudflare school API unavailable.' };
}

export async function verifySchoolAccessCode(code, slugOverride = '') {
  const cleanCode = String(code || '').trim();
  if (!cleanCode) return { ok: false, error: 'Please enter a school access code.' };
  const targetSlug = normalizeSchoolSlug(slugOverride) || getActiveSchoolSlug();

  const res = await postApiOrNull(
    { action: 'verify_access_code', slug: targetSlug, code: cleanCode },
    targetSlug,
  );
  if (!res.networkUnavailable) {
    if (res.data?.ok && res.data?.config) {
      const matchedSlug = normalizeSchoolSlug(res.data.slug) || targetSlug;
      markSchoolAccessUnlocked(matchedSlug);
      setActiveSchoolSwitch(matchedSlug, res.data.config, 'kv');
      return { ok: true, slug: matchedSlug, config: res.data.config };
    }
    return { ok: false, error: res.data?.error || 'School access code not recognised.' };
  }

  if (isLocalHostEnv()) {
    const digest = computeAccessCodeDigestSync(cleanCode);
    const reg = readLocalRegistry();
    for (const [slug, rec] of Object.entries(reg)) {
      if (rec?.accessCodeDigest && rec.accessCodeDigest === digest) {
        const pub = toLocalPublic(rec, slug);
        markSchoolAccessUnlocked(slug);
        setActiveSchoolSwitch(slug, pub, 'local');
        return { ok: true, slug, config: pub };
      }
    }
  }
  return { ok: false, error: 'School access code not recognised.' };
}

// ============================================================================
// Pupil Access Code Gate & School Switcher Modal
// ============================================================================

export function isSchoolAccessUnlocked(slug = activeSlug) {
  if (typeof window === 'undefined') return true;
  if (isStaffModeActive()) return true;
  try {
    const raw = localStorage.getItem(UNLOCKED_CODES_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw);
    return Boolean(map && typeof map === 'object' && map[slug || 'default']);
  } catch (_) {
    return false;
  }
}

function markSchoolAccessUnlocked(slug) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(UNLOCKED_CODES_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[slug || 'default'] = Date.now();
    localStorage.setItem(UNLOCKED_CODES_KEY, JSON.stringify(map));
  } catch (_) {}
}

function setActiveSchoolSwitch(slug, config, source = 'kv') {
  try {
    if (slug === 'default') {
      sessionStorage.removeItem(SESSION_SLUG_KEY);
      localStorage.removeItem(ACTIVE_SLUG_KEY);
    } else {
      sessionStorage.setItem(SESSION_SLUG_KEY, slug);
      localStorage.setItem(ACTIVE_SLUG_KEY, slug);
    }
  } catch (_) {}
  syncMemoryConfig(slug, config, source);
}

export function ensureSchoolAccessGate() {
  if (typeof document === 'undefined') return true;
  const existing = document.getElementById('hh-school-access-gate');
  const cfg = getActiveSchoolConfig();
  const slug = getActiveSchoolSlug();

  const mustGate = Boolean(cfg?.requireAccessCode && !isStaffModeActive() && !isSchoolAccessUnlocked(slug));
  if (!mustGate) {
    if (existing) existing.remove();
    return true;
  }
  if (existing) return false;

  const overlay = document.createElement('div');
  overlay.id = 'hh-school-access-gate';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'School Access Code');
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:999990;background:rgba(15,23,42,0.94);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;';

  overlay.innerHTML = `
    <div style="background:#ffffff;color:#0f172a;border-radius:16px;max-width:420px;width:100%;padding:28px 24px;box-shadow:0 24px 48px rgba(0,0,0,0.35);border:1px solid #e2e8f0;text-align:center;">
      <div style="width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:1.35rem;margin-bottom:14px;">
        <i class="fa-solid fa-school"></i>
      </div>
      <h2 style="margin:0 0 6px 0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.35rem;color:#0f172a;">
        ${String(cfg?.schoolName || 'School History Portal').replace(/</g, '&lt;')}
      </h2>
      <p style="margin:0 0 18px 0;font-size:0.86rem;color:#475569;line-height:1.45;">
        Enter your school’s access code once to unlock your History lessons and quizzes on this device.
      </p>
      <form id="hh-access-gate-form" style="display:flex;flex-direction:column;gap:10px;">
        <input id="hh-access-gate-input" type="text" autocomplete="off" autocapitalize="characters" placeholder="Enter School Code..."
          style="width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;font-weight:700;text-align:center;letter-spacing:0.06em;border:1.5px solid #cbd5e1;border-radius:10px;outline:none;color:#0f172a;background:#f8fafc;" />
        <div id="hh-access-gate-error" style="display:none;color:#dc2626;font-size:0.82rem;font-weight:600;"></div>
        <button type="submit" id="hh-access-gate-submit"
          style="width:100%;padding:12px 16px;font-size:0.95rem;font-weight:700;background:#2563eb;color:#ffffff;border:none;border-radius:10px;cursor:pointer;">
          Unlock School Portal
        </button>
      </form>
      <div style="margin-top:16px;padding-top:12px;border-top:1px solid #e2e8f0;font-size:0.78rem;color:#64748b;display:flex;flex-direction:column;gap:8px;">
        <div>
          Teacher at this school? <a href="#" id="hh-access-gate-staff-link" style="color:#2563eb;font-weight:700;text-decoration:underline;">Open Staff Login</a>
        </div>
        <div>
          Visiting teacher or prospective school? <a href="https://demo.historystep.co.uk" style="color:#059669;font-weight:700;text-decoration:underline;">Explore the open Demo Hub &rarr;</a>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  const input = overlay.querySelector('#hh-access-gate-input');
  const errEl = overlay.querySelector('#hh-access-gate-error');
  const submitBtn = overlay.querySelector('#hh-access-gate-submit');
  const form = overlay.querySelector('#hh-access-gate-form');
  const staffLink = overlay.querySelector('#hh-access-gate-staff-link');

  setTimeout(() => input?.focus(), 60);

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!input) return;
    const val = input.value.trim();
    if (!val) return;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Checking...';
    }
    const res = await verifySchoolAccessCode(val, slug);
    if (res.ok) {
      overlay.remove();
      applySchoolBrandingAndNavGuards();
      if (typeof window.refreshSidebarUnits === 'function') window.refreshSidebarUnits();
      if (typeof window.switchView === 'function') window.switchView('dashboard', null, true);
    } else {
      if (errEl) {
        errEl.textContent = res.error || 'School access code not recognised.';
        errEl.style.display = 'block';
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Unlock School Portal';
      }
    }
  });

  staffLink?.addEventListener('click', (e) => {
    e.preventDefault();
    if (typeof window.openSchoolControlsModal === 'function') {
      overlay.remove();
      window.openSchoolControlsModal();
    }
  });

  return false;
}

export function openSchoolCodeModal() {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('hh-school-code-modal');
  if (existing) existing.remove();

  const curSlug = getActiveSchoolSlug();
  const curCfg = getActiveSchoolConfig();

  const modal = document.createElement('div');
  modal.id = 'hh-school-code-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Enter School Code');
  modal.style.cssText =
    'position:fixed;inset:0;z-index:999980;background:rgba(15,23,42,0.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:18px;';

  modal.innerHTML = `
    <div style="background:#ffffff;color:#0f172a;border-radius:16px;max-width:410px;width:100%;padding:22px;box-shadow:0 20px 44px rgba(0,0,0,0.28);border:1px solid #e2e8f0;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <h3 style="margin:0;font-size:1.1rem;font-weight:800;display:flex;align-items:center;gap:8px;">
          <i class="fa-solid fa-key" style="color:#2563eb;"></i>
          <span>School Access Code</span>
        </h3>
        <button type="button" id="hh-code-modal-close" aria-label="Close" style="background:#f1f5f9;border:none;border-radius:8px;width:30px;height:30px;cursor:pointer;font-size:1rem;color:#475569;">✕</button>
      </div>
      <p style="margin:0 0 12px 0;font-size:0.84rem;color:#475569;line-height:1.45;">
        Active portal: <strong>${String(curCfg?.schoolName || 'Default').replace(/</g, '&lt;')}</strong>
        ${curSlug !== 'default' ? `<span style="background:#eff6ff;color:#1d4ed8;padding:1px 7px;border-radius:999px;font-size:0.74rem;font-weight:700;margin-left:4px;">${curSlug}</span>` : ''}
      </p>
      <form id="hh-code-modal-form" style="display:flex;flex-direction:column;gap:10px;">
        <input id="hh-code-modal-input" type="text" autocomplete="off" autocapitalize="characters" placeholder="Enter your school code (e.g. OAK26)"
          style="width:100%;box-sizing:border-box;padding:11px 12px;font-size:16px;font-weight:700;border:1.5px solid #cbd5e1;border-radius:9px;color:#0f172a;background:#f8fafc;" />
        <div id="hh-code-modal-error" style="display:none;color:#dc2626;font-size:0.8rem;font-weight:600;"></div>
        <div style="display:flex;gap:8px;">
          <button type="submit" id="hh-code-modal-submit" style="flex:1;padding:10px 14px;font-size:0.88rem;font-weight:700;background:#2563eb;color:#fff;border:none;border-radius:9px;cursor:pointer;">
            Switch / Unlock
          </button>
          ${
            curSlug !== 'default'
              ? `<button type="button" id="hh-code-modal-reset" style="padding:10px 12px;font-size:0.82rem;font-weight:700;background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;border-radius:9px;cursor:pointer;">Reset</button>`
              : ''
          }
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
  const close = () => modal.remove();
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  modal.querySelector('#hh-code-modal-close')?.addEventListener('click', close);

  const input = modal.querySelector('#hh-code-modal-input');
  const errEl = modal.querySelector('#hh-code-modal-error');
  const submitBtn = modal.querySelector('#hh-code-modal-submit');
  setTimeout(() => input?.focus(), 50);

  modal.querySelector('#hh-code-modal-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = input?.value.trim() || '';
    if (!val) return;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Checking...';
    }
    const res = await verifySchoolAccessCode(val, '');
    if (res.ok) {
      close();
      applySchoolBrandingAndNavGuards();
      if (typeof window.refreshSidebarUnits === 'function') window.refreshSidebarUnits();
      if (typeof window.switchView === 'function') window.switchView('dashboard', null, true);
    } else {
      if (errEl) {
        errEl.textContent = res.error || 'School access code not recognised.';
        errEl.style.display = 'block';
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Switch / Unlock';
      }
    }
  });

  modal.querySelector('#hh-code-modal-reset')?.addEventListener('click', async () => {
    setActiveSchoolSwitch('default', buildDefaultConfig('default'), 'cache');
    await initSchoolConfig('default');
    close();
    applySchoolBrandingAndNavGuards();
    if (typeof window.refreshSidebarUnits === 'function') window.refreshSidebarUnits();
    if (typeof window.switchView === 'function') window.switchView('dashboard', null, true);
  });
}
