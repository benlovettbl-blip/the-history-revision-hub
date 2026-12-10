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
import {
  MASTER_HISTORICAL_CALLSIGNS,
  getCallsignsForUnit,
  getPrioritizedCallsigns,
} from '../data/historical_callsigns.js';
import { getCallsignCourseFilterConfig } from './school_config.js';
import { getAssetUrl, resolveAudioUrl } from './assets.js';
import {
  getScopedChessEndpoint,
  getStaffSyncAuthHeader,
  hasVerifiedStaffSession,
  verifyStaffPasskeyAsync,
  clearStaffSyncAuthDigest,
} from './staff_auth.js';
import { SIEGE_HOUSES, checkSafeThreeInitials } from '../arcade/games/siege_leaderboard.js';
import { ALL_PILOT_UNIT_IDS } from '../data/unit_relics.js';
import {
  countUnitExhibitsInIds,
  getAllSyncedRelicIds,
  getUnitCabinetProgress,
  mergeCloudRelicIds,
  openMuseumCabinetModal,
} from './museum_archive.js';

const PASSPORT_STORAGE_KEY = 'hh_pupil_passport_v1';
const LEGACY_SIEGE_PROFILE_KEY = 'hh_siege_pupil_profile_v2';
const LOCAL_SCHOOL_BOARD_KEY = 'hh_school_rankings_v1';

// Scheduled automatic points freeze: midnight UK (GMT / UTC+0) at the end of 10 Dec 2026
export const DEFAULT_POINTS_FREEZE_AT_MS = Date.parse('2026-12-11T00:00:00Z');

export function resolveClientPointsFreezeState(board) {
  const mode = String(board?.pointsFreezeMode || 'scheduled').trim().toLowerCase();
  const freezeAt =
    Number(board?.pointsFreezeAt) > 0
      ? Number(board.pointsFreezeAt)
      : DEFAULT_POINTS_FREEZE_AT_MS;
  if (mode === 'frozen' || board?.pointsFrozen === true) {
    return { isFrozen: true, freezeAt, mode: mode === 'scheduled' ? 'scheduled' : 'frozen' };
  }
  if (mode === 'open') {
    return { isFrozen: false, freezeAt: 0, mode: 'open' };
  }
  return {
    isFrozen: Date.now() >= freezeAt,
    freezeAt,
    mode: 'scheduled',
  };
}

export function isPointsCurrentlyFrozen(board = null) {
  return resolveClientPointsFreezeState(board || rankingsState?.board || readLocalSchoolBoard()).isFrozen;
}

