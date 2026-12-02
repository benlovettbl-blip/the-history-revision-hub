/**
 * Unified Whole-School Pupil Passport, Rankings & House Cup Engine
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * - Unified Identity (`hh_pupil_passport_v1`, synced with `hh_siege_pupil_profile_v2`):
 *   Historical Callsign + 3 Initials + Year Group (`Y6–Y11`, plus `Y3–Y5` in KS2) + House + Self-Chosen 4-Digit PIN.
 * - Zero Teacher Admin: First-Claim PIN Lock on Cloudflare KV prevents impersonation with zero paper handouts.
 * - Automatic 15 August Rollover: Y11s graduate (freeing Callsigns/Initials) and Y3–Y10 advance +1 year automatically.
 * - Staff Mode Safety Net: 1-click Reset PIN, Remove Entry, and New-Term Score Reset (preserving PINs).
 */

import './school_rankings.css';
import { MASTER_HISTORICAL_CALLSIGNS, getCallsignsForUnit } from '../data/historical_callsigns.js';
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
  const board = modalState?.board || readLocalSchoolBoard();
  if (Array.isArray(board?.reservedChessCallsigns)) {
    for (const cs of board.reservedChessCallsigns) {
      if (cs) set.add(String(cs).trim().toLowerCase());
    }
  }
  return set;
}

export function isChessClaimWindowCurrentlyOpen() {
  const board = modalState?.board || readLocalSchoolBoard();
  return Number(board?.chessClaimWindowUntil || 0) > Date.now();
}

