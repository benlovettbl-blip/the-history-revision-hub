/**
 * Unified Whole-School Pupil Passport, Rankings & House Cup Engine
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * - Dedicated Full-Page Rankings Hub (`renderSchoolRankingsPage`) + Quick-Peek Modal Fallback (`openSchoolRankingsModal`).
 * - Unified Identity (`hh_pupil_passport_v1`, synced with `hh_siege_pupil_profile_v2`):
 *   Historical Callsign + Year Group (`Y6–Y11`, plus `Y3–Y5` in KS2) + House + Self-Chosen 4-Digit PIN.
 * - Zero Teacher Admin: First-Claim PIN Lock on Cloudflare KV prevents impersonation with zero paper handouts.
 * - Automatic 15 August Rollover: Y11s graduate (freeing Callsigns) and Y3–Y10 advance +1 year automatically.
 * - Staff Mode Safety Net: 1-click Reset PIN, Remove Entry, 10-Min Chess Claim Window, and New-Term Score Reset.
 */

import './school_rankings.css';
import { MASTER_HISTORICAL_CALLSIGNS, getCallsignsForUnit } from '../data/historical_callsigns.js';
import { getAssetUrl, resolveAudioUrl } from './assets.js';
import { getScopedChessEndpoint, getStaffSyncAuthHeader } from './staff_auth.js';
import { SIEGE_HOUSES, checkSafeThreeInitials } from '../arcade/games/siege_leaderboard.js';

const PASSPORT_STORAGE_KEY = 'hh_pupil_passport_v1';
const LEGACY_SIEGE_PROFILE_KEY = 'hh_siege_pupil_profile_v2';
const LOCAL_SCHOOL_BOARD_KEY = 'hh_school_rankings_v1';

export const WHOLE_SCHOOL_YEAR_GROUPS = ['Y11', 'Y10', 'Y9', 'Y8', 'Y7', 'Y6'];
export const KS2_PRIMARY_YEAR_GROUPS = ['Y6', 'Y5', 'Y4', 'Y3'];
export const ALL_VALID_YEAR_GROUPS = ['Y3', 'Y4', 'Y5', 'Y6', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11'];

const FOUNDING_RESERVED_CHESS_LOWER = new Set([
  'the ramc field medic',
  'the golden stresemann',
  'the shuttle diplomat',
  'the tudor spymaster',
  'andreas vesalius',
  'sir francis drake',
  'the thomas splint',
  'william harvey',
  'alexander fleming',
  'joseph lister',
  'the white rose',
  'the armada fireship',
  'the bar lev defender',
]);

export function getReservedChessLowerSet() {
  const set = new Set(FOUNDING_RESERVED_CHESS_LOWER);
  const board = rankingsState?.board || readLocalSchoolBoard();
  if (Array.isArray(board?.reservedChessCallsigns)) {
    for (const cs of board.reservedChessCallsigns) {
      if (cs) set.add(String(cs).trim().toLowerCase());
    }
  }
  return set;
}

export function isChessClaimWindowCurrentlyOpen() {
  const board = rankingsState?.board || readLocalSchoolBoard();
  return Number(board?.chessClaimWindowUntil || 0) > Date.now();
}

export function getClaimedCallsignsMap() {
  const map = new Map();
  const board = rankingsState?.board || readLocalSchoolBoard();
  const entries = Array.isArray(board?.entries) ? board.entries : [];
  for (const e of entries) {
    if (!e || !e.callsign) continue;
    const key = String(e.callsign).trim().toLowerCase();
    if (!key) continue;
    // Prefer a PIN-locked entry if duplicates ever existed from legacy boards
    const prev = map.get(key);
    if (!prev || (!prev.pinLocked && e.pinLocked)) {
      map.set(key, {
        callsign: String(e.callsign).trim(),
        yearGroup: e.yearGroup || '',
        house: e.house || 'victory',
        pinLocked: e.pinLocked !== false,
      });
    }
  }
  return map;
}

export function getSelectableCallsigns(selectedCallsign = '', unitId = '', { mode = 'new' } = {}) {
  const activeUnitId = unitId || (typeof window !== 'undefined' ? window.currentUnitId || '' : '');
  const ordered = getCallsignsForUnit(activeUnitId);
  const reservedSet = getReservedChessLowerSet();
  const claimedMap = getClaimedCallsignsMap();
  const windowOpen = isChessClaimWindowCurrentlyOpen();
  const selLower = String(selectedCallsign || '').trim().toLowerCase();
  const mySavedLower = String(loadUnifiedPupilPassport()?.callsign || '').trim().toLowerCase();

  // Returning Player mode: list claimed handles on the board first so pupils find themselves immediately
  if (mode === 'login') {
    const claimedList = [];
    const seen = new Set();
    for (const cs of ordered) {
      const lower = cs.toLowerCase();
      if (claimedMap.has(lower)) {
        claimedList.push(claimedMap.get(lower));
        seen.add(lower);
      }
    }
    for (const [lower, info] of claimedMap.entries()) {
      if (!seen.has(lower)) {
        claimedList.push(info);
        seen.add(lower);
      }
    }
    return {
      mode: 'login',
      windowOpen,
      claimed: claimedList,
      reserved: [],
      free: ordered.filter((cs) => !seen.has(cs.toLowerCase())),
      takenCount: claimedList.filter((c) => c.pinLocked).length,
      claimedMap,
    };
  }

  // New Player (and Blitz / Siege picker) mode: remove ALL Callsigns already PIN-locked by another scholar
  const isTakenByOther = (lower) => {
    const info = claimedMap.get(lower);
    if (!info || !info.pinLocked) return false;
    // Allow the pupil's own currently saved handle to remain visible when pre-selected (e.g. Blitz/Siege)
    if (lower === mySavedLower && lower === selLower) return false;
    return true;
  };

  const takenCount = Array.from(claimedMap.values()).filter((c) => c.pinLocked).length;

  if (windowOpen) {
    return {
      mode: 'new',
      windowOpen: true,
      claimed: [],
      reserved: ordered.filter((cs) => {
        const l = cs.toLowerCase();
        return reservedSet.has(l) && !isTakenByOther(l);
      }),
      free: ordered.filter((cs) => {
        const l = cs.toLowerCase();
        return !reservedSet.has(l) && !isTakenByOther(l);
      }),
      takenCount,
      claimedMap,
    };
  }

  return {
    mode: 'new',
    windowOpen: false,
    claimed: [],
    reserved: [],
    free: ordered.filter((cs) => {
      const l = cs.toLowerCase();
      if (isTakenByOther(l)) return false;
      return !reservedSet.has(l) || (l === mySavedLower && l === selLower);
    }),
    takenCount,
    claimedMap,
  };
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateFourDigitPin() {
  return String(1000 + Math.floor(Math.random() * 9000));
}

export function getYearOptionsForContext(isKs2 = false) {
  return isKs2 ? ['Y3', 'Y4', 'Y5', 'Y6'] : ['Y6', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11'];
}

export function loadUnifiedPupilPassport(isKs2 = false) {
  const defaultYear = isKs2 ? 'Y6' : 'Y10';
  try {
    const rawPassport = JSON.parse(localStorage.getItem(PASSPORT_STORAGE_KEY) || 'null');
    const rawLegacy = JSON.parse(localStorage.getItem(LEGACY_SIEGE_PROFILE_KEY) || 'null');
    const src = rawPassport || rawLegacy || {};

    const callsign = MASTER_HISTORICAL_CALLSIGNS.includes(src.callsign) ? src.callsign : '';
    const house = SIEGE_HOUSES[src.house] ? src.house : 'victory';
    const yearGroup = ALL_VALID_YEAR_GROUPS.includes(src.yearGroup) ? src.yearGroup : defaultYear;
    const claimPin = /^\d{4}$/.test(String(src.claimPin || '')) ? String(src.claimPin) : generateFourDigitPin();

    return {
      callsign,
      yearGroup,
      house,
      claimPin,
    };
  } catch (_) {
    return {
      callsign: '',
      yearGroup: defaultYear,
      house: 'victory',
      claimPin: generateFourDigitPin(),
    };
  }
}

export function saveUnifiedPupilPassport(passport) {
  const clean = {
    callsign: MASTER_HISTORICAL_CALLSIGNS.includes(passport?.callsign) ? passport.callsign : '',
    yearGroup: ALL_VALID_YEAR_GROUPS.includes(passport?.yearGroup) ? passport.yearGroup : 'Y10',
    house: SIEGE_HOUSES[passport?.house] ? passport.house : 'victory',
    claimPin: /^\d{4}$/.test(String(passport?.claimPin || ''))
      ? String(passport.claimPin)
      : generateFourDigitPin(),
  };
  try {
    localStorage.setItem(PASSPORT_STORAGE_KEY, JSON.stringify(clean));
    localStorage.setItem(LEGACY_SIEGE_PROFILE_KEY, JSON.stringify(clean));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('hh-passport-updated', { detail: clean }));
    }
  } catch (_) {}
  return clean;
}

function computeClientAcademicYear() {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const day = d.getUTCDate();
  const start = m > 7 || (m === 7 && day >= 15) ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

function isLocalDevWithoutFunctions() {
  if (typeof window === 'undefined') return true;
  const h = window.location.hostname;
  return (h === 'localhost' || h === '127.0.0.1') && !window.__FORCE_CLOUD_SYNC__;
}

export function readLocalSchoolBoard() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_SCHOOL_BOARD_KEY) || 'null');
    if (parsed && Array.isArray(parsed.entries)) return parsed;
  } catch (_) {}
  return {
    academicYear: computeClientAcademicYear(),
    entries: [],
    houseTotals: { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 },
    alumniHall: [],
    updatedAt: 0,
  };
}

export function writeLocalSchoolBoard(board) {
  try {
    localStorage.setItem(LOCAL_SCHOOL_BOARD_KEY, JSON.stringify(board));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('hh-rankings-updated'));
    }
  } catch (_) {}
}

export function upsertLocalSchoolMirror({
  callsign = '',
  initials = '',
  yearGroup = 'Y10',
  house = 'victory',
  source = 'blitz', // 'blitz' | 'siege' | 'quiz' | 'study' | 'passport'
  grantedPts = 0,
  grantedHousePts = 0,
  lessonsIncrement = 0,
  quizzesIncrement = 0,
  maxCombo = 0,
  wave = 0,
}) {
  const board = readLocalSchoolBoard();
  const entries = Array.isArray(board.entries) ? [...board.entries] : [];
  const slotKey = callsign ? `cs:${callsign.toLowerCase()}::${yearGroup}` : `in:${initials}::${yearGroup}::${house}`;
  const idx = entries.findIndex((e) => e && e.slotKey === slotKey);

  if (idx >= 0) {
    const prev = entries[idx];
    const nextBlitz = (Number(prev.blitzPts) || 0) + (source === 'blitz' ? grantedPts : 0);
    const nextSiege = (Number(prev.siegePts) || 0) + (source === 'siege' ? grantedPts : 0);
    const nextQuiz = (Number(prev.quizPts) || 0) + (source === 'quiz' ? grantedPts : 0);
    const nextStudy = (Number(prev.studyPts) || 0) + (source === 'study' ? grantedPts : 0);
    entries[idx] = {
      ...prev,
      callsign: callsign || prev.callsign || '',
      initials: initials || prev.initials || '',
      house,
      yearGroup,
      seasonPts: nextBlitz + nextSiege + nextQuiz + nextStudy, // Pure Academic Revision (excludes Chess XP)
      weeklyPts: (Number(prev.weeklyPts) || 0) + grantedPts,
      blitzPts: nextBlitz,
      siegePts: nextSiege,
      quizPts: nextQuiz,
      quizzesCompleted: (Number(prev.quizzesCompleted) || 0) + quizzesIncrement,
      studyPts: nextStudy,
      lessonsRead: (Number(prev.lessonsRead) || 0) + lessonsIncrement,
      maxCombo: Math.max(Number(prev.maxCombo) || 0, maxCombo),
      bestWave: Math.max(Number(prev.bestWave) || 0, wave),
      pinLocked: true,
      updatedAt: Date.now(),
    };
  } else {
    entries.push({
      id: `local_${Date.now()}`,
      slotKey,
      callsign,
      initials,
      house,
      yearGroup,
      seasonPts: grantedPts,
      weeklyPts: grantedPts,
      blitzPts: source === 'blitz' ? grantedPts : 0,
      siegePts: source === 'siege' ? grantedPts : 0,
      quizPts: source === 'quiz' ? grantedPts : 0,
      quizzesCompleted: quizzesIncrement,
      studyPts: source === 'study' ? grantedPts : 0,
      lessonsRead: lessonsIncrement,
      chessPts: 0,
      maxCombo,
      bestWave: wave,
      pinLocked: true,
      updatedAt: Date.now(),
    });
  }

  board.entries = entries;
  board.houseTotals = board.houseTotals || { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 };
  if (grantedHousePts > 0 && SIEGE_HOUSES[house]) {
    board.houseTotals[house] = (board.houseTotals[house] || 0) + grantedHousePts;
  }
  board.updatedAt = Date.now();
  writeLocalSchoolBoard(board);
  return board;
}