export const WHOLE_SCHOOL_YEAR_GROUPS = ['Y11', 'Y10', 'Y9', 'Y8', 'Y7', 'Y6'];
export const KS2_PRIMARY_YEAR_GROUPS = ['Y6', 'Y5', 'Y4', 'Y3'];
export const ALL_VALID_YEAR_GROUPS = ['Y3', 'Y4', 'Y5', 'Y6', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11'];

const FOUNDING_RESERVED_CHESS_LOWER = new Set([
  'the ramc field medic',
  'the shuttle diplomat',
  'the tudor spymaster',
  'the thomas splint',
  'the white rose',
  'the armada fireship',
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
  const courseFilter = getCallsignCourseFilterConfig();
  const { recommended, wider, ordered } = getPrioritizedCallsigns({
    unitId: activeUnitId,
    schoolCourseIds: courseFilter.courseIds,
    courseMatchedEnabled: courseFilter.enabled,
  });
  const recommendedSet = new Set(recommended.map((c) => c.toLowerCase()));
  const reservedSet = getReservedChessLowerSet();
  const claimedMap = getClaimedCallsignsMap();
  const windowOpen = isChessClaimWindowCurrentlyOpen();
  const selLower = String(selectedCallsign || '').trim().toLowerCase();
  const mySavedLower = String(loadUnifiedPupilPassport()?.callsign || '').trim().toLowerCase();

  // Returning Player mode: list claimed handles on the board first so pupils find themselves immediately
  // (Never removes or restricts any pupil who has already claimed a callsign.)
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
    const freeAll = ordered.filter((cs) => !seen.has(cs.toLowerCase()));
    return {
      mode: 'login',
      windowOpen,
      claimed: claimedList,
      reserved: [],
      free: freeAll,
      recommendedFree: freeAll.filter((cs) => recommendedSet.has(cs.toLowerCase())),
      widerFree: freeAll.filter((cs) => !recommendedSet.has(cs.toLowerCase())),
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
    const freeAll = ordered.filter((cs) => {
      const l = cs.toLowerCase();
      return !reservedSet.has(l) && !isTakenByOther(l);
    });
    const recommendedFree = freeAll.filter((cs) => recommendedSet.has(cs.toLowerCase()));
    const widerFree = freeAll.filter((cs) => !recommendedSet.has(cs.toLowerCase()));
    const visibleFree = recommendedFree.length > 0 ? recommendedFree : freeAll;
    return {
      mode: 'new',
      windowOpen: true,
      claimed: [],
      reserved: ordered.filter((cs) => {
        const l = cs.toLowerCase();
        return reservedSet.has(l) && !isTakenByOther(l);
      }),
      free: visibleFree,
      recommendedFree,
      widerFree,
      takenCount,
      claimedMap,
    };
  }

  const freeAll = ordered.filter((cs) => {
    const l = cs.toLowerCase();
    if (isTakenByOther(l)) return false;
    return !reservedSet.has(l) || (l === mySavedLower && l === selLower);
  });
  const recommendedFree = freeAll.filter((cs) => recommendedSet.has(cs.toLowerCase()));
  const widerFree = freeAll.filter((cs) => !recommendedSet.has(cs.toLowerCase()));
  const ownSavedExtra =
    recommendedFree.length > 0 && mySavedLower && mySavedLower === selLower
      ? widerFree.filter((cs) => cs.toLowerCase() === mySavedLower)
      : [];
  const visibleFree =
    recommendedFree.length > 0 ? [...ownSavedExtra, ...recommendedFree] : freeAll;

  return {
    mode: 'new',
    windowOpen: false,
    claimed: [],
    reserved: [],
    free: visibleFree,
    recommendedFree,
    widerFree,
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

    const rawCs = String(src.callsign || '').trim();
    const isPurged = rawCs.toLowerCase() === 'sophie scholl';
    const callsign = !isPurged && MASTER_HISTORICAL_CALLSIGNS.includes(rawCs) ? rawCs : '';
    const legacyCallsign = !isPurged && !callsign && rawCs ? rawCs : '';
    const house = SIEGE_HOUSES[src.house] ? src.house : 'victory';
    const yearGroup = ALL_VALID_YEAR_GROUPS.includes(src.yearGroup) ? src.yearGroup : defaultYear;
    const claimPin = /^\d{4}$/.test(String(src.claimPin || '')) ? String(src.claimPin) : generateFourDigitPin();
    const stealth = Boolean(src.stealth);

    return {
      callsign,
      legacyCallsign,
      yearGroup,
      house,
      claimPin,
      stealth,
    };
  } catch (_) {
    return {
      callsign: '',
      legacyCallsign: '',
      yearGroup: defaultYear,
      house: 'victory',
      claimPin: generateFourDigitPin(),
      stealth: false,
    };
  }
}

export function getEffectiveBankingCallsign(passport) {
  if (!passport) return '';
  return String(passport.callsign || passport.legacyCallsign || '').trim();
}

export function saveUnifiedPupilPassport(passport) {
  const clean = {
    callsign: MASTER_HISTORICAL_CALLSIGNS.includes(passport?.callsign) ? passport.callsign : '',
    yearGroup: ALL_VALID_YEAR_GROUPS.includes(passport?.yearGroup) ? passport.yearGroup : 'Y10',
    house: SIEGE_HOUSES[passport?.house] ? passport.house : 'victory',
    claimPin: /^\d{4}$/.test(String(passport?.claimPin || ''))
      ? String(passport.claimPin)
      : generateFourDigitPin(),
    stealth: Boolean(passport?.stealth),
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
    // Cross-device Museum Archive sync for the signed-in scholar
    const passport = loadUnifiedPupilPassport();
    const myCs = String(passport?.callsign || passport?.legacyCallsign || '').trim().toLowerCase();
    if (myCs && Array.isArray(board?.entries)) {
      const myEntry = board.entries.find(
        (e) => e && e.callsign && String(e.callsign).trim().toLowerCase() === myCs,
      );
      if (myEntry && Array.isArray(myEntry.relicIds) && myEntry.relicIds.length > 0) {
        mergeCloudRelicIds(myEntry.relicIds);
      }
    }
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
  source = 'blitz', // 'blitz' | 'siege' | 'quiz' | 'study' | 'reading' | 'passport'
  grantedPts = 0,
  grantedHousePts = 0,
  lessonsIncrement = 0,
  quizzesIncrement = 0,
  storiesIncrement = 0,
  stealth = undefined,
  maxCombo = 0,
  wave = 0,
  relicIds = null,
  relicsCount = 0,
}) {
  if (source !== 'passport' && isPointsCurrentlyFrozen()) {
    return readLocalSchoolBoard();
  }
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
    const nextReading = (Number(prev.readingPts) || 0) + (source === 'reading' ? grantedPts : 0);
    entries[idx] = {
      ...prev,
      callsign: callsign || prev.callsign || '',
      initials: initials || prev.initials || '',
      house,
      yearGroup,
      seasonPts: nextBlitz + nextSiege + nextQuiz + nextStudy + nextReading, // Pure Academic Revision (excludes Chess XP)
      weeklyPts: (Number(prev.weeklyPts) || 0) + grantedPts,
      bankedYearPts: Number(prev.bankedYearPts) || 0,
      bankedCareerPts: Number(prev.bankedCareerPts) || 0,
      halfTermWins: Number(prev.halfTermWins) || 0,
      yearGroupWins: Number(prev.yearGroupWins) || 0,
      lastActiveAt: grantedPts > 0 ? Date.now() : Number(prev.lastActiveAt) || 0,
      blitzPts: nextBlitz,
      siegePts: nextSiege,
      quizPts: nextQuiz,
      quizzesCompleted: (Number(prev.quizzesCompleted) || 0) + quizzesIncrement,
      studyPts: nextStudy,
      lessonsRead: (Number(prev.lessonsRead) || 0) + lessonsIncrement,
      readingPts: nextReading,
      storiesCompleted: (Number(prev.storiesCompleted) || 0) + storiesIncrement,
      stealth: typeof stealth === 'boolean' ? stealth : Boolean(prev.stealth),
      maxCombo: Math.max(Number(prev.maxCombo) || 0, maxCombo),
      bestWave: Math.max(Number(prev.bestWave) || 0, wave),
      relicIds: Array.from(
        new Set([
          ...(Array.isArray(prev.relicIds) ? prev.relicIds : []),
          ...(Array.isArray(relicIds) ? relicIds : []),
        ]),
      ).slice(0, 80),
      relicsCount: Math.max(
        Number(prev.relicsCount) || 0,
        Number(relicsCount) || 0,
        Array.isArray(relicIds) ? relicIds.length : 0,
      ),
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
      bankedYearPts: 0,
      bankedCareerPts: 0,
      halfTermWins: 0,
      yearGroupWins: 0,
      lastActiveAt: grantedPts > 0 ? Date.now() : 0,
      blitzPts: source === 'blitz' ? grantedPts : 0,
      siegePts: source === 'siege' ? grantedPts : 0,
      quizPts: source === 'quiz' ? grantedPts : 0,
      quizzesCompleted: quizzesIncrement,
      studyPts: source === 'study' ? grantedPts : 0,
      lessonsRead: lessonsIncrement,
      readingPts: source === 'reading' ? grantedPts : 0,
      storiesCompleted: storiesIncrement,
      stealth: Boolean(stealth),
      chessPts: 0,
      maxCombo,
      bestWave: wave,
      relicIds: Array.isArray(relicIds) ? relicIds.slice(0, 80) : [],
      relicsCount: Math.max(Number(relicsCount) || 0, Array.isArray(relicIds) ? relicIds.length : 0),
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

export async function claimPupilPassportOnCloud(
  passport,
  { mode = 'new', allowFreshDuplicate = false } = {},
) {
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
      stealth: mode === 'login' ? Boolean(existing?.stealth) : Boolean(passport?.stealth),
    });
    const welcomePts = !existing ? 10 : 0;
    const localRelicIds = getAllSyncedRelicIds();
    const localBoard = upsertLocalSchoolMirror({
      callsign: saved.callsign,
      yearGroup: saved.yearGroup,
      house: saved.house,
      source: welcomePts > 0 ? 'study' : 'passport',
      grantedPts: welcomePts,
      stealth: saved.stealth,
      relicIds: localRelicIds,
      relicsCount: localRelicIds.length,
    });
    return { ok: true, welcomePts, board: localBoard, passport: saved };
  }

  try {
    const localRelicIds = getAllSyncedRelicIds();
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
        relicIds: localRelicIds,
        ...(allowFreshDuplicate ? { allowFreshDuplicate: true } : {}),
        ...(mode === 'new' && typeof passport?.stealth === 'boolean' ? { stealth: passport.stealth } : {}),
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      // Refresh live board so any newly-taken Callsign disappears immediately from the New Player dropdown
      const refreshedBoard = await fetchWholeSchoolRankings().catch(() => null);
      if (data?.legacyMatchFound && data?.matchedLegacyCallsign) {
        return {
          ok: false,
          legacyMatchFound: true,
          matchedLegacyCallsign: String(data.matchedLegacyCallsign),
          matchedSeasonPts: Number(data.matchedSeasonPts) || 0,
          matchedChessPts: Number(data.matchedChessPts) || 0,
          board: refreshedBoard,
          error: String(data.error || 'We found your previous handle with saved points!'),
        };
      }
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
      stealth: Boolean(matchedEntry?.stealth),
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

export async function togglePupilStealthOnCloud(passport, nextStealth) {
  const cleanCallsign = MASTER_HISTORICAL_CALLSIGNS.includes(passport?.callsign) ? passport.callsign : '';
  const cleanPin = String(passport?.claimPin || '').replace(/\D/g, '');
  const desired = Boolean(nextStealth);
  if (!cleanCallsign || !/^\d{4}$/.test(cleanPin)) {
    return { ok: false, error: 'Claim or log into your Callsign with a 4-digit PIN first.' };
  }

  if (isLocalDevWithoutFunctions()) {
    if (source !== 'passport' && isPointsCurrentlyFrozen()) {
    return readLocalSchoolBoard();
  }
  const board = readLocalSchoolBoard();
    const entries = Array.isArray(board.entries) ? [...board.entries] : [];
    const idx = entries.findIndex((e) => e && e.callsign && e.callsign.toLowerCase() === cleanCallsign.toLowerCase());
    if (idx >= 0) {
      entries[idx] = { ...entries[idx], stealth: desired, updatedAt: Date.now() };
      board.entries = entries;
      board.updatedAt = Date.now();
      writeLocalSchoolBoard(board);
    }
    const saved = saveUnifiedPupilPassport({ ...passport, stealth: desired });
    return { ok: true, stealth: desired, board, passport: saved };
  }

  try {
    const res = await fetch(getScopedChessEndpoint('/api/chess_sync', 'action=passport_stealth'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'passport_stealth',
        callsign: cleanCallsign,
        claimPin: cleanPin,
        stealth: desired,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Could not update Stealth Mode right now.' };
    }
    if (Array.isArray(data.entries)) {
      writeLocalSchoolBoard(data);
    }
    const saved = saveUnifiedPupilPassport({ ...passport, stealth: Boolean(data.stealth) });
    return { ok: true, stealth: Boolean(data.stealth), board: data, passport: saved };
  } catch (_) {
    return { ok: false, error: 'Could not reach the Rankings server to update Stealth Mode.' };
  }
}

export async function migratePupilPassportOnCloud({ oldCallsign = '', newCallsign = '', claimPin = '', isKs2 = false } = {}) {
  const prevName = String(oldCallsign || '').trim();
  const cleanNew = MASTER_HISTORICAL_CALLSIGNS.includes(newCallsign) ? newCallsign : '';
  const cleanPin = String(claimPin || '').replace(/\D/g, '');
  const currentPassport = loadUnifiedPupilPassport(isKs2);

  if (!prevName) {
    return { ok: false, error: 'Missing your previous Callsign handle.' };
  }
  if (!cleanNew) {
    return { ok: false, error: 'Please choose a new Historical Role, Artefact, or Place from the list.' };
  }
  if (!/^\d{4}$/.test(cleanPin)) {
    return { ok: false, error: 'Enter your 4-digit Claim PIN to confirm the swap.' };
  }

  if (isLocalDevWithoutFunctions()) {
    if (source !== 'passport' && isPointsCurrentlyFrozen()) {
    return readLocalSchoolBoard();
  }
  const board = readLocalSchoolBoard();
    const entries = Array.isArray(board.entries) ? [...board.entries] : [];
    const oldLower = prevName.toLowerCase();
    const newLower = cleanNew.toLowerCase();
    const idx = entries.findIndex((e) => e && e.callsign && e.callsign.toLowerCase() === oldLower);
    const conflict = entries.find((e, i) => i !== idx && e && e.callsign && e.callsign.toLowerCase() === newLower && e.pinLocked);
    if (conflict) {
      return { ok: false, alreadyTaken: true, error: `"${cleanNew}" is already taken! Please choose another title.` };
    }
    let nextYear = currentPassport.yearGroup;
    let nextHouse = currentPassport.house;
    let nextStealth = currentPassport.stealth;
    if (idx >= 0) {
      const prev = entries[idx];
      nextYear = prev.yearGroup || nextYear;
      nextHouse = prev.house || nextHouse;
      nextStealth = Boolean(prev.stealth);
      entries[idx] = {
        ...prev,
        callsign: cleanNew,
        slotKey: `cs:${newLower}::${nextYear}`,
        pinLocked: true,
        updatedAt: Date.now(),
      };
      board.entries = entries;
      board.updatedAt = Date.now();
      writeLocalSchoolBoard(board);
    }
    const saved = saveUnifiedPupilPassport({
      callsign: cleanNew,
      yearGroup: nextYear,
      house: nextHouse,
      claimPin: cleanPin,
      stealth: nextStealth,
    });
    return { ok: true, migratedFrom: prevName, migratedTo: cleanNew, board, passport: saved };
  }

  try {
    const res = await fetch(getScopedChessEndpoint('/api/chess_sync', 'action=passport_migrate'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'passport_migrate',
        oldCallsign: prevName,
        newCallsign: cleanNew,
        claimPin: cleanPin,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      const refreshedBoard = await fetchWholeSchoolRankings().catch(() => null);
      return {
        ok: false,
        alreadyTaken: Boolean(data?.alreadyTaken),
        notFound: Boolean(data?.notFound),
        board: refreshedBoard,
        error: data?.error || 'Could not swap your Callsign right now. Please try again.',
      };
    }
    if (Array.isArray(data.entries)) {
      writeLocalSchoolBoard(data);
    }
    const matched = Array.isArray(data.entries)
      ? data.entries.find((e) => e && e.callsign && e.callsign.toLowerCase() === cleanNew.toLowerCase())
      : null;
    const saved = saveUnifiedPupilPassport({
      callsign: cleanNew,
      yearGroup: matched?.yearGroup || data?.passport?.yearGroup || currentPassport.yearGroup,
      house: matched?.house || data?.passport?.house || currentPassport.house,
      claimPin: cleanPin,
      stealth: Boolean(matched ? matched.stealth : data?.passport?.stealth),
    });
    return { ok: true, migratedFrom: prevName, migratedTo: cleanNew, board: data, passport: saved };
  } catch (_) {
    return {
      ok: false,
      error: 'Could not reach the live Rankings server to swap your Callsign. Please check your connection and try again.',
    };
  }
}

async function runStaffModerationAction(action, payload = {}) {
  const authHeader = getStaffSyncAuthHeader();
  if (!authHeader) {
    return { ok: false, error: 'Unlock Staff Tools with your teacher passkey first.' };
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
    if (res.status === 401 || res.status === 403) {
      clearStaffSyncAuthDigest();
      rankingsState.staffToolsOpen = false;
      return { ok: false, error: 'Teacher passkey rejected or expired. Please unlock Staff Tools again.' };
    }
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
    unitLabel: 'Half-Term Pts',
    description:
      'Live Half-Term points across Quizzing & Flashcards, Literary Companion Read-Alouds (+25/story), Arcade Games, Rapid Blitz & Siege Defense, plus Daily Login (+5). Resets every half-term while your cumulative Year Total stays banked beneath your score.',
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
      'Auto-banked points from Quizzes, Flashcards, Gap Fills & Do Now Recall (300 pts/day full XP + +10 XP Repetition Bonus per extra round), Literary Companion Read-Alouds (+25/story) & Arcade games (120 pts/day).',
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

const PUBLIC_TOP_LIMIT = 10;
const SCHOOL_MILESTONE_LADDER = [1000, 2500, 4000, 6000, 10000, 15000, 20000, 30000, 50000, 75000, 100000];

let rankingsState = {
  board: null,
  pillar: 'academic', // 'academic' | 'weekly' | 'blitz' | 'study' | 'siege' | 'chess' | 'alumni'
  yearFilter: 'ALL',
  houseFilter: 'ALL', // 'ALL' | 'victory' | 'invincible' | 'warrior' | 'dreadnought'
  searchQuery: '',
  sortBy: 'points', // 'points' | 'weekly' | 'lessons' | 'combo' | 'wave'
  activityFilter: 'ALL', // Staff-only: 'ALL' | 'active' | 'inactive'
  visibleLimit: 50,
  passportOpen: false,
  passportMode: 'new', // 'new' | 'login'
  loginPrefill: null, // { callsign, yearGroup, house }
  pendingLegacyMatch: null, // { oldCallsign, newCallsign, seasonPts, chessPts, yearGroup, house, claimPin, stealth }
  statusMsg: null, // { ok, text }
  isRefreshing: false,
  transcriptOpen: false,
  audioPlaying: false,
  staffPreviewPupilView: false,
  staffToolsOpen: false,
  celebrationFired: false,
};

function isStaffActive() {
  // Security: Rankings moderation, Stealth unmasking, and Half-Term Reset are STRICTLY
  // locked behind a server-verified Teacher Passkey session in sessionStorage — NEVER
  // unlocked automatically on desktop/Chromebook screens.
  return hasVerifiedStaffSession();
}

function canShowStaffUnlockTrigger() {
  return (
    typeof window !== 'undefined' &&
    window.innerWidth >= 933 &&
    Boolean(document.body?.classList.contains('staff-mode-active'))
  );
}

function isFullStaffBoardVisible(staffOn) {
  return Boolean(staffOn && !rankingsState.staffPreviewPupilView);
}

function isEntryStealthMasked(entry, staffOn) {
  return Boolean(entry?.stealth && !isFullStaffBoardVisible(staffOn));
}

function formatEstimatedStudyHours(pts) {
  const num = Number(pts) || 0;
  if (num <= 0) return '0';
  const hrs = num / 250;
  if (hrs >= 10) return String(Math.round(hrs));
  return String(Math.max(0.1, Math.round(hrs * 10) / 10));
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
  const { windowOpen, claimed, reserved, free, recommendedFree = [], widerFree = [], takenCount } =
    getSelectableCallsigns(selectedCallsign, unitId, { mode });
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
  const filteredRecommended = recommendedFree.filter(matchName);
  const filteredWider = widerFree.filter(matchName);

  const optionHtml = (cs) =>
    `<option value="${escapeHtml(cs)}" ${cs === selectedCallsign ? 'selected' : ''}>${escapeHtml(cs)}</option>`;

  const takenNote = takenCount > 0 ? ` • ${takenCount} already taken` : '';

  const buildFreeGroupsHtml = () => {
    if (recommendedFree.length > 0) {
      return [
        `<optgroup label="⭐ Your GCSE Course Callsigns (${filteredFree.length})">${filteredFree.map(optionHtml).join('')}</optgroup>`,
      ];
    }
    return [
      `<optgroup label="📜 Available Historical Callsigns">${filteredFree.map(optionHtml).join('')}</optgroup>`,
    ];
  };

  if (windowOpen && filteredReserved.length > 0) {
    return [
      `<option value="" ${!selectedCallsign ? 'selected' : ''}>— Choose Available Callsign (${filteredReserved.length + filteredFree.length} free${takenNote}) —</option>`,
      `<optgroup label="♟️ Chess Club Roster — Claim Your PIN Now!">${filteredReserved.map(optionHtml).join('')}</optgroup>`,
      ...buildFreeGroupsHtml(),
    ].join('');
  }

  if (filteredFree.length === 0 && q) {
    return `<option value="" selected>— No available Callsigns match "${escapeHtml(filterQuery.trim())}" —</option>`;
  }

  if (recommendedFree.length > 0) {
    return [
      `<option value="" ${!selectedCallsign ? 'selected' : ''}>— Choose from ${filteredFree.length} GCSE Course Callsigns${takenNote} —</option>`,
      ...buildFreeGroupsHtml(),
    ].join('');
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
    (Number(entry.studyPts) || 0) +
    (Number(entry.readingPts) || 0);
  return sum > 0 ? sum : Math.max(0, (Number(entry.seasonPts) || 0) - (Number(entry.chessPts) || 0));
}

function getAcademicYearTotal(entry) {
  if (!entry) return 0;
  const cur = getAcademicSeasonTotal(entry);
  const banked = Number(entry.bankedYearPts) || 0;
  const explicit = Number(entry.yearPts) || 0;
  return Math.max(explicit, banked + cur);
}

function getAcademicCareerTotal(entry) {
  if (!entry) return 0;
  const cur = getAcademicSeasonTotal(entry);
  const banked = Math.max(Number(entry.bankedYearPts) || 0, Number(entry.bankedCareerPts) || 0);
  const explicit = Number(entry.careerPts) || 0;
  return Math.max(explicit, banked + cur, getAcademicYearTotal(entry));
}

function buildHalfTermTrophyBadgeHtml(entry) {
  const wins = Number(entry?.halfTermWins) || 0;
  const ygWins = Number(entry?.yearGroupWins) || 0;
  if (wins > 0) {
    const title =
      ygWins > wins
        ? `${wins}× Whole-School Half-Term Champion (${ygWins}× Year-Group Leader)`
        : `${wins}× Whole-School Half-Term Champion`;
    return `<span class="wsr-ht-trophy-pill" title="${escapeHtml(title)}">🏆 ×${wins}</span>`;
  }
  if (ygWins > 0) {
    return `<span class="wsr-yg-star-pill" title="${ygWins}× Year-Group Half-Term Leader">★ ×${ygWins}</span>`;
  }
  return '';
}

function buildCumulativeScoreSublineHtml(entry, displayPts, pillar) {
  if (pillar !== 'academic' && pillar !== 'weekly' && pillar !== 'quiz') return '';
  const yearTotal = getAcademicYearTotal(entry);
  const careerTotal = getAcademicCareerTotal(entry);
  if (yearTotal <= displayPts && careerTotal <= displayPts) return '';
  const primaryLabel = yearTotal > displayPts ? `${yearTotal.toLocaleString()} yr` : `${careerTotal.toLocaleString()} all-time`;
  const tooltip =
    careerTotal > yearTotal
      ? `Cumulative this academic year: ${yearTotal.toLocaleString()} pts · All-time career: ${careerTotal.toLocaleString()} pts`
      : `Cumulative this academic year: ${yearTotal.toLocaleString()} pts (kept across half-term resets)`;
  return `<div class="wsr-cumul-sub" title="${escapeHtml(tooltip)}">${primaryLabel}</div>`;
}

function getQuizTotalPts(entry) {
  return (Number(entry.quizPts) || 0) + (Number(entry.studyPts) || 0) + (Number(entry.readingPts) || 0);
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

function computeFilteredEntries(board, isKs2, staffOn = false) {
  const ks2AllowedSet = new Set(['Y3', 'Y4', 'Y5', 'Y6']);
  const sourceList =
    rankingsState.pillar === 'alumni'
      ? Array.isArray(board.alumniHall)
        ? board.alumniHall
        : []
      : Array.isArray(board.entries)
        ? board.entries
        : [];

  const fullStaff = isFullStaffBoardVisible(staffOn);
  const q = fullStaff ? String(rankingsState.searchQuery || '').trim().toLowerCase() : '';
  const actFilter = fullStaff ? rankingsState.activityFilter || 'ALL' : 'ALL';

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
      if (actFilter === 'active') return getAcademicSeasonTotal(e) > 0;
      if (actFilter === 'inactive') return getAcademicSeasonTotal(e) === 0;
      if (rankingsState.pillar === 'academic') return e.displayPts > 0 || !e.chessPts;
      return e.displayPts > 0;
    })
    .sort(
      (a, b) =>
        b.sortVal - a.sortVal ||
        b.displayPts - a.displayPts ||
        getAcademicSeasonTotal(b) - getAcademicSeasonTotal(a) ||
        getAcademicYearTotal(b) - getAcademicYearTotal(a),
    );
}

function buildBreakdownHtml(e, pillar, maxPills = 99) {
  const pills = [];
  const pureQuiz = Number(e.quizPts) || 0;
  const pureStudy = Number(e.studyPts) || 0;
  const pureReading = Number(e.readingPts) || 0;
  const quizPts = getQuizTotalPts(e);
  const addPill = (kind, label) => {
    pills.push(`<span class="wsr-clue-pill wsr-clue-${kind}">${label}</span>`);
  };

  if (pillar === 'chess') {
    addPill('chess', `Chess ${(Number(e.chessPts) || 0).toLocaleString()} XP`);
  } else if (pillar === 'quiz' || pillar === 'study') {
    if (pureQuiz > 0) addPill('quiz', `Quiz ${pureQuiz}`);
    if (pureReading > 0) addPill('reading', `📖 Reading ${pureReading}`);
    if (pureStudy > 0) addPill('explore', `Explore ${pureStudy}`);
    if (!pureQuiz && !pureStudy && !pureReading) addPill('quiz', `${getQuizzesCompletedCount(e)} rounds`);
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
    if (pureReading) addPill('reading', `📖 Reading ${pureReading}`);
    if (e.blitzPts) addPill('blitz', `Blitz ${e.blitzPts}`);
    if (e.siegePts) addPill('siege', `Siege ${e.siegePts}`);
  } else {
    if (pureQuiz) addPill('quiz', `Quiz ${pureQuiz}`);
    if (pureReading) addPill('reading', `📖 Reading ${pureReading}`);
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
    return '<span>Select any Historical Callsign above to preview who or what it represents before locking your handle.</span>';
  }
  const d = getCallsignDossierSync(callsign);
  if (!d) {
    return `<strong class="wsr-teaser-title">${escapeHtml(callsign)}</strong> — click <strong>Read profile</strong> to discover its story.`;
  }
  const safeAttr = escapeHtml(callsign).replace(/'/g, "\\'");
  const contextBits = [d.kind && d.kind !== 'person' ? d.kindLabel : '', d.era].filter(Boolean).join(' • ');
  return `
    <span style="flex:1 1 240px;min-width:0;">
      <strong class="wsr-teaser-title">${escapeHtml(callsign)}${contextBits ? ` (${escapeHtml(contextBits)})` : ''}:</strong> ${escapeHtml(d.teaser || '')}
    </span>
    <button type="button" class="wsr-teaser-link" onclick="window.wsrOpenCallsignProfile('${safeAttr}');">
      Read profile &rarr;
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

function buildPassportStandingSummaryHtml(board, passport, staffOn) {
  if (!passport?.callsign) return '';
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
  const myYearTotal = myEntry ? getAcademicYearTotal(myEntry) : 0;
  const myCareerTotal = myEntry ? getAcademicCareerTotal(myEntry) : 0;
  const myWeekly = myEntry ? Number(myEntry.weeklyPts) || 0 : 0;
  const myChess = myEntry ? Number(myEntry.chessPts) || 0 : 0;
  const isMyStealth = Boolean(myEntry ? myEntry.stealth : passport.stealth);
  const myEstHrs = formatEstimatedStudyHours(mySeason);
  const mySessions = myEntry ? getQuizzesCompletedCount(myEntry) : 0;
  const myStories = myEntry ? Number(myEntry.storiesCompleted) || 0 : 0;
  const myTrophyBadge = myEntry ? buildHalfTermTrophyBadgeHtml(myEntry) : '';

  let chaseHint =
    myChess > 0
      ? `You have <strong>${myChess.toLocaleString()} Chess XP</strong> on the Chess Club tab. Complete a Read-Aloud (+25 pts), or play a Quiz, Blitz, or Siege round to climb.`
      : 'Read a Literary Companion story (+25 pts), or play any Quiz, Flashcard deck, Arcade game, Rapid Blitz, or Siege round to climb.';
  if (myIdx === 0 && mySeason > 0) {
    chaseHint = 'You currently hold 1st place on the Whole-School Academic Ladder.';
  } else if (myIdx > 0 && mySeason > 0) {
    const above = allAcademic[myIdx - 1];
    const gap = Math.max(1, getAcademicSeasonTotal(above) - mySeason);
    const aboveLabel = isEntryStealthMasked(above, staffOn) ? '🕵️ Mystery Scholar' : escapeHtml(above.callsign);
    chaseHint = `Only <strong>${gap.toLocaleString()} pts</strong> behind <strong>${formatOrdinalRank(myIdx)}</strong> (${aboveLabel}) — keep climbing!`;
  }

  const effortParts = [`est. ~${myEstHrs} hrs active revision`];
  if (mySessions > 0) effortParts.push(`${mySessions} retrieval ${mySessions === 1 ? 'session' : 'sessions'}`);
  if (myStories > 0) effortParts.push(`📖 ${myStories} read-aloud ${myStories === 1 ? 'story' : 'stories'}`);

  const safeMyCallsignAttr = escapeHtml(passport.callsign).replace(/'/g, "\\'");
  return `
    <div class="wsr-my-standing">
      <div class="wsr-my-standing-top">
        ${buildCallsignThumbHtml(passport.callsign, 'passport')}
        <div class="wsr-my-standing-id">
          <div class="wsr-my-standing-name">
            <button type="button" class="wsr-callsign-link" title="Read historical bio for ${escapeHtml(passport.callsign)}" onclick="window.wsrOpenCallsignProfile('${safeMyCallsignAttr}');">${escapeHtml(passport.callsign)}</button>
            ${myTrophyBadge}
            ${buildCallsignQuickSpeakBtnHtml(passport.callsign)}
            <span class="wsr-year-pill">${escapeHtml(passport.yearGroup)}</span>
          </div>
          <div class="wsr-my-standing-hint">${chaseHint}</div>
          ${mySeason > 0 ? `<div class="wsr-my-effort-line">${effortParts.join(' &bull; ')}</div>` : ''}
        </div>
      </div>
      <div class="wsr-my-standing-metrics">
        <div class="wsr-my-metric">
          <strong>${myIdx >= 0 && mySeason > 0 ? formatOrdinalRank(myIdx + 1) : '—'}</strong>
          <span>School Rank</span>
        </div>
        <div class="wsr-my-metric">
          <strong>${mySeason.toLocaleString()}</strong>
          <span>Half-Term</span>
        </div>
        ${
          myYearTotal > mySeason || myCareerTotal > mySeason
            ? `<div class="wsr-my-metric wsr-my-metric-subtle" title="${myCareerTotal > myYearTotal ? `Academic Year: ${myYearTotal.toLocaleString()} pts · All-Time Career: ${myCareerTotal.toLocaleString()} pts` : `Cumulative Academic Year total (preserved across half-term resets)`}">
                <strong>${myYearTotal.toLocaleString()}</strong>
                <span>Year Total</span>
              </div>`
            : ''
        }
        <div class="wsr-my-metric">
          <strong>${myWeekly.toLocaleString()}</strong>
          <span>This Week</span>
        </div>
        <div class="wsr-my-metric">
          <strong>${escapeHtml(passport.claimPin)}</strong>
          <span>Saved PIN</span>
        </div>
        <button
          type="button"
          id="wsr-stealth-toggle-btn"
          class="wsr-stealth-btn ${isMyStealth ? 'is-on' : ''}"
          aria-pressed="${isMyStealth}"
          onclick="window.wsrToggleStealthMode();"
          title="Stealth Mode masks your Callsign as Mystery Scholar in the Top 10 while all your points still count toward the school total."
        >
          <span>🕵️ Stealth: ${isMyStealth ? 'ON' : 'OFF'}</span>
        </button>
        <button
          type="button"
          class="wsr-action-btn"
          onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: 'ALL' });"
          title="Inspect all Museum Objects collected across your units"
        >
          <span>🏛️ My Museum (${countUnitExhibitsInIds(getAllSyncedRelicIds())}/${ALL_PILOT_UNIT_IDS.length * 6})</span>
        </button>
        ${
          getSavedPinnedCourseCount() === 0
            ? `<button type="button" class="wsr-action-btn wsr-course-cta" onclick="window.wsrOpenCoursePicker();">
                <i class="fa-solid fa-thumbtack"></i> Pick My Courses
              </button>`
            : ''
        }
      </div>
    </div>
  `;
}

function buildPassportFormBodyHtml(board, passport, isKs2, { includeStanding = true, staffOn = isStaffActive() } = {}) {
  const passportYearChoices = isKs2 ? ['Y3', 'Y4', 'Y5', 'Y6'] : ['Y6', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11'];
  const isLoginMode = rankingsState.passportMode === 'login';
  const formCallsign = rankingsState.loginPrefill?.callsign || passport.callsign || '';
  const formYear = rankingsState.loginPrefill?.yearGroup || passport.yearGroup || passportYearChoices[0];
  const formHouse = rankingsState.loginPrefill?.house || passport.house || 'victory';
  const formPinValue = isLoginMode ? '' : passport.claimPin;
  const standingHtml = includeStanding ? buildPassportStandingSummaryHtml(board, passport, staffOn) : '';
  const pm = rankingsState.pendingLegacyMatch;
  const pendingLegacyHtml =
    pm && pm.oldCallsign && pm.newCallsign
      ? `<div class="wsr-migrate-banner" style="margin-bottom:14px;">
          <div class="wsr-migrate-head">
            <div class="wsr-migrate-badge">🛡️ Saved Points Found!</div>
            <div class="wsr-migrate-pts-pill">
              <strong>${escapeHtml(pm.oldCallsign)}</strong>
              ${pm.seasonPts > 0 ? `<span>&bull; ${pm.seasonPts.toLocaleString()} pts</span>` : ''}
              ${pm.chessPts > 0 ? `<span>&bull; ${pm.chessPts} Chess XP</span>` : ''}
            </div>
          </div>
          <p class="wsr-migrate-copy" style="margin-bottom:10px;">
            Your Year Group &amp; 4-digit PIN match your previous retired handle <strong>${escapeHtml(pm.oldCallsign)}</strong>.
            Tap below to move all of your points straight onto <strong>${escapeHtml(pm.newCallsign)}</strong>!
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="wsr-save-btn" id="wsr-confirm-legacy-transfer-btn" onclick="window.wsrConfirmPendingLegacyTransfer();">
              ✨ Transfer All Points to ${escapeHtml(pm.newCallsign)}
            </button>
            <button type="button" class="wsr-action-btn" onclick="window.wsrDismissPendingLegacyTransfer();">
              No, that wasn’t me — start fresh (0 pts)
            </button>
          </div>
        </div>`
      : '';

  return `
    ${standingHtml}
    ${pendingLegacyHtml}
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
          ? 'Logging in on a new device? Pick your Callsign &amp; Year Group (or tap <strong>Log in</strong> next to your name on the board) and type your 4-digit PIN.'
          : 'First time? Pick an anonymous Historical Callsign, your Year Group, and a 4-digit PIN you will remember.'
      }
    </div>

    <form class="wsr-passport-grid" onsubmit="event.preventDefault(); window.wsrSaveAndLockPassport();">
      <div class="wsr-field wsr-span-full">
        <label for="wsr-inp-callsign">
          Historical Callsign (100% Anonymous — Zero Real Names)
          ${
            !isLoginMode
              ? `<button type="button" class="wsr-random-btn" onclick="window.wsrRollRandomCallsign('wsr-inp-callsign');">🎲 Random</button>`
              : ''
          }
        </label>
        <div class="wsr-callsign-row">
          <input type="search" placeholder="${isLoginMode ? '🔍 Search claimed handles…' : '🔍 Filter available names…'}" oninput="window.wsrFilterCallsignSelect(this.value, 'wsr-inp-callsign');" />
          <select id="wsr-inp-callsign" onchange="window.wsrHandleCallsignChange(this.value);" required>
            ${renderCallsignSelectOptionsHTML(formCallsign, '', '', { mode: isLoginMode ? 'login' : 'new' })}
          </select>
        </div>
        <div id="wsr-callsign-taken-hint" class="wsr-taken-hint"></div>
        <div id="wsr-signup-teaser" class="wsr-signup-teaser">${buildSignupTeaserInnerHtml(formCallsign)}</div>
      </div>
      <div class="wsr-field wsr-span-full" id="wsr-login-migrate-box" style="${isLoginMode && formCallsign && !MASTER_HISTORICAL_CALLSIGNS.includes(formCallsign) ? '' : 'display:none;'}">
        <label for="wsr-login-new-callsign">
          Choose Your New Historical Title (all points &amp; PIN carry straight across)
          <button type="button" class="wsr-random-btn" onclick="window.wsrRollRandomCallsign('wsr-login-new-callsign');">🎲 Random</button>
        </label>
        <div class="wsr-callsign-row">
          <input type="search" placeholder="🔍 Filter new Roles, Artefacts &amp; Places…" oninput="window.wsrFilterCallsignSelect(this.value, 'wsr-login-new-callsign');" />
          <select id="wsr-login-new-callsign" onchange="window.wsrUpdateTeaserFor('wsr-login-new-teaser', this.value);">
            ${renderCallsignSelectOptionsHTML('', '', '', { mode: 'new' })}
          </select>
        </div>
        <div id="wsr-login-new-teaser" class="wsr-signup-teaser">${buildSignupTeaserInnerHtml('')}</div>
      </div>
      <div class="wsr-field">
        <label for="wsr-inp-year">Year Group</label>
        <select id="wsr-inp-year">
          ${passportYearChoices
            .map((yg) => `<option value="${yg}" ${formYear === yg ? 'selected' : ''}>${yg}</option>`)
            .join('')}
        </select>
      </div>
      <input type="hidden" id="wsr-inp-house" value="${escapeHtml(formHouse)}" />
      <div class="wsr-field">
        <label for="wsr-inp-pin" title="${isLoginMode ? 'Enter the 4-digit PIN you chose when you first claimed your handle' : 'Pick 4 digits only you know so nobody can pretend to be you!'}">${isLoginMode ? 'Your 4-Digit PIN' : 'My 4-Digit PIN'}</label>
        <input id="wsr-inp-pin" type="text" inputmode="numeric" maxlength="4" pattern="\\d{4}" placeholder="${isLoginMode ? 'Enter 4 digits' : '4829'}" value="${escapeHtml(formPinValue)}" required />
      </div>
      ${
        !isLoginMode
          ? `<label class="wsr-stealth-signup-check wsr-span-full" for="wsr-inp-stealth">
              <input type="checkbox" id="wsr-inp-stealth" ${passport.stealth ? 'checked' : ''} />
              <span>🕵️ Start in Stealth Mode (show as <strong>Mystery Scholar</strong> in the Top 10 while still counting toward the school total)</span>
            </label>`
          : ''
      }
      <button type="submit" class="wsr-save-btn wsr-span-full" id="wsr-btn-lock">
        ${isLoginMode ? '🔓 Log In to My Handle' : '🔒 Save &amp; Lock Handle'}
      </button>
    </form>
    ${
      rankingsState.statusMsg
        ? `<div class="wsr-status-msg ${rankingsState.statusMsg.ok ? 'is-ok' : 'is-err'}">
            <span>${escapeHtml(rankingsState.statusMsg.text)}</span>
            ${
              rankingsState.statusMsg.ok && getSavedPinnedCourseCount() === 0
                ? `<button type="button" class="wsr-status-course-btn" onclick="window.wsrOpenCoursePicker();">
                    <i class="fa-solid fa-thumbtack"></i>
                    <span>Step 2: Pick Your Courses &rarr;</span>
                  </button>`
                : ''
            }
          </div>`
        : ''
    }
  `;
}

function buildPassportCardHtml(board, passport, isKs2, { includeStanding = false, staffOn = isStaffActive() } = {}) {
  const passportSummaryLabel = passport.callsign
    ? `${escapeHtml(passport.callsign)} • ${escapeHtml(passport.yearGroup)}${passport.stealth ? ' • 🕵️ Stealth' : ''}`
    : 'Choose your Anonymous Historical Callsign, Year Group & 4-Digit PIN';

  return `
    <details class="wsr-passport-box" id="wsr-passport-box" ${rankingsState.passportOpen ? 'open' : ''} ontoggle="window._wsrTogglePassport(this.open);">
      <summary class="wsr-passport-summary">
        <div>
          <strong class="wsr-passport-label">My Pupil Passport:</strong>
          <span class="wsr-passport-val">${passportSummaryLabel}</span>
        </div>
        <span class="wsr-passport-cta">
          ${passport.callsign ? `PIN: ${escapeHtml(passport.claimPin)} • Switch / Edit ▾` : 'Claim Handle or Log In ▾'}
        </span>
      </summary>
      ${buildPassportFormBodyHtml(board, passport, isKs2, { includeStanding, staffOn })}
    </details>
  `;
}

function buildPointsFreezeBannerHtml(board) {
  const freeze = resolveClientPointsFreezeState(board);
  if (freeze.mode === 'open') return '';
  if (freeze.isFrozen) {
    return `
      <div class="wsr-freeze-banner is-frozen" role="status" style="margin-top:12px;padding:10px 14px;border-radius:12px;background:rgba(245,158,11,0.16);border:1px solid rgba(251,191,36,0.45);color:#fef3c7;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:0.9rem;">
        <span><strong>🔒 Final Standings Frozen (00:00)</strong> — Competition points are locked so final winners can be verified. You can still revise and practise as normal.</span>
      </div>
    `;
  }
  const msLeft = Math.max(0, freeze.freezeAt - Date.now());
  const hrsLeft = Math.floor(msLeft / (60 * 60 * 1000));
  const minsLeft = Math.floor((msLeft % (60 * 60 * 1000)) / (60 * 1000));
  const timeText = hrsLeft > 0 ? `${hrsLeft}h ${minsLeft}m left` : `${Math.max(1, minsLeft)}m left`;
  return `
    <div class="wsr-freeze-banner is-countdown" role="status" style="margin-top:12px;padding:10px 14px;border-radius:12px;background:rgba(16,185,129,0.14);border:1px solid rgba(52,211,153,0.4);color:#d1fae5;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:0.9rem;">
      <span><strong>🍫 Chocolate Bar Race closes at midnight tonight (00:00)</strong> — all points freeze automatically at midnight.</span>
      <span style="font-weight:700;white-space:nowrap;">⏳ ${timeText}</span>
    </div>
  `;
}

function buildHouseCupHtml() {
  return '';
}

function _legacyUnusedHouseCupHtml(board) {
  const totals = board.houseTotals || { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 };
  const houseOrder = ['victory', 'invincible', 'warrior', 'dreadnought'].sort(
    (a, b) => (totals[b] || 0) - (totals[a] || 0),
  );
  const topPts = Math.max(1, Number(totals[houseOrder[0]]) || 0);
  const leadPts = Number(totals[houseOrder[0]]) || 0;
  const secondPts = Number(totals[houseOrder[1]]) || 0;
  const leadDelta = Math.max(0, leadPts - secondPts);
  const leadHouse = SIEGE_HOUSES[houseOrder[0]];

  const leadBadgeHtml =
    leadPts > 0 && leadDelta > 0 && leadHouse
      ? `<span class="wsr-houses-lead-pill">👑 ${escapeHtml(leadHouse.name)} leads by +${leadDelta.toLocaleString()} pts</span>`
      : leadPts > 0 && leadDelta === 0
        ? `<span class="wsr-houses-lead-pill">🔥 Tied at ${leadPts.toLocaleString()} pts</span>`
        : '';

  return `
    <section class="wsr-houses-bar" aria-label="House Cup Standings">
      <div class="wsr-houses-head">
        <span class="wsr-houses-title">
          <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
          <span>House Cup Championship</span>
        </span>
        ${leadBadgeHtml}
      </div>
      <div class="wsr-houses-grid" role="group" aria-label="Filter leaderboard by House">
        ${houseOrder
          .map((hId, idx) => {
            const h = SIEGE_HOUSES[hId];
            const pts = Number(totals[hId]) || 0;
            const pct = pts > 0 ? Math.max(8, Math.round((pts / topPts) * 100)) : 0;
            const isSelected = rankingsState.houseFilter === hId;
            return `
              <button
                type="button"
                class="wsr-house-tile ${idx === 0 && pts > 0 ? 'is-leading' : ''} ${isSelected ? 'is-selected' : ''}"
                data-house="${escapeHtml(h.id)}"
                aria-pressed="${isSelected}"
                onclick="window.wsrToggleHouse('${hId}');"
                title="Tap to filter leaderboard to House ${h.name} (${pts.toLocaleString()} House Pts)"
              >
                <div class="wsr-house-tile-head">
                  <span class="wsr-house-icon" aria-hidden="true">${h.icon}</span>
                  <span class="wsr-house-rank">${idx === 0 && pts > 0 ? '👑 1st' : pts > 0 ? formatOrdinalRank(idx + 1) : '—'}</span>
                </div>
                <div class="wsr-house-name">${h.name}</div>
                <div class="wsr-house-pts">${pts.toLocaleString()} <span class="wsr-house-pts-unit">pts</span></div>
                <div class="wsr-house-track" aria-hidden="true">
                  <div class="wsr-house-fill" style="width:${pct}%;"></div>
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

function buildHeroHeaderHtml(board, passport, isKs2, staffOn, eligibleEntries) {
  const hasPassport = Boolean(passport?.callsign);
  const passportBtnHtml = hasPassport
    ? ''
    : `<button type="button" class="wsr-action-btn primary wsr-topbar-claim" onclick="window.wsrOpenPassportEditor();">
        <i class="fa-solid fa-id-badge" aria-hidden="true"></i>
        <span>Claim / Log In</span>
      </button>`;

  const allEntries = Array.isArray(board?.entries) ? board.entries.filter((e) => e && e.callsign) : [];
  const activeHalfTermCount = allEntries.filter((e) => getAcademicSeasonTotal(e) > 0).length;
  const activePct = allEntries.length > 0 ? Math.round((activeHalfTermCount / allEntries.length) * 100) : 0;
  const previewingPupil = Boolean(rankingsState.staffPreviewPupilView);
  const chessWindowUntil = Number(board?.chessClaimWindowUntil || 0);
  const chessWindowMinsLeft =
    chessWindowUntil > Date.now() ? Math.max(1, Math.ceil((chessWindowUntil - Date.now()) / 60000)) : 0;

  let staffToggleBtnHtml = '';
  let staffDrawerHtml = '';
  if (staffOn) {
    const alertBadge = previewingPupil
      ? `<span class="wsr-hero-staff-alert is-warn">Pupil View</span>`
      : chessWindowMinsLeft > 0
        ? `<span class="wsr-hero-staff-alert is-live">Chess ${chessWindowMinsLeft}m</span>`
        : '';
    staffToggleBtnHtml = `
      <button
        type="button"
        class="wsr-hero-staff-btn ${rankingsState.staffToolsOpen ? 'is-open' : ''}"
        aria-expanded="${rankingsState.staffToolsOpen ? 'true' : 'false'}"
        aria-controls="wsr-hero-staff-drawer"
        onclick="window.wsrToggleStaffTools();"
      >
        <i class="fa-solid fa-sliders" aria-hidden="true"></i>
        <span>Staff Tools</span>
        <span class="wsr-hero-uptake-chip">${activeHalfTermCount}/${allEntries.length}</span>
        ${alertBadge}
        <i class="fa-solid fa-chevron-down wsr-hero-chevron" aria-hidden="true"></i>
      </button>
    `;

    if (rankingsState.staffToolsOpen) {
      staffDrawerHtml = `
        <div class="wsr-hero-staff-drawer ${previewingPupil ? 'is-pupil-preview' : ''}" id="wsr-hero-staff-drawer">
          <div class="wsr-hero-staff-meta">
            <strong class="wsr-staff-title">Staff Controls:</strong>
            <span class="wsr-staff-uptake-pill" title="Scholars who have earned at least 1 Academic point since the last Half-Term Reset">
              Active this half-term: <strong>${activeHalfTermCount} / ${allEntries.length}</strong> (${activePct}%)
            </span>
            <span class="wsr-staff-hint">
              ${
                previewingPupil
                  ? '<strong>Previewing Pupil Top-10 View</strong> (Stealth scholars appear as Mystery Scholar).'
                  : chessWindowMinsLeft > 0
                    ? `<strong class="wsr-chess-window-title">Chess Club Claim Window OPEN (${chessWindowMinsLeft}m left)</strong> — Full board shown.`
                    : 'Full board shown.'
              }
            </span>
          </div>
          <div class="wsr-staff-actions">
            <button type="button" class="wsr-staff-mini-btn" onclick="window.wsrToggleStaffPupilPreview();">
              ${previewingPupil ? '🔓 Back to Full Staff View' : '👁️ Preview Pupil Top-10'}
            </button>
            ${
              chessWindowMinsLeft > 0
                ? `<button type="button" class="wsr-staff-mini-btn danger" onclick="window.wsrStaffToggleChessWindow(0);">Close Chess Window</button>`
                : `<button type="button" class="wsr-staff-mini-btn is-success" onclick="window.wsrStaffToggleChessWindow(10);">Open 10-Min Chess Window</button>`
            }
            ${
              resolveClientPointsFreezeState(board).isFrozen
                ? `<button type="button" class="wsr-staff-mini-btn is-success" onclick="window.wsrStaffSetPointsFreeze('open');">🔓 Unfreeze Points</button>`
                : `<button type="button" class="wsr-staff-mini-btn danger" onclick="window.wsrStaffSetPointsFreeze('frozen');">🔒 Freeze Points Now</button>`
            }
            <button type="button" class="wsr-staff-mini-btn" onclick="window.wsrStaffRefreshPodiumAudio();">
              Refresh Podium Audio
            </button>
            <button type="button" class="wsr-staff-mini-btn danger" onclick="window.wsrStaffNewTermReset();">
              Start New Half-Term Reset
            </button>
            <button type="button" class="wsr-staff-mini-btn" onclick="window.wsrLockStaffControls();">
              🔒 Lock Staff Tools
            </button>
          </div>
        </div>
      `;
    }
  } else if (canShowStaffUnlockTrigger()) {
    staffToggleBtnHtml = `
      <button
        type="button"
        class="wsr-hero-staff-btn"
        title="Teacher moderation &amp; half-term controls (Passkey required)"
        onclick="window.wsrUnlockStaffControls();"
      >
        <i class="fa-solid fa-lock" aria-hidden="true"></i>
        <span>Staff</span>
      </button>
    `;
  }

  const totalAcademicPts = eligibleEntries.reduce((acc, e) => acc + getAcademicYearTotal(e), 0);
  const { target, lastUnlocked, pct, remaining, checkpoints } = computeSchoolMilestoneProgress(totalAcademicPts);
  const estHours = formatEstimatedStudyHours(totalAcademicPts);
  const estLessons = totalAcademicPts > 0 ? Math.max(1, Math.round((totalAcademicPts / 250) * (60 / 50))) : 0;
  const totalSessions = eligibleEntries.reduce(
    (acc, e) => acc + (Number(e.bankedYearQuizzes) || 0) + getQuizzesCompletedCount(e),
    0,
  );
  const totalStories = eligibleEntries.reduce(
    (acc, e) => acc + (Number(e.bankedYearStories) || 0) + (Number(e.storiesCompleted) || 0),
    0,
  );
  const activeScholars = eligibleEntries.filter((e) => getAcademicYearTotal(e) > 0).length;

  return `
    <header class="wsr-hero" aria-label="Hall of Fame and Whole-School Revision Celebration">
      <div class="wsr-hero-top">
        <div class="wsr-hero-title-group">
          <div class="wsr-hero-crest" aria-hidden="true">
            <i class="fa-solid fa-trophy"></i>
          </div>
          <div class="wsr-hero-heading-text">
            <div class="wsr-hero-eyebrow">
              <span class="wsr-race-pill" title="Hold 1st place on the last day of half-term to win the Large Chocolate Bar!">🍫 Half-Term Race</span>
              <span class="wsr-topbar-yr">${escapeHtml(board.academicYear || computeClientAcademicYear())} &bull; ${isKs2 ? 'Y3–6' : 'Y6–11'}</span>
            </div>
            <h1>Hall of Fame</h1>
          </div>
        </div>
        <div class="wsr-hero-actions">
          ${staffToggleBtnHtml}
          <button
            type="button"
            class="wsr-icon-btn wsr-hero-icon-btn"
            onclick="window.wsrRefreshLiveBoard();"
            ${rankingsState.isRefreshing ? 'disabled' : ''}
            title="Refresh live rankings"
            aria-label="Refresh live rankings"
          >
            <i class="fa-solid fa-rotate ${rankingsState.isRefreshing ? 'fa-spin' : ''}" aria-hidden="true"></i>
          </button>
          ${passportBtnHtml}
        </div>
      </div>

      ${staffDrawerHtml}

      ${buildPointsFreezeBannerHtml(board)}

      <div class="wsr-hero-quest" aria-label="Whole-School Academic Year Revision Milestone">
        <div class="wsr-quest-top">
          <div class="wsr-quest-heading">
            <i class="fa-solid fa-award" aria-hidden="true"></i>
            <span>Whole-School Revision Target</span>
            ${
              lastUnlocked > 0
                ? `<span class="wsr-milestone-unlocked">🎉 ${lastUnlocked.toLocaleString()}+ Unlocked</span>`
                : ''
            }
          </div>
          <div class="wsr-quest-counter">
            <strong>${totalAcademicPts.toLocaleString()}</strong>
            <span>/ ${target.toLocaleString()} Year Pts (${pct}%)</span>
            ${
              remaining > 0
                ? `<span class="wsr-quest-remaining">${remaining.toLocaleString()} to ${formatShortMilestone(target)}!</span>`
                : ''
            }
          </div>
        </div>

        <div class="wsr-quest-bar-wrap">
          <div class="wsr-quest-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Whole-school revision milestone progress">
            <div class="wsr-quest-fill" style="width:${pct}%;"></div>
            ${checkpoints
              .filter((cp) => !cp.isTarget)
              .map((cp) => `<span class="wsr-quest-tick" style="left:${cp.pct}%;" aria-hidden="true"></span>`)
              .join('')}
          </div>
          <div class="wsr-quest-milestones" aria-hidden="true">
            ${checkpoints
              .map((cp) => {
                const posStyle = cp.isTarget ? 'right:0;' : `left:${cp.pct}%; transform:translateX(-50%);`;
                return `<span class="wsr-quest-mark ${cp.reached ? 'is-reached' : ''} ${cp.isTarget ? 'is-target' : ''}" style="${posStyle}">${formatShortMilestone(cp.value)} ${cp.isTarget ? '🎯' : cp.reached ? '✓' : ''}</span>`;
              })
              .join('')}
          </div>
        </div>
      </div>

      <div class="wsr-hero-stats" aria-label="Whole-school impact counters">
        <div class="wsr-hero-stat" title="Honest estimate at ~250 pts/hr across quizzes, reading, and active study">
          <span class="wsr-hero-stat-icon is-gold" aria-hidden="true"><i class="fa-solid fa-fire"></i></span>
          <div class="wsr-hero-stat-body">
            <strong>${estLessons > 0 ? `~${estLessons.toLocaleString()}` : '0'}</strong>
            <span>Extra Lessons &bull; ~${estHours}h</span>
          </div>
        </div>
        <div class="wsr-hero-stat">
          <span class="wsr-hero-stat-icon is-sky" aria-hidden="true"><i class="fa-solid fa-bolt"></i></span>
          <div class="wsr-hero-stat-body">
            <strong>${totalSessions.toLocaleString()}</strong>
            <span>Retrieval ${totalSessions === 1 ? 'Session' : 'Sessions'}</span>
          </div>
        </div>
        <div class="wsr-hero-stat">
          <span class="wsr-hero-stat-icon is-emerald" aria-hidden="true"><i class="fa-solid fa-users"></i></span>
          <div class="wsr-hero-stat-body">
            <strong>${activeScholars.toLocaleString()}</strong>
            <span>Active ${activeScholars === 1 ? 'Scholar' : 'Scholars'}</span>
          </div>
        </div>
        ${
          totalStories > 0
            ? `<div class="wsr-hero-stat">
                <span class="wsr-hero-stat-icon is-purple" aria-hidden="true"><i class="fa-solid fa-book-open"></i></span>
                <div class="wsr-hero-stat-body">
                  <strong>${totalStories.toLocaleString()}</strong>
                  <span>Read-Aloud ${totalStories === 1 ? 'Story' : 'Stories'}</span>
                </div>
              </div>`
            : ''
        }
      </div>
    </header>
  `;
}

function buildYearGroupLeadersStripHtml(board, isKs2, staffOn, passport = null) {
  if ((rankingsState.pillar !== 'academic' && rankingsState.pillar !== 'weekly') || rankingsState.yearFilter !== 'ALL') {
    return '';
  }
  const entries = Array.isArray(board?.entries) ? board.entries : [];
  const ks2Set = new Set(['Y3', 'Y4', 'Y5', 'Y6']);
  const baseOrder = isKs2 ? ['Y6', 'Y5', 'Y4', 'Y3'] : ['Y11', 'Y10', 'Y9', 'Y8', 'Y7', 'Y6'];
  const isWeekly = rankingsState.pillar === 'weekly';
  const leadersByYear = new Map();

  for (const e of entries) {
    if (!e || !e.callsign || !e.yearGroup) continue;
    if (isKs2 && !ks2Set.has(e.yearGroup)) continue;
    if (rankingsState.houseFilter !== 'ALL' && (e.house || 'victory') !== rankingsState.houseFilter) continue;
    const pts = isWeekly ? Number(e.weeklyPts) || 0 : getAcademicSeasonTotal(e);
    if (pts <= 0) continue;
    const prev = leadersByYear.get(e.yearGroup);
    if (!prev || pts > prev.pts) {
      leadersByYear.set(e.yearGroup, { entry: e, pts });
    }
  }

  const myYear = passport?.yearGroup || '';
  const prioritizedOrder =
    myYear && baseOrder.includes(myYear)
      ? [myYear, ...baseOrder.filter((yg) => yg !== myYear)]
      : baseOrder;

  const ordered = prioritizedOrder
    .filter((yg) => leadersByYear.has(yg))
    .map((yg) => ({ yg, ...leadersByYear.get(yg) }));

  if (ordered.length < 2) return '';

  return `
    <div class="wsr-yg-leaders-strip" aria-label="${isWeekly ? 'This Week' : 'Half-Term'} Year-Group Leaders">
      <div class="wsr-yg-leaders-head">
        <span class="wsr-yg-leaders-label">
          <i class="fa-solid fa-crown" aria-hidden="true"></i>
          <span>Top of Each Year</span>
        </span>
        <span class="wsr-yg-leaders-hint">Tap a year to view its board</span>
      </div>
      <div class="wsr-yg-leaders-list">
        ${ordered
          .map(({ yg, entry, pts }) => {
            const masked = isEntryStealthMasked(entry, staffOn);
            const label = masked ? 'Mystery Scholar' : escapeHtml(entry.callsign);
            const h = SIEGE_HOUSES[entry.house] || SIEGE_HOUSES.victory;
            const isMyYr = Boolean(myYear && yg === myYear);
            const thumbHtml = masked
              ? '<span class="wsr-avatar-stealth is-yg" aria-hidden="true">🕵️</span>'
              : buildCallsignThumbHtml(entry.callsign, 'yg', { interactive: false });
            return `
              <button
                type="button"
                class="wsr-yg-leader-chip ${isMyYr ? 'is-my-year' : ''}"
                data-house="${escapeHtml(h.id)}"
                onclick="window.wsrSetYear('${escapeHtml(yg)}');"
                title="Filter to ${escapeHtml(yg)} — leading ${isWeekly ? 'this week' : 'this half-term'} with ${pts.toLocaleString()} pts"
              >
                ${thumbHtml}
                <div class="wsr-yg-leader-info">
                  <div class="wsr-yg-leader-top">
                    <span class="wsr-yg-leader-yr">${escapeHtml(yg)}${isMyYr ? ' · Yours' : ''}</span>
                    <span class="wsr-yg-leader-pts">${pts.toLocaleString()}</span>
                  </div>
                  <span class="wsr-yg-leader-name">${label}</span>
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function buildFallbackPodiumTranscript(topThree, staffOn = false) {
  if (!Array.isArray(topThree) || topThree.length < 2) return '';
  const ordinals = ['first place', 'second place', 'third place'];
  return topThree
    .slice(0, 3)
    .map((e, idx) => {
      if (isEntryStealthMasked(e, staffOn)) {
        return `In ${ordinals[idx]} is a Mystery Scholar.`;
      }
      const d = getCallsignDossierSync(e.callsign);
      const era = d?.era ? ` (${d.era})` : '';
      return `In ${ordinals[idx]} is ${e.callsign}${era}.`;
    })
    .join(' ');
}

function buildPodiumAudioBarHtml(board, topThree, staffOn = false) {
  if (
    rankingsState.pillar !== 'academic' ||
    rankingsState.yearFilter !== 'ALL' ||
    rankingsState.houseFilter !== 'ALL' ||
    (isFullStaffBoardVisible(staffOn) && rankingsState.searchQuery.trim()) ||
    topThree.length < 2
  ) {
    return '';
  }

  if (topThree.some((e) => Boolean(e?.stealth))) {
    if (rankingsState.audioPlaying) stopPodiumAudioPlayback();
    return '';
  }

  const pa = board?.podiumAudio || null;
  const liveNames = topThree.map((e) => e.callsign).filter(Boolean).slice(0, 3);
  const liveTopThreeKey = liveNames.join('|');
  const cachedKey = String(
    pa?.topThreeKey || (Array.isArray(pa?.callsigns) ? pa.callsigns.join('|') : ''),
  );
  const isLocalDevOverride = Boolean(
    typeof window !== 'undefined' && window.__LOCAL_PODIUM_AUDIO_URL__,
  );
  const isFreshMatch = Boolean(pa?.hasAudio && pa?.id && cachedKey === liveTopThreeKey);

  if (!isLocalDevOverride && !isFreshMatch) {
    if (rankingsState.audioPlaying) stopPodiumAudioPlayback();
    return '';
  }

  const names = (pa?.callsigns?.length >= 2 ? pa.callsigns : liveNames).filter(Boolean).slice(0, 3);
  const transcript =
    String(pa?.transcript || '').trim() || buildFallbackPodiumTranscript(topThree, staffOn);
  const hasLiveAudio = isFreshMatch || isLocalDevOverride;

  if (!hasLiveAudio) return '';

  return `
    <div class="wsr-podium-audio-bar ${rankingsState.audioPlaying ? 'is-playing' : ''}" id="wsr-podium-audio-bar">
      <div class="wsr-audio-left">
        <div class="wsr-eq" aria-hidden="true">
          <span class="wsr-eq-bar"></span>
          <span class="wsr-eq-bar" style="height:7px;"></span>
          <span class="wsr-eq-bar" style="height:10px;"></span>
        </div>
        <div class="wsr-audio-left-text">
          <strong class="wsr-audio-heading">Top-3 Link</strong>
          <span class="wsr-audio-sep">&bull;</span>
          <span class="wsr-audio-names">${names.map(escapeHtml).join(' &bull; ')}</span>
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
              <span id="wsr-audio-timer" class="wsr-audio-timer">0:00</span>`
            : ''
        }
        ${
          transcript
            ? `<button type="button" class="wsr-audio-transcript-btn" onclick="window.wsrTogglePodiumTranscript();">
                ${rankingsState.transcriptOpen ? 'Hide' : 'Text'}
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

function shouldShowPodium(allMatches, showPodium, staffOn) {
  if (!showPodium) return false;
  if (isFullStaffBoardVisible(staffOn) && rankingsState.searchQuery.trim()) return false;
  const scoredMatches = allMatches.filter((e) => rankingsState.pillar === 'alumni' || e.displayPts > 0);
  return scoredMatches.length >= 2;
}

function triggerPodiumCelebrationBurst() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (document.body?.classList.contains('sen-mode')) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const wrap = document.querySelector('#wsr-podium-slot .wsr-podium-wrap');
  if (!wrap) return;
  wrap.querySelectorAll('.wsr-confetti-layer').forEach((el) => el.remove());

  const layer = document.createElement('div');
  layer.className = 'wsr-confetti-layer';
  layer.setAttribute('aria-hidden', 'true');
  const colors = ['#fbbf24', '#f59e0b', '#38bdf8', '#34d399', '#fb7185', '#fde68a'];

  for (let i = 0; i < 22; i++) {
    const piece = document.createElement('span');
    piece.className = 'wsr-confetti-piece';
    const leftPct = 10 + ((i * 37) % 80);
    const dx = ((i % 2 === 0 ? 1 : -1) * (18 + ((i * 13) % 44))).toFixed(0);
    const dy = (55 + ((i * 19) % 75)).toFixed(0);
    const rot = ((i % 2 === 0 ? 1 : -1) * (140 + ((i * 29) % 200))).toFixed(0);
    const delay = ((i % 7) * 0.045).toFixed(3);
    piece.style.left = `${leftPct}%`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.setProperty('--cx', `${dx}px`);
    piece.style.setProperty('--cy', `${dy}px`);
    piece.style.setProperty('--cr', `${rot}deg`);
    piece.style.animationDelay = `${delay}s`;
    layer.appendChild(piece);
  }
  wrap.appendChild(layer);
  setTimeout(() => {
    if (layer.parentNode) layer.remove();
  }, 1550);
}

function buildPodiumSectionHtml(board, allMatches, activeMeta, { showPodium = true, staffOn = false, passport = null } = {}) {
  if (!shouldShowPodium(allMatches, showPodium, staffOn)) return '';
  const scoredMatches = allMatches.filter((e) => rankingsState.pillar === 'alumni' || e.displayPts > 0);
  const topThree = scoredMatches.slice(0, 3);
  const fullStaff = isFullStaffBoardVisible(staffOn);
  const stageTitle =
    rankingsState.pillar === 'weekly'
      ? 'This Week’s Podium'
      : rankingsState.pillar === 'academic'
        ? 'Half-Term Awards Podium'
        : `${activeMeta.label} Podium`;

  return `
    <div class="wsr-podium-wrap">
      <div class="wsr-podium-header">
        <span class="wsr-podium-stage-label">
          <i class="fa-solid fa-crown" aria-hidden="true"></i>
          <span>${escapeHtml(stageTitle)}</span>
        </span>
        <button type="button" class="wsr-celebrate-btn" onclick="window.wsrTriggerCelebration();" title="Replay podium celebration">
          <i class="fa-solid fa-star" aria-hidden="true"></i>
          <span>Celebrate</span>
        </button>
      </div>
      <div class="wsr-podium-stage ${topThree.length === 2 ? 'is-two-only' : ''}" aria-label="Top ranked scholars">
        ${topThree
          .map((e, idx) => {
            const place = idx + 1;
            const rawName = String(e.callsign || 'Historical Scholar');
            const masked = isEntryStealthMasked(e, staffOn);
            const h = SIEGE_HOUSES[e.house] || SIEGE_HOUSES.victory;
            const isMe = Boolean(
              passport?.callsign &&
                e.callsign &&
                e.callsign.toLowerCase() === passport.callsign.toLowerCase() &&
                e.yearGroup === passport.yearGroup,
            );
            const safeAttr = escapeHtml(rawName).replace(/'/g, "\\'");
            const avatarSize = place === 1 ? 'podium-1' : 'podium-side';
            const rankBadgeText = place === 1 ? '👑 1st' : place === 2 ? '2nd' : '3rd';
            const avatarHtml = masked
              ? `<span class="wsr-avatar-stealth ${place === 1 ? 'is-podium-1' : 'is-podium-side'}" aria-hidden="true">🕵️</span>`
              : buildCallsignThumbHtml(rawName, avatarSize, { interactive: false });

            const displayName = masked ? 'Mystery Scholar' : escapeHtml(rawName);
            const speakBtn = !masked && e.callsign ? buildCallsignQuickSpeakBtnHtml(rawName) : '';
            const trophyBadge = !masked ? buildHalfTermTrophyBadgeHtml(e) : '';
            const exhibitCount = !masked
              ? countUnitExhibitsInIds(e.relicIds) || Number(e.relicsCount) || 0
              : 0;
            const museumPillHtml =
              exhibitCount > 0 && rankingsState.pillar !== 'alumni'
                ? `<button type="button" class="wsr-clue-pill wsr-clue-museum ${exhibitCount >= ALL_PILOT_UNIT_IDS.length * 6 ? 'is-complete' : ''}" onclick="event.stopPropagation(); window.wsrOpenScholarMuseum('${safeAttr}');" title="Inspect ${displayName}'s Unit Museum Exhibition Archive">🏛️ ${exhibitCount}</button>`
                : '';
            const staffStealthBadge =
              fullStaff && e.stealth
                ? '<span class="wsr-stealth-staff-badge" title="Stealth Mode ON — do not announce Callsign aloud in class">🕵️</span>'
                : '';
            const ptsStr =
              rankingsState.sortBy === 'quizzes' || rankingsState.sortBy === 'lessons'
                ? `${getQuizzesCompletedCount(e)}`
                : rankingsState.sortBy === 'combo'
                  ? `${Number(e.maxCombo) || 0}×`
                  : rankingsState.sortBy === 'wave'
                    ? `W${Number(e.bestWave) || 0}`
                    : e.displayPts.toLocaleString();
            const ptsUnit =
              rankingsState.sortBy === 'quizzes' || rankingsState.sortBy === 'lessons'
                ? 'rounds'
                : rankingsState.sortBy === 'combo'
                  ? 'streak'
                  : rankingsState.sortBy === 'wave'
                    ? 'wave'
                    : rankingsState.pillar === 'chess'
                      ? 'XP'
                      : 'pts';

            const clickAttr = masked ? '' : `onclick="window.wsrOpenCallsignProfile('${safeAttr}');"`;

            return `
              <article
                class="wsr-podium-col place-${place} ${isMe ? 'is-me' : ''} ${!masked ? 'is-clickable' : ''}"
                data-house="${escapeHtml(h.id)}"
                ${isMe ? 'id="wsr-my-row"' : ''}
                ${clickAttr}
                ${!masked ? `title="Tap to open ${displayName}'s portrait &amp; historical story"` : ''}
              >
                <div class="wsr-podium-avatar-wrap">
                  ${avatarHtml}
                  <span class="wsr-podium-medal place-${place}">${rankBadgeText}</span>
                </div>
                <div class="wsr-podium-title-row">
                  ${
                    masked
                      ? `<span class="wsr-podium-name-text">${displayName}</span>`
                      : `<button type="button" class="wsr-podium-name-btn" onclick="event.stopPropagation(); window.wsrOpenCallsignProfile('${safeAttr}');">${displayName}</button>`
                  }
                </div>
                <div class="wsr-podium-sub-row">
                  <span class="wsr-podium-yr">${escapeHtml(e.yearGroup || '—')}</span>
                  ${speakBtn}
                  ${trophyBadge}
                  ${isMe ? '<span class="wsr-me-tag">You</span>' : ''}
                  ${staffStealthBadge}
                </div>
                <div class="wsr-podium-score">
                  <strong>${ptsStr}</strong><span>${ptsUnit}</span>
                </div>
                ${
                  rankingsState.sortBy === 'points' &&
                  getAcademicYearTotal(e) > e.displayPts &&
                  (rankingsState.pillar === 'academic' || rankingsState.pillar === 'weekly')
                    ? `<div class="wsr-podium-yr-total">${getAcademicYearTotal(e).toLocaleString()} yr</div>`
                    : ''
                }
                <div class="wsr-podium-pedestal place-${place}" aria-hidden="true">
                  <span>${place === 1 ? '1ST' : place === 2 ? '2ND' : '3RD'}</span>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
      ${buildPodiumAudioBarHtml(board, topThree, staffOn)}
    </div>
  `;
}

function buildResultsRegionHtml(
  board,
  isKs2,
  staffOn,
  passport,
  { precomputedMatches = null, podiumShown = false } = {},
) {
  const fullStaff = isFullStaffBoardVisible(staffOn);
  const allMatches = precomputedMatches || computeFilteredEntries(board, isKs2, staffOn);
  const visibleRows = fullStaff
    ? allMatches.slice(0, rankingsState.visibleLimit)
    : allMatches.slice(0, PUBLIC_TOP_LIMIT);
  const activeMeta = PILLAR_META[rankingsState.pillar] || PILLAR_META.academic;
  const hasFilters =
    rankingsState.yearFilter !== 'ALL' ||
    rankingsState.houseFilter !== 'ALL' ||
    (fullStaff && Boolean(String(rankingsState.searchQuery || '').trim())) ||
    rankingsState.sortBy !== 'points';

  const filterDescParts = [];
  if (rankingsState.yearFilter !== 'ALL') filterDescParts.push(rankingsState.yearFilter);
  if (rankingsState.houseFilter !== 'ALL') {
    const hName = SIEGE_HOUSES[rankingsState.houseFilter]?.name || rankingsState.houseFilter;
    filterDescParts.push(`House ${hName}`);
  }
  if (fullStaff && rankingsState.searchQuery.trim()) {
    filterDescParts.push(`“${escapeHtml(rankingsState.searchQuery.trim())}”`);
  }
  if (rankingsState.sortBy !== 'points') {
    const sortNames = {
      weekly: 'Weekly Momentum',
      quizzes: 'Quizzes Completed',
      combo: 'Best Blitz Streak',
      wave: 'Best Siege Wave',
    };
    filterDescParts.push(sortNames[rankingsState.sortBy] || '');
  }

  const activeFilterBanner = hasFilters
    ? `
      <div class="wsr-active-filters-bar">
        <span>
          <strong>${fullStaff ? allMatches.length : Math.min(PUBLIC_TOP_LIMIT, allMatches.length)}</strong> ${allMatches.length === 1 ? 'scholar' : fullStaff ? 'scholars' : `of ${allMatches.length} (Top ${PUBLIC_TOP_LIMIT})`}
          ${filterDescParts.length ? ` &bull; ${filterDescParts.join(' &bull; ')}` : ''}
        </span>
        <button type="button" class="wsr-clear-btn" onclick="window.wsrClearFilters();">
          <i class="fa-solid fa-xmark"></i> Reset
        </button>
      </div>
    `
    : '';

  const listStartIdx = podiumShown ? 3 : 0;
  const listRows = visibleRows.slice(listStartIdx);

  const privacyFooterNote =
    !fullStaff && allMatches.length > 0
      ? `
      <div class="wsr-privacy-note">
        🔒 Showing the <strong>Top ${PUBLIC_TOP_LIMIT}</strong> to keep revision positive. Scholars outside Top 10 see their own rank privately on their bar, or can turn on <strong>🕵️ Stealth Mode</strong>.
      </div>
    `
      : '';

  let listContentHtml = '';
  if (visibleRows.length === 0) {
    listContentHtml = `
      <div class="wsr-empty-state">
        No scholars match <strong>${escapeHtml(activeMeta.shortLabel)}</strong>${
          filterDescParts.length ? ` (${filterDescParts.join(', ')})` : ''
        } yet.<br />
        ${
          hasFilters
            ? `<button type="button" class="wsr-clear-btn" style="margin-top:10px;" onclick="window.wsrClearFilters();">Clear Filters to See Everyone</button>`
            : 'Claim your Callsign and complete a Read-Aloud, 60%+ Quiz, Flashcard deck, Rapid Blitz, or Siege Defense round to take <strong>1st place</strong>.'
        }
      </div>
    `;
  } else if (listRows.length === 0 && podiumShown) {
    listContentHtml = `
      <div class="wsr-list-only-top3">
        Top ${visibleRows.length} ${visibleRows.length === 1 ? 'scholar' : 'scholars'} shown on the podium above. Complete a Quiz, Read-Aloud, Blitz, or Siege round to join the chase!
      </div>
      ${privacyFooterNote}
    `;
  } else {
    const dividerTitle = podiumShown
      ? fullStaff
        ? `All Contenders (#4–#${listStartIdx + listRows.length} of ${allMatches.length})`
        : `Chasing the Podium (#4–#${listStartIdx + listRows.length})`
      : fullStaff
        ? `Scholars (${listRows.length} of ${allMatches.length})`
        : `Top ${listRows.length}`;

    listContentHtml = `
      <div class="wsr-list-head">
        <span>${dividerTitle}</span>
        <span class="wsr-list-head-stamp">${escapeHtml(activeMeta.shortLabel)} &bull; ${formatRelativeUpdated(board.updatedAt)}</span>
      </div>
      <div class="wsr-rank-list" role="list" aria-label="${escapeHtml(activeMeta.label)} rankings">
        ${listRows
          .map((e, offset) => {
            const rankIdx = listStartIdx + offset;
            const rankNum = rankIdx + 1;
            const h = SIEGE_HOUSES[e.house] || SIEGE_HOUSES.victory;
            const hasScore = rankingsState.pillar === 'alumni' || e.displayPts > 0;
            const isMe = Boolean(
              passport.callsign &&
                e.callsign &&
                e.callsign.toLowerCase() === passport.callsign.toLowerCase() &&
                e.yearGroup === passport.yearGroup,
            );
            const masked = isEntryStealthMasked(e, staffOn);
            const rawHandle = String(e.callsign || 'Historical Scholar');
            const displayHandle = escapeHtml(rawHandle);
            const safeHandleAttr = escapeHtml(rawHandle).replace(/'/g, "\\'");

            const staffStealthBadge =
              fullStaff && e.stealth
                ? '<span class="wsr-stealth-staff-badge" title="Stealth Mode ON">🕵️ Stealth</span>'
                : '';
            const isLegacyRow = Boolean(e.callsign && !MASTER_HISTORICAL_CALLSIGNS.includes(rawHandle) && rankingsState.pillar !== 'alumni');
            const staffLegacyBadge =
              fullStaff && isLegacyRow
                ? '<span class="wsr-legacy-pill" title="Retired Callsign — click Swap Title to upgrade to a Role, Artefact or Place">Legacy</span>'
                : '';
            const multiDeviceBadge =
              fullStaff &&
              Number(e.multiDeviceFlagAt || 0) > Date.now() - 7 * 24 * 60 * 60 * 1000
                ? '<span class="wsr-multi-device-badge" title="Staff Alert: 2+ devices submitted quiz XP on this Callsign within 10 minutes">2+ devices</span>'
                : '';
            const staffLastActiveBadge =
              fullStaff && rankingsState.pillar !== 'alumni'
                ? Number(e.lastActiveAt || 0) > 0
                  ? `<span class="wsr-staff-active-tag" title="Last earned XP ${formatRelativeUpdated(e.lastActiveAt)}">${formatRelativeUpdated(e.lastActiveAt)}</span>`
                  : '<span class="wsr-staff-active-tag is-dormant" title="No XP recorded yet">No XP yet</span>'
                : '';

            const trophyBadge = !masked ? buildHalfTermTrophyBadgeHtml(e) : '';
            const exhibitCount = !masked
              ? countUnitExhibitsInIds(e.relicIds) || Number(e.relicsCount) || 0
              : 0;
            const museumPillHtml =
              exhibitCount > 0 && rankingsState.pillar !== 'alumni'
                ? `<button type="button" class="wsr-clue-pill wsr-clue-museum ${exhibitCount >= ALL_PILOT_UNIT_IDS.length * 6 ? 'is-complete' : ''}" onclick="event.stopPropagation(); window.wsrOpenScholarMuseum('${safeHandleAttr}');" title="Inspect ${displayHandle}'s Unit Museum Exhibition Archive">🏛️ ${exhibitCount}</button>`
                : '';
            const speakBtn = !masked && e.callsign ? buildCallsignQuickSpeakBtnHtml(rawHandle) : '';
            const quickLoginBtn =
              !passport?.callsign && !isMe && !masked && e.callsign && rankingsState.pillar !== 'alumni'
                ? `<button type="button" class="wsr-row-login-btn" title="Log in as ${displayHandle} on this device using your 4-digit PIN" onclick="window.wsrQuickLoginFromRow('${safeHandleAttr}', '${escapeHtml(e.yearGroup || 'Y10')}', '${escapeHtml(e.house || 'victory')}');">Log in</button>`
                : '';

            const metricDisplay =
              rankingsState.sortBy === 'quizzes' || rankingsState.sortBy === 'lessons'
                ? `${getQuizzesCompletedCount(e)}`
                : rankingsState.sortBy === 'combo'
                  ? `${Number(e.maxCombo) || 0}×`
                  : rankingsState.sortBy === 'wave'
                    ? `Wave ${Number(e.bestWave) || 0}`
                    : e.displayPts.toLocaleString();
            const metricUnit =
              rankingsState.sortBy === 'quizzes' || rankingsState.sortBy === 'lessons'
                ? 'rounds'
                : rankingsState.sortBy === 'combo'
                  ? 'streak'
                  : rankingsState.sortBy === 'wave'
                    ? ''
                    : rankingsState.pillar === 'chess'
                      ? 'XP'
                      : 'pts';
            const cumulSubline =
              rankingsState.sortBy === 'points'
                ? buildCumulativeScoreSublineHtml(e, e.displayPts, rankingsState.pillar)
                : '';

            const avatarHtml = masked
              ? '<span class="wsr-avatar-stealth is-row" aria-hidden="true">🕵️</span>'
              : e.callsign
                ? buildCallsignThumbHtml(rawHandle, 'row')
                : '';

            const rankBadgeHtml = !hasScore
              ? '<span class="wsr-rank-empty" title="Score points to earn a rank">—</span>'
              : rankNum <= 3
                ? `<span class="wsr-rk-badge wsr-rk-${rankNum}">${formatOrdinalRank(rankNum)}</span>`
                : `<span class="wsr-rank-num">${rankNum}</span>`;

            return `
              <div
                role="listitem"
                class="wsr-rank-row ${isMe ? 'is-me' : ''} ${hasScore && rankNum === 1 ? 'top-one' : ''}"
                data-house="${escapeHtml(h.id)}"
                ${isMe ? 'id="wsr-my-row"' : ''}
              >
                <div class="wsr-rank-pos">${rankBadgeHtml}</div>
                <div class="wsr-rank-avatar" data-house="${escapeHtml(h.id)}">
                  ${avatarHtml}
                </div>
                <div class="wsr-rank-main">
                  <div class="wsr-rank-name-line">
                    ${
                      masked
                        ? `<span class="wsr-stealth-name">Mystery Scholar</span>${isMe ? '<span class="wsr-me-tag">You (Stealth)</span>' : ''}`
                        : `<button type="button" class="wsr-callsign-link" title="Read historical bio for ${displayHandle}" onclick="window.wsrOpenCallsignProfile('${safeHandleAttr}');">${displayHandle}</button>${trophyBadge}${speakBtn}${staffLegacyBadge}${staffStealthBadge}${multiDeviceBadge}${staffLastActiveBadge}${isMe ? '<span class="wsr-me-tag">You</span>' : ''}`
                    }
                  </div>
                  <div class="wsr-rank-meta-line">
                    <span class="wsr-row-yr">${escapeHtml(e.yearGroup || '—')}</span>
                    ${museumPillHtml}
                    ${buildBreakdownHtml(e, rankingsState.pillar, 3)}
                  </div>
                  ${
                    fullStaff && rankingsState.pillar !== 'alumni'
                      ? `<div class="wsr-staff-row-actions">
                          ${
                            isLegacyRow
                              ? `<button type="button" class="wsr-staff-mini-btn is-success" title="Swap this retired handle to a Historical Role, Artefact or Place" onclick="window.wsrStaffRenameEntry('${escapeHtml(e.id)}', '${safeHandleAttr}');">Swap Title</button>`
                              : ''
                          }
                          <button type="button" class="wsr-staff-mini-btn" title="Unlock PIN so genuine pupil can claim a new 4-digit PIN" onclick="window.wsrStaffResetPin('${escapeHtml(e.id)}');">Unlock PIN</button>
                          <button type="button" class="wsr-staff-mini-btn danger" title="Remove entry" onclick="window.wsrStaffDeleteEntry('${escapeHtml(e.id)}');">Delete</button>
                        </div>`
                      : ''
                  }
                </div>
                <div class="wsr-rank-score">
                  <div class="wsr-rank-pts">${metricDisplay}${metricUnit ? ` <span>${metricUnit}</span>` : ''}</div>
                  ${cumulSubline}
                  ${quickLoginBtn}
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
      ${
        fullStaff && allMatches.length > visibleRows.length
          ? `<div class="wsr-show-more-wrap">
              <button type="button" class="wsr-action-btn" onclick="window.wsrShowMoreRows();">
                Show More Scholars (${visibleRows.length} of ${allMatches.length} shown)
              </button>
            </div>`
          : ''
      }
      ${privacyFooterNote}
    `;
  }

  return `
    ${activeFilterBanner}
    <div class="wsr-table-region">
      ${listContentHtml}
    </div>
  `;
}

function buildStickyMeBarHtml(board, isKs2, staffOn, passport, allMatches, activeMeta) {
  if (!passport?.callsign) {
    return `
      <aside class="wsr-sticky-me is-guest" aria-label="Claim your Historical Callsign">
        <div class="wsr-sticky-me-left">
          <span class="wsr-sticky-guest-icon" aria-hidden="true">🎭</span>
          <div class="wsr-sticky-me-text">
            <strong>Join the School Rankings</strong>
            <span>Pick a Callsign to save points</span>
          </div>
        </div>
        <button type="button" class="wsr-action-btn primary wsr-sticky-cta" onclick="window.wsrOpenPassportEditor();">
          Claim / Log In
        </button>
      </aside>
    `;
  }

  const myMatchIdx = allMatches.findIndex(
    (e) => e && e.callsign && e.callsign.toLowerCase() === passport.callsign.toLowerCase(),
  );
  const myMatch = myMatchIdx >= 0 ? allMatches[myMatchIdx] : null;
  const fallbackEntry = !myMatch
    ? (Array.isArray(board.entries) ? board.entries : []).find(
        (e) => e && e.callsign && e.callsign.toLowerCase() === passport.callsign.toLowerCase(),
      )
    : null;
  const myHouse = SIEGE_HOUSES[myMatch?.house || fallbackEntry?.house || passport.house] || SIEGE_HOUSES.victory;
  const myPts = myMatch ? myMatch.displayPts : fallbackEntry ? getAcademicSeasonTotal(fallbackEntry) : 0;

  let deltaText = '';
  if (myMatch && myMatchIdx === 0 && myMatch.displayPts > 0) {
    deltaText = `👑 1st Place • ${myPts.toLocaleString()} pts`;
  } else if (myMatch && myMatchIdx > 0 && rankingsState.sortBy === 'points') {
    const above = allMatches[myMatchIdx - 1];
    const gap = Math.max(1, (Number(above?.displayPts) || 0) - myMatch.displayPts);
    deltaText = `⚡ ${gap.toLocaleString()} pts behind #${myMatchIdx}`;
  } else if (myMatch) {
    deltaText = `${myPts.toLocaleString()} ${activeMeta.shortLabel} pts`;
  } else if (fallbackEntry) {
    deltaText = `${myPts.toLocaleString()} Half-Term pts (${passport.yearGroup})`;
  } else {
    deltaText = 'Complete a quiz or story to score!';
  }

  const rankBadge = myMatch ? `#${myMatchIdx + 1}` : '—';
  const avatarHtml = passport.stealth
    ? '<span class="wsr-avatar-stealth is-sticky" aria-hidden="true">🕵️</span>'
    : buildCallsignThumbHtml(passport.callsign, 'sticky', { interactive: false });

  return `
    <aside class="wsr-sticky-me" aria-label="Your standing on the leaderboard">
      <button type="button" class="wsr-sticky-me-jump" onclick="${myMatch ? 'window.wsrJumpToMe();' : 'window.wsrOpenPassportEditor();'}" title="${myMatch ? 'Jump to your position' : 'Open your Pupil Passport'}">
        <span class="wsr-sticky-rank">${rankBadge}</span>
        ${avatarHtml}
        <div class="wsr-sticky-me-text">
          <strong>${escapeHtml(passport.callsign)}</strong>
          <span>${deltaText}</span>
        </div>
      </button>
      <div class="wsr-sticky-me-actions">
        <button type="button" class="wsr-sticky-edit-btn" onclick="window.wsrOpenPassportEditor();" title="Passport, PIN &amp; Stealth Mode">
          <i class="fa-solid fa-sliders" aria-hidden="true"></i>
          <span>Passport</span>
        </button>
      </div>
    </aside>
  `;
}

function buildBoardWorkspaceHtml(board, isKs2, staffOn, passport, { showPodium = true, precomputedMatches = null } = {}) {
  const fullStaff = isFullStaffBoardVisible(staffOn);
  const yearTabs = getAvailableYearTabs(board, isKs2);
  const hasAlumni = Array.isArray(board.alumniHall) && board.alumniHall.length > 0;
  const tabKeys = ['academic', 'weekly', 'quiz', 'blitz', 'siege', 'chess'];
  if (hasAlumni) tabKeys.push('alumni');

  if (!tabKeys.includes(rankingsState.pillar)) {
    rankingsState.pillar = 'academic';
  }
  const activeMeta = PILLAR_META[rankingsState.pillar] || PILLAR_META.academic;
  const allMatches = precomputedMatches || computeFilteredEntries(board, isKs2, staffOn);
  const podiumShown = shouldShowPodium(allMatches, showPodium, staffOn);
  const isWeekly = rankingsState.pillar === 'weekly';

  return `
    <section class="wsr-board-card" aria-label="School Rankings Leaderboards">
      <div id="wsr-podium-slot">
        ${buildPodiumSectionHtml(board, allMatches, activeMeta, { showPodium, staffOn, passport })}
      </div>

      ${showPodium ? buildYearGroupLeadersStripHtml(board, isKs2, staffOn, passport) : ''}

      <div class="wsr-filter-bar">
        <div class="wsr-seg-group" role="tablist" aria-label="Primary timeframe">
          <button
            type="button"
            role="tab"
            id="wsr-tab-academic"
            class="wsr-seg-btn ${rankingsState.pillar === 'academic' ? 'active' : ''}"
            aria-selected="${rankingsState.pillar === 'academic'}"
            onclick="window.wsrSetPillar('academic');"
          >
            Half-Term
          </button>
          <button
            type="button"
            role="tab"
            id="wsr-tab-weekly"
            class="wsr-seg-btn ${isWeekly ? 'active' : ''}"
            aria-selected="${isWeekly}"
            onclick="window.wsrSetPillar('weekly');"
          >
            This Week
          </button>
        </div>

        <div class="wsr-filter-selects">
          <select
            id="wsr-pillar-select"
            class="wsr-compact-select"
            aria-label="Leaderboard category"
            onchange="window.wsrSetPillar(this.value);"
          >
            ${tabKeys
              .filter((key) => key !== 'weekly')
              .map((key) => {
                const mobileShort =
                  key === 'academic'
                    ? 'All'
                    : key === 'quiz'
                      ? 'Quiz'
                      : key === 'blitz'
                        ? 'Blitz'
                        : key === 'siege'
                          ? 'Siege'
                          : key === 'chess'
                            ? 'Chess'
                            : 'Alumni';
                const isSel =
                  rankingsState.pillar === key || (rankingsState.pillar === 'weekly' && key === 'academic');
                return `<option value="${key}" ${isSel ? 'selected' : ''}>${escapeHtml(mobileShort)}</option>`;
              })
              .join('')}
          </select>

          <select
            id="wsr-year-select"
            class="wsr-compact-select"
            aria-label="Filter by Year Group"
            onchange="window.wsrSetYear(this.value);"
          >
            ${yearTabs
              .map(
                (yg) => `<option value="${yg}" ${rankingsState.yearFilter === yg ? 'selected' : ''}>${yg === 'ALL' ? 'Years' : yg}</option>`,
              )
              .join('')}
          </select>
        </div>
      </div>

      ${
        fullStaff
          ? `<div class="wsr-staff-filter-row">
              <select
                id="wsr-staff-activity-filter"
                class="wsr-sort-select"
                aria-label="Staff half-term activity filter"
                onchange="window.wsrSetActivityFilter(this.value);"
              >
                <option value="ALL" ${rankingsState.activityFilter === 'ALL' ? 'selected' : ''}>Activity: All Scholars</option>
                <option value="active" ${rankingsState.activityFilter === 'active' ? 'selected' : ''}>Active This Half-Term (&gt;0)</option>
                <option value="inactive" ${rankingsState.activityFilter === 'inactive' ? 'selected' : ''}>0 pts This Half-Term</option>
              </select>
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
                <option value="points" ${rankingsState.sortBy === 'points' ? 'selected' : ''}>Sort: Category</option>
                <option value="quizzes" ${rankingsState.sortBy === 'quizzes' ? 'selected' : ''}>Sort: Quizzes</option>
                <option value="combo" ${rankingsState.sortBy === 'combo' ? 'selected' : ''}>Sort: Blitz Streak</option>
                <option value="wave" ${rankingsState.sortBy === 'wave' ? 'selected' : ''}>Sort: Siege Wave</option>
              </select>
            </div>`
          : ''
      }

      <div id="wsr-results-region" role="tabpanel" aria-labelledby="wsr-tab-${rankingsState.pillar}">
        ${buildResultsRegionHtml(board, isKs2, staffOn, passport, { precomputedMatches: allMatches, podiumShown })}
      </div>
    </section>
  `;
}

function buildStaffStripHtml(board, staffOn) {
  const chessWindowUntil = Number(board.chessClaimWindowUntil || 0);
  const chessWindowMinsLeft =
    chessWindowUntil > Date.now() ? Math.max(1, Math.ceil((chessWindowUntil - Date.now()) / 60000)) : 0;

  if (staffOn) {
    const previewingPupil = Boolean(rankingsState.staffPreviewPupilView);
    const allEntries = Array.isArray(board?.entries) ? board.entries.filter((e) => e && e.callsign) : [];
    const activeHalfTermCount = allEntries.filter((e) => getAcademicSeasonTotal(e) > 0).length;
    const activePct = allEntries.length > 0 ? Math.round((activeHalfTermCount / allEntries.length) * 100) : 0;
    return `
      <div class="wsr-staff-bar ${previewingPupil ? 'is-pupil-preview' : ''}">
        <div>
          <strong class="wsr-staff-title">Staff Controls:</strong>
          <span class="wsr-staff-uptake-pill" title="Scholars who have earned at least 1 Academic point since the last Half-Term Reset">
            Active this half-term: <strong>${activeHalfTermCount} / ${allEntries.length}</strong> (${activePct}%)
          </span>
          <span class="wsr-staff-hint">
            ${
              previewingPupil
                ? '<strong>Previewing Pupil Top-10 View</strong> (Stealth scholars appear as Mystery Scholar).'
                : chessWindowMinsLeft > 0
                  ? `<strong class="wsr-chess-window-title">Chess Club Claim Window OPEN (${chessWindowMinsLeft}m left)</strong> — Full board shown.`
                  : 'Full board shown.'
            }
          </span>
        </div>
        <div class="wsr-staff-actions">
          <button type="button" class="wsr-staff-mini-btn" onclick="window.wsrToggleStaffPupilPreview();">
            ${previewingPupil ? '🔓 Back to Full Staff View' : '👁️ Preview Pupil Top-10'}
          </button>
          ${
            chessWindowMinsLeft > 0
              ? `<button type="button" class="wsr-staff-mini-btn danger" onclick="window.wsrStaffToggleChessWindow(0);">Close Chess Window</button>`
              : `<button type="button" class="wsr-staff-mini-btn is-success" onclick="window.wsrStaffToggleChessWindow(10);">Open 10-Min Chess Window</button>`
          }
          <button type="button" class="wsr-staff-mini-btn" onclick="window.wsrStaffRefreshPodiumAudio();">
            Refresh Podium Audio
          </button>
          <button type="button" class="wsr-staff-mini-btn danger" onclick="window.wsrStaffNewTermReset();">
            Start New Half-Term Reset
          </button>
          <button type="button" class="wsr-staff-mini-btn" onclick="window.wsrLockStaffControls();">
            🔒 Lock
          </button>
        </div>
      </div>
    `;
  }

  if (chessWindowMinsLeft > 0) {
    return `
      <div class="wsr-staff-bar is-chess-open">
        <div>
          <strong class="wsr-chess-window-title">Chess Club 10-Minute Claim Window is OPEN (${chessWindowMinsLeft}m left)</strong>
          <span class="wsr-chess-window-sub">Chess Team: pick your Club Callsign and lock your 4-digit PIN now.</span>
        </div>
      </div>
    `;
  }

  return '';
}

/* ==========================================================================
   FULL-PAGE RENDERER (PRIMARY DESTINATION FROM SIDEBAR & HEADER)
   ========================================================================== */

function formatShortMilestone(n) {
  const num = Number(n) || 0;
  if (num >= 1000) {
    const k = num / 1000;
    return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(num);
}

function computeSchoolMilestoneProgress(totalPts) {
  const pts = Math.max(0, Number(totalPts) || 0);
  let target = SCHOOL_MILESTONE_LADDER.find((m) => m > pts);
  if (!target) {
    target = Math.ceil((pts + 1) / 25000) * 25000;
  }
  const prevMilestones = SCHOOL_MILESTONE_LADDER.filter((m) => m <= pts);
  const lastUnlocked = prevMilestones.length > 0 ? prevMilestones[prevMilestones.length - 1] : 0;
  const pct = Math.min(100, Math.max(pts > 0 ? 3 : 0, Math.round((pts / target) * 100)));
  const remaining = Math.max(0, target - pts);

  const candidates = SCHOOL_MILESTONE_LADDER.filter((m) => m < target)
    .map((m) => ({ value: m, pct: Math.round((m / target) * 100), reached: pts >= m, isTarget: false }))
    .filter((cp) => cp.pct >= 16 && cp.pct <= 86);

  const spaced = [];
  for (let i = candidates.length - 1; i >= 0; i--) {
    const cp = candidates[i];
    if (spaced.length >= 3) break;
    if (spaced.every((kept) => Math.abs(kept.pct - cp.pct) >= 16)) {
      spaced.unshift(cp);
    }
  }
  const checkpoints = [...spaced, { value: target, pct: 100, reached: pts >= target, isTarget: true }];

  return { target, lastUnlocked, pct, remaining, checkpoints };
}

function buildMilestoneStripHtml(eligibleEntries) {
  const totalAcademicPts = eligibleEntries.reduce((acc, e) => acc + getAcademicYearTotal(e), 0);
  const { target, lastUnlocked, pct } = computeSchoolMilestoneProgress(totalAcademicPts);
  const estHours = formatEstimatedStudyHours(totalAcademicPts);
  const estLessons = totalAcademicPts > 0 ? Math.max(1, Math.round((totalAcademicPts / 250) * (60 / 50))) : 0;
  const totalSessions = eligibleEntries.reduce(
    (acc, e) => acc + (Number(e.bankedYearQuizzes) || 0) + getQuizzesCompletedCount(e),
    0,
  );
  const totalStories = eligibleEntries.reduce(
    (acc, e) => acc + (Number(e.bankedYearStories) || 0) + (Number(e.storiesCompleted) || 0),
    0,
  );
  const activeScholars = eligibleEntries.filter((e) => getAcademicYearTotal(e) > 0).length;

  return `
    <section class="wsr-milestone-card" aria-label="Whole-School Academic Year Revision Milestone">
      <div class="wsr-milestone-top">
        <div class="wsr-milestone-heading">
          <span>🎯 Whole-School Revision Target</span>
          ${
            lastUnlocked > 0
              ? `<span class="wsr-milestone-unlocked">🎉 ${lastUnlocked.toLocaleString()}+ Unlocked</span>`
              : ''
          }
        </div>
        <div class="wsr-milestone-counter">
          <strong>${totalAcademicPts.toLocaleString()}</strong> / ${target.toLocaleString()} Year Pts (${pct}%)
        </div>
      </div>
      <div class="wsr-milestone-bar-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Whole-school revision milestone progress">
        <div class="wsr-milestone-bar-fill" style="width:${pct}%;"></div>
      </div>
      <div class="wsr-milestone-chips">
        <span class="wsr-milestone-chip" title="Honest estimate at ~250 pts/hr across quizzes, reading, and active study">
          ⏱️ est. ~${estHours} hrs active revision${estLessons > 0 ? ` (≈ ${estLessons.toLocaleString()} extra lessons)` : ''}
        </span>
        <span class="wsr-milestone-chip">
          🧠 ${totalSessions.toLocaleString()} retrieval ${totalSessions === 1 ? 'session' : 'sessions'}
        </span>
        ${
          totalStories > 0
            ? `<span class="wsr-milestone-chip">📖 ${totalStories.toLocaleString()} read-aloud ${totalStories === 1 ? 'story' : 'stories'}</span>`
            : ''
        }
        <span class="wsr-milestone-chip">
          🏛️ ${activeScholars.toLocaleString()} active ${activeScholars === 1 ? 'scholar' : 'scholars'}
        </span>
      </div>
    </section>
  `;
}

function isLegacyHandleAbsentFromBoard(board, legacyCallsign) {
  const legacyName = String(legacyCallsign || '').trim();
  if (!legacyName) return false;
  const entries = Array.isArray(board?.entries) ? board.entries : [];
  if (entries.length === 0 || rankingsState.isRefreshing) return false;
  return !entries.some(
    (e) => e && e.callsign && e.callsign.toLowerCase() === legacyName.toLowerCase(),
  );
}

function buildLegacyMigrationBannerHtml(board, passport, idPrefix = 'wsr-mig') {
  const legacyName = String(passport?.legacyCallsign || '').trim();
  if (!legacyName) return '';
  const matched = (Array.isArray(board?.entries) ? board.entries : []).find(
    (e) => e && e.callsign && e.callsign.toLowerCase() === legacyName.toLowerCase(),
  );
  if (isLegacyHandleAbsentFromBoard(board, legacyName)) {
    const isDialog = idPrefix === 'wsr-dlg-mig';
    return `
      <section class="wsr-migrate-banner" id="${idPrefix}-banner" aria-label="Already swapped on another device">
        <div class="wsr-migrate-head">
          <div class="wsr-migrate-badge">🔄 Already Swapped on Another Device?</div>
          <div class="wsr-migrate-pts-pill">
            <strong>${escapeHtml(legacyName)}</strong>
            <span>&bull; Retired handle</span>
          </div>
        </div>
        <h2 class="wsr-migrate-title">Log In With Your New Historical Title</h2>
        <p class="wsr-migrate-copy"${isDialog ? ' style="margin-bottom:0;"' : ''}>
          <strong>${escapeHtml(legacyName)}</strong> is no longer on the live board &mdash; if you already swapped to a new Historical Title on another device (like a desktop or laptop), simply log in with your new Title and 4-digit PIN to sync this device.
        </p>
        ${
          isDialog
            ? ''
            : `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
                <button type="button" class="wsr-save-btn" onclick="window.wsrOpenReturningLoginFromLegacy();">
                  🔑 Log In With My New Title
                </button>
              </div>`
        }
      </section>
    `;
  }
  const savedPts = matched ? getAcademicSeasonTotal(matched) : 0;
  const savedChess = Number(matched?.chessPts) || 0;
  const myHouse = SIEGE_HOUSES[matched?.house || passport?.house] || SIEGE_HOUSES.victory;
  const selectId = `${idPrefix}-callsign`;
  const teaserId = `${idPrefix}-teaser`;
  const pinId = `${idPrefix}-pin`;
  const btnId = `${idPrefix}-submit-btn`;

  return `
    <section class="wsr-migrate-banner" id="${idPrefix}-banner" aria-label="Choose your new Historical Title">
      <div class="wsr-migrate-head">
        <div class="wsr-migrate-badge">✨ New Historical Titles</div>
        <div class="wsr-migrate-pts-pill">
          <strong>${escapeHtml(legacyName)}</strong>
          ${savedPts > 0 ? `<span>&bull; ${savedPts.toLocaleString()} pts safe</span>` : ''}
          ${savedChess > 0 ? `<span>&bull; ${savedChess} Chess XP</span>` : ''}
        </div>
      </div>
      <h2 class="wsr-migrate-title">Pick Your New Historical Title!</h2>
      <p class="wsr-migrate-copy">
        We’ve refreshed the Callsign list with new Historical Roles, Artefacts &amp; Places linked to your courses.
        Pick a new title below — all of your points and 4-digit PIN carry straight across.
      </p>
      <form class="wsr-migrate-form" onsubmit="event.preventDefault(); window.wsrSubmitLegacyMigration(this);">
        <div class="wsr-field wsr-span-full">
          <label for="${selectId}">
            Choose Your New Historical Title
            <button type="button" class="wsr-random-btn" onclick="window.wsrRollRandomCallsign('${selectId}');">🎲 Random</button>
          </label>
          <div class="wsr-callsign-row">
            <input type="search" placeholder="🔍 Filter Roles, Artefacts &amp; Places…" oninput="window.wsrFilterCallsignSelect(this.value, '${selectId}');" />
            <select id="${selectId}" data-mig-callsign="1" onchange="window.wsrUpdateTeaserFor('${teaserId}', this.value);" required>
              ${renderCallsignSelectOptionsHTML('', '', '', { mode: 'new' })}
            </select>
          </div>
          <div id="${teaserId}" class="wsr-signup-teaser">${buildSignupTeaserInnerHtml('')}</div>
        </div>
        <div class="wsr-field">
          <label for="${pinId}">Confirm Your 4-Digit PIN</label>
          <input id="${pinId}" data-mig-pin="1" type="text" inputmode="numeric" maxlength="4" pattern="\\d{4}" value="${escapeHtml(passport.claimPin || '')}" required />
        </div>
        <div class="wsr-migrate-submit-wrap">
          <button type="submit" class="wsr-save-btn" id="${btnId}" data-mig-submit="1">
            ✨ Swap Title &amp; Keep All Points
          </button>
        </div>
      </form>
      ${
        rankingsState.statusMsg
          ? `<div class="wsr-status-msg ${rankingsState.statusMsg.ok ? 'is-ok' : 'is-err'}">
              <span>${escapeHtml(rankingsState.statusMsg.text)}</span>
            </div>`
          : ''
      }
    </section>
  `;
}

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
  const allMatches = computeFilteredEntries(board, isKs2, staffOn);
  const activeMeta = PILLAR_META[rankingsState.pillar] || PILLAR_META.academic;

  container.innerHTML = `
    <div class="wsr-page" id="wsr-page-root">
      ${buildHeroHeaderHtml(board, passport, isKs2, staffOn, eligibleEntries)}

      ${!staffOn ? buildStaffStripHtml(board, false) : ''}

      ${buildLegacyMigrationBannerHtml(board, passport)}

      ${buildHouseCupHtml(board)}

      ${buildBoardWorkspaceHtml(board, isKs2, staffOn, passport, { showPodium: true, precomputedMatches: allMatches })}

      <details class="wsr-guide-box">
        <summary class="wsr-guide-summary">
          <span><i class="fa-solid fa-circle-question wsr-guide-icon"></i> How Half-Term Prizes &amp; Points Work</span>
          <span class="wsr-guide-toggle" aria-hidden="true">
            <span class="wsr-guide-toggle-closed">Expand ▾</span>
            <span class="wsr-guide-toggle-open">Hide ▴</span>
          </span>
        </summary>
        <div class="wsr-guide-grid">
          <div class="wsr-guide-item">
            <strong>Half-Term Chocolate Bar Race</strong>
            Hold <strong>1st Place</strong> on Academic Overall on the last day of half-term to win <del style="opacity:0.65;">a Healthy Bunch of Broccoli 🥦</del> the <strong>Large Chocolate Bar</strong>! Tap any Callsign to read their story and hear Studio Historian audio.
          </div>
          <div class="wsr-guide-item">
            <strong>Academic Overall vs Chess Club</strong>
            Your Academic score combines verified 60%+ <strong>Quizzing &amp; Flashcards</strong>, <strong>Literary Companion Read-Alouds (+25 pts)</strong>, <strong>Arcade Games</strong>, <strong>Rapid Blitz</strong>, and <strong>Siege Defense</strong> — banked automatically once you log in. Chess Club XP lives on its own tab.
          </div>
          <div class="wsr-guide-item">
            <strong>Half-Term Resets, Year Totals &amp; Stealth Mode</strong>
            Live scores reset to <strong>0 every half-term</strong> while previous points stay banked as your <strong>Year Total</strong>. Only Top 10 are public, and anyone can turn on <strong>🕵️ Stealth Mode</strong>.
          </div>
        </div>
        <div class="wsr-guide-eef">
          Grounded in Education Endowment Foundation (EEF) research on <strong>spaced retrieval</strong> and <strong>shared reading aloud</strong> — building long-term memory, historical vocabulary, and disciplinary literacy.
        </div>
      </details>

      ${buildStickyMeBarHtml(board, isKs2, staffOn, passport, allMatches, activeMeta)}
    </div>
  `;

  if (!rankingsState.celebrationFired && shouldShowPodium(allMatches, true, staffOn)) {
    rankingsState.celebrationFired = true;
    requestAnimationFrame(() => triggerPodiumCelebrationBurst());
  }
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
  if (options?.openPassport) {
    openPassportDialog();
  }

  loadCallsignDossiers().then(() => {
    if (isPageMounted()) renderSchoolRankingsPageDOM();
    if (isPassportDialogOpen()) renderPassportDialogDOM();
  });

  rankingsState.isRefreshing = true;
  const fresh = await fetchWholeSchoolRankings();
  rankingsState.isRefreshing = false;
  rankingsState.board = fresh;
  const refreshedPassport = loadUnifiedPupilPassport(isKs2Context());
  if (refreshedPassport.legacyCallsign && isLegacyHandleAbsentFromBoard(fresh, refreshedPassport.legacyCallsign)) {
    rankingsState.passportMode = 'login';
  }
  if (isPageMounted()) {
    renderSchoolRankingsPageDOM();
  }
  if (isPassportDialogOpen()) {
    renderPassportDialogDOM();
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
    <div class="wsr-modal" role="dialog" aria-modal="true" aria-label="Whole-School Rankings" onclick="event.stopPropagation();">
      <div class="wsr-header">
        <div class="wsr-title-wrap">
          <h2>Hall of Fame &amp; Rankings</h2>
          <p>Hold <strong>1st Place</strong> on Academic Overall on the last day of half-term to win the <strong>Large Chocolate Bar</strong> (${isKs2 ? 'Years 3–6' : 'Years 6–11'})</p>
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

        ${buildLegacyMigrationBannerHtml(board, passport)}

        ${buildHouseCupHtml(board)}

        ${buildBoardWorkspaceHtml(board, isKs2, staffOn, passport, { showPodium: false })}

        ${buildPassportCardHtml(board, passport, isKs2, { includeStanding: false, staffOn })}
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
  if (isPassportDialogOpen()) {
    renderPassportDialogDOM();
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
  const allMatches = computeFilteredEntries(board, isKs2, staffOn);
  const activeMeta = PILLAR_META[rankingsState.pillar] || PILLAR_META.academic;
  const showPodium = isPageMounted();
  const podiumShown = shouldShowPodium(allMatches, showPodium, staffOn);
  const podiumSlot = document.getElementById('wsr-podium-slot');
  if (podiumSlot) {
    podiumSlot.innerHTML = buildPodiumSectionHtml(board, allMatches, activeMeta, {
      showPodium,
      staffOn,
      passport,
    });
  }
  region.innerHTML = buildResultsRegionHtml(board, isKs2, staffOn, passport, {
    precomputedMatches: allMatches,
    podiumShown,
  });
}

export async function openSchoolRankingsModal(initialYear = 'ALL', options = {}) {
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
  if (options?.openPassport) {
    rankingsState.passportOpen = true;
  }
  if (options?.passportMode === 'login' || options?.passportMode === 'new') {
    rankingsState.passportMode = options.passportMode;
  }
  rankingsState.board = readLocalSchoolBoard();
  renderWholeSchoolModalDOM();

  if (options?.openPassport) {
    setTimeout(() => {
      const box = document.getElementById('wsr-passport-box');
      if (box) {
        box.open = true;
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 35);
  }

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

function buildCallsignThumbHtml(callsign, size = 'row', { interactive = true } = {}) {
  const cleanName = String(callsign || '').trim();
  if (!cleanName) return '';
  const d = getCallsignDossierSync(cleanName);
  const monogram = escapeHtml(d?.monogram || computeMonogram(cleanName));
  const theme = getMedallionTheme(d?.kind);
  const safeAttr = escapeHtml(cleanName).replace(/'/g, "\\'");
  const pxMap = {
    'podium-1': 96,
    'podium-side': 76,
    podium: 76,
    passport: 64,
    row: 56,
    sticky: 44,
    yg: 36,
    topbar: 28,
  };
  const px = pxMap[size] || 56;
  const posStyle = d?.portraitPosition ? ` style="object-position:${escapeHtml(d.portraitPosition)};"` : '';
  const inner = d?.portrait
    ? `<img src="${escapeHtml(getAssetUrl(d.portrait))}" alt="" width="${px}" height="${px}"${posStyle} loading="lazy" decoding="async" onerror="window._wsrThumbFallback(this, '${safeAttr}');" />`
    : `<span class="wsr-avatar-mono" style="--med-bg1:${theme.bg1};--med-bg2:${theme.bg2};--med-accent:${theme.accent};">${monogram}</span>`;
  if (!interactive) {
    return `<span class="wsr-avatar-btn wsr-avatar-${size}" aria-hidden="true">${inner}</span>`;
  }
  return `<button type="button" class="wsr-avatar-btn wsr-avatar-${size}" onclick="window.wsrOpenCallsignProfile('${safeAttr}');" aria-hidden="true" tabindex="-1">${inner}</button>`;
}

function buildCallsignQuickSpeakBtnHtml(callsign) {
  const cleanName = String(callsign || '').trim();
  if (!cleanName) return '';
  const dossier = getCallsignDossierSync(cleanName);
  if (!dossier || dossier.audioPending) return '';
  const safeAttr = escapeHtml(cleanName).replace(/'/g, "\\'");
  const isPlaying = Boolean(inlineIntroActiveCallsign && inlineIntroActiveCallsign === cleanName && inlineIntroAudioEl && !inlineIntroAudioEl.paused);
  return `<button type="button" class="wsr-speak-btn${isPlaying ? ' is-playing' : ''}" data-callsign="${escapeHtml(cleanName)}" onclick="event.stopPropagation(); window.wsrToggleInlineIntro(this, '${safeAttr}');" title="${isPlaying ? 'Stop quick intro' : `Hear quick intro for ${escapeHtml(cleanName)}`}" aria-label="${isPlaying ? `Stop quick intro for ${escapeHtml(cleanName)}` : `Hear quick intro for ${escapeHtml(cleanName)}`}" aria-pressed="${isPlaying ? 'true' : 'false'}"><i class="fa-solid ${isPlaying ? 'fa-stop' : 'fa-volume-high'}" aria-hidden="true"></i></button>`;
}

let inlineIntroAudioEl = null;
let inlineIntroActiveCallsign = '';

function syncInlineSpeakButtons() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.wsr-speak-btn').forEach((btn) => {
    const cs = btn.getAttribute('data-callsign') || '';
    const active = Boolean(inlineIntroActiveCallsign && cs === inlineIntroActiveCallsign && inlineIntroAudioEl && !inlineIntroAudioEl.paused);
    btn.classList.toggle('is-playing', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.title = active ? 'Stop quick intro' : `Hear quick intro for ${cs}`;
    btn.innerHTML = `<i class="fa-solid ${active ? 'fa-stop' : 'fa-volume-high'}" aria-hidden="true"></i>`;
  });
}

function stopInlineIntroAudio() {
  if (inlineIntroAudioEl) {
    inlineIntroAudioEl.pause();
    try {
      inlineIntroAudioEl.currentTime = 0;
    } catch (_) {}
  }
  inlineIntroActiveCallsign = '';
  syncInlineSpeakButtons();
}

function getBioAudioButtonLabel(mode, state = 'idle') {
  if (state === 'playing') return 'Pause';
  if (state === 'paused') return mode === 'intro' ? 'Resume Intro' : 'Resume Story';
  return mode === 'intro' ? 'Listen &bull; Quick Intro' : 'Listen &bull; Full Story';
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
  const dlg = document.getElementById('wsr-profile-dialog');
  const activeMode = dlg?.dataset?.audioMode === 'intro' ? 'intro' : 'full';
  const card = document.getElementById('wsr-prof-audio-card');
  const btn = document.getElementById('wsr-prof-audio-btn');
  const fill = document.getElementById('wsr-prof-audio-fill');
  const timer = document.getElementById('wsr-prof-audio-timer');
  const status = document.getElementById('wsr-prof-audio-status');
  if (card) card.classList.remove('is-playing');
  if (btn) btn.innerHTML = `<i class="fa-solid fa-play" aria-hidden="true"></i><span>${getBioAudioButtonLabel(activeMode, 'idle')}</span>`;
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

function updateSignupTeaserDom(callsign, targetDomId = 'wsr-signup-teaser') {
  const box = document.getElementById(targetDomId);
  if (!box) return;
  box.innerHTML = buildSignupTeaserInnerHtml(callsign);
}

function isPassportDialogOpen() {
  if (typeof document === 'undefined') return false;
  const dlg = document.getElementById('wsr-passport-dialog');
  return Boolean(dlg && dlg.open);
}

function ensurePassportDialog() {
  if (typeof document === 'undefined') return null;
  let dlg = document.getElementById('wsr-passport-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'wsr-passport-dialog';
    dlg.className = 'wsr-passport-dialog';
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-labelledby', 'wsr-passport-dlg-title');

    dlg.addEventListener('close', () => {
      rankingsState.passportOpen = false;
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
        if (pressedOutside && isOutside(e)) closePassportDialog();
        pressedOutside = false;
      });
    }

    document.body.appendChild(dlg);
  }
  return dlg;
}

function renderPassportDialogDOM() {
  const dlg = ensurePassportDialog();
  if (!dlg) return;
  const board = rankingsState.board || readLocalSchoolBoard();
  const isKs2 = isKs2Context();
  const staffOn = isStaffActive();
  const passport = loadUnifiedPupilPassport(isKs2);
  const hasLegacy = Boolean(passport.legacyCallsign);
  const legacyAlreadyGone = hasLegacy && isLegacyHandleAbsentFromBoard(board, passport.legacyCallsign);
  const showDirectLoginForm = legacyAlreadyGone || Boolean(rankingsState.loginPrefill);

  dlg.innerHTML = `
    <div class="wsr-passport-dlg-head">
      <div class="wsr-passport-dlg-title-wrap">
        <h2 id="wsr-passport-dlg-title">${
          legacyAlreadyGone
            ? 'Log In With Your New Title'
            : hasLegacy && !showDirectLoginForm
              ? 'Swap Your Historical Title'
              : passport.callsign
                ? 'My Pupil Passport'
                : 'Claim Callsign or Log In'
        }</h2>
        <span>${
          legacyAlreadyGone
            ? 'Already swapped on another device? Sign in below to sync this device'
            : hasLegacy && !showDirectLoginForm
              ? 'All of your points, House total &amp; 4-Digit PIN carry straight across'
              : '100% Anonymous &bull; Synced with 4-Digit PIN'
        }</span>
      </div>
      <button type="button" class="wsr-close-btn" aria-label="Close Pupil Passport" onclick="window.wsrClosePassportDialog();">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        <span>Close</span>
      </button>
    </div>
    <div class="wsr-passport-dlg-body">
      ${
        hasLegacy && showDirectLoginForm
          ? `${legacyAlreadyGone ? `<div style="margin-bottom:14px;">${buildLegacyMigrationBannerHtml(board, passport, 'wsr-dlg-mig')}</div>` : ''}
             ${buildPassportFormBodyHtml(board, passport, isKs2, { includeStanding: false, staffOn })}`
          : hasLegacy
            ? `${buildLegacyMigrationBannerHtml(board, passport, 'wsr-dlg-mig')}
               <details class="wsr-guide-box" style="margin-top:14px;">
                 <summary class="wsr-guide-summary">
                   <span>Already swapped on another device, or not ${escapeHtml(passport.legacyCallsign)}? Log in or switch account</span>
                   <span class="wsr-guide-toggle" aria-hidden="true">
                     <span class="wsr-guide-toggle-closed">Expand ▾</span>
                     <span class="wsr-guide-toggle-open">Hide ▴</span>
                   </span>
                 </summary>
                 <div style="margin-top:12px;">
                   ${buildPassportFormBodyHtml(board, passport, isKs2, { includeStanding: false, staffOn })}
                 </div>
               </details>`
            : buildPassportFormBodyHtml(board, passport, isKs2, { includeStanding: true, staffOn })
      }
    </div>
  `;
}

function openPassportDialog() {
  const dlg = ensurePassportDialog();
  if (!dlg) return;
  const board = rankingsState.board || readLocalSchoolBoard();
  const passport = loadUnifiedPupilPassport(isKs2Context());
  if (passport.legacyCallsign && isLegacyHandleAbsentFromBoard(board, passport.legacyCallsign)) {
    rankingsState.passportMode = 'login';
  }
  rankingsState.passportOpen = true;
  renderPassportDialogDOM();
  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    dlg.setAttribute('open', 'true');
  }
}

function closePassportDialog() {
  if (typeof document === 'undefined') return;
  const dlg = document.getElementById('wsr-passport-dialog');
  rankingsState.passportOpen = false;
  if (!dlg) return;
  if (typeof dlg.close === 'function' && dlg.open) {
    dlg.close();
  } else {
    dlg.removeAttribute('open');
  }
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
      p2: 'Earn points across Quizzing, Flashcards, Read-Alouds, Arcade Games, Rapid Blitz, and Siege Defense to climb the whole-school standings.',
      legacy: 'Every Callsign connects your revision effort to a real person, role, or turning point in history.',
      audioPath: '',
      audioVoice: 'male_historian',
      unitId: '',
      unitLabel: '',
      portrait: '',
    };

  const theme = getMedallionTheme(d.kind);
  const portraitSrc = d.portrait ? escapeHtml(getAssetUrl(d.portrait)) : '';
  const portraitPosStyle = d.portraitPosition ? ` style="object-position:${escapeHtml(d.portraitPosition)};"` : '';
  const safeCallsignAttr = escapeHtml(cleanName).replace(/'/g, "\\'");
  const visualFrameInner = portraitSrc
    ? `<div class="wsr-prof-portrait-wrap">
         <img src="${portraitSrc}" alt="${escapeHtml(cleanName)}"${portraitPosStyle} loading="eager" decoding="async" onerror="window._wsrPortraitFallback(this, '${safeCallsignAttr}');" />
       </div>`
    : buildCallsignMedallionHtml(cleanName, d);

  const isKs2 = isKs2Context();
  const unitId = String(d.unitId || '').trim();
  const allowCourseLink = Boolean(unitId) && (!isKs2 || unitId.startsWith('ks2_'));
  const safeUnitAttr = escapeHtml(unitId).replace(/'/g, "\\'");
  const audioAvailable = !d.audioPending;
  const fullAudioRelPath = audioAvailable ? (d.fullAudioPath || (d.slug ? `/audio/callsigns/${d.slug}_full.mp3` : '')) : '';
  const introAudioRelPath = audioAvailable ? (d.audioPath || (d.slug ? `/audio/callsigns/${d.slug}.mp3` : '')) : '';
  const fullAudioSrc = fullAudioRelPath ? resolveAudioUrl(fullAudioRelPath) : '';
  const introAudioSrc = introAudioRelPath ? resolveAudioUrl(introAudioRelPath) : '';
  const activeMode = fullAudioSrc ? 'full' : 'intro';
  const audioSrc = fullAudioSrc || introAudioSrc;
  const voiceBadge = d.audioVoice === 'female_historian' ? 'British Female Historian' : 'British Male Historian';
  const legacyHeading = d.kind === 'person' || !d.kind ? 'Why They Matter' : 'Why It Matters';
  const fullPreviewText = `Full Studio Historian narrative (${d.dates ? `${d.dates} · ` : ''}${d.era || 'History'}) reading both paragraphs and ${legacyHeading.toLowerCase()}.`;
  const introPreviewText = d.microIntro || '';

  dlg.dataset.audioMode = activeMode;
  dlg.dataset.audioSrc = audioSrc;
  dlg.dataset.fullAudioSrc = fullAudioSrc;
  dlg.dataset.introAudioSrc = introAudioSrc;
  dlg.dataset.fullPreviewText = fullPreviewText;
  dlg.dataset.introPreviewText = introPreviewText;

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
              ? `<section class="wsr-prof-audio-card" id="wsr-prof-audio-card" aria-label="Studio Historian Audio Narration">
                  <div class="wsr-prof-audio-top">
                    <button type="button" id="wsr-prof-audio-btn" class="wsr-prof-audio-btn" onclick="window.wsrToggleCallsignAudio();" autofocus>
                      <i class="fa-solid fa-play" aria-hidden="true"></i>
                      <span>${getBioAudioButtonLabel(activeMode, 'idle')}</span>
                    </button>
                    <div class="wsr-prof-audio-meta">
                      <div class="wsr-eq" aria-hidden="true">
                        <span class="wsr-eq-bar"></span>
                        <span class="wsr-eq-bar" style="height:7px;"></span>
                        <span class="wsr-eq-bar" style="height:10px;"></span>
                      </div>
                      <span class="wsr-prof-voice-pill">${escapeHtml(voiceBadge)}</span>
                      <span id="wsr-prof-audio-timer" class="wsr-prof-audio-timer">0:00</span>
                      <button type="button" class="wsr-prof-replay-btn" onclick="window.wsrReplayCallsignAudio();" title="Replay Historian Narration" aria-label="Replay Historian Narration">
                        <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>
                  ${
                    fullAudioSrc && introAudioSrc
                      ? `<div class="wsr-prof-mode-switch" role="group" aria-label="Narration length">
                          <button type="button" class="wsr-prof-mode-pill ${activeMode === 'full' ? 'is-active' : ''}" data-mode="full" aria-pressed="${activeMode === 'full'}" onclick="window.wsrSetCallsignAudioMode('full');">
                            Full Story (~45s)
                          </button>
                          <button type="button" class="wsr-prof-mode-pill ${activeMode === 'intro' ? 'is-active' : ''}" data-mode="intro" aria-pressed="${activeMode === 'intro'}" onclick="window.wsrSetCallsignAudioMode('intro');">
                            Quick Intro (~10s)
                          </button>
                        </div>`
                      : ''
                  }
                  <div class="wsr-prof-audio-track" role="presentation" onclick="window.wsrSeekCallsignAudio(event);">
                    <div class="wsr-prof-audio-fill" id="wsr-prof-audio-fill"></div>
                  </div>
                  <p id="wsr-prof-audio-preview" class="wsr-prof-audio-preview">${escapeHtml(activeMode === 'full' ? fullPreviewText : introPreviewText)}</p>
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

          ${(() => {
            const b = rankingsState?.board || readLocalSchoolBoard();
            const matchedRow = (Array.isArray(b?.entries) ? b.entries : []).find(
              (row) => row && row.callsign && String(row.callsign).trim().toLowerCase() === cleanName.toLowerCase(),
            );
            const rowIds = Array.isArray(matchedRow?.relicIds) ? matchedRow.relicIds : [];
            const totalUnlocked = countUnitExhibitsInIds(rowIds);
            if (!matchedRow || (totalUnlocked === 0 && !isStaffActive())) return '';
            const rowsHtml = ALL_PILOT_UNIT_IDS.map((uid) => {
              const prog = getUnitCabinetProgress(uid, rowIds);
              const pct = prog.total > 0 ? Math.round((prog.unlockedCount / prog.total) * 100) : 0;
              const thumbsHtml = prog.collection.exhibits
                .map((ex) => {
                  const unlocked = prog.unlockedSet.has(ex.id);
                  const safeExId = escapeHtml(ex.id).replace(/'/g, "\\'");
                  const imgSrc = escapeHtml(getAssetUrl(`/${ex.image.replace(/^\/+/, '')}`));
                  return `<button type="button" class="wsr-prof-museum-thumb-btn ${unlocked ? 'unlocked' : 'locked'}" title="${escapeHtml(ex.name)}" onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit('${safeExId}', ${unlocked ? 'true' : 'false'});"><img src="${imgSrc}" alt="${escapeHtml(ex.name)}" loading="lazy" /></button>`;
                })
                .join('');
              return `
                <div class="wsr-prof-museum-row">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:0.78rem;font-weight:800;color:#0f172a;">
                    <span>${escapeHtml(prog.collection.title)}</span>
                    <span style="color:#92400e;">${prog.unlockedCount}/${prog.total} (${pct}%)</span>
                  </div>
                  <div class="wsr-prof-museum-thumbs">${thumbsHtml}</div>
                </div>
              `;
            }).join('');
            return `
              <section class="wsr-prof-museum-box" aria-label="Unit Museum Archive">
                <div class="wsr-prof-museum-head">
                  <strong style="font-size:0.86rem;color:#0f172a;">🏛️ Unit Museum Archive (${totalUnlocked}/${ALL_PILOT_UNIT_IDS.length * 6})</strong>
                  <button type="button" class="wsr-teaser-link" onclick="window.wsrOpenScholarMuseum('${safeCallsignAttr}');">
                    Open Full Museum &rarr;
                  </button>
                </div>
                ${rowsHtml}
              </section>
            `;
          })()}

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
    if (isModalMounted() && !isPageMounted()) {
      rankingsState.passportOpen = true;
      rerenderActiveRankingsSurface();
      setTimeout(() => {
        const box = document.getElementById('wsr-passport-box');
        if (box) {
          box.open = true;
          box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 30);
      return;
    }
    openPassportDialog();
  };

  window.wsrClosePassportDialog = function () {
    closePassportDialog();
  };

  window.wsrJumpToMe = function () {
    const tryScroll = () => {
      const target =
        document.getElementById('wsr-my-row') ||
        document.getElementById('wsr-my-private-rank');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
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

  window.wsrToggleStaffPupilPreview = function () {
    if (!isStaffActive()) return;
    rankingsState.staffPreviewPupilView = !rankingsState.staffPreviewPupilView;
    rerenderActiveRankingsSurface();
  };

  window.wsrToggleStaffTools = function () {
    if (!isStaffActive()) return;
    rankingsState.staffToolsOpen = !rankingsState.staffToolsOpen;
    rerenderActiveRankingsSurface();
  };

  window.wsrUnlockStaffControls = async function () {
    const entered = prompt('Teacher Verification — Enter Staff Passkey to unlock Rankings moderation:');
    if (!entered || !entered.trim()) return;
    const res = await verifyStaffPasskeyAsync(entered, { persist: true });
    if (res.ok) {
      rankingsState.staffToolsOpen = true;
      rankingsState.staffPreviewPupilView = false;
      rankingsState.statusMsg = {
        ok: true,
        text: '🔓 Staff Tools unlocked for this browser tab session. Remember to tap "Lock Staff Tools" on shared classroom computers.',
      };
    } else {
      rankingsState.statusMsg = {
        ok: false,
        text: `🔒 ${res.error || 'Staff passkey not recognised.'}`,
      };
    }
    rerenderActiveRankingsSurface();
  };

  window.wsrLockStaffControls = function () {
    clearStaffSyncAuthDigest();
    rankingsState.staffToolsOpen = false;
    rankingsState.staffPreviewPupilView = false;
    rankingsState.statusMsg = {
      ok: true,
      text: '🔒 Staff Tools locked.',
    };
    rerenderActiveRankingsSurface();
  };

  window.wsrTriggerCelebration = function () {
    triggerPodiumCelebrationBurst();
  };

  window.wsrToggleStealthMode = async function () {
    const isKs2 = isKs2Context();
    const passport = loadUnifiedPupilPassport(isKs2);
    if (!passport.callsign) return;
    const board = rankingsState.board || readLocalSchoolBoard();
    const entry = (Array.isArray(board.entries) ? board.entries : []).find(
      (e) => e && e.callsign && e.callsign.toLowerCase() === passport.callsign.toLowerCase(),
    );
    const currentStealth = Boolean(entry ? entry.stealth : passport.stealth);
    const nextStealth = !currentStealth;

    const btn = document.getElementById('wsr-stealth-toggle-btn');
    if (btn) btn.disabled = true;

    const res = await togglePupilStealthOnCloud(passport, nextStealth);
    if (res.ok) {
      if (res.board) rankingsState.board = res.board;
      rankingsState.statusMsg = {
        ok: true,
        text: nextStealth
          ? '🕵️ Stealth Mode ON — you now appear as Mystery Scholar in the Top 10 while all your points still count toward the school total!'
          : '👁️ Stealth Mode OFF — your Historical Callsign is visible on the Top 10 again.',
      };
    } else {
      rankingsState.statusMsg = { ok: false, text: `⚠️ ${res.error}` };
    }
    rerenderActiveRankingsSurface();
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

  window.wsrOpenReturningLoginFromLegacy = function () {
    rankingsState.passportMode = 'login';
    rankingsState.passportOpen = true;
    rankingsState.loginPrefill = null;
    rankingsState.statusMsg = {
      ok: true,
      text: '🔑 Pick your new Historical Title & Year Group below and enter your 4-digit PIN to sync this device!',
    };
    if (isModalMounted() && !isPageMounted()) {
      rerenderActiveRankingsSurface();
      setTimeout(() => {
        const box = document.getElementById('wsr-passport-box');
        if (box) {
          box.open = true;
          box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 30);
      return;
    }
    openPassportDialog();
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
    if (isPageMounted() && !isModalMounted()) {
      openPassportDialog();
      setTimeout(() => {
        const pinInput = document.getElementById('wsr-inp-pin');
        if (pinInput) pinInput.focus();
      }, 40);
      return;
    }
    rerenderActiveRankingsSurface();
    setTimeout(() => {
      const box = document.getElementById('wsr-passport-box');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const pinInput = document.getElementById('wsr-inp-pin');
      if (pinInput) pinInput.focus();
    }, 40);
  };

  window.wsrOpenCallsignProfile = function (callsign) {
    stopInlineIntroAudio();
    openCallsignProfileDialog(callsign);
  };

  window.wsrOpenScholarMuseum = function (callsign) {
    const cleanName = String(callsign || '').trim();
    const b = rankingsState?.board || readLocalSchoolBoard();
    const entry = (Array.isArray(b?.entries) ? b.entries : []).find(
      (e) => e && e.callsign && String(e.callsign).trim().toLowerCase() === cleanName.toLowerCase(),
    );
    openMuseumCabinetModal({
      unitId: 'ALL',
      callsign: cleanName,
      externalIds: Array.isArray(entry?.relicIds) ? entry.relicIds : [],
    });
  };

  window.wsrToggleInlineIntro = async function (_btnEl, callsign) {
    const cleanName = String(callsign || '').trim();
    if (!cleanName) return;

    // Clicking the currently playing speaker stops it cleanly
    if (inlineIntroActiveCallsign === cleanName && inlineIntroAudioEl && !inlineIntroAudioEl.paused) {
      stopInlineIntroAudio();
      return;
    }

    stopPodiumAudioPlayback();
    stopCallsignBioAudio();

    let d = getCallsignDossierSync(cleanName);
    if (!d) {
      await loadCallsignDossiers();
      d = getCallsignDossierSync(cleanName);
    }
    const relPath = !d || d.audioPending ? '' : (d.audioPath || (d.slug ? `/audio/callsigns/${d.slug}.mp3` : ''));
    const src = relPath ? resolveAudioUrl(relPath) : '';
    if (!src) return;

    if (!inlineIntroAudioEl) {
      inlineIntroAudioEl = new Audio();
      inlineIntroAudioEl.preload = 'auto';
      inlineIntroAudioEl.addEventListener('ended', () => {
        inlineIntroActiveCallsign = '';
        syncInlineSpeakButtons();
      });
      inlineIntroAudioEl.addEventListener('error', () => {
        inlineIntroActiveCallsign = '';
        syncInlineSpeakButtons();
      });
    }

    inlineIntroAudioEl.pause();
    inlineIntroAudioEl.src = src;
    inlineIntroAudioEl.currentTime = 0;
    inlineIntroActiveCallsign = cleanName;
    syncInlineSpeakButtons();
    try {
      await inlineIntroAudioEl.play();
      syncInlineSpeakButtons();
    } catch (_) {
      inlineIntroActiveCallsign = '';
      syncInlineSpeakButtons();
    }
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

  window._wsrThumbFallback = function (imgEl, callsign) {
    if (!imgEl || !imgEl.parentElement) return;
    const d = getCallsignDossierSync(callsign);
    const monogram = escapeHtml(d?.monogram || computeMonogram(callsign));
    const theme = getMedallionTheme(d?.kind);
    imgEl.outerHTML = `<span class="wsr-avatar-mono" style="--med-bg1:${theme.bg1};--med-bg2:${theme.bg2};--med-accent:${theme.accent};">${monogram}</span>`;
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
        const dlg = document.getElementById('wsr-profile-dialog');
        const mode = dlg?.dataset?.audioMode === 'intro' ? 'intro' : 'full';
        const status = document.getElementById('wsr-prof-audio-status');
        const card = document.getElementById('wsr-prof-audio-card');
        const btn = document.getElementById('wsr-prof-audio-btn');
        if (card) card.classList.remove('is-playing');
        if (btn) btn.innerHTML = `<i class="fa-solid fa-play" aria-hidden="true"></i><span>${getBioAudioButtonLabel(mode, 'idle')}</span>`;
        if (status) status.textContent = 'Audio clip unavailable right now.';
      });
    }
    if (src && callsignBioAudioActiveSrc !== src) {
      callsignBioAudioEl.src = src;
      callsignBioAudioActiveSrc = src;
    }
    return callsignBioAudioEl;
  }

  window.wsrSetCallsignAudioMode = function (mode) {
    const dlg = document.getElementById('wsr-profile-dialog');
    if (!dlg) return;
    const nextMode = mode === 'intro' ? 'intro' : 'full';
    const nextSrc = nextMode === 'intro' ? dlg.dataset.introAudioSrc || '' : dlg.dataset.fullAudioSrc || '';
    if (!nextSrc) return;

    dlg.dataset.audioMode = nextMode;
    dlg.dataset.audioSrc = nextSrc;
    stopCallsignBioAudio();
    callsignBioAudioActiveSrc = '';

    const pills = dlg.querySelectorAll('.wsr-prof-mode-pill');
    pills.forEach((p) => {
      const active = p.dataset.mode === nextMode;
      p.classList.toggle('is-active', active);
      p.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const preview = document.getElementById('wsr-prof-audio-preview');
    if (preview) {
      preview.textContent = nextMode === 'intro' ? dlg.dataset.introPreviewText || '' : dlg.dataset.fullPreviewText || '';
    }
    const timer = document.getElementById('wsr-prof-audio-timer');
    if (timer) timer.textContent = '0:00';
  };

  window.wsrToggleCallsignAudio = function () {
    const dlg = document.getElementById('wsr-profile-dialog');
    const src = dlg?.dataset?.audioSrc || '';
    if (!src) return;
    const mode = dlg?.dataset?.audioMode === 'intro' ? 'intro' : 'full';
    stopPodiumAudioPlayback();
    stopInlineIntroAudio();
    const audio = ensureBioAudioInstance(src);
    const card = document.getElementById('wsr-prof-audio-card');
    const btn = document.getElementById('wsr-prof-audio-btn');
    const status = document.getElementById('wsr-prof-audio-status');

    if (!audio.paused) {
      audio.pause();
      if (card) card.classList.remove('is-playing');
      if (btn) btn.innerHTML = `<i class="fa-solid fa-play" aria-hidden="true"></i><span>${getBioAudioButtonLabel(mode, 'paused')}</span>`;
      if (status) status.textContent = 'Historian audio paused.';
    } else {
      audio.play().catch(() => {});
      if (card) card.classList.add('is-playing');
      if (btn) btn.innerHTML = `<i class="fa-solid fa-pause" aria-hidden="true"></i><span>${getBioAudioButtonLabel(mode, 'playing')}</span>`;
      if (status) status.textContent = mode === 'intro' ? 'Playing quick Historian intro.' : 'Playing full Historian story.';
    }
  };

  window.wsrReplayCallsignAudio = function () {
    const dlg = document.getElementById('wsr-profile-dialog');
    const src = dlg?.dataset?.audioSrc || '';
    if (!src) return;
    stopPodiumAudioPlayback();
    stopInlineIntroAudio();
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
    stopInlineIntroAudio();
    stopCallsignBioAudio();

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

  window.wsrUpdateTeaserFor = function (targetDomId, callsign) {
    updateSignupTeaserDom(callsign, targetDomId);
  };

  window.wsrRollRandomCallsign = function (targetSelectId = 'wsr-inp-callsign') {
    const sel = document.getElementById(targetSelectId);
    if (!sel) return;
    const { recommendedFree = [], free } = getSelectableCallsigns('', '', { mode: 'new' });
    const pool =
      recommendedFree.length > 0
        ? recommendedFree
        : free.length > 0
          ? free
          : MASTER_HISTORICAL_CALLSIGNS;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    sel.innerHTML = renderCallsignSelectOptionsHTML(pick, '', '', { mode: 'new' });
    sel.value = pick;
    const hint = document.getElementById('wsr-callsign-taken-hint');
    if (hint) hint.style.display = 'none';
    if (targetSelectId === 'wsr-inp-callsign') updateSignupTeaserDom(pick, 'wsr-signup-teaser');
    else if (targetSelectId === 'wsr-mig-callsign') updateSignupTeaserDom(pick, 'wsr-mig-teaser');
    else if (targetSelectId === 'wsr-dlg-mig-callsign') updateSignupTeaserDom(pick, 'wsr-dlg-mig-teaser');
    else if (targetSelectId === 'wsr-login-new-callsign') updateSignupTeaserDom(pick, 'wsr-login-new-teaser');
  };

  window.wsrHandleCallsignChange = function (selectedVal) {
    updateSignupTeaserDom(selectedVal);
    const migBox = document.getElementById('wsr-login-migrate-box');
    const isLegacySelected = Boolean(
      rankingsState.passportMode === 'login' &&
      selectedVal &&
      !MASTER_HISTORICAL_CALLSIGNS.includes(selectedVal),
    );
    if (migBox) {
      migBox.style.display = isLegacySelected ? '' : 'none';
    }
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
      updateSignupTeaserDom(sel.value || '', 'wsr-signup-teaser');
    } else if (targetSelectId === 'wsr-mig-callsign') {
      updateSignupTeaserDom(sel.value || '', 'wsr-mig-teaser');
    } else if (targetSelectId === 'wsr-dlg-mig-callsign') {
      updateSignupTeaserDom(sel.value || '', 'wsr-dlg-mig-teaser');
    } else if (targetSelectId === 'wsr-login-new-callsign') {
      updateSignupTeaserDom(sel.value || '', 'wsr-login-new-teaser');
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
          hint.innerHTML = `🔒 Already taken and hidden from New Player list: ${preview}${extra}. Pick another Callsign — or <button type="button" class="wsr-inline-link" onclick="window.wsrSetPassportMode('login');">switch to Returning Player (Log In)</button> if that's yours!`;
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
    if (focusTab) {
      setTimeout(() => {
        const tab = document.getElementById(`wsr-tab-${rankingsState.pillar}`);
        if (tab) tab.focus();
      }, 10);
    }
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

  window.wsrSetActivityFilter = function (mode) {
    rankingsState.activityFilter = ['ALL', 'active', 'inactive'].includes(mode) ? mode : 'ALL';
    rankingsState.visibleLimit = 50;
    rerenderResultsOnly();
  };

  window.wsrOpenCoursePicker = function () {
    closePassportDialog();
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
    rankingsState.activityFilter = 'ALL';
    rankingsState.visibleLimit = 50;
    rerenderActiveRankingsSurface();
  };

  window.wsrShowMoreRows = function () {
    rankingsState.visibleLimit += 50;
    rerenderResultsOnly();
  };

  window.wsrSubmitLegacyMigration = async function (formEl) {
    const isKs2 = isKs2Context();
    const passport = loadUnifiedPupilPassport(isKs2);
    const oldCallsign = passport.legacyCallsign || '';
    const scope = formEl && typeof formEl.querySelector === 'function' ? formEl : document;
    const newCallsign =
      scope.querySelector('[data-mig-callsign]')?.value ||
      document.getElementById('wsr-dlg-mig-callsign')?.value ||
      document.getElementById('wsr-mig-callsign')?.value ||
      '';
    const claimPin = (
      scope.querySelector('[data-mig-pin]')?.value ||
      document.getElementById('wsr-dlg-mig-pin')?.value ||
      document.getElementById('wsr-mig-pin')?.value ||
      ''
    ).replace(/\D/g, '');
    const btn =
      scope.querySelector('[data-mig-submit]') ||
      document.getElementById('wsr-dlg-mig-submit-btn') ||
      document.getElementById('wsr-mig-submit-btn');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Swapping Title…';
    }
    const res = await migratePupilPassportOnCloud({ oldCallsign, newCallsign, claimPin, isKs2 });
    if (res.ok) {
      rankingsState.pendingLegacyMatch = null;
      rankingsState.board = res.board || rankingsState.board;
      if (typeof window.hhFlushPendingStudyXp === 'function') {
        await window.hhFlushPendingStudyXp();
        rankingsState.board = await fetchWholeSchoolRankings();
      }
      rankingsState.statusMsg = {
        ok: true,
        text: `✅ Welcome, ${res.migratedTo}! All of your points, House total & PIN carried straight across.`,
      };
    } else {
      if (res.board) rankingsState.board = res.board;
      if (res.notFound) {
        rankingsState.passportMode = 'login';
        rankingsState.statusMsg = {
          ok: true,
          text: `ℹ️ "${oldCallsign}" has already been swapped on another device. Log in below with your new Historical Title and 4-digit PIN to sync this device!`,
        };
      } else {
        rankingsState.statusMsg = { ok: false, text: `⚠️ ${res.error}` };
      }
    }
    rerenderActiveRankingsSurface();
  };

  window.wsrConfirmPendingLegacyTransfer = async function () {
    const pm = rankingsState.pendingLegacyMatch;
    if (!pm || !pm.oldCallsign || !pm.newCallsign) return;
    const btn = document.getElementById('wsr-confirm-legacy-transfer-btn');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Transferring Points…';
    }
    const res = await migratePupilPassportOnCloud({
      oldCallsign: pm.oldCallsign,
      newCallsign: pm.newCallsign,
      claimPin: pm.claimPin,
      isKs2: isKs2Context(),
    });
    if (res.ok) {
      rankingsState.pendingLegacyMatch = null;
      rankingsState.loginPrefill = null;
      rankingsState.board = res.board || rankingsState.board;
      if (typeof window.hhFlushPendingStudyXp === 'function') {
        await window.hhFlushPendingStudyXp();
        rankingsState.board = await fetchWholeSchoolRankings();
      }
      rankingsState.statusMsg = {
        ok: true,
        text: `✅ Welcome, ${res.migratedTo}! All of your points from ${pm.oldCallsign} carried straight across.`,
      };
    } else {
      if (res.board) rankingsState.board = res.board;
      if (res.notFound) {
        rankingsState.passportMode = 'login';
        rankingsState.statusMsg = {
          ok: true,
          text: `ℹ️ "${oldCallsign}" has already been swapped on another device. Log in below with your new Historical Title and 4-digit PIN to sync this device!`,
        };
      } else {
        rankingsState.statusMsg = { ok: false, text: `⚠️ ${res.error}` };
      }
    }
    rerenderActiveRankingsSurface();
  };

  window.wsrDismissPendingLegacyTransfer = async function () {
    const pm = rankingsState.pendingLegacyMatch;
    rankingsState.pendingLegacyMatch = null;
    if (!pm || !pm.newCallsign) {
      rerenderActiveRankingsSurface();
      return;
    }
    const res = await claimPupilPassportOnCloud(
      {
        callsign: pm.newCallsign,
        yearGroup: pm.yearGroup,
        house: pm.house,
        claimPin: pm.claimPin,
        stealth: pm.stealth,
      },
      { mode: 'new', allowFreshDuplicate: true },
    );
    if (res.ok) {
      rankingsState.loginPrefill = null;
      rankingsState.board = res.board || rankingsState.board;
      if (typeof window.hhFlushPendingStudyXp === 'function') {
        await window.hhFlushPendingStudyXp();
        rankingsState.board = await fetchWholeSchoolRankings();
      }
      const bonusNote = res.welcomePts > 0 ? ` (+${res.welcomePts} Welcome Pts added!)` : '';
      rankingsState.statusMsg = {
        ok: true,
        text: `✅ Saved & PIN-Locked${bonusNote}! Remember your 4-digit PIN (${pm.claimPin}).`,
      };
    } else {
      if (res.board) rankingsState.board = res.board;
      if (res.notFound) {
        rankingsState.passportMode = 'login';
        rankingsState.statusMsg = {
          ok: true,
          text: `ℹ️ "${oldCallsign}" has already been swapped on another device. Log in below with your new Historical Title and 4-digit PIN to sync this device!`,
        };
      } else {
        rankingsState.statusMsg = { ok: false, text: `⚠️ ${res.error}` };
      }
    }
    rerenderActiveRankingsSurface();
  };

  window.wsrSaveAndLockPassport = async function () {
    const callsign = document.getElementById('wsr-inp-callsign')?.value || '';
    const yearGroup = document.getElementById('wsr-inp-year')?.value || 'Y10';
    let house = document.getElementById('wsr-inp-house')?.value || 'victory';
    const claimPin = (document.getElementById('wsr-inp-pin')?.value || '').replace(/\D/g, '');
    const wasLoginMode = rankingsState.passportMode === 'login';
    const startStealth = Boolean(document.getElementById('wsr-inp-stealth')?.checked);
    rankingsState.pendingLegacyMatch = null;

    // Belt-and-suspenders: if this browser still holds a retired legacy handle with the same 4-digit PIN
    // and the pupil submits the New Player form, auto-migrate their points instead of creating a 0-pt duplicate!
    const localPassport = loadUnifiedPupilPassport(isKs2Context());
    if (
      !wasLoginMode &&
      localPassport.legacyCallsign &&
      claimPin &&
      claimPin === localPassport.claimPin &&
      callsign &&
      MASTER_HISTORICAL_CALLSIGNS.includes(callsign)
    ) {
      const btn = document.getElementById('wsr-btn-lock');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Swapping Title…';
      }
      const migRes = await migratePupilPassportOnCloud({
        oldCallsign: localPassport.legacyCallsign,
        newCallsign: callsign,
        claimPin,
        isKs2: isKs2Context(),
      });
      if (migRes.ok) {
        rankingsState.loginPrefill = null;
        rankingsState.board = migRes.board || rankingsState.board;
        if (typeof window.hhFlushPendingStudyXp === 'function') {
          await window.hhFlushPendingStudyXp();
          rankingsState.board = await fetchWholeSchoolRankings();
        }
        rankingsState.statusMsg = {
          ok: true,
          text: `✅ Welcome, ${migRes.migratedTo}! All of your points from ${localPassport.legacyCallsign} carried straight across.`,
        };
        rerenderActiveRankingsSurface();
        return;
      }
      // If the legacy account didn't exist on the server (e.g. already migrated/removed), fall through cleanly
      if (migRes.alreadyTaken) {
        if (migRes.board) rankingsState.board = migRes.board;
        rankingsState.statusMsg = { ok: false, text: `⚠️ ${migRes.error}` };
        rerenderActiveRankingsSurface();
        return;
      }
    }

    // If logging in with a retired legacy handle, seamlessly migrate them to their chosen new Role/Artefact/Place
    if (wasLoginMode && callsign && !MASTER_HISTORICAL_CALLSIGNS.includes(callsign)) {
      const newTitle = document.getElementById('wsr-login-new-callsign')?.value || '';
      if (!newTitle) {
        rankingsState.statusMsg = {
          ok: false,
          text: '⚠️ Please pick your new Historical Title in the box above — all of your points & PIN carry straight across!',
        };
        rerenderActiveRankingsSurface();
        return;
      }
      const btn = document.getElementById('wsr-btn-lock');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Swapping Title…';
      }
      const migRes = await migratePupilPassportOnCloud({
        oldCallsign: callsign,
        newCallsign: newTitle,
        claimPin,
        isKs2: isKs2Context(),
      });
      if (migRes.ok) {
        rankingsState.loginPrefill = null;
        rankingsState.board = migRes.board || rankingsState.board;
        if (typeof window.hhFlushPendingStudyXp === 'function') {
          await window.hhFlushPendingStudyXp();
          rankingsState.board = await fetchWholeSchoolRankings();
        }
        rankingsState.statusMsg = {
          ok: true,
          text: `✅ Logged in & upgraded to ${migRes.migratedTo}! All of your points & PIN carried straight across.`,
        };
      } else {
        if (migRes.board) rankingsState.board = migRes.board;
        rankingsState.statusMsg = { ok: false, text: `⚠️ ${migRes.error}` };
      }
      rerenderActiveRankingsSurface();
      return;
    }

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
      { callsign, yearGroup, house, claimPin, ...(wasLoginMode ? {} : { stealth: startStealth }) },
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
          : `✅ Saved & PIN-Locked${bonusNote}! Remember your 4-digit PIN (${claimPin}) — your Quizzes, Read-Alouds, Arcade, Blitz, Siege & Chess scores now bank automatically.`,
      };
    } else {
      if (res.board) rankingsState.board = res.board;
      if (res.legacyMatchFound && res.matchedLegacyCallsign) {
        rankingsState.pendingLegacyMatch = {
          oldCallsign: res.matchedLegacyCallsign,
          newCallsign: callsign,
          seasonPts: Number(res.matchedSeasonPts) || 0,
          chessPts: Number(res.matchedChessPts) || 0,
          yearGroup,
          house,
          claimPin,
          stealth: startStealth,
        };
      }
      rankingsState.statusMsg = { ok: false, text: `⚠️ ${res.error}` };
    }
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffToggleChessWindow = async function (minutes = 10) {
    if (!isStaffActive()) return;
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
    if (!isStaffActive()) return;
    if (!confirm('Unlock this pupil PIN so the real owner can set a fresh 4-digit PIN on their next visit?')) return;
    const res = await runStaffModerationAction('school_reset_pin', { entryId });
    rankingsState.statusMsg = res.ok
      ? { ok: true, text: '🔓 PIN unlocked — the pupil can now claim a new 4-digit PIN!' }
      : { ok: false, text: `⚠️ ${res.error}` };
    if (res.board) rankingsState.board = res.board;
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffRenameEntry = async function (entryId, oldCallsign) {
    if (!isStaffActive()) return;
    const { free } = getSelectableCallsigns('', '', { mode: 'new' });
    const suggestion = free[0] || MASTER_HISTORICAL_CALLSIGNS[0] || '';
    const entered = prompt(
      `Swap retired handle "${oldCallsign}" to a new Historical Role, Artefact or Place (100% of points, House, Year & PIN stay intact).\n\nSuggested available title:`,
      suggestion,
    );
    if (!entered) return;
    const match = MASTER_HISTORICAL_CALLSIGNS.find((c) => c.toLowerCase() === entered.trim().toLowerCase());
    if (!match) {
      alert(`"${entered.trim()}" is not in the current Historical Roles, Artefacts & Places list.`);
      return;
    }
    const res = await runStaffModerationAction('school_rename_entry', { entryId, newCallsign: match });
    rankingsState.statusMsg = res.ok
      ? { ok: true, text: `✅ Swapped "${oldCallsign}" → "${match}" with all points & PIN preserved.` }
      : { ok: false, text: `⚠️ ${res.error}` };
    if (res.board) rankingsState.board = res.board;
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffDeleteEntry = async function (entryId) {
    if (!isStaffActive()) return;
    if (!confirm('Remove this entry from the Whole-School Rankings?')) return;
    const res = await runStaffModerationAction('school_delete_entry', { entryId });
    if (res.board) rankingsState.board = res.board;
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffRefreshPodiumAudio = async function () {
    if (!isStaffActive()) return;
    const res = await runStaffModerationAction('school_refresh_podium_audio');
    rankingsState.statusMsg = res.ok
      ? { ok: true, text: 'Top-Three Historical Link refreshed from live podium.' }
      : { ok: false, text: `Warning: ${res.error}` };
    if (res.board) rankingsState.board = res.board;
    stopPodiumAudioPlayback();
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffSetPointsFreeze = async function (mode) {
    if (!isStaffActive()) return;
    const isFreezing = mode === 'frozen';
    const msg = isFreezing
      ? 'Freeze all competition points now? Final standings will stay visible, and no new points will be added until you unfreeze.'
      : 'Unfreeze competition points so scholars can earn points again?';
    if (!confirm(msg)) return;
    const res = await runStaffModerationAction('school_set_points_freeze', { mode });
    rankingsState.statusMsg = res.ok
      ? {
          ok: true,
          text: isFreezing
            ? '🔒 All points are now frozen. Final standings are locked.'
            : '🔓 Points unfrozen — scholars can earn points again.',
        }
      : { ok: false, text: `⚠️ ${res.error}` };
    if (res.board) rankingsState.board = res.board;
    rerenderActiveRankingsSurface();
  };

  window.wsrStaffNewTermReset = async function () {
    if (!isStaffActive()) return;
    if (
      !confirm(
        'Start a fresh Half-Term Race?\n\n• Live half-term scores reset to 0 for a level playing field.\n• Every Callsign keeps its cumulative Year & Career points banked discreetly underneath.\n• Overall 1st & Year-Group leaders earn their Half-Term Trophy badges.\n• All Callsigns, Year Groups & 4-digit PINs stay intact.',
      )
    ) {
      return;
    }
    const typed = prompt(
      'FINAL CONFIRMATION: Type RESET (in capitals) to bank current scores and reset live Half-Term Rankings to 0:',
    );
    if (String(typed || '').trim() !== 'RESET') {
      rankingsState.statusMsg = { ok: false, text: 'Half-Term Reset cancelled.' };
      rerenderActiveRankingsSurface();
      return;
    }
    const res = await runStaffModerationAction('school_new_half_term', {
      confirmReset: 'RESET_HALF_TERM',
    });
    rankingsState.statusMsg = res.ok
      ? {
          ok: true,
          text: '🍫 New Half-Term started! Live scores reset to 0, previous totals banked into Year Totals, and all PINs preserved.',
        }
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