export function getSelectableCallsigns(selectedCallsign = '', unitId = '') {
  const activeUnitId = unitId || (typeof window !== 'undefined' ? window.currentUnitId || '' : '');
  const ordered = getCallsignsForUnit(activeUnitId);
  const reservedSet = getReservedChessLowerSet();
  const windowOpen = isChessClaimWindowCurrentlyOpen();
  const selLower = String(selectedCallsign || '').trim().toLowerCase();
  if (windowOpen) {
    return {
      windowOpen: true,
      reserved: ordered.filter((cs) => reservedSet.has(cs.toLowerCase())),
      free: ordered.filter((cs) => !reservedSet.has(cs.toLowerCase())),
    };
  }
  return {
    windowOpen: false,
    reserved: [],
    free: ordered.filter((cs) => !reservedSet.has(cs.toLowerCase()) || cs.toLowerCase() === selLower),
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
  source = 'blitz', // 'blitz' | 'siege' | 'study' | 'passport'
  grantedPts = 0,
  grantedHousePts = 0,
  lessonsIncrement = 0,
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
    const nextStudy = (Number(prev.studyPts) || 0) + (source === 'study' ? grantedPts : 0);
    entries[idx] = {
      ...prev,
      callsign: callsign || prev.callsign || '',
      initials: initials || prev.initials || '',
      house,
      yearGroup,
      seasonPts: nextBlitz + nextSiege + nextStudy, // Pure Academic Revision (excludes Chess XP)
      weeklyPts: (Number(prev.weeklyPts) || 0) + grantedPts,
      blitzPts: nextBlitz,
      siegePts: nextSiege,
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

export async function claimPupilPassportOnCloud(passport) {
  const saved = saveUnifiedPupilPassport(passport);
  if (!saved.callsign) {
    return { ok: false, error: 'Please choose an official Historical Callsign from the list.' };
  }
  if (!/^\d{4}$/.test(saved.claimPin)) {
    return { ok: false, error: 'Choose a 4-digit Claim PIN (e.g. 4829).' };
  }

  const localBoard = upsertLocalSchoolMirror({
    callsign: saved.callsign,
    yearGroup: saved.yearGroup,
    house: saved.house,
    source: 'passport',
    grantedPts: 0,
  });

  if (isLocalDevWithoutFunctions()) {
    return { ok: true, board: localBoard };
  }

  try {
    const res = await fetch(getScopedChessEndpoint('/api/chess_sync', 'action=passport_claim'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'passport_claim',
        callsign: saved.callsign,
        yearGroup: saved.yearGroup,
        house: saved.house,
        claimPin: saved.claimPin,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Could not claim that Callsign & Year.' };
    }
    writeLocalSchoolBoard(data);
    return { ok: true, board: data };
  } catch (_) {
    return { ok: true, board: localBoard };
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
   MODAL UI CONTROLLER
   ========================================================================== */

let modalState = {
  board: null,
  pillar: 'academic', // 'academic' | 'blitz' | 'study' | 'siege' | 'chess'
  timeframe: 'season', // 'season' | 'weekly'
  yearFilter: 'ALL',
  passportOpen: false,
  passportMode: 'new', // 'new' | 'login'
  loginPrefill: null, // { callsign, yearGroup, house }
  statusMsg: null, // { ok, text }
};

function isStaffActive() {
  return typeof document !== 'undefined' && Boolean(document.body?.classList.contains('staff-mode-active'));
}

function isKs2Context() {
  if (typeof window === 'undefined') return false;
  const uid = String(window.currentUnitId || '').toLowerCase();
  return uid.startsWith('ks2_') || window.location.search.includes('portal=ks2');
}

export function renderCallsignSelectOptionsHTML(selectedCallsign = '', filterQuery = '', unitId = '') {
  const { windowOpen, reserved, free } = getSelectableCallsigns(selectedCallsign, unitId);
  const q = String(filterQuery || '').trim().toLowerCase();
  const matchFn = (cs) => !q || cs.toLowerCase().includes(q) || cs === selectedCallsign;
  const filteredReserved = reserved.filter(matchFn);
  const filteredFree = free.filter(matchFn);

  const optionHtml = (cs) =>
    `<option value="${escapeHtml(cs)}" ${cs === selectedCallsign ? 'selected' : ''}>${escapeHtml(cs)}</option>`;

  if (windowOpen && filteredReserved.length > 0) {
    return [
      `<option value="" ${!selectedCallsign ? 'selected' : ''}>— Choose Historical Callsign (${filteredReserved.length + filteredFree.length} available) —</option>`,
      `<optgroup label="♟️ Chess Club Roster — Claim Your PIN Now!">${filteredReserved.map(optionHtml).join('')}</optgroup>`,
      `<optgroup label="📜 Free Historical Callsigns">${filteredFree.map(optionHtml).join('')}</optgroup>`,
    ].join('');
  }

  return [
    `<option value="" ${!selectedCallsign ? 'selected' : ''}>— Choose from ${free.length} Free Historical Callsigns —</option>`,
    ...filteredFree.map(optionHtml),
  ].join('');
}

function getAcademicSeasonTotal(entry) {
  const sum = (Number(entry.blitzPts) || 0) + (Number(entry.siegePts) || 0) + (Number(entry.studyPts) || 0);
  return sum > 0 ? sum : Math.max(0, (Number(entry.seasonPts) || 0) - (Number(entry.chessPts) || 0));
}

function getPointsForEntry(entry, pillar, timeframe) {
  if (pillar === 'blitz') return Number(entry.blitzPts) || 0;
  if (pillar === 'study') return Number(entry.studyPts) || 0;
  if (pillar === 'siege') return Number(entry.siegePts) || 0;
  if (pillar === 'chess') return Number(entry.chessPts) || 0;
  if (timeframe === 'weekly') return Number(entry.weeklyPts) || 0;
  return getAcademicSeasonTotal(entry);
}

function renderWholeSchoolModalDOM() {
  if (typeof document === 'undefined') return;
  const backdrop = document.getElementById('wsr-modal-backdrop');
  if (!backdrop) return;

  const board = modalState.board || readLocalSchoolBoard();
  const isKs2 = isKs2Context();
  const staffOn = isStaffActive();
  const passport = loadUnifiedPupilPassport(isKs2);
  const yearTabs = isKs2
    ? ['ALL', 'Y6', 'Y5', 'Y4', 'Y3']
    : ['ALL', 'Y11', 'Y10', 'Y9', 'Y8', 'Y7', 'Y6'];
  const passportYearChoices = isKs2
    ? ['Y3', 'Y4', 'Y5', 'Y6']
    : ['Y6', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11'];

  const totals = board.houseTotals || { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 };
  const houseOrder = ['victory', 'invincible', 'warrior', 'dreadnought'].sort(
    (a, b) => (totals[b] || 0) - (totals[a] || 0),
  );

  const houseStripHtml = houseOrder
    .map((hId, idx) => {
      const h = SIEGE_HOUSES[hId];
      const pts = Number(totals[hId]) || 0;
      return `
        <div class="wsr-house-card" style="border-color:${h.border};background:${h.badgeBg};">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;color:${h.text};">
            <strong>${h.icon} ${h.name}</strong>
            ${idx === 0 && pts > 0 ? '<span style="font-size:0.66rem;font-weight:900;color:#fde68a;">👑 LEADING</span>' : ''}
          </div>
          <div style="font-size:1.08rem;font-weight:900;color:#ffffff;margin-top:3px;">
            ${pts.toLocaleString()} <span style="font-size:0.68rem;font-weight:600;color:${h.text};">House Pts</span>
          </div>
        </div>
      `;
    })
    .join('');

  const ks2AllowedSet = new Set(['Y3', 'Y4', 'Y5', 'Y6']);
  const chessWindowUntil = Number(board.chessClaimWindowUntil || 0);
  const chessWindowMinsLeft =
    chessWindowUntil > Date.now() ? Math.max(1, Math.ceil((chessWindowUntil - Date.now()) / 60000)) : 0;

  const filtered = (Array.isArray(board.entries) ? board.entries : [])
    .filter((e) => !isKs2 || ks2AllowedSet.has(e.yearGroup))
    .filter((e) => modalState.yearFilter === 'ALL' || e.yearGroup === modalState.yearFilter)
    .map((e) => ({
      ...e,
      displayPts: getPointsForEntry(e, modalState.pillar, modalState.timeframe),
    }))
    .filter((e) => (modalState.pillar === 'academic' ? e.displayPts > 0 || !e.chessPts : e.displayPts > 0))
    .sort((a, b) => b.displayPts - a.displayPts || getAcademicSeasonTotal(b) - getAcademicSeasonTotal(a))
    .slice(0, 30);

  const rowsHtml =
    filtered.length === 0
      ? `<div style="padding:22px;text-align:center;color:#94a3b8;font-size:0.86rem;">
          No scholars on the <strong>${modalState.yearFilter === 'ALL' ? 'Whole-School' : modalState.yearFilter}</strong> ladder yet — claim your Callsign above or play a 60%+ Rapid Blitz / Siege Defense round to take <strong>#1</strong>!
        </div>`
      : filtered
          .map((e, i) => {
            const h = SIEGE_HOUSES[e.house] || SIEGE_HOUSES.victory;
            const rankLbl = i === 0 ? '🥇 #1' : i === 1 ? '🥈 #2' : i === 2 ? '🥉 #3' : `#${i + 1}`;
            const isMe = Boolean(
              passport.callsign && e.callsign && e.callsign === passport.callsign && e.yearGroup === passport.yearGroup,
            );
            const displayHandle = escapeHtml(e.callsign || 'Historical Scholar');
            const lockIcon = e.pinLocked
              ? '<span title="Protected by 4-digit PIN" style="font-size:0.68rem;color:#34d399;">🔒</span>'
              : '<span title="Unclaimed Club PIN — claim above to lock!" style="font-size:0.68rem;color:#fbbf24;">🔓</span>';
            const splitParts = [];
            if (modalState.pillar === 'chess') {
              splitParts.push(`♟️ ${e.chessPts || 0} Chess XP`);
            } else if (modalState.pillar === 'study') {
              splitParts.push(`📖 ${e.lessonsRead || Math.round((e.studyPts || 0) / 10)} Lessons`);
            } else {
              if (e.blitzPts) splitParts.push(`⚡${e.blitzPts}`);
              if (e.studyPts) splitParts.push(`📖${e.studyPts}`);
              if (e.siegePts) splitParts.push(`🏰${e.siegePts}`);
            }

            const quickLoginBtn =
              !isMe && e.callsign
                ? `<button type="button" class="wsr-row-login-btn" title="Log in as ${displayHandle} on this device using your 4-digit PIN" onclick="window.wsrQuickLoginFromRow('${escapeHtml(e.callsign).replace(/'/g, "\\'")}', '${escapeHtml(e.yearGroup || 'Y10')}', '${escapeHtml(e.house || 'victory')}');">Log in</button>`
                : '';

            return `
              <div class="wsr-t-row ${i === 0 ? 'top-one' : ''} ${isMe ? 'is-me' : ''}">
                <span style="font-weight:900;">${rankLbl}</span>
                <span style="font-weight:800;color:#ffffff;overflow:hidden;text-overflow:ellipsis;">
                  ${displayHandle} ${lockIcon}${quickLoginBtn}
                </span>
                <span style="color:#38bdf8;font-weight:800;">${escapeHtml(e.yearGroup || '—')}</span>
                <span>
                  <span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:0.7rem;border:1px solid ${h.border};background:${h.badgeBg};color:${h.text};">
                    ${h.icon} ${h.name}
                  </span>
                </span>
                <span class="wsr-col-split" style="font-size:0.71rem;color:#94a3b8;">
                  ${splitParts.join(' • ') || 'Ready'}
                </span>
                <span style="text-align:right;font-weight:900;color:#ffffff;">${e.displayPts.toLocaleString()}</span>
                ${
                  staffOn
                    ? `<span class="wsr-col-staff" style="display:inline-flex;gap:4px;justify-content:flex-end;">
                        <button type="button" class="wsr-staff-mini-btn" title="Unlock PIN so genuine pupil can claim a new 4-digit PIN" onclick="window.wsrStaffResetPin('${escapeHtml(e.id)}');">🔓 PIN</button>
                        <button type="button" class="wsr-staff-mini-btn danger" title="Remove entry" onclick="window.wsrStaffDeleteEntry('${escapeHtml(e.id)}');">🗑️</button>
                      </span>`
                    : ''
                }
              </div>
            `;
          })
          .join('');

  const passportSummaryLabel = passport.callsign
    ? `${escapeHtml(passport.callsign)} • ${escapeHtml(passport.yearGroup)}`
    : 'Choose your Historical Callsign, Year Group & 4-Digit PIN';

  const isLoginMode = modalState.passportMode === 'login';
  const formCallsign = modalState.loginPrefill?.callsign || passport.callsign || '';
  const formYear = modalState.loginPrefill?.yearGroup || passport.yearGroup || passportYearChoices[0];
  const formHouse = modalState.loginPrefill?.house || passport.house || 'victory';
  const formPinValue = isLoginMode ? '' : passport.claimPin;

  backdrop.innerHTML = `
    <div class="wsr-modal" role="dialog" aria-modal="true" aria-label="Whole-School Rankings and House Cup" onclick="event.stopPropagation();">
      <div class="wsr-header">
        <div class="wsr-title-wrap">
          <h2>🏆 Whole-School Rankings &amp; House Cup</h2>
          <p>Academic Year ${escapeHtml(board.academicYear || computeClientAcademicYear())} &bull; Unified across Lesson Rapid Blitz, Siege Defense &amp; Chess (${isKs2 ? 'Years 3–6' : 'Years 6–11'}) &bull; Auto Year-Up every 15 Aug</p>
        </div>
        <button type="button" class="wsr-close-btn" onclick="window.closeSchoolRankingsModal();">
          <i class="fa-solid fa-xmark"></i> Close (Esc)
        </button>
      </div>

      <div class="wsr-body">
        <div class="wsr-prize-banner">
          <span class="choc-emoji">🍫</span>
          <div>
            <strong style="color:#fde68a;">END-OF-TERM ACADEMIC REVISION PRIZE:</strong> Whoever holds <strong>#1 on the Academic Revision Rankings on the last day of term</strong> (Rapid Blitz + Active Reading + Siege Defense) wins a <strong>Large Chocolate Bar</strong> from their teacher! Chess Club is ranked on its own dedicated tab.
          </div>
        </div>

        ${
          staffOn
            ? `
          <div class="wsr-staff-bar">
            <div>
              <strong style="color:#ddd6fe;">🛡️ Staff Controls:</strong>
              <span style="color:#cbd5e1;">
                ${
                  chessWindowMinsLeft > 0
                    ? `<strong style="color:#6ee7b7;">🟢 Chess Club Claim Window OPEN (${chessWindowMinsLeft}m left)</strong> — Club members can lock their Reserved Callsigns now!`
                    : 'Chess Club roster Callsigns are 🛡️ Protected against squatting until you open the 10-Min Claim Window.'
                }
              </span>
            </div>
            <div style="display:inline-flex;gap:6px;flex-wrap:wrap;">
              ${
                chessWindowMinsLeft > 0
                  ? `<button type="button" class="wsr-staff-mini-btn danger" onclick="window.wsrStaffToggleChessWindow(0);">🔒 Close Chess Window</button>`
                  : `<button type="button" class="wsr-staff-mini-btn" style="border-color:#34d399;color:#a7f3d0;background:rgba(16,185,129,0.18);" onclick="window.wsrStaffToggleChessWindow(10);">♟️ Open 10-Min Chess Claim Window</button>`
              }
              <button type="button" class="wsr-staff-mini-btn" onclick="window.wsrStaffNewTermReset();">
                🍫 Reset Scores for New Term (Keep PINs)
              </button>
            </div>
          </div>
        `
            : chessWindowMinsLeft > 0
              ? `
          <div class="wsr-staff-bar" style="border-color:#34d399;background:rgba(16,185,129,0.16);">
            <div>
              <strong style="color:#6ee7b7;">🟢 Chess Club 10-Minute Claim Window is OPEN (${chessWindowMinsLeft}m left)!</strong>
              <span style="color:#e2e8f0;">Chess Team: pick your Club Callsign below and lock your 4-digit PIN now!</span>
            </div>
          </div>
        `
              : ''
        }

        <details class="wsr-passport-box" id="wsr-passport-box" ${modalState.passportOpen || !passport.callsign ? 'open' : ''} ontoggle="window._wsrTogglePassport(this.open);">
          <summary class="wsr-passport-summary">
            <div>
              <strong style="color:#38bdf8;font-size:0.86rem;">🪪 My Unified Pupil Passport:</strong>
              <span style="color:#f8fafc;font-weight:700;font-size:0.84rem;margin-left:6px;">${passportSummaryLabel}</span>
            </div>
            <span style="font-size:0.74rem;font-weight:800;color:#7dd3fc;">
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
                Historical Callsign (100% Anonymous — Zero Real Names or Initials)
                ${
                  !isLoginMode
                    ? `<button type="button" onclick="window.wsrRollRandomCallsign('wsr-inp-callsign');" style="border:none;background:none;color:#38bdf8;font-size:0.68rem;font-weight:800;cursor:pointer;padding:0;margin-left:6px;">🎲 Random</button>`
                    : ''
                }
              </label>
              <div style="display:grid;grid-template-columns:160px 1fr;gap:6px;">
                <input type="search" placeholder="🔍 Filter names…" oninput="window.wsrFilterCallsignSelect(this.value, 'wsr-inp-callsign');" style="font-size:16px;padding:8px 10px;" />
                <select id="wsr-inp-callsign" required>
                  ${renderCallsignSelectOptionsHTML(formCallsign)}
                </select>
              </div>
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
            modalState.statusMsg
              ? `<div style="margin-top:8px;font-size:0.79rem;font-weight:700;color:${modalState.statusMsg.ok ? '#6ee7b7' : '#fda4af'};">
                  ${escapeHtml(modalState.statusMsg.text)}
                </div>`
              : ''
          }
        </details>

        <div class="wsr-house-grid">${houseStripHtml}</div>

        <div class="wsr-filters-wrap">
          <div class="wsr-pill-group">
            <button type="button" class="wsr-pill ${modalState.pillar === 'academic' && modalState.timeframe === 'season' ? 'active' : ''}" onclick="window.wsrSetView('academic','season');">🎓 Academic Season</button>
            <button type="button" class="wsr-pill ${modalState.pillar === 'academic' && modalState.timeframe === 'weekly' ? 'active' : ''}" onclick="window.wsrSetView('academic','weekly');">🔥 Academic Week</button>
            <button type="button" class="wsr-pill ${modalState.pillar === 'blitz' ? 'active' : ''}" onclick="window.wsrSetView('blitz','season');">⚡ Rapid Blitz</button>
            <button type="button" class="wsr-pill ${modalState.pillar === 'study' ? 'active' : ''}" onclick="window.wsrSetView('study','season');">📖 Active Readers</button>
            <button type="button" class="wsr-pill ${modalState.pillar === 'siege' ? 'active' : ''}" onclick="window.wsrSetView('siege','season');">🏰 Siege Defense</button>
            <button type="button" class="wsr-pill ${modalState.pillar === 'chess' ? 'active' : ''}" onclick="window.wsrSetView('chess','season');">♟️ Chess Club</button>
          </div>

          <div class="wsr-pill-group">
            ${yearTabs
              .map(
                (yg) => `
              <button type="button" class="wsr-pill ${modalState.yearFilter === yg ? 'active' : ''}" onclick="window.wsrSetYear('${yg}');">
                ${yg === 'ALL' ? 'Whole School' : yg}
              </button>
            `,
              )
              .join('')}
          </div>
        </div>

        <div class="wsr-table ${staffOn ? 'is-staff' : ''}">
          <div class="wsr-t-head">
            <span>Rank</span>
            <span>Historical Callsign</span>
            <span>Year</span>
            <span>House</span>
            <span class="wsr-col-split">Breakdown</span>
            <span style="text-align:right;">Points</span>
            ${staffOn ? '<span class="wsr-col-staff" style="text-align:right;">Staff</span>' : ''}
          </div>
          ${rowsHtml}
        </div>
      </div>
    </div>
  `;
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

  modalState.yearFilter = initialYear || 'ALL';
  modalState.statusMsg = null;
  modalState.board = readLocalSchoolBoard();
  renderWholeSchoolModalDOM();

  const fresh = await fetchWholeSchoolRankings();
  modalState.board = fresh;
  renderWholeSchoolModalDOM();
}

export function closeSchoolRankingsModal() {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('wsr-modal-backdrop');
  if (el) el.remove();
}

if (typeof window !== 'undefined') {
  window.openSchoolRankingsModal = openSchoolRankingsModal;
  window.closeSchoolRankingsModal = closeSchoolRankingsModal;

  window._wsrTogglePassport = function (isOpen) {
    modalState.passportOpen = Boolean(isOpen);
  };

  window.wsrSetPassportMode = function (mode) {
    modalState.passportMode = mode === 'login' ? 'login' : 'new';
    modalState.passportOpen = true;
    modalState.statusMsg = null;
    if (modalState.passportMode === 'new') {
      modalState.loginPrefill = null;
    }
    renderWholeSchoolModalDOM();
  };

  window.wsrQuickLoginFromRow = function (callsign, yearGroup, house) {
    modalState.passportMode = 'login';
    modalState.passportOpen = true;
    modalState.loginPrefill = {
      callsign: callsign || '',
      yearGroup: yearGroup || 'Y10',
      house: house || 'victory',
    };
    modalState.statusMsg = {
      ok: true,
      text: `🔑 Selected ${callsign} (${yearGroup}) — enter your 4-digit PIN below and press Log In!`,
    };
    renderWholeSchoolModalDOM();
    setTimeout(() => {
      const box = document.getElementById('wsr-passport-box');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const pinInput = document.getElementById('wsr-inp-pin');
      if (pinInput) pinInput.focus();
    }, 40);
  };

  window.wsrRollRandomCallsign = function (targetSelectId = 'wsr-inp-callsign') {
    const sel = document.getElementById(targetSelectId);
    if (!sel) return;
    const { free } = getSelectableCallsigns('');
    const pool = free.length > 0 ? free : MASTER_HISTORICAL_CALLSIGNS;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    sel.innerHTML = renderCallsignSelectOptionsHTML(pick, '');
    sel.value = pick;
  };

  window.wsrFilterCallsignSelect = function (query, targetSelectId = 'wsr-inp-callsign') {
    const sel = document.getElementById(targetSelectId);
    if (!sel) return;
    const cur = sel.value || '';
    sel.innerHTML = renderCallsignSelectOptionsHTML(cur, query);
    const q = String(query || '').trim().toLowerCase();
    if (q) {
      const { reserved, free } = getSelectableCallsigns(cur);
      const firstMatch = [...reserved, ...free].find((cs) => cs.toLowerCase().includes(q));
      if (firstMatch) sel.value = firstMatch;
    }
  };

  window.wsrSetView = function (pillar, timeframe) {
    modalState.pillar = pillar || 'all';
    modalState.timeframe = timeframe || 'season';
    renderWholeSchoolModalDOM();
  };

  window.wsrSetYear = function (yg) {
    modalState.yearFilter = yg || 'ALL';
    renderWholeSchoolModalDOM();
  };

  window.wsrSaveAndLockPassport = async function () {
    const callsign = document.getElementById('wsr-inp-callsign')?.value || '';
    const yearGroup = document.getElementById('wsr-inp-year')?.value || 'Y10';
    let house = document.getElementById('wsr-inp-house')?.value || 'victory';
    const claimPin = (document.getElementById('wsr-inp-pin')?.value || '').replace(/\D/g, '');
    const wasLoginMode = modalState.passportMode === 'login';

    // In Returning Player login mode, automatically inherit their existing House from the board if present
    if (wasLoginMode && modalState.board && Array.isArray(modalState.board.entries)) {
      const existing = modalState.board.entries.find(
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

    const res = await claimPupilPassportOnCloud({ callsign, yearGroup, house, claimPin });
    if (res.ok) {
      modalState.loginPrefill = null;
      modalState.board = res.board || modalState.board;
      if (typeof window.hhFlushPendingStudyXp === 'function') {
        await window.hhFlushPendingStudyXp();
        modalState.board = await fetchWholeSchoolRankings();
      }
      modalState.statusMsg = {
        ok: true,
        text: wasLoginMode
          ? `✅ Logged in as ${callsign} (${yearGroup})! Your points & handle are now live on this device.`
          : `✅ Saved & PIN-Locked! Remember your 4-digit PIN (${claimPin}) — it works across Rapid Blitz, Active Reading, Siege Defense & Chess.`,
      };
    } else {
      modalState.statusMsg = { ok: false, text: `⚠️ ${res.error}` };
    }
    renderWholeSchoolModalDOM();
  };

  window.wsrStaffToggleChessWindow = async function (minutes = 10) {
    const res = await runStaffModerationAction('school_chess_window', { minutes });
    modalState.statusMsg = res.ok
      ? {
          ok: true,
          text:
            minutes > 0
              ? `🟢 Chess Club Claim Window opened for ${minutes} minutes! Club members can lock their Callsigns now.`
              : '🔒 Chess Club Claim Window closed.',
        }
      : { ok: false, text: `⚠️ ${res.error}` };
    if (res.board) modalState.board = res.board;
    renderWholeSchoolModalDOM();
  };

  window.wsrStaffResetPin = async function (entryId) {
    if (!confirm('Unlock this pupil PIN so the real owner can set a fresh 4-digit PIN on their next visit?')) return;
    const res = await runStaffModerationAction('school_reset_pin', { entryId });
    modalState.statusMsg = res.ok
      ? { ok: true, text: '🔓 PIN unlocked — the pupil can now claim a new 4-digit PIN!' }
      : { ok: false, text: `⚠️ ${res.error}` };
    if (res.board) modalState.board = res.board;
    renderWholeSchoolModalDOM();
  };

  window.wsrStaffDeleteEntry = async function (entryId) {
    if (!confirm('Remove this entry from the Whole-School Rankings?')) return;
    const res = await runStaffModerationAction('school_delete_entry', { entryId });
    if (res.board) modalState.board = res.board;
    renderWholeSchoolModalDOM();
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
    modalState.statusMsg = res.ok
      ? { ok: true, text: '🍫 New Term started! Points reset to 0; all Callsigns & 4-digit PINs preserved.' }
      : { ok: false, text: `⚠️ ${res.error}` };
    if (res.board) modalState.board = res.board;
    renderWholeSchoolModalDOM();
  };

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.getElementById('wsr-modal-backdrop')) {
      window.closeSchoolRankingsModal();
    }
  });
}