export async function fetchWholeSchoolRankings() {
  const local = readLocalSchoolBoard();
  if (isLocalDevWithoutFunctions()) return local;
  try {
    const res = await fetch(getScopedChessEndpoint('/api/chess_sync', 'action=school_rankings'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return local;
    const data = await res.json();
    if (data && data.ok && Array.isArray(data.entries)) {
      writeLocalSchoolBoard(data);
      return data;
    }
  } catch (_) {}
  return local;
}

export async function claimPupilPassportOnCloud(passport, { mode = 'new' } = {}) {
  const cleanCallsign = MASTER_HISTORICAL_CALLSIGNS.includes(passport?.callsign) ? passport.callsign : '';
  const cleanYear = ALL_VALID_YEAR_GROUPS.includes(passport?.yearGroup) ? passport.yearGroup : 'Y10';
  const cleanHouse = SIEGE_HOUSES[passport?.house] ? passport.house : 'victory';
  const cleanPin = String(passport?.claimPin || '').replace(/\D/g, '');

  if (!cleanCallsign) {
    return { ok: false, error: 'Please choose an official Historical Callsign from the list.' };
  }
  if (!/^\d{4}$/.test(cleanPin)) {
    return { ok: false, error: 'Choose a 4-digit Claim PIN (e.g. 4829).' };
  }

  // Local dev fallback (no Cloudflare Functions): still enforce taken-name protection locally
  if (isLocalDevWithoutFunctions()) {
    const curBoard = readLocalSchoolBoard();
    const existing = (curBoard.entries || []).find(
      (e) => e && e.callsign && e.callsign.toLowerCase() === cleanCallsign.toLowerCase(),
    );
    if (mode === 'new' && existing && existing.pinLocked) {
      return {
        ok: false,
        alreadyTaken: true,
        error: `"${cleanCallsign}" is already taken${existing.yearGroup ? ` (${existing.yearGroup})` : ''}! Pick a different Historical Callsign, or switch to "Returning Player (Log In)" if this is your handle.`,
      };
    }
    if (mode === 'login' && !existing) {
      return {
        ok: false,
        error: `"${cleanCallsign}" hasn't been claimed yet! Switch to "New Player (Claim Handle)" above to register it.`,
      };
    }
    const saved = saveUnifiedPupilPassport({
      callsign: cleanCallsign,
      yearGroup: existing?.yearGroup && mode === 'login' ? existing.yearGroup : cleanYear,
      house: existing?.house && mode === 'login' ? existing.house : cleanHouse,
      claimPin: cleanPin,
    });
    const welcomePts = !existing ? 10 : 0;
    const localBoard = upsertLocalSchoolMirror({
      callsign: saved.callsign,
      yearGroup: saved.yearGroup,
      house: saved.house,
      source: welcomePts > 0 ? 'study' : 'passport',
      grantedPts: welcomePts,
    });
    return { ok: true, welcomePts, board: localBoard, passport: saved };
  }

  try {
    const res = await fetch(getScopedChessEndpoint('/api/chess_sync', 'action=passport_claim'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'passport_claim',
        mode,
        callsign: cleanCallsign,
        yearGroup: cleanYear,
        house: cleanHouse,
        claimPin: cleanPin,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      // Refresh live board so any newly-taken Callsign disappears immediately from the New Player dropdown
      const refreshedBoard = await fetchWholeSchoolRankings().catch(() => null);
      const rawErr = String(data?.error || '').trim();
      let friendlyErr = rawErr || 'Could not claim that Callsign & PIN.';
      if (res.status === 401 || /unauthori/i.test(rawErr)) {
        friendlyErr =
          mode === 'login'
            ? `Could not verify "${cleanCallsign}" with that 4-digit PIN. Double-check your PIN, or ask your teacher to unlock it in Staff Mode.`
            : `"${cleanCallsign}" is already taken or protected! We've refreshed the available list — please choose another Historical Callsign, or switch to "Returning Player (Log In)" if that's yours.`;
      }
      return {
        ok: false,
        alreadyTaken: Boolean(data?.alreadyTaken || data?.pinLocked),
        board: refreshedBoard,
        error: friendlyErr,
      };
    }

    // Cloud approved! Resolve authoritative Year/House from returned board entry (handles Returning Player login cleanly)
    const matchedEntry = Array.isArray(data.entries)
      ? data.entries.find((e) => e && e.callsign && e.callsign.toLowerCase() === cleanCallsign.toLowerCase())
      : null;
    const saved = saveUnifiedPupilPassport({
      callsign: cleanCallsign,
      yearGroup: matchedEntry?.yearGroup || cleanYear,
      house: matchedEntry?.house || cleanHouse,
      claimPin: cleanPin,
    });
    writeLocalSchoolBoard(data);
    return { ok: true, welcomePts: Number(data.welcomePts) || 0, board: data, passport: saved };
  } catch (_) {
    return {
      ok: false,
      error: 'Could not reach the live Rankings server to check if that Callsign is available. Please check your connection and try again.',
    };
  }
}

async function runStaffModerationAction(action, payload = {}) {
  const authHeader = getStaffSyncAuthHeader();
  if (!authHeader) {
    return { ok: false, error: 'Unlock Staff Mode passkey first to run moderation actions.' };
  }
  try {
    const res = await fetch(getScopedChessEndpoint('/api/chess_sync', `action=${action}`), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-teacher-passkey': authHeader,
      },
      body: JSON.stringify({ action, ...payload }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Staff action failed.' };
    }
    writeLocalSchoolBoard(data);
    return { ok: true, board: data };
  } catch (_) {
    return { ok: false, error: 'Network unavailable for cloud moderation.' };
  }
}

/* ==========================================================================
   SHARED STATE & HELPERS (FULL-PAGE HUB + QUICK-PEEK MODAL)
   ========================================================================== */

let callsignDossiersCache = null;
let callsignDossiersPromise = null;

export async function loadCallsignDossiers() {
  if (callsignDossiersCache) return callsignDossiersCache;
  if (callsignDossiersPromise) return callsignDossiersPromise;
  if (typeof fetch !== 'function') return {};
  const url = getAssetUrl('/data/callsign_dossiers.json') || '/data/callsign_dossiers.json';
  callsignDossiersPromise = fetch(url, { headers: { Accept: 'application/json' } })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && typeof data === 'object') {
        callsignDossiersCache = data;
        return data;
      }
      return {};
    })
    .catch(() => ({}))
    .finally(() => {
      callsignDossiersPromise = null;
    });
  return callsignDossiersPromise;
}

export function getCallsignDossierSync(callsign) {
  if (!callsign || !callsignDossiersCache) return null;
  if (callsignDossiersCache[callsign]) return callsignDossiersCache[callsign];
  const lower = String(callsign).trim().toLowerCase();
  const matchedKey = Object.keys(callsignDossiersCache).find((k) => k.toLowerCase() === lower);
  return matchedKey ? callsignDossiersCache[matchedKey] : null;
}

export function formatOrdinalRank(n) {
  const num = Math.max(1, Math.round(Number(n) || 1));
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
  const mod10 = num % 10;
  if (mod10 === 1) return `${num}st`;
  if (mod10 === 2) return `${num}nd`;
  if (mod10 === 3) return `${num}rd`;
  return `${num}th`;
}

function computeMonogram(name) {
  const words = String(name || '')
    .replace(/^The\s+/i, '')
    .replace(/[^A-Za-z0-9\s-]/g, '')
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean);
  if (words.length === 0) return 'HR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

const PILLAR_META = {
  academic: {
    id: 'academic',
    label: 'Academic Overall',
    shortLabel: 'Academic',
    unitLabel: 'Academic Pts',
    description:
      'Combined Season points across Quizzing & Flashcards, Lesson Exploring (+15/lesson), Arcade Games, Rapid Blitz & Siege Defense, plus Daily Login (+5). Counts toward the End-of-Term Prize.',
  },
  weekly: {
    id: 'weekly',
    label: 'This Week',
    shortLabel: 'Weekly',
    unitLabel: 'Weekly Pts',
    description:
      'Live 7-day sprint leaderboard (resets every Monday) — gives every scholar a fresh shot at 1st place each week.',
  },
  quiz: {
    id: 'quiz',
    label: 'Quizzing & Study',
    shortLabel: 'Quizzing',
    unitLabel: 'Quiz & Study Pts',
    description:
      'Auto-banked points from Quizzes, Flashcards, Gap Fills & Do Now Recall (300 pts/day full XP + +10 XP Repetition Bonus per extra round), Arcade games (120 pts/day) & Lesson Exploring (+15/lesson).',
  },
  blitz: {
    id: 'blitz',
    label: 'Rapid Blitz',
    shortLabel: 'Blitz',
    unitLabel: 'Blitz Pts',
    description:
      'Points earned from 60%+ accuracy Lesson Rapid Blitz retrieval runs, plus highest combo streaks.',
  },
  siege: {
    id: 'siege',
    label: 'Siege Defense',
    shortLabel: 'Siege',
    unitLabel: 'Siege Pts',
    description:
      'History Arcade Siege Defense scores and highest wave defended across all curriculum units.',
  },
  chess: {
    id: 'chess',
    label: 'Chess Club',
    shortLabel: 'Chess',
    unitLabel: 'Chess XP',
    description:
      'Dedicated Chess Club XP ladder (ranked separately from Academic Revision so both clubs shine fairly).',
  },
  alumni: {
    id: 'alumni',
    label: 'Hall of Fame',
    shortLabel: 'Alumni',
    unitLabel: 'Final Pts',
    description:
      'Graduated Year 11 champions archived automatically during the 15 August academic year rollover.',
  },
};

let rankingsState = {
  board: null,
  pillar: 'academic', // 'academic' | 'weekly' | 'blitz' | 'study' | 'siege' | 'chess' | 'alumni'
  yearFilter: 'ALL',
  houseFilter: 'ALL', // 'ALL' | 'victory' | 'invincible' | 'warrior' | 'dreadnought'
  searchQuery: '',
  sortBy: 'points', // 'points' | 'weekly' | 'lessons' | 'combo' | 'wave'
  visibleLimit: 50,
  passportOpen: false,
  passportMode: 'new', // 'new' | 'login'
  loginPrefill: null, // { callsign, yearGroup, house }
  statusMsg: null, // { ok, text }
  isRefreshing: false,
  transcriptOpen: false,
  audioPlaying: false,
};

function isStaffActive() {
  return typeof document !== 'undefined' && Boolean(document.body?.classList.contains('staff-mode-active'));
}

function isKs2Context() {
  if (typeof window === 'undefined') return false;
  if (typeof document !== 'undefined' && document.body?.classList.contains('ks2-mode-active')) {
    return true;
  }
  const uid = String(window.currentUnitId || '').toLowerCase();
  return uid.startsWith('ks2_') || window.location.search.includes('portal=ks2');
}

function isPageMounted() {
  return typeof document !== 'undefined' && Boolean(document.getElementById('wsr-page-root'));
}

function isModalMounted() {
  return typeof document !== 'undefined' && Boolean(document.getElementById('wsr-modal-backdrop'));
}

export function renderCallsignSelectOptionsHTML(
  selectedCallsign = '',
  filterQuery = '',
  unitId = '',
  { mode = 'new' } = {},
) {
  const { windowOpen, claimed, reserved, free, takenCount } = getSelectableCallsigns(
    selectedCallsign,
    unitId,
    { mode },
  );
  const q = String(filterQuery || '').trim().toLowerCase();
  const matchName = (cs) => !q || cs.toLowerCase().includes(q) || cs === selectedCallsign;

  // Returning Player mode: show claimed handles on the board with their Year Group
  if (mode === 'login') {
    const filteredClaimed = claimed.filter((c) => matchName(c.callsign));
    if (filteredClaimed.length === 0) {
      return `<option value="" selected>${
        claimed.length === 0
          ? '— No handles claimed yet — switch to New Player above —'
          : `— No claimed handles match "${escapeHtml(filterQuery.trim())}" —`
      }</option>`;
    }
    return [
      `<option value="" ${!selectedCallsign ? 'selected' : ''}>— Pick Your Claimed Handle (${filteredClaimed.length} on board) —</option>`,
      `<optgroup label="🔑 Claimed Handles — Select Yours &amp; Enter PIN">${filteredClaimed
        .map(
          (c) =>
            `<option value="${escapeHtml(c.callsign)}" ${c.callsign === selectedCallsign ? 'selected' : ''}>${escapeHtml(c.callsign)}${c.yearGroup ? ` (${escapeHtml(c.yearGroup)})` : ''}</option>`,
        )
        .join('')}</optgroup>`,
    ].join('');
  }

  // New Player mode: taken Callsigns are completely removed from the available list!
  const filteredReserved = reserved.filter(matchName);
  const filteredFree = free.filter(matchName);

  const optionHtml = (cs) =>
    `<option value="${escapeHtml(cs)}" ${cs === selectedCallsign ? 'selected' : ''}>${escapeHtml(cs)}</option>`;

  const takenNote = takenCount > 0 ? ` • ${takenCount} already taken` : '';

  if (windowOpen && filteredReserved.length > 0) {
    return [
      `<option value="" ${!selectedCallsign ? 'selected' : ''}>— Choose Available Callsign (${filteredReserved.length + filteredFree.length} free${takenNote}) —</option>`,
      `<optgroup label="♟️ Chess Club Roster — Claim Your PIN Now!">${filteredReserved.map(optionHtml).join('')}</optgroup>`,
      `<optgroup label="📜 Available Historical Callsigns">${filteredFree.map(optionHtml).join('')}</optgroup>`,
    ].join('');
  }

  if (filteredFree.length === 0 && q) {
    return `<option value="" selected>— No available Callsigns match "${escapeHtml(filterQuery.trim())}" —</option>`;
  }

  return [
    `<option value="" ${!selectedCallsign ? 'selected' : ''}>— Choose from ${filteredFree.length} Available Callsigns${takenNote} —</option>`,
    ...filteredFree.map(optionHtml),
  ].join('');
}

function getAcademicSeasonTotal(entry) {
  const sum =
    (Number(entry.blitzPts) || 0) +
    (Number(entry.siegePts) || 0) +
    (Number(entry.quizPts) || 0) +
    (Number(entry.studyPts) || 0);
  return sum > 0 ? sum : Math.max(0, (Number(entry.seasonPts) || 0) - (Number(entry.chessPts) || 0));
}

function getQuizTotalPts(entry) {
  return (Number(entry.quizPts) || 0) + (Number(entry.studyPts) || 0);
}

function getQuizzesCompletedCount(entry) {
  const explicit = Number(entry.quizzesCompleted) || 0;
  if (explicit > 0) return explicit;
  return Math.round(getQuizTotalPts(entry) / 20);
}

function getPointsForEntry(entry, pillar) {
  if (pillar === 'weekly') return Number(entry.weeklyPts) || 0;
  if (pillar === 'quiz' || pillar === 'study') return getQuizTotalPts(entry);
  if (pillar === 'blitz') return Number(entry.blitzPts) || 0;
  if (pillar === 'siege') return Number(entry.siegePts) || 0;
  if (pillar === 'chess') return Number(entry.chessPts) || 0;
  if (pillar === 'alumni') return Number(entry.seasonPts) || getAcademicSeasonTotal(entry);
  return getAcademicSeasonTotal(entry);
}

function getSortMetric(entry, pillar, sortBy) {
  if (sortBy === 'weekly') return Number(entry.weeklyPts) || 0;
  if (sortBy === 'quizzes' || sortBy === 'lessons') return getQuizzesCompletedCount(entry);
  if (sortBy === 'combo') return Number(entry.maxCombo) || 0;
  if (sortBy === 'wave') return Number(entry.bestWave) || 0;
  return getPointsForEntry(entry, pillar);
}

function formatRelativeUpdated(ts) {
  const num = Number(ts) || 0;
  if (!num) return 'Ready';
  const diffSec = Math.max(0, Math.round((Date.now() - num) / 1000));
  if (diffSec < 45) return 'Just now';
  const mins = Math.round(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

function getAvailableYearTabs(board, isKs2) {
  if (isKs2) return ['ALL', 'Y6', 'Y5', 'Y4', 'Y3'];
  const entries = Array.isArray(board?.entries) ? board.entries : [];
  const hasLowerPrimary = entries.some((e) => e && ['Y3', 'Y4', 'Y5'].includes(e.yearGroup));
  return hasLowerPrimary
    ? ['ALL', 'Y11', 'Y10', 'Y9', 'Y8', 'Y7', 'Y6', 'Y5', 'Y4', 'Y3']
    : ['ALL', 'Y11', 'Y10', 'Y9', 'Y8', 'Y7', 'Y6'];
}

function computeFilteredEntries(board, isKs2) {
  const ks2AllowedSet = new Set(['Y3', 'Y4', 'Y5', 'Y6']);
  const sourceList =
    rankingsState.pillar === 'alumni'
      ? Array.isArray(board.alumniHall)
        ? board.alumniHall
        : []
      : Array.isArray(board.entries)
        ? board.entries
        : [];

  const q = String(rankingsState.searchQuery || '').trim().toLowerCase();

  return sourceList
    .filter((e) => e && (!isKs2 || ks2AllowedSet.has(e.yearGroup)))
    .filter((e) => rankingsState.yearFilter === 'ALL' || e.yearGroup === rankingsState.yearFilter)
    .filter((e) => rankingsState.houseFilter === 'ALL' || (e.house || 'victory') === rankingsState.houseFilter)
    .filter((e) => !q || String(e.callsign || '').toLowerCase().includes(q))
    .map((e) => ({
      ...e,
      displayPts: getPointsForEntry(e, rankingsState.pillar),
      sortVal: getSortMetric(e, rankingsState.pillar, rankingsState.sortBy),
    }))
    .filter((e) => {
      if (rankingsState.pillar === 'alumni') return true;
      if (rankingsState.pillar === 'academic') return e.displayPts > 0 || !e.chessPts;
      return e.displayPts > 0;
    })
    .sort(
      (a, b) =>
        b.sortVal - a.sortVal ||
        b.displayPts - a.displayPts ||
        getAcademicSeasonTotal(b) - getAcademicSeasonTotal(a),
    );
}

function buildBreakdownHtml(e, pillar, maxPills = 99) {
  const pills = [];
  const pureQuiz = Number(e.quizPts) || 0;
  const pureStudy = Number(e.studyPts) || 0;
  const quizPts = getQuizTotalPts(e);
  const addPill = (kind, label) => {
    pills.push(`<span class="wsr-clue-pill wsr-clue-${kind}">${label}</span>`);
  };

  if (pillar === 'chess') {
    addPill('chess', `Chess ${(Number(e.chessPts) || 0).toLocaleString()} XP`);
  } else if (pillar === 'quiz' || pillar === 'study') {
    if (pureQuiz > 0) addPill('quiz', `Quiz ${pureQuiz}`);
    if (pureStudy > 0) addPill('explore', `Explore ${pureStudy}`);
    if (!pureQuiz && !pureStudy) addPill('quiz', `${getQuizzesCompletedCount(e)} rounds`);
    if (e.weeklyPts) addPill('blitz', `Week ${e.weeklyPts}`);
  } else if (pillar === 'blitz') {
    addPill('blitz', `Blitz ${(Number(e.blitzPts) || 0).toLocaleString()}`);
    if (Number(e.maxCombo) > 0) addPill('streak', `${e.maxCombo}x streak`);
  } else if (pillar === 'siege') {
    addPill('siege', `Siege ${(Number(e.siegePts) || 0).toLocaleString()}`);
    if (Number(e.bestWave) > 0) addPill('streak', `Wave ${e.bestWave}`);
  } else if (pillar === 'alumni') {
    if (e.academicYear) addPill('chess', `Class of ${escapeHtml(e.academicYear)}`);
    if (quizPts) addPill('quiz', `Quiz ${quizPts}`);
    if (e.blitzPts) addPill('blitz', `Blitz ${e.blitzPts}`);
    if (e.siegePts) addPill('siege', `Siege ${e.siegePts}`);
  } else {
    if (pureQuiz) addPill('quiz', `Quiz ${pureQuiz}`);
    if (pureStudy) addPill('explore', `Explore ${pureStudy}`);
    if (e.blitzPts) addPill('blitz', `Blitz ${e.blitzPts}`);
    if (e.siegePts) addPill('siege', `Siege ${e.siegePts}`);
    if (pillar === 'weekly' && Number(e.maxCombo) > 0) addPill('streak', `${e.maxCombo}x streak`);
    if (pills.length === 0 && Number(e.chessPts) > 0) {
      addPill('chess', `Chess ${Number(e.chessPts)} XP`);
    }
  }
  if (pills.length === 0) {
    return '<span class="wsr-clue-pill wsr-clue-chess">Ready to climb</span>';
  }
  return `<div class="wsr-clue-list">${pills.slice(0, maxPills).join('')}</div>`;
}

function buildSignupTeaserInnerHtml(callsign) {
  if (!callsign) {
    return '<span style="color:#94a3b8;">Select any Historical Callsign above to preview who or what it represents before locking your handle.</span>';
  }
  const d = getCallsignDossierSync(callsign);
  if (!d) {
    return `<strong style="color:#fde68a;">${escapeHtml(callsign)}</strong> — click <strong>Read profile</strong> to discover its story.`;
  }
  const safeAttr = escapeHtml(callsign).replace(/'/g, "\\'");
  const contextBits = [d.kind && d.kind !== 'person' ? d.kindLabel : '', d.era].filter(Boolean).join(' • ');
  return `
    <span style="flex:1 1 240px;min-width:0;">
      <strong style="color:#fde68a;">${escapeHtml(callsign)}${contextBits ? ` (${escapeHtml(contextBits)})` : ''}:</strong> ${escapeHtml(d.teaser || '')}
    </span>
    <button type="button" onclick="window.wsrOpenCallsignProfile('${safeAttr}');" style="border:none;background:none;color:#38bdf8;font-weight:800;cursor:pointer;padding:0;font-size:inherit;white-space:nowrap;">
      Read profile →
    </button>
  `;
}

function getSavedPinnedCourseCount() {
  try {
    const raw = JSON.parse(localStorage.getItem('hh_pinned_units') || '[]');
    return Array.isArray(raw) ? raw.length : 0;
  } catch (_) {
    return 0;
  }
}

function buildPassportCardHtml(board, passport, isKs2, { includeStanding = true } = {}) {
  const passportYearChoices = isKs2 ? ['Y3', 'Y4', 'Y5', 'Y6'] : ['Y6', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11'];
  const isLoginMode = rankingsState.passportMode === 'login';
  const formCallsign = rankingsState.loginPrefill?.callsign || passport.callsign || '';
  const formYear = rankingsState.loginPrefill?.yearGroup || passport.yearGroup || passportYearChoices[0];
  const formHouse = rankingsState.loginPrefill?.house || passport.house || 'victory';
  const formPinValue = isLoginMode ? '' : passport.claimPin;

  const passportSummaryLabel = passport.callsign
    ? `${escapeHtml(passport.callsign)} • ${escapeHtml(passport.yearGroup)}`
    : 'Choose your Anonymous Historical Callsign, Year Group & 4-Digit PIN';

  let standingHtml = '';
  if (includeStanding && passport.callsign) {
    const allAcademic = (Array.isArray(board.entries) ? board.entries : [])
      .filter((e) => e && (getAcademicSeasonTotal(e) > 0 || !e.chessPts))
      .sort((a, b) => getAcademicSeasonTotal(b) - getAcademicSeasonTotal(a));
    const myIdx = allAcademic.findIndex(
      (e) => e.callsign && e.callsign.toLowerCase() === passport.callsign.toLowerCase(),
    );
    const anyEntry = (Array.isArray(board.entries) ? board.entries : []).find(
      (e) => e && e.callsign && e.callsign.toLowerCase() === passport.callsign.toLowerCase(),
    );
    const myEntry = myIdx >= 0 ? allAcademic[myIdx] : anyEntry || null;
    const myHouse = SIEGE_HOUSES[myEntry?.house || passport.house] || SIEGE_HOUSES.victory;
    const mySeason = myEntry ? getAcademicSeasonTotal(myEntry) : 0;
    const myWeekly = myEntry ? Number(myEntry.weeklyPts) || 0 : 0;
    const myChess = myEntry ? Number(myEntry.chessPts) || 0 : 0;

    let chaseHint =
      myChess > 0
        ? `You have <strong>${myChess.toLocaleString()} Chess XP</strong> on the Chess Club tab. Browse a lesson or play a Quiz, Blitz, or Siege round to climb the Academic Ladder.`
        : 'Explore a lesson (+15 pts) or play any Quiz, Flashcard deck, Arcade game, Rapid Blitz, or Siege round to climb.';
    if (myIdx === 0 && mySeason > 0) {
      chaseHint = 'You currently hold 1st place on the Whole-School Academic Ladder.';
    } else if (myIdx > 0 && mySeason > 0) {
      const above = allAcademic[myIdx - 1];
      const gap = Math.max(1, getAcademicSeasonTotal(above) - mySeason);
      chaseHint = `Only <strong>${gap.toLocaleString()} pts</strong> behind <strong>${formatOrdinalRank(myIdx)}</strong> (${escapeHtml(above.callsign)}) — keep climbing!`;
    }

    const safeMyCallsignAttr = escapeHtml(passport.callsign).replace(/'/g, "\\'");
    standingHtml = `
      <div class="wsr-my-standing">
        <div class="wsr-my-standing-id">
          <div class="wsr-my-standing-name">
            <button type="button" class="wsr-callsign-link" onclick="window.wsrOpenCallsignProfile('${safeMyCallsignAttr}');">${escapeHtml(passport.callsign)}</button>
            <button type="button" class="wsr-bio-btn" onclick="window.wsrOpenCallsignProfile('${safeMyCallsignAttr}');">Bio</button>
            <span style="font-size:0.74rem;padding:2px 8px;border-radius:999px;background:rgba(56,189,248,0.2);color:#7dd3fc;">${escapeHtml(passport.yearGroup)}</span>
            <span class="wsr-house-badge" style="border-color:${myHouse.border};background:${myHouse.badgeBg};color:${myHouse.text};">
              ${myHouse.name}
            </span>
          </div>
          <div class="wsr-my-standing-hint">${chaseHint}</div>
        </div>
        <div class="wsr-my-standing-metrics">
          <div class="wsr-my-metric">
            <strong>${myIdx >= 0 && mySeason > 0 ? formatOrdinalRank(myIdx + 1) : '—'}</strong>
            <span>School Rank</span>
          </div>
          <div class="wsr-my-metric">
            <strong>${mySeason.toLocaleString()}</strong>
            <span>Season Pts</span>
          </div>
          <div class="wsr-my-metric">
            <strong>${myWeekly.toLocaleString()}</strong>
            <span>This Week</span>
          </div>
          ${
            myIdx >= 0
              ? `<button type="button" class="wsr-action-btn" onclick="window.wsrJumpToMe();">
                  <i class="fa-solid fa-crosshairs"></i> Find Me
                </button>`
              : ''
          }
          ${
            getSavedPinnedCourseCount() === 0
              ? `<button type="button" class="wsr-action-btn" style="background:linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%);border-color:#60a5fa;color:#ffffff;" onclick="window.wsrOpenCoursePicker();">
                  <i class="fa-solid fa-thumbtack"></i> Pick My Courses
                </button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  return `
    ${standingHtml}
    <details class="wsr-passport-box" id="wsr-passport-box" ${rankingsState.passportOpen ? 'open' : ''} ontoggle="window._wsrTogglePassport(this.open);">
      <summary class="wsr-passport-summary">
        <div>
          <strong style="color:#38bdf8;font-size:0.86rem;">My Pupil Passport:</strong>
          <span style="color:#f8fafc;font-weight:700;font-size:0.86rem;margin-left:6px;">${passportSummaryLabel}</span>
        </div>
        <span style="font-size:0.75rem;font-weight:800;color:#7dd3fc;">
          ${passport.callsign ? `PIN: ${escapeHtml(passport.claimPin)} • Switch / Edit ▾` : 'Claim Handle or Log In ▾'}
        </span>
      </summary>

      <div class="wsr-mode-tabs" role="tablist" aria-label="Pupil Passport Mode">
        <button type="button" role="tab" aria-selected="${!isLoginMode}" class="wsr-mode-tab ${!isLoginMode ? 'active' : ''}" onclick="window.wsrSetPassportMode('new');">
          ✨ New Player (Claim Handle)
        </button>
        <button type="button" role="tab" aria-selected="${isLoginMode}" class="wsr-mode-tab ${isLoginMode ? 'active' : ''}" onclick="window.wsrSetPassportMode('login');">
          🔑 Returning Player (Log In)
        </button>
      </div>
      <div class="wsr-mode-hint">
        ${
          isLoginMode
            ? 'Logging in on a new device? Pick your Callsign &amp; Year Group (or tap <strong>Log in</strong> next to your name on the board below) and type your 4-digit PIN.'
            : 'First time? Pick an anonymous Historical Callsign, your Year Group, House, and a 4-digit PIN you will remember.'
        }
      </div>

      <form class="wsr-passport-grid" onsubmit="event.preventDefault(); window.wsrSaveAndLockPassport();">
        <div class="wsr-field wsr-span-full">
          <label for="wsr-inp-callsign">
            Historical Callsign (100% Anonymous — Zero Real Names)
            ${
              !isLoginMode
                ? `<button type="button" onclick="window.wsrRollRandomCallsign('wsr-inp-callsign');" style="border:none;background:none;color:#38bdf8;font-size:0.7rem;font-weight:800;cursor:pointer;padding:0;margin-left:6px;">🎲 Random</button>`
                : ''
            }
          </label>
          <div class="wsr-callsign-row">
            <input type="search" placeholder="${isLoginMode ? '🔍 Search claimed handles…' : '🔍 Filter available names…'}" oninput="window.wsrFilterCallsignSelect(this.value, 'wsr-inp-callsign');" />
            <select id="wsr-inp-callsign" onchange="window.wsrHandleCallsignChange(this.value);" required>
              ${renderCallsignSelectOptionsHTML(formCallsign, '', '', { mode: isLoginMode ? 'login' : 'new' })}
            </select>
          </div>
          <div id="wsr-callsign-taken-hint" style="display:none;margin-top:6px;font-size:0.76rem;font-weight:700;color:#fde68a;line-height:1.4;"></div>
          <div id="wsr-signup-teaser" class="wsr-signup-teaser">${buildSignupTeaserInnerHtml(formCallsign)}</div>
        </div>
        <div class="wsr-field">
          <label for="wsr-inp-year">Year Group</label>
          <select id="wsr-inp-year">
            ${passportYearChoices
              .map((yg) => `<option value="${yg}" ${formYear === yg ? 'selected' : ''}>${yg}</option>`)
              .join('')}
          </select>
        </div>
        ${
          !isLoginMode
            ? `<div class="wsr-field">
                <label for="wsr-inp-house">House</label>
                <select id="wsr-inp-house">
                  ${Object.values(SIEGE_HOUSES)
                    .map((h) => `<option value="${h.id}" ${formHouse === h.id ? 'selected' : ''}>${h.icon} ${h.name}</option>`)
                    .join('')}
                </select>
              </div>`
            : `<input type="hidden" id="wsr-inp-house" value="${escapeHtml(formHouse)}" />`
        }
        <div class="wsr-field">
          <label for="wsr-inp-pin" title="${isLoginMode ? 'Enter the 4-digit PIN you chose when you first claimed your handle' : 'Pick 4 digits only you know so nobody can pretend to be you!'}">${isLoginMode ? 'Your 4-Digit PIN' : 'My 4-Digit PIN'}</label>
          <input id="wsr-inp-pin" type="text" inputmode="numeric" maxlength="4" pattern="\\d{4}" placeholder="${isLoginMode ? 'Enter 4 digits' : '4829'}" value="${escapeHtml(formPinValue)}" required />
        </div>
        <button type="submit" class="wsr-save-btn wsr-span-full" id="wsr-btn-lock">
          ${isLoginMode ? '🔓 Log In to My Handle' : '🔒 Save &amp; Lock Handle'}
        </button>
      </form>
      ${
        rankingsState.statusMsg
          ? `<div style="margin-top:9px;font-size:0.81rem;font-weight:700;color:${rankingsState.statusMsg.ok ? '#6ee7b7' : '#fda4af'};display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <span>${escapeHtml(rankingsState.statusMsg.text)}</span>
              ${
                rankingsState.statusMsg.ok && getSavedPinnedCourseCount() === 0
                  ? `<button type="button" onclick="window.wsrOpenCoursePicker();" style="background:linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%);color:#ffffff;border:1px solid #60a5fa;border-radius:999px;padding:6px 13px;font-size:0.77rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;box-shadow:0 2px 8px rgba(37,99,235,0.35);">
                      <i class="fa-solid fa-thumbtack"></i>
                      <span>Step 2: Pick Your Courses &rarr;</span>
                    </button>`
                  : ''
              }
            </div>`
          : ''
      }
    </details>
  `;
}

function buildHouseCupHtml(board, isKs2) {
  const totals = board.houseTotals || { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 };
  const houseOrder = ['victory', 'invincible', 'warrior', 'dreadnought'].sort(
    (a, b) => (totals[b] || 0) - (totals[a] || 0),
  );
  const topPts = Math.max(1, Number(totals[houseOrder[0]]) || 0);
  const entries = Array.isArray(board.entries) ? board.entries : [];
  const ks2Set = new Set(['Y3', 'Y4', 'Y5', 'Y6']);

  const houseCounts = { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 };
  for (const e of entries) {
    if (!e || (isKs2 && !ks2Set.has(e.yearGroup))) continue;
    const hKey = SIEGE_HOUSES[e.house] ? e.house : 'victory';
    houseCounts[hKey] = (houseCounts[hKey] || 0) + 1;
  }

  return `
    <div class="wsr-house-grid" role="group" aria-label="House Cup Standings and Filters">
      ${houseOrder
        .map((hId, idx) => {
          const h = SIEGE_HOUSES[hId];
          const pts = Number(totals[hId]) || 0;
          const pct = pts > 0 ? Math.max(6, Math.round((pts / topPts) * 100)) : 0;
          const isSelected = rankingsState.houseFilter === hId;
          const count = houseCounts[hId] || 0;
          return `
            <button
              type="button"
              class="wsr-house-card ${isSelected ? 'is-selected' : ''}"
              aria-pressed="${isSelected}"
              style="border-color:${h.border};background:linear-gradient(155deg, ${h.badgeBg} 0%, rgba(15,23,42,0.92) 78%), #0f172a;"
              onclick="window.wsrToggleHouse('${hId}');"
              title="Click to filter the leaderboard to House ${h.name}"
            >
              <div class="wsr-house-card-top" style="color:${h.text};">
                <strong>${h.name}</strong>
                ${
                  idx === 0 && pts > 0
                    ? '<span style="font-size:0.66rem;font-weight:900;color:#fde68a;">1st Leading</span>'
                    : `<span style="font-size:0.68rem;font-weight:800;opacity:0.85;">${pts > 0 ? formatOrdinalRank(idx + 1) : '—'}</span>`
                }
              </div>
              <div class="wsr-house-card-pts">
                ${pts.toLocaleString()} <span>House Pts</span>
              </div>
              <div class="wsr-house-bar-track" aria-hidden="true">
                <div class="wsr-house-bar-fill" style="width:${pct}%;"></div>
              </div>
              <div class="wsr-house-card-meta">
                <span>${count} ${count === 1 ? 'scholar' : 'scholars'}</span>
                <span>${isSelected ? '✓ Filtered' : 'Filter ▾'}</span>
              </div>
            </button>
          `;
        })
        .join('')}
    </div>
  `;
}

function buildFallbackPodiumTranscript(topThree) {
  if (!Array.isArray(topThree) || topThree.length < 2) return '';
  const ordinals = ['first place', 'second place', 'third place'];
  return topThree
    .slice(0, 3)
    .map((e, idx) => {
      const d = getCallsignDossierSync(e.callsign);
      const fact = d?.audioFacts?.[0] || d?.teaser || '';
      const ptsWord = `${(Number(e.displayPts) || 0).toLocaleString()} points`;
      return `In ${ordinals[idx]} is ${e.callsign} on ${ptsWord}.${fact ? ` ${fact}` : ''}`;
    })
    .join(' ');
}

function buildPodiumAudioBarHtml(board, topThree) {
  if (
    rankingsState.pillar !== 'academic' ||
    rankingsState.yearFilter !== 'ALL' ||
    rankingsState.houseFilter !== 'ALL' ||
    rankingsState.searchQuery.trim() ||
    topThree.length < 2
  ) {
    return '';
  }

  const pa = board?.podiumAudio || null;
  const names = (pa?.callsigns?.length >= 2 ? pa.callsigns : topThree.map((e) => e.callsign))
    .filter(Boolean)
    .slice(0, 3);
  const transcript = String(pa?.transcript || '').trim() || buildFallbackPodiumTranscript(topThree);
  const hasLiveAudio = Boolean((pa?.hasAudio && pa?.id) || (typeof window !== 'undefined' && window.__LOCAL_PODIUM_AUDIO_URL__));

  if (!hasLiveAudio && !transcript) return '';

  return `
    <div class="wsr-podium-audio-bar ${rankingsState.audioPlaying ? 'is-playing' : ''}" id="wsr-podium-audio-bar">
      <div class="wsr-audio-left">
        <div class="wsr-eq" aria-hidden="true">
          <span class="wsr-eq-bar"></span>
          <span class="wsr-eq-bar" style="height:7px;"></span>
          <span class="wsr-eq-bar" style="height:10px;"></span>
        </div>
        <div style="min-width:0;font-size:0.77rem;line-height:1.35;">
          <strong style="color:#fde68a;">Top-Three Historical Audio</strong>
          <span style="color:#64748b;margin:0 5px;">&bull;</span>
          <span style="color:#cbd5e1;">${names.map(escapeHtml).join(' &bull; ')}</span>
        </div>
      </div>

      <div class="wsr-audio-controls">
        ${
          hasLiveAudio
            ? `<button type="button" id="wsr-audio-play-btn" class="wsr-audio-play-btn" onclick="window.wsrTogglePodiumAudio();">
                ${rankingsState.audioPlaying ? 'Pause' : 'Listen'}
              </button>
              <div class="wsr-audio-track" aria-hidden="true">
                <div class="wsr-audio-fill" id="wsr-audio-fill"></div>
              </div>
              <span id="wsr-audio-timer" style="font-size:0.72rem;font-family:monospace;color:#94a3b8;">0:00</span>`
            : ''
        }
        ${
          transcript
            ? `<button type="button" onclick="window.wsrTogglePodiumTranscript();" style="border:none;background:none;color:#7dd3fc;font-size:0.74rem;font-weight:800;cursor:pointer;padding:0;">
                ${rankingsState.transcriptOpen ? 'Hide transcript' : 'Transcript'}
              </button>`
            : ''
        }
      </div>
      ${
        transcript && rankingsState.transcriptOpen
          ? `<div class="wsr-audio-transcript">${escapeHtml(transcript)}</div>`
          : ''
      }
    </div>
  `;
}

function buildPodiumSectionHtml(board, allMatches, activeMeta, { showPodium = true } = {}) {
  const scoredMatches = allMatches.filter((e) => rankingsState.pillar === 'alumni' || e.displayPts > 0);
  if (!showPodium || scoredMatches.length < 2 || rankingsState.searchQuery.trim()) return '';
  const topThree = scoredMatches.slice(0, 3);
  const placeBadges = ['1st Place · Prize Leader', '2nd Place', '3rd Place'];
  const badgeColors = ['#fde68a', '#e2e8f0', '#fdba74'];
  return `
    <div class="wsr-podium-wrap">
      <div class="wsr-podium" aria-label="Top ranked scholars">
        ${topThree
          .map((e, idx) => {
            const rawName = String(e.callsign || 'Historical Scholar');
            const displayHandle = escapeHtml(rawName);
            const safeAttr = escapeHtml(rawName).replace(/'/g, "\\'");
            const d = getCallsignDossierSync(rawName);
            const subLine = d ? `${escapeHtml(d.era || '')} &bull; ${escapeHtml(d.dates || '')}` : '';
            return `
              <article class="wsr-podium-card place-${idx + 1}">
                <div class="wsr-podium-rank" style="color:${badgeColors[idx] || '#fde68a'};">
                  <span>${placeBadges[idx]}</span>
                  <span style="color:#7dd3fc;">${escapeHtml(e.yearGroup || '—')}</span>
                </div>
                <div class="wsr-podium-name">
                  <button type="button" class="wsr-callsign-link" onclick="window.wsrOpenCallsignProfile('${safeAttr}');">${displayHandle}</button>
                  <button type="button" class="wsr-bio-btn" onclick="window.wsrOpenCallsignProfile('${safeAttr}');">Bio</button>
                </div>
                ${subLine ? `<div class="wsr-podium-sub">${subLine}</div>` : ''}
                <div class="wsr-podium-pts">
                  ${e.displayPts.toLocaleString()} <span>${escapeHtml(activeMeta.unitLabel)}</span>
                </div>
                <div class="wsr-podium-meta">
                  ${buildBreakdownHtml(e, rankingsState.pillar, 3)}
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
      ${buildPodiumAudioBarHtml(board, topThree)}
    </div>
  `;
}

function buildResultsRegionHtml(board, isKs2, staffOn, passport, { precomputedMatches = null } = {}) {
  const allMatches = precomputedMatches || computeFilteredEntries(board, isKs2);
  const visibleRows = allMatches.slice(0, rankingsState.visibleLimit);
  const activeMeta = PILLAR_META[rankingsState.pillar] || PILLAR_META.academic;
  const hasFilters =
    rankingsState.yearFilter !== 'ALL' ||
    rankingsState.houseFilter !== 'ALL' ||
    Boolean(String(rankingsState.searchQuery || '').trim()) ||
    rankingsState.sortBy !== 'points';

  const filterDescParts = [];
  if (rankingsState.yearFilter !== 'ALL') filterDescParts.push(rankingsState.yearFilter);
  if (rankingsState.houseFilter !== 'ALL') {
    const hName = SIEGE_HOUSES[rankingsState.houseFilter]?.name || rankingsState.houseFilter;
    filterDescParts.push(`House ${hName}`);
  }
  if (rankingsState.searchQuery.trim()) {
    filterDescParts.push(`matching “${escapeHtml(rankingsState.searchQuery.trim())}”`);
  }
  if (rankingsState.sortBy !== 'points') {
    const sortNames = {
      weekly: 'Sorted by Weekly Momentum',
      quizzes: 'Sorted by Quizzes & Flashcards Completed',
      combo: 'Sorted by Best Blitz Streak',
      wave: 'Sorted by Best Siege Wave',
    };
    filterDescParts.push(sortNames[rankingsState.sortBy] || '');
  }

  const activeFilterBanner = hasFilters
    ? `
      <div class="wsr-active-filters-bar">
        <span>
          Showing <strong>${allMatches.length}</strong> ${allMatches.length === 1 ? 'scholar' : 'scholars'}
          ${filterDescParts.length ? ` &bull; ${filterDescParts.join(' &bull; ')}` : ''}
        </span>
        <button type="button" class="wsr-clear-btn" onclick="window.wsrClearFilters();">
          <i class="fa-solid fa-xmark"></i> Reset Filters
        </button>
      </div>
    `
    : '';

  const ptsHeader =
    rankingsState.sortBy === 'quizzes' || rankingsState.sortBy === 'lessons'
      ? 'Rounds'
      : rankingsState.sortBy === 'combo'
        ? 'Best Streak'
        : rankingsState.sortBy === 'wave'
          ? 'Best Wave'
          : activeMeta.unitLabel;

  const tableHtml =
    visibleRows.length === 0
      ? `
        <div class="wsr-empty-state">
          No scholars match <strong>${escapeHtml(activeMeta.shortLabel)}</strong>${
            filterDescParts.length ? ` (${filterDescParts.join(', ')})` : ''
          } yet.<br />
          ${
            hasFilters
              ? `<button type="button" class="wsr-clear-btn" style="margin-top:10px;" onclick="window.wsrClearFilters();">Clear Filters to See Everyone</button>`
              : 'Claim your Callsign and complete a 60%+ Quiz, Flashcard deck, Rapid Blitz, or Siege Defense round to take <strong>1st place</strong>.'
          }
        </div>
      `
      : `
        <div tabindex="0" role="region" aria-labelledby="wsr-table-caption" class="wsr-table-wrapper">
          <table class="wsr-data-table">
            <caption id="wsr-table-caption" class="wsr-sr-only">
              ${escapeHtml(activeMeta.label)} rankings leaderboard (${allMatches.length} scholars)
            </caption>
            <thead>
              <tr>
                <th scope="col" style="width:74px;">Place</th>
                <th scope="col">Historical Callsign</th>
                <th scope="col" style="width:72px;">Year</th>
                <th scope="col" style="width:132px;">House</th>
                <th scope="col">Points Breakdown</th>
                <th scope="col" class="col-num" style="width:118px;">${escapeHtml(ptsHeader)}</th>
                ${staffOn && rankingsState.pillar !== 'alumni' ? '<th scope="col" class="col-num" style="width:128px;">Staff</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${visibleRows
                .map((e, i) => {
                  const h = SIEGE_HOUSES[e.house] || SIEGE_HOUSES.victory;
                  const hasScore = rankingsState.pillar === 'alumni' || e.displayPts > 0;
                  const rankLbl = !hasScore
                    ? '<span style="color:#64748b;font-weight:700;" title="Score points to earn a rank">—</span>'
                    : i === 0
                      ? '<span class="wsr-rk-badge wsr-rk-1">1st</span>'
                      : i === 1
                        ? '<span class="wsr-rk-badge wsr-rk-2">2nd</span>'
                        : i === 2
                          ? '<span class="wsr-rk-badge wsr-rk-3">3rd</span>'
                          : `<span style="padding-left:6px;font-weight:800;color:#cbd5e1;font-variant-numeric:tabular-nums;">${i + 1}</span>`;
                  const isMe = Boolean(
                    passport.callsign &&
                      e.callsign &&
                      e.callsign.toLowerCase() === passport.callsign.toLowerCase() &&
                      e.yearGroup === passport.yearGroup,
                  );
                  const rawHandle = String(e.callsign || 'Historical Scholar');
                  const displayHandle = escapeHtml(rawHandle);
                  const safeHandleAttr = escapeHtml(rawHandle).replace(/'/g, "\\'");
                  const lockIcon = e.pinLocked
                    ? '<span title="Protected by 4-digit PIN" style="font-size:0.68rem;color:#34d399;margin-left:5px;font-weight:800;">PIN</span>'
                    : '';
                  const multiDeviceBadge =
                    staffOn &&
                    Number(e.multiDeviceFlagAt || 0) > Date.now() - 7 * 24 * 60 * 60 * 1000
                      ? '<span title="Staff Alert: 2+ devices submitted quiz XP on this Callsign within 10 minutes" style="font-size:0.65rem;font-weight:800;color:#fde68a;background:rgba(245,158,11,0.22);border:1px solid rgba(251,191,36,0.55);border-radius:999px;padding:1px 6px;margin-left:5px;">2+ devices</span>'
                      : '';
                  const quickLoginBtn =
                    !isMe && e.callsign && rankingsState.pillar !== 'alumni'
                      ? `<button type="button" class="wsr-row-login-btn" title="Log in as ${displayHandle} on this device using your 4-digit PIN" onclick="window.wsrQuickLoginFromRow('${safeHandleAttr}', '${escapeHtml(e.yearGroup || 'Y10')}', '${escapeHtml(e.house || 'victory')}');">Log in</button>`
                      : '';
                  const bioBtn = e.callsign
                    ? `<button type="button" class="wsr-bio-btn" onclick="window.wsrOpenCallsignProfile('${safeHandleAttr}');" title="Read about ${displayHandle}">Bio</button>`
                    : '';
                  const metricDisplay =
                    rankingsState.sortBy === 'quizzes' || rankingsState.sortBy === 'lessons'
                      ? `${getQuizzesCompletedCount(e)}`
                      : rankingsState.sortBy === 'combo'
                        ? `${Number(e.maxCombo) || 0}×`
                        : rankingsState.sortBy === 'wave'
                          ? `Wave ${Number(e.bestWave) || 0}`
                          : e.displayPts.toLocaleString();

                  return `
                    <tr class="${hasScore && i === 0 ? 'top-one' : ''} ${isMe ? 'is-me' : ''}" ${isMe ? 'id="wsr-my-row"' : ''}>
                      <td data-label="Place" style="font-weight:900;white-space:nowrap;">${rankLbl}</td>
                      <th scope="row">
                        <button type="button" class="wsr-callsign-link" onclick="window.wsrOpenCallsignProfile('${safeHandleAttr}');">${displayHandle}</button>${bioBtn}${rankingsState.pillar !== 'alumni' ? lockIcon : ''}${multiDeviceBadge}${isMe ? '<span class="wsr-me-tag">You</span>' : ''}${quickLoginBtn}
                      </th>
                      <td data-label="Year" style="color:#38bdf8;font-weight:800;">${escapeHtml(e.yearGroup || '—')}</td>
                      <td data-label="House">
                        <span class="wsr-house-badge" style="border-color:${h.border};background:${h.badgeBg};color:${h.text};">
                          ${h.name}
                        </span>
                      </td>
                      <td data-label="Breakdown">
                        ${buildBreakdownHtml(e, rankingsState.pillar)}
                      </td>
                      <td data-label="${escapeHtml(ptsHeader)}" class="col-num" style="font-weight:900;color:#ffffff;font-size:0.92rem;font-variant-numeric:tabular-nums;">
                        ${metricDisplay}
                      </td>
                      ${
                        staffOn && rankingsState.pillar !== 'alumni'
                          ? `<td data-label="Staff" class="col-num">
                              <span style="display:inline-flex;gap:5px;justify-content:flex-end;">
                                <button type="button" class="wsr-staff-mini-btn" title="Unlock PIN so genuine pupil can claim a new 4-digit PIN" onclick="window.wsrStaffResetPin('${escapeHtml(e.id)}');">Unlock PIN</button>
                                <button type="button" class="wsr-staff-mini-btn danger" title="Remove entry" onclick="window.wsrStaffDeleteEntry('${escapeHtml(e.id)}');">Delete</button>
                              </span>
                            </td>`
                          : ''
                      }
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
        ${
          allMatches.length > visibleRows.length
            ? `<div class="wsr-show-more-wrap">
                <button type="button" class="wsr-action-btn" onclick="window.wsrShowMoreRows();">
                  Show More Scholars (${visibleRows.length} of ${allMatches.length} shown)
                </button>
              </div>`
            : ''
        }
      `;

  return `
    ${activeFilterBanner}
    <div class="wsr-table-region">
      ${tableHtml}
    </div>
  `;
}

function buildBoardWorkspaceHtml(board, isKs2, staffOn, passport, { showPodium = true } = {}) {
  const yearTabs = getAvailableYearTabs(board, isKs2);
  const hasAlumni = Array.isArray(board.alumniHall) && board.alumniHall.length > 0;
  const tabKeys = ['academic', 'weekly', 'quiz', 'blitz', 'siege', 'chess'];
  if (hasAlumni) tabKeys.push('alumni');

  if (!tabKeys.includes(rankingsState.pillar)) {
    rankingsState.pillar = 'academic';
  }
  const activeMeta = PILLAR_META[rankingsState.pillar] || PILLAR_META.academic;
  const allMatches = computeFilteredEntries(board, isKs2);

  return `
    <section class="wsr-board-card" aria-label="School Rankings Leaderboards">
      <div class="wsr-tablist-wrap">
        <div class="wsr-tablist" role="tablist" aria-label="Ranking categories" id="wsr-category-tablist" onkeydown="window.wsrHandleTabKeydown(event);">
          ${tabKeys
            .map((key) => {
              const meta = PILLAR_META[key];
              const isSelected = rankingsState.pillar === key;
              return `
                <button
                  type="button"
                  role="tab"
                  id="wsr-tab-${key}"
                  class="wsr-tab"
                  aria-selected="${isSelected}"
                  tabindex="${isSelected ? '0' : '-1'}"
                  onclick="window.wsrSetPillar('${key}');"
                >
                  ${meta.label}
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <div class="wsr-tab-desc">
        <span>${escapeHtml(activeMeta.description)}</span>
        <span style="font-size:0.74rem;color:#94a3b8;font-weight:700;">
          Updated ${formatRelativeUpdated(board.updatedAt)}
        </span>
      </div>

      <div id="wsr-podium-slot">
        ${buildPodiumSectionHtml(board, allMatches, activeMeta, { showPodium })}
      </div>

      <div class="wsr-house-strip" aria-label="House Cup Standings and Filter">
        ${buildHouseCupHtml(board, isKs2)}
      </div>

      <div class="wsr-controls-wrap">
        <div class="wsr-controls-row">
          <div class="wsr-pill-group" role="group" aria-label="Filter by Year Group">
            <span class="wsr-filter-label">Year:</span>
            ${yearTabs
              .map(
                (yg) => `
                <button
                  type="button"
                  class="wsr-pill ${rankingsState.yearFilter === yg ? 'active' : ''}"
                  aria-pressed="${rankingsState.yearFilter === yg}"
                  onclick="window.wsrSetYear('${yg}');"
                >
                  ${yg === 'ALL' ? 'Whole School' : yg}
                </button>
              `,
              )
              .join('')}
          </div>

          <div class="wsr-search-sort-group">
            <input
              type="search"
              id="wsr-board-search"
              class="wsr-search-input"
              aria-label="Search Historical Callsign"
              placeholder="Find a Callsign…"
              value="${escapeHtml(rankingsState.searchQuery)}"
              oninput="window.wsrSetSearch(this.value);"
            />
            <select
              id="wsr-sort-select"
              class="wsr-sort-select"
              aria-label="Sort rankings by"
              onchange="window.wsrSetSort(this.value);"
            >
              <option value="points" ${rankingsState.sortBy === 'points' ? 'selected' : ''}>Sort: Category Rank</option>
              <option value="weekly" ${rankingsState.sortBy === 'weekly' ? 'selected' : ''}>Sort: This Week</option>
              <option value="quizzes" ${rankingsState.sortBy === 'quizzes' ? 'selected' : ''}>Sort: Quizzes Completed</option>
              <option value="combo" ${rankingsState.sortBy === 'combo' ? 'selected' : ''}>Sort: Best Blitz Streak</option>
              <option value="wave" ${rankingsState.sortBy === 'wave' ? 'selected' : ''}>Sort: Best Siege Wave</option>
            </select>
          </div>
        </div>
      </div>

      <div id="wsr-results-region" role="tabpanel" aria-labelledby="wsr-tab-${rankingsState.pillar}">
        ${buildResultsRegionHtml(board, isKs2, staffOn, passport, { precomputedMatches: allMatches })}
      </div>
    </section>
  `;
}

function buildStaffStripHtml(board, staffOn) {
  const chessWindowUntil = Number(board.chessClaimWindowUntil || 0);
  const chessWindowMinsLeft =
    chessWindowUntil > Date.now() ? Math.max(1, Math.ceil((chessWindowUntil - Date.now()) / 60000)) : 0;

  if (staffOn) {
    return `
      <div class="wsr-staff-bar">
        <div>
          <strong style="color:#ddd6fe;">Staff Controls:</strong>
          <span style="color:#cbd5e1;margin-left:4px;">
            ${
              chessWindowMinsLeft > 0
                ? `<strong style="color:#6ee7b7;">Chess Club Claim Window OPEN (${chessWindowMinsLeft}m left)</strong> — Club members can lock their Reserved Callsigns now.`
                : 'Chess Club roster Callsigns are protected until you open the 10-Min Claim Window.'
            }
          </span>
        </div>
        <div style="display:inline-flex;gap:8px;flex-wrap:wrap;">
          ${
            chessWindowMinsLeft > 0
              ? `<button type="button" class="wsr-staff-mini-btn danger" onclick="window.wsrStaffToggleChessWindow(0);">Close Chess Window</button>`
              : `<button type="button" class="wsr-staff-mini-btn" style="border-color:#34d399;color:#a7f3d0;background:rgba(16,185,129,0.18);" onclick="window.wsrStaffToggleChessWindow(10);">Open 10-Min Chess Window</button>`
          }
          <button type="button" class="wsr-staff-mini-btn" onclick="window.wsrStaffRefreshPodiumAudio();">
            Refresh Podium Audio
          </button>
          <button type="button" class="wsr-staff-mini-btn" onclick="window.wsrStaffNewTermReset();">
            Reset Scores for New Term
          </button>
        </div>
      </div>
    `;
  }

  if (chessWindowMinsLeft > 0) {
    return `
      <div class="wsr-staff-bar" style="border-color:#34d399;background:rgba(16,185,129,0.18);">
        <div>
          <strong style="color:#6ee7b7;">Chess Club 10-Minute Claim Window is OPEN (${chessWindowMinsLeft}m left)</strong>
          <span style="color:#e2e8f0;margin-left:4px;">Chess Team: pick your Club Callsign and lock your 4-digit PIN now.</span>
        </div>
      </div>
    `;
  }

  return '';
}

/* ==========================================================================
   FULL-PAGE RENDERER (PRIMARY DESTINATION FROM SIDEBAR & HEADER)
   ========================================================================== */

function renderSchoolRankingsPageDOM() {
  if (typeof document === 'undefined') return;
  const container = document.getElementById('main-content');
  if (!container) return;

  const board = rankingsState.board || readLocalSchoolBoard();
  const isKs2 = isKs2Context();
  const staffOn = isStaffActive();
  const passport = loadUnifiedPupilPassport(isKs2);
  const ks2Set = new Set(['Y3', 'Y4', 'Y5', 'Y6']);

  const eligibleEntries = (Array.isArray(board.entries) ? board.entries : []).filter(
    (e) => e && (!isKs2 || ks2Set.has(e.yearGroup)),
  );
  const totalScholars = eligibleEntries.length;
  const totalAcademicPts = eligibleEntries.reduce((acc, e) => acc + getAcademicSeasonTotal(e), 0);
  const safeMyHandleAttr = passport.callsign ? escapeHtml(passport.callsign).replace(/'/g, "\\'") : '';

  container.innerHTML = `
    <div class="wsr-page" id="wsr-page-root">
      <header class="wsr-hero">
        <div class="wsr-hero-left">
          <div class="wsr-hero-overline">
            <span class="wsr-race-pill">End-of-Term Chocolate Bar Race</span>
            <span>Academic Year ${escapeHtml(board.academicYear || computeClientAcademicYear())} &bull; ${isKs2 ? 'Years 3–6' : 'Years 6–11'}</span>
          </div>
          <h1>School Rankings &amp; House Cup</h1>
          <p class="wsr-hero-sub">
            Hold <strong>1st Place</strong> on Academic Overall on the last day of term to win the <strong>Large Chocolate Bar</strong>. Click any Callsign to discover who they were in history.
          </p>
        </div>

        <div class="wsr-hero-right">
          <div class="wsr-hero-stats">
            <div class="wsr-stat-chip">
              <span class="wsr-stat-chip-val">${totalScholars.toLocaleString()}</span>
              <span class="wsr-stat-chip-lbl">Scholars</span>
            </div>
            <div class="wsr-stat-chip">
              <span class="wsr-stat-chip-val">${totalAcademicPts.toLocaleString()}</span>
              <span class="wsr-stat-chip-lbl">Academic Pts</span>
            </div>
          </div>
          <div class="wsr-hero-actions">
            ${
              passport.callsign
                ? `<button type="button" class="wsr-action-btn" onclick="window.wsrOpenCallsignProfile('${safeMyHandleAttr}');">
                    <span>${escapeHtml(passport.callsign)} &bull; ${escapeHtml(passport.yearGroup)}</span>
                    <span class="wsr-bio-btn" style="margin-left:2px;">Bio</span>
                  </button>`
                : ''
            }
            <button type="button" class="wsr-action-btn" onclick="window.wsrRefreshLiveBoard();" ${rankingsState.isRefreshing ? 'disabled' : ''}>
              <i class="fa-solid fa-rotate ${rankingsState.isRefreshing ? 'fa-spin' : ''}"></i>
              <span>${rankingsState.isRefreshing ? 'Syncing…' : 'Refresh'}</span>
            </button>
            <button type="button" class="wsr-action-btn primary" onclick="window.wsrOpenPassportEditor();">
              <i class="fa-solid fa-id-badge"></i>
              <span>${passport.callsign ? 'Switch Handle / PIN' : 'Claim Handle / Log In'}</span>
            </button>
          </div>
        </div>
      </header>

      ${buildStaffStripHtml(board, staffOn)}

      ${buildBoardWorkspaceHtml(board, isKs2, staffOn, passport, { showPodium: true })}

      ${buildPassportCardHtml(board, passport, isKs2, { includeStanding: true })}

      <details class="wsr-guide-box">
        <summary class="wsr-guide-summary">
          <span><i class="fa-solid fa-circle-question" style="color:#0284c7;margin-right:6px;"></i> How School Rankings &amp; Points Work</span>
          <span style="font-size:0.75rem;color:#64748b;">Tap to expand ▾</span>
        </summary>
        <div class="wsr-guide-grid">
          <div class="wsr-guide-item">
            <strong>Academic Overall vs Chess Club</strong>
            Your Academic score combines verified 60%+ <strong>Quizzing &amp; Flashcards</strong>, <strong>Lesson Exploring</strong>, <strong>Rapid Blitz</strong>, and <strong>Siege Defense</strong> — banked automatically once you log in. Chess Club XP lives on its own tab so active revision always wins the term prize.
          </div>
          <div class="wsr-guide-item">
            <strong>100% Anonymous &amp; PIN-Protected</strong>
            Zero real names or school emails are ever stored. Pick a Historical Callsign and a 4-digit PIN once — your PIN lets you log in on any phone, tablet, or classroom PC without teacher setup.
          </div>
          <div class="wsr-guide-item">
            <strong>Weekly Sprint &amp; 15 Aug Rollover</strong>
            <strong>This Week</strong> resets every Monday for a fresh sprint. Every 15 August, Year 11 champions graduate into the Hall of Fame and Years 3–10 automatically move up a year group.
          </div>
        </div>
      </details>
    </div>
  `;
}

export async function renderSchoolRankingsPage(options = {}) {
  if (typeof document === 'undefined') return;
  closeSchoolRankingsModal();

  if (options?.year && options.year !== 'ALL') {
    rankingsState.yearFilter = options.year;
  } else if (options?.initialYear) {
    rankingsState.yearFilter = options.initialYear;
  }
  if (options?.pillar && PILLAR_META[options.pillar]) {
    rankingsState.pillar = options.pillar;
  }
  if (options?.house && (options.house === 'ALL' || SIEGE_HOUSES[options.house])) {
    rankingsState.houseFilter = options.house;
  }
  if (options?.openPassport) {
    rankingsState.passportOpen = true;
  }

  rankingsState.statusMsg = null;
  rankingsState.board = readLocalSchoolBoard();
  renderSchoolRankingsPageDOM();

  loadCallsignDossiers().then(() => {
    if (isPageMounted()) renderSchoolRankingsPageDOM();
  });

  rankingsState.isRefreshing = true;
  const fresh = await fetchWholeSchoolRankings();
  rankingsState.isRefreshing = false;
  rankingsState.board = fresh;
  if (isPageMounted()) {
    renderSchoolRankingsPageDOM();
  }
}

/* ==========================================================================
   QUICK-PEEK MODAL FALLBACK (FOR MID-GAME / MID-LESSON CALLERS)
   ========================================================================== */

function renderWholeSchoolModalDOM() {
  if (typeof document === 'undefined') return;
  const backdrop = document.getElementById('wsr-modal-backdrop');
  if (!backdrop) return;

  const board = rankingsState.board || readLocalSchoolBoard();
  const isKs2 = isKs2Context();
  const staffOn = isStaffActive();
  const passport = loadUnifiedPupilPassport(isKs2);

  backdrop.innerHTML = `
    <div class="wsr-modal" role="dialog" aria-modal="true" aria-label="Whole-School Rankings and House Cup" onclick="event.stopPropagation();">
      <div class="wsr-header">
        <div class="wsr-title-wrap">
          <h2>School Rankings &amp; House Cup</h2>
          <p>Hold <strong>1st Place</strong> on Academic Overall on the last day of term to win the Large Chocolate Bar (${isKs2 ? 'Years 3–6' : 'Years 6–11'})</p>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="wsr-action-btn primary" onclick="window.wsrOpenFullPageFromModal();">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Full Rankings Page
          </button>
          <button type="button" class="wsr-close-btn" onclick="window.closeSchoolRankingsModal();">
            <i class="fa-solid fa-xmark"></i> Close
          </button>
        </div>
      </div>

      <div class="wsr-body">
        ${buildStaffStripHtml(board, staffOn)}

        ${buildBoardWorkspaceHtml(board, isKs2, staffOn, passport, { showPodium: false })}

        ${buildPassportCardHtml(board, passport, isKs2, { includeStanding: false })}
      </div>
    </div>
  `;
}

function rerenderActiveRankingsSurface() {
  if (isPageMounted()) {
    renderSchoolRankingsPageDOM();
  }
  if (isModalMounted()) {
    renderWholeSchoolModalDOM();
  }
}

function rerenderResultsOnly() {
  if (typeof document === 'undefined') return;
  const region = document.getElementById('wsr-results-region');
  if (!region) {
    rerenderActiveRankingsSurface();
    return;
  }
  const board = rankingsState.board || readLocalSchoolBoard();
  const isKs2 = isKs2Context();
  const staffOn = isStaffActive();
  const passport = loadUnifiedPupilPassport(isKs2);
  const allMatches = computeFilteredEntries(board, isKs2);
  const activeMeta = PILLAR_META[rankingsState.pillar] || PILLAR_META.academic;
  const podiumSlot = document.getElementById('wsr-podium-slot');
  if (podiumSlot) {
    podiumSlot.innerHTML = buildPodiumSectionHtml(board, allMatches, activeMeta, {
      showPodium: isPageMounted(),
    });
  }
  region.innerHTML = buildResultsRegionHtml(board, isKs2, staffOn, passport, {
    precomputedMatches: allMatches,
  });
}

export async function openSchoolRankingsModal(initialYear = 'ALL') {
  if (typeof document === 'undefined') return;
  let backdrop = document.getElementById('wsr-modal-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'wsr-modal-backdrop';
    backdrop.className = 'wsr-backdrop';
    backdrop.onclick = () => window.closeSchoolRankingsModal();
    document.body.appendChild(backdrop);
  }

  rankingsState.yearFilter = initialYear || 'ALL';
  rankingsState.statusMsg = null;
  rankingsState.board = readLocalSchoolBoard();
  renderWholeSchoolModalDOM();

  loadCallsignDossiers().then(() => {
    if (isModalMounted()) renderWholeSchoolModalDOM();
  });

  const fresh = await fetchWholeSchoolRankings();
  rankingsState.board = fresh;
  if (isModalMounted()) {
    renderWholeSchoolModalDOM();
  }
}

export function closeSchoolRankingsModal() {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('wsr-modal-backdrop');
  if (el) el.remove();
}

let podiumAudioEl = null;

function formatAudioClock(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function stopPodiumAudioPlayback() {
  if (podiumAudioEl) {
    podiumAudioEl.pause();
    podiumAudioEl.currentTime = 0;
  }
  rankingsState.audioPlaying = false;
  const bar = document.getElementById('wsr-podium-audio-bar');
  const btn = document.getElementById('wsr-audio-play-btn');
  const fill = document.getElementById('wsr-audio-fill');
  if (bar) bar.classList.remove('is-playing');
  if (btn) btn.textContent = 'Listen';
  if (fill) fill.style.width = '0%';
}

let callsignBioAudioEl = null;
let callsignBioAudioActiveSrc = '';

function stopCallsignBioAudio() {
  if (callsignBioAudioEl) {
    callsignBioAudioEl.pause();
    try {
      callsignBioAudioEl.currentTime = 0;
    } catch (_) {}
  }
  const card = document.getElementById('wsr-prof-audio-card');
  const btn = document.getElementById('wsr-prof-audio-btn');
  const fill = document.getElementById('wsr-prof-audio-fill');
  const timer = document.getElementById('wsr-prof-audio-timer');
  const status = document.getElementById('wsr-prof-audio-status');
  if (card) card.classList.remove('is-playing');
  if (btn) btn.innerHTML = '<i class="fa-solid fa-play" aria-hidden="true"></i><span>Listen &bull; Historian Intro</span>';
  if (fill) fill.style.width = '0%';
  if (timer) {
    const dur = callsignBioAudioEl?.duration;
    timer.textContent = Number.isFinite(dur) && dur > 0 ? `0:00 / ${formatAudioClock(dur)}` : '0:00';
  }
  if (status) status.textContent = '';
}

function getMedallionTheme(kind) {
  const themes = {
    person: { bg1: '#0f2447', bg2: '#17325c', accent: '#fbbf24', pillBg: 'rgba(251,191,36,0.16)', pillText: '#fde68a' },
    movement: { bg1: '#3b1224', bg2: '#581c36', accent: '#fda4af', pillBg: 'rgba(244,63,94,0.18)', pillText: '#fecdd3' },
    breakthrough: { bg1: '#0b2e26', bg2: '#134e4a', accent: '#5eead4', pillBg: 'rgba(20,184,166,0.18)', pillText: '#99f6e4' },
    role: { bg1: '#1e293b', bg2: '#334155', accent: '#fde68a', pillBg: 'rgba(245,158,11,0.16)', pillText: '#fde68a' },
    unit: { bg1: '#172554', bg2: '#1e3a8a', accent: '#93c5fd', pillBg: 'rgba(59,130,246,0.2)', pillText: '#bfdbfe' },
    event: { bg1: '#311b10', bg2: '#522d16', accent: '#fdba74', pillBg: 'rgba(249,115,22,0.18)', pillText: '#fed7aa' },
    myth: { bg1: '#22194d', bg2: '#37297a', accent: '#c4b5fd', pillBg: 'rgba(139,92,246,0.22)', pillText: '#ddd6fe' },
  };
  return themes[kind] || themes.role;
}

function buildCallsignMedallionHtml(cleanName, d) {
  const monogram = escapeHtml(d.monogram || computeMonogram(cleanName));
  const kindLabel = escapeHtml(d.kindLabel || 'Historical Callsign');
  const era = escapeHtml(d.era || 'Archive Collection');
  const theme = getMedallionTheme(d.kind);
  return `
    <div class="wsr-prof-medallion" style="--med-bg1:${theme.bg1};--med-bg2:${theme.bg2};--med-accent:${theme.accent};">
      <svg class="wsr-prof-med-svg" viewBox="0 0 220 220" aria-hidden="true" focusable="false">
        <circle cx="110" cy="110" r="98" fill="none" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.32" stroke-dasharray="3 5" />
        <circle cx="110" cy="110" r="84" fill="rgba(2, 6, 23, 0.34)" stroke="currentColor" stroke-width="2" stroke-opacity="0.72" />
        <circle cx="110" cy="110" r="74" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity="0.28" />
        <path d="M110 8 L113 20 L107 20 Z M110 212 L113 200 L107 200 Z M8 110 L20 107 L20 113 Z M212 110 L200 107 L200 113 Z" fill="currentColor" fill-opacity="0.55" />
      </svg>
      <div class="wsr-prof-med-center">
        <span class="wsr-prof-med-mono">${monogram}</span>
      </div>
      <div class="wsr-prof-med-caption">
        <span class="wsr-prof-med-kind">${kindLabel}</span>
        <span class="wsr-prof-med-era">${era}</span>
      </div>
    </div>
  `;
}

let supportsDisplayTransitionCache;
function canTransitionDisplay() {
  if (supportsDisplayTransitionCache !== undefined) return supportsDisplayTransitionCache;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransitionCache = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransitionCache;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeProfileTopLayer(dlg) {
  if (!dlg || !dlg.open) return;
  stopCallsignBioAudio();
  if (!supportsTopLayerExit()) {
    dlg.setAttribute('data-closing', '');
    const animations = typeof dlg.getAnimations === 'function' ? dlg.getAnimations({ subtree: true }) : [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }
    if (!dlg.hasAttribute('data-closing')) return;
    dlg.removeAttribute('data-closing');
  }
  if (typeof dlg.close === 'function' && dlg.open) {
    dlg.close();
  }
}

function updateSignupTeaserDom(callsign) {
  const box = document.getElementById('wsr-signup-teaser');
  if (!box) return;
  box.innerHTML = buildSignupTeaserInnerHtml(callsign);
}

function ensureProfileDialog() {
  if (typeof document === 'undefined') return null;
  let dlg = document.getElementById('wsr-profile-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'wsr-profile-dialog';
    dlg.className = 'wsr-profile-dialog';
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-labelledby', 'wsr-prof-title');

    dlg.addEventListener('cancel', (ev) => {
      ev.preventDefault();
      closeProfileTopLayer(dlg);
    });

    dlg.addEventListener('close', () => {
      dlg.removeAttribute('data-closing');
      stopCallsignBioAudio();
      dlg.returnValue = '';
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dlg.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      dlg.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) closeProfileTopLayer(dlg);
        pressedOutside = false;
      });
    }

    document.body.appendChild(dlg);
  }
  return dlg;
}

async function openCallsignProfileDialog(callsign) {
  const cleanName = String(callsign || '').trim();
  if (!cleanName || typeof document === 'undefined') return;
  const dlg = ensureProfileDialog();
  if (!dlg) return;

  stopCallsignBioAudio();

  const dossiers = await loadCallsignDossiers();
  const d =
    dossiers[cleanName] ||
    getCallsignDossierSync(cleanName) || {
      slug: cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
      kind: 'person',
      kindLabel: 'Historical Figure',
      monogram: computeMonogram(cleanName),
      era: 'Historical Callsign',
      dates: '',
      tagline: 'Curriculum figure honoured on The History Revision Hub.',
      microIntro: `${cleanName} is one of the historical callsigns scholars can claim on The History Revision Hub while earning points across revision activities.`,
      p1: `${cleanName} is one of the anonymous Historical Callsigns available across The History Revision Hub.`,
      p2: 'Earn points across Quizzing, Flashcards, Lesson Exploring, Rapid Blitz, and Siege Defense to climb the whole-school standings.',
      legacy: 'Every Callsign connects your revision effort to a real person, role, or turning point in history.',
      audioPath: '',
      audioVoice: 'male_historian',
      unitId: '',
      unitLabel: '',
      portrait: '',
    };

  const theme = getMedallionTheme(d.kind);
  const portraitSrc = d.portrait ? escapeHtml(getAssetUrl(d.portrait)) : '';
  const safeCallsignAttr = escapeHtml(cleanName).replace(/'/g, "\\'");
  const visualFrameInner = portraitSrc
    ? `<div class="wsr-prof-portrait-wrap">
         <img src="${portraitSrc}" alt="${escapeHtml(cleanName)}" loading="eager" decoding="async" onerror="window._wsrPortraitFallback(this, '${safeCallsignAttr}');" />
       </div>`
    : buildCallsignMedallionHtml(cleanName, d);

  const isKs2 = isKs2Context();
  const unitId = String(d.unitId || '').trim();
  const allowCourseLink = Boolean(unitId) && (!isKs2 || unitId.startsWith('ks2_'));
  const safeUnitAttr = escapeHtml(unitId).replace(/'/g, "\\'");
  const audioRelPath = d.audioPath || (d.slug ? `/audio/callsigns/${d.slug}.mp3` : '');
  const audioSrc = audioRelPath ? resolveAudioUrl(audioRelPath) : '';
  const voiceBadge = d.audioVoice === 'female_historian' ? 'British Female Historian' : 'British Male Historian';
  const legacyHeading = d.kind === 'person' || !d.kind ? 'Why They Matter' : 'Why It Matters';

  dlg.dataset.audioSrc = audioSrc;

  dlg.innerHTML = `
    <header class="wsr-prof-topbar">
      <button type="button" class="wsr-prof-back-btn" onclick="window.wsrCloseCallsignProfile();" ${!audioSrc ? 'autofocus' : ''}>
        <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
        <span>Back to Rankings</span>
      </button>
      <div class="wsr-prof-topbar-meta">
        <span>${escapeHtml(d.kindLabel || 'Historical Callsign')}</span>
        <span aria-hidden="true">&bull;</span>
        <span>${escapeHtml(d.era || 'History')}</span>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="wsr-prof-esc-hint">Esc</span>
        <button type="button" class="wsr-close-btn" aria-label="Close dossier" onclick="window.wsrCloseCallsignProfile();">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          <span>Close</span>
        </button>
      </div>
    </header>

    <div class="wsr-prof-scroll">
      <div class="wsr-prof-stage">
        <aside class="wsr-prof-visual-col" aria-label="Archival Visual Plate">
          ${visualFrameInner}
          <div class="wsr-prof-plaque">
            ${d.dates ? `<div class="wsr-prof-plaque-row"><span>Period</span><strong>${escapeHtml(d.dates)}</strong></div>` : ''}
            <div class="wsr-prof-plaque-row"><span>Era</span><strong>${escapeHtml(d.era || 'Historical Study')}</strong></div>
            ${
              allowCourseLink
                ? `<div class="wsr-prof-plaque-row"><span>Unit</span><strong>${escapeHtml(d.unitLabel || unitId)}</strong></div>`
                : ''
            }
          </div>
        </aside>

        <article class="wsr-prof-content-col">
          <div class="wsr-prof-eyebrow">
            <span class="wsr-prof-kind-pill" style="background:${theme.pillBg};color:${theme.pillText};border-color:${theme.accent};">
              ${escapeHtml(d.kindLabel || 'Historical Callsign')}
            </span>
            ${d.dates ? `<span class="wsr-prof-date-pill">${escapeHtml(d.dates)}</span>` : ''}
          </div>

          <h1 id="wsr-prof-title" class="wsr-prof-title">${escapeHtml(cleanName)}</h1>
          ${d.tagline ? `<p class="wsr-prof-tagline">${escapeHtml(d.tagline)}</p>` : ''}

          ${
            audioSrc
              ? `<section class="wsr-prof-audio-card" id="wsr-prof-audio-card" aria-label="Studio Historian Audio Introduction">
                  <div class="wsr-prof-audio-top">
                    <button type="button" id="wsr-prof-audio-btn" class="wsr-prof-audio-btn" onclick="window.wsrToggleCallsignAudio();" autofocus>
                      <i class="fa-solid fa-play" aria-hidden="true"></i>
                      <span>Listen &bull; Historian Intro</span>
                    </button>
                    <div class="wsr-prof-audio-meta">
                      <div class="wsr-eq" aria-hidden="true">
                        <span class="wsr-eq-bar"></span>
                        <span class="wsr-eq-bar" style="height:7px;"></span>
                        <span class="wsr-eq-bar" style="height:10px;"></span>
                      </div>
                      <span class="wsr-prof-voice-pill">${escapeHtml(voiceBadge)}</span>
                      <span id="wsr-prof-audio-timer" class="wsr-prof-audio-timer">0:00</span>
                      <button type="button" class="wsr-prof-replay-btn" onclick="window.wsrReplayCallsignAudio();" title="Replay Historian Intro" aria-label="Replay Historian Intro">
                        <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>
                  <div class="wsr-prof-audio-track" role="presentation" onclick="window.wsrSeekCallsignAudio(event);">
                    <div class="wsr-prof-audio-fill" id="wsr-prof-audio-fill"></div>
                  </div>
                  ${d.microIntro ? `<p class="wsr-prof-audio-preview">${escapeHtml(d.microIntro)}</p>` : ''}
                  <div id="wsr-prof-audio-status" class="wsr-sr-only" aria-live="polite"></div>
                </section>`
              : ''
          }

          <div class="wsr-prof-story">
            <p>${escapeHtml(d.p1 || '')}</p>
            <p>${escapeHtml(d.p2 || '')}</p>
          </div>

          ${
            d.legacy
              ? `<aside class="wsr-prof-legacy">
                  <strong>${legacyHeading}</strong>
                  <p>${escapeHtml(d.legacy)}</p>
                </aside>`
              : ''
          }

          <div class="wsr-prof-actions">
            ${
              allowCourseLink
                ? `<button type="button" class="wsr-action-btn primary" onclick="window.wsrExploreDossierUnit('${safeUnitAttr}');">
                    <span>Explore This Topic &rarr;</span>
                  </button>`
                : ''
            }
            <button type="button" class="wsr-action-btn" onclick="window.wsrCloseCallsignProfile();">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
              <span>Back to Rankings</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  `;

  dlg.removeAttribute('data-closing');
  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    dlg.setAttribute('open', 'true');
  }
}

/* ==========================================================================
   WINDOW INTERACTION HANDLERS
   ========================================================================== */

if (typeof window !== 'undefined') {
  window.renderSchoolRankingsPage = renderSchoolRankingsPage;
  window.openSchoolRankingsModal = openSchoolRankingsModal;
  window.closeSchoolRankingsModal = closeSchoolRankingsModal;

  window.wsrOpenFullPageFromModal = function () {
    closeSchoolRankingsModal();
    if (typeof window.switchView === 'function') {
      window.switchView('rankings');
    }
  };

  window.wsrRefreshLiveBoard = async function () {
    rankingsState.isRefreshing = true;
    rerenderActiveRankingsSurface();
    rankingsState.board = await fetchWholeSchoolRankings();
    rankingsState.isRefreshing = false;
    rerenderActiveRankingsSurface();
  };

  window.wsrOpenPassportEditor = function () {
    rankingsState.passportOpen = true;
    rerenderActiveRankingsSurface();
    setTimeout(() => {
      const box = document.getElementById('wsr-passport-box');
      if (box) {
        box.open = true;
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 30);
  };

  window.wsrJumpToMe = function () {
    // Ensure user's row is visible by resetting restrictive filters if needed
    const tryScroll = () => {
      const myRow = document.getElementById('wsr-my-row');
      if (myRow) {
        myRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return true;
      }
      return false;
    };
    if (!tryScroll()) {
      rankingsState.pillar = 'academic';
      rankingsState.yearFilter = 'ALL';
      rankingsState.houseFilter = 'ALL';
      rankingsState.searchQuery = '';
      rankingsState.sortBy = 'points';
      rankingsState.visibleLimit = 200;
      rerenderActiveRankingsSurface();
      setTimeout(tryScroll, 40);
    }
  };

  window._wsrTogglePassport = function (isOpen) {
    rankingsState.passportOpen = Boolean(isOpen);
  };

  window.wsrSetPassportMode = function (mode) {
    rankingsState.passportMode = mode === 'login' ? 'login' : 'new';
    rankingsState.passportOpen = true;
    rankingsState.statusMsg = null;
    if (rankingsState.passportMode === 'new') {
      rankingsState.loginPrefill = null;
    }
    rerenderActiveRankingsSurface();
  };

  window.wsrQuickLoginFromRow = function (callsign, yearGroup, house) {
    rankingsState.passportMode = 'login';
    rankingsState.passportOpen = true;
    rankingsState.loginPrefill = {
      callsign: callsign || '',
      yearGroup: yearGroup || 'Y10',
      house: house || 'victory',
    };
    rankingsState.statusMsg = {
      ok: true,
      text: `🔑 Selected ${callsign} (${yearGroup}) — enter your 4-digit PIN below and press Log In!`,
    };
    rerenderActiveRankingsSurface();
    setTimeout(() => {
      const box = document.getElementById('wsr-passport-box');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const pinInput = document.getElementById('wsr-inp-pin');
      if (pinInput) pinInput.focus();
    }, 40);
  };

  window.wsrOpenCallsignProfile = function (callsign) {
    openCallsignProfileDialog(callsign);
  };

  window.wsrCloseCallsignProfile = function () {
    const dlg = document.getElementById('wsr-profile-dialog');
    if (dlg) closeProfileTopLayer(dlg);
  };

  window._wsrPortraitFallback = function (imgEl, callsign) {
    const wrap = imgEl?.parentElement;
    if (!wrap) return;
    const d = getCallsignDossierSync(callsign) || { kind: 'person', kindLabel: 'Historical Figure', era: 'Archive Collection' };
    wrap.outerHTML = buildCallsignMedallionHtml(callsign, d);
  };

  function ensureBioAudioInstance(src) {
    if (!callsignBioAudioEl) {
      callsignBioAudioEl = new Audio();
      callsignBioAudioEl.preload = 'auto';
      callsignBioAudioEl.addEventListener('timeupdate', () => {
        const dur = callsignBioAudioEl.duration || 0;
        const cur = callsignBioAudioEl.currentTime || 0;
        const fill = document.getElementById('wsr-prof-audio-fill');
        const timer = document.getElementById('wsr-prof-audio-timer');
        if (fill && dur > 0) fill.style.width = `${Math.min(100, (cur / dur) * 100)}%`;
        if (timer) timer.textContent = dur > 0 ? `${formatAudioClock(cur)} / ${formatAudioClock(dur)}` : formatAudioClock(cur);
      });
      callsignBioAudioEl.addEventListener('loadedmetadata', () => {
        const timer = document.getElementById('wsr-prof-audio-timer');
        if (timer && Number.isFinite(callsignBioAudioEl.duration) && callsignBioAudioEl.duration > 0) {
          timer.textContent = `0:00 / ${formatAudioClock(callsignBioAudioEl.duration)}`;
        }
      });
      callsignBioAudioEl.addEventListener('ended', () => {
        stopCallsignBioAudio();
      });
      callsignBioAudioEl.addEventListener('error', () => {
        const status = document.getElementById('wsr-prof-audio-status');
        const card = document.getElementById('wsr-prof-audio-card');
        const btn = document.getElementById('wsr-prof-audio-btn');
        if (card) card.classList.remove('is-playing');
        if (btn) btn.innerHTML = '<i class="fa-solid fa-play" aria-hidden="true"></i><span>Listen &bull; Historian Intro</span>';
        if (status) status.textContent = 'Audio clip unavailable right now.';
      });
    }
    if (src && callsignBioAudioActiveSrc !== src) {
      callsignBioAudioEl.src = src;
      callsignBioAudioActiveSrc = src;
    }
    return callsignBioAudioEl;
  }

  window.wsrToggleCallsignAudio = function () {
    const dlg = document.getElementById('wsr-profile-dialog');
    const src = dlg?.dataset?.audioSrc || '';
    if (!src) return;
    stopPodiumAudioPlayback();
    const audio = ensureBioAudioInstance(src);
    const card = document.getElementById('wsr-prof-audio-card');
    const btn = document.getElementById('wsr-prof-audio-btn');
    const status = document.getElementById('wsr-prof-audio-status');

    if (!audio.paused) {
      audio.pause();
      if (card) card.classList.remove('is-playing');
      if (btn) btn.innerHTML = '<i class="fa-solid fa-play" aria-hidden="true"></i><span>Resume Intro</span>';
      if (status) status.textContent = 'Historian intro paused.';
    } else {
      audio.play().catch(() => {});
      if (card) card.classList.add('is-playing');
      if (btn) btn.innerHTML = '<i class="fa-solid fa-pause" aria-hidden="true"></i><span>Pause</span>';
      if (status) status.textContent = 'Playing Historian intro.';
    }
  };

  window.wsrReplayCallsignAudio = function () {
    const dlg = document.getElementById('wsr-profile-dialog');
    const src = dlg?.dataset?.audioSrc || '';
    if (!src) return;
    stopPodiumAudioPlayback();
    const audio = ensureBioAudioInstance(src);
    audio.currentTime = 0;
    const card = document.getElementById('wsr-prof-audio-card');
    const btn = document.getElementById('wsr-prof-audio-btn');
    if (card) card.classList.add('is-playing');
    if (btn) btn.innerHTML = '<i class="fa-solid fa-pause" aria-hidden="true"></i><span>Pause</span>';
    audio.play().catch(() => {});
  };

  window.wsrSeekCallsignAudio = function (ev) {
    const track = ev?.currentTarget;
    if (!track || !callsignBioAudioEl || !Number.isFinite(callsignBioAudioEl.duration) || callsignBioAudioEl.duration <= 0) {
      return;
    }
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
    callsignBioAudioEl.currentTime = ratio * callsignBioAudioEl.duration;
  };

  window.wsrExploreDossierUnit = function (unitId) {
    const dlg = document.getElementById('wsr-profile-dialog');
    stopCallsignBioAudio();
    if (dlg && dlg.open && typeof dlg.close === 'function') dlg.close();
    closeSchoolRankingsModal();
    if (unitId && typeof window.switchView === 'function') {
      window.switchView('lessons', unitId);
    }
  };

  window.wsrTogglePodiumTranscript = function () {
    rankingsState.transcriptOpen = !rankingsState.transcriptOpen;
    rerenderResultsOnly();
  };

  window.wsrTogglePodiumAudio = function () {
    const board = rankingsState.board || readLocalSchoolBoard();
    const pa = board?.podiumAudio;
    const src =
      (typeof window !== 'undefined' && window.__LOCAL_PODIUM_AUDIO_URL__) ||
      (pa?.hasAudio && pa?.id
        ? getScopedChessEndpoint('/api/chess_sync', `action=school_podium_audio&id=${encodeURIComponent(pa.id)}`)
        : '');
    if (!src) return;

    if (!podiumAudioEl) {
      podiumAudioEl = new Audio();
      podiumAudioEl.preload = 'auto';
      podiumAudioEl.addEventListener('timeupdate', () => {
        const dur = podiumAudioEl.duration || 0;
        const cur = podiumAudioEl.currentTime || 0;
        const fill = document.getElementById('wsr-audio-fill');
        const timer = document.getElementById('wsr-audio-timer');
        if (fill && dur > 0) fill.style.width = `${Math.min(100, (cur / dur) * 100)}%`;
        if (timer) timer.textContent = dur > 0 ? `${formatAudioClock(cur)} / ${formatAudioClock(dur)}` : formatAudioClock(cur);
      });
      podiumAudioEl.addEventListener('ended', () => {
        stopPodiumAudioPlayback();
      });
    }

    if (podiumAudioEl.dataset.src !== src) {
      podiumAudioEl.src = src;
      podiumAudioEl.dataset.src = src;
    }

    const bar = document.getElementById('wsr-podium-audio-bar');
    const btn = document.getElementById('wsr-audio-play-btn');

    if (!podiumAudioEl.paused) {
      podiumAudioEl.pause();
      rankingsState.audioPlaying = false;
      if (bar) bar.classList.remove('is-playing');
      if (btn) btn.textContent = 'Resume';
    } else {
      stopCallsignBioAudio();
      podiumAudioEl.play().catch(() => {});
      rankingsState.audioPlaying = true;
      if (bar) bar.classList.add('is-playing');
      if (btn) btn.textContent = 'Pause';
    }
  };

  window.wsrRollRandomCallsign = function (targetSelectId = 'wsr-inp-callsign') {
    const sel = document.getElementById(targetSelectId);
    if (!sel) return;
    const { free } = getSelectableCallsigns('', '', { mode: 'new' });
    const pool = free.length > 0 ? free : MASTER_HISTORICAL_CALLSIGNS;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    sel.innerHTML = renderCallsignSelectOptionsHTML(pick, '', '', { mode: 'new' });
    sel.value = pick;
    const hint = document.getElementById('wsr-callsign-taken-hint');
    if (hint) hint.style.display = 'none';
    if (targetSelectId === 'wsr-inp-callsign') updateSignupTeaserDom(pick);
  };

  window.wsrHandleCallsignChange = function (selectedVal) {
    updateSignupTeaserDom(selectedVal);
    if (rankingsState.passportMode !== 'login' || !selectedVal) return;
    const claimedMap = getClaimedCallsignsMap();
    const info = claimedMap.get(String(selectedVal).trim().toLowerCase());
    if (!info) return;
    const yearEl = document.getElementById('wsr-inp-year');
    if (yearEl && info.yearGroup) {
      const hasOption = Array.from(yearEl.options).some((opt) => opt.value === info.yearGroup);
      if (hasOption) yearEl.value = info.yearGroup;
    }
    const houseEl = document.getElementById('wsr-inp-house');
    if (houseEl && info.house && SIEGE_HOUSES[info.house]) {
      houseEl.value = info.house;
    }
  };

  window.wsrFilterCallsignSelect = function (query, targetSelectId = 'wsr-inp-callsign') {
    const sel = document.getElementById(targetSelectId);
    if (!sel) return;
    const cur = sel.value || '';
    const mode =
      targetSelectId === 'wsr-inp-callsign' && rankingsState.passportMode === 'login' ? 'login' : 'new';
    sel.innerHTML = renderCallsignSelectOptionsHTML(cur, query, '', { mode });
    const q = String(query || '').trim().toLowerCase();
    const { claimed, reserved, free, claimedMap } = getSelectableCallsigns(cur, '', { mode });

    if (q) {
      if (mode === 'login') {
        const firstClaimed = claimed.find((c) => c.callsign.toLowerCase().includes(q));
        if (firstClaimed) {
          sel.value = firstClaimed.callsign;
          window.wsrHandleCallsignChange(firstClaimed.callsign);
        }
      } else {
        const firstMatch = [...reserved, ...free].find((cs) => cs.toLowerCase().includes(q));
        if (firstMatch) sel.value = firstMatch;
      }
    }
    if (targetSelectId === 'wsr-inp-callsign') {
      updateSignupTeaserDom(sel.value || '');
    }

    // If a New Player searches for an already-taken Callsign, tell them clearly instead of showing a blank dead end!
    const hint = targetSelectId === 'wsr-inp-callsign' ? document.getElementById('wsr-callsign-taken-hint') : null;
    if (hint) {
      if (mode === 'new' && q.length >= 2) {
        const takenMatches = Array.from(claimedMap.values()).filter(
          (c) => c.pinLocked && c.callsign.toLowerCase().includes(q),
        );
        if (takenMatches.length > 0) {
          const preview = takenMatches
            .slice(0, 3)
            .map((c) => `<strong>${escapeHtml(c.callsign)}</strong>${c.yearGroup ? ` (${escapeHtml(c.yearGroup)})` : ''}`)
            .join(', ');
          const extra = takenMatches.length > 3 ? ` + ${takenMatches.length - 3} more` : '';
          hint.innerHTML = `🔒 Already taken and hidden from New Player list: ${preview}${extra}. Pick another Callsign — or <button type="button" onclick="window.wsrSetPassportMode('login');" style="border:none;background:none;color:#38bdf8;font-weight:800;text-decoration:underline;cursor:pointer;padding:0;font-size:inherit;">switch to Returning Player (Log In)</button> if that's yours!`;
          hint.style.display = 'block';
        } else {
          hint.style.display = 'none';
        }
      } else {
        hint.style.display = 'none';
      }
    }
  };

  window.wsrSetPillar = function (pillar, { focusTab = false } = {}) {
    rankingsState.pillar = PILLAR_META[pillar] ? pillar : 'academic';
    rankingsState.sortBy = 'points';
    rankingsState.visibleLimit = 50;
    rerenderActiveRankingsSurface();
    setTimeout(() => {
      const tab = document.getElementById(`wsr-tab-${rankingsState.pillar}`);
      if (tab) {
        if (focusTab) tab.focus();
        if (typeof tab.scrollIntoView === 'function') {
          tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      }
    }, 10);
  };

  window.wsrHandleTabKeydown = function (e) {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(e.key)) return;
    const tablist = document.getElementById('wsr-category-tablist');
    if (!tablist) return;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    if (tabs.length === 0) return;
    const curIdx = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    let nextIdx = curIdx >= 0 ? curIdx : 0;
    if (e.key === 'ArrowRight') nextIdx = (nextIdx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (nextIdx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    e.preventDefault();
    const nextId = tabs[nextIdx]?.id?.replace(/^wsr-tab-/, '');
    if (nextId) window.wsrSetPillar(nextId, { focusTab: true });
  };

  // Backwards-compatible alias for any external caller
  window.wsrSetView = function (pillar, timeframe) {
    if (pillar === 'academic' && timeframe === 'weekly') {
      window.wsrSetPillar('weekly');
    } else {
      window.wsrSetPillar(pillar || 'academic');
    }
  };

  window.wsrSetYear = function (yg) {
    rankingsState.yearFilter = yg || 'ALL';
    rankingsState.visibleLimit = 50;
    rerenderActiveRankingsSurface();
  };

  window.wsrSetHouse = function (houseId) {
    rankingsState.houseFilter = houseId && SIEGE_HOUSES[houseId] ? houseId : 'ALL';
    rankingsState.visibleLimit = 50;
    rerenderActiveRankingsSurface();
  };

  window.wsrToggleHouse = function (houseId) {
    if (rankingsState.houseFilter === houseId) {
      rankingsState.houseFilter = 'ALL';
    } else if (SIEGE_HOUSES[houseId]) {
      rankingsState.houseFilter = houseId;
    }
    rankingsState.visibleLimit = 50;
    rerenderActiveRankingsSurface();
  };

  window.wsrSetSearch = function (query) {
    rankingsState.searchQuery = String(query || '');
    rankingsState.visibleLimit = 50;
    rerenderResultsOnly();
  };

  window.wsrSetSort = function (sortBy) {
    rankingsState.sortBy = sortBy || 'points';
    rerenderResultsOnly();
  };

  window.wsrOpenCoursePicker = function () {
    if (document.getElementById('wsr-modal-backdrop') && typeof window.closeSchoolRankingsModal === 'function') {
      window.closeSchoolRankingsModal();
    }
    if (typeof window.hhOpenPinUnitsModal === 'function') {
      window.hhOpenPinUnitsModal({ onCompleteAction: 'dashboard' });
    } else if (typeof window.switchView === 'function') {
      window.switchView('dashboard');
    }
  };

  window.wsrClearFilters = function () {
    rankingsState.yearFilter = 'ALL';
    rankingsState.houseFilter = 'ALL';
    rankingsState.searchQuery = '';
    rankingsState.sortBy = 'points';
    rankingsState.visibleLimit = 50;
    rerenderActiveRankingsSurface();
  };

  window.wsrShowMoreRows = function () {
    rankingsState.visibleLimit += 50;
    rerenderResultsOnly();
  };

  window.wsrSaveAndLockPassport = async function () {
    const callsign = document.getElementById('wsr-inp-callsign')?.value || '';
    const yearGroup = document.getElementById('wsr-inp-year')?.value || 'Y10';
    let house = document.getElementById('wsr-inp-house')?.value || 'victory';
    const claimPin = (document.getElementById('wsr-inp-pin')?.value || '').replace(/\D/g, '');
    const wasLoginMode = rankingsState.passportMode === 'login';

    // In Returning Player login mode, automatically inherit their existing House from the board if present
    if (wasLoginMode && rankingsState.board && Array.isArray(rankingsState.board.entries)) {
      const existing = rankingsState.board.entries.find(
        (e) => e && e.callsign && e.callsign.toLowerCase() === callsign.toLowerCase() && e.yearGroup === yearGroup,
      );
      if (existing && existing.house && SIEGE_HOUSES[existing.house]) {
        house = existing.house;
      }
    }

    const btn = document.getElementById('wsr-btn-lock');
    if (btn) {
      btn.disabled = true;
      btn.textContent = wasLoginMode ? 'Logging in…' : 'Locking…';
    }

    const res = await claimPupilPassportOnCloud(
      { callsign, yearGroup, house, claimPin },
      { mode: wasLoginMode ? 'login' : 'new' },
    );
    if (res.ok) {
      const finalYear = res.passport?.yearGroup || yearGroup;
      rankingsState.loginPrefill = null;
      rankingsState.board = res.board || rankingsState.board;
      if (typeof window.hhFlushPendingStudyXp === 'function') {
        await window.hhFlushPendingStudyXp();
        rankingsState.board = await fetchWholeSchoolRankings();
      }
      const bonusNote = res.welcomePts > 0 ? ` (+${res.welcomePts} Welcome Pts added!)` : '';
      rankingsState.statusMsg = {
        ok: true,
        text: wasLoginMode
          ? `✅ Logged in as ${callsign} (${finalYear})${bonusNote}! Your points & handle are now live on this device.`
          : `✅ Saved & PIN-Locked${bonusNote}! Remember your 4-digit PIN (${claimPin}) — your Browsing, Quizzes, Arcade, Blitz, Siege & Chess scores now bank automatically.`,
      };
    } else {
      if (res.board) rankingsState.board = res.board;
      rankingsState.statusMsg = { ok: false, text: `⚠️ ${res.error}` };
    }
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffToggleChessWindow = async function (minutes = 10) {
    const res = await runStaffModerationAction('school_chess_window', { minutes });
    rankingsState.statusMsg = res.ok
      ? {
          ok: true,
          text:
            minutes > 0
              ? `🟢 Chess Club Claim Window opened for ${minutes} minutes! Club members can lock their Callsigns now.`
              : '🔒 Chess Club Claim Window closed.',
        }
      : { ok: false, text: `⚠️ ${res.error}` };
    if (res.board) rankingsState.board = res.board;
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffResetPin = async function (entryId) {
    if (!confirm('Unlock this pupil PIN so the real owner can set a fresh 4-digit PIN on their next visit?')) return;
    const res = await runStaffModerationAction('school_reset_pin', { entryId });
    rankingsState.statusMsg = res.ok
      ? { ok: true, text: '🔓 PIN unlocked — the pupil can now claim a new 4-digit PIN!' }
      : { ok: false, text: `⚠️ ${res.error}` };
    if (res.board) rankingsState.board = res.board;
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffDeleteEntry = async function (entryId) {
    if (!confirm('Remove this entry from the Whole-School Rankings?')) return;
    const res = await runStaffModerationAction('school_delete_entry', { entryId });
    if (res.board) rankingsState.board = res.board;
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffRefreshPodiumAudio = async function () {
    const res = await runStaffModerationAction('school_refresh_podium_audio');
    rankingsState.statusMsg = res.ok
      ? { ok: true, text: 'Top-Three Historical Audio refreshed from live standings.' }
      : { ok: false, text: `Warning: ${res.error}` };
    if (res.board) rankingsState.board = res.board;
    stopPodiumAudioPlayback();
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffNewTermReset = async function () {
    if (
      !confirm(
        'Start a fresh Term Race? This resets Season & House Cup points to 0 for the new Chocolate Bar race while keeping every pupil Callsign, Year Group, and 4-digit PIN intact.',
      )
    ) {
      return;
    }
    const res = await runStaffModerationAction('school_new_term');
    rankingsState.statusMsg = res.ok
      ? { ok: true, text: '🍫 New Term started! Points reset to 0; all Callsigns & 4-digit PINs preserved.' }
      : { ok: false, text: `⚠️ ${res.error}` };
    if (res.board) rankingsState.board = res.board;
    rerenderActiveRankingsSurface();
  };

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.getElementById('wsr-modal-backdrop')) {
      window.closeSchoolRankingsModal();
    }
  });
}
