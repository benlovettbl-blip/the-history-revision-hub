/**
 * Siege Defense — Season Ladder, 4-Digit Claim PIN, House Cup Tally & Strict 3-Initial Filter
 * Houses: Victory (Blue), Invincible (Gold), Warrior (Red), Dreadnought (Green)
 * Accuracy Gate: >= 60% quiz accuracy required to earn Season Ladder & House Points (1.5x at >= 85%).
 */

import { getScopedChessEndpoint } from '../../engine/staff_auth.js';
import { MASTER_HISTORICAL_CALLSIGNS } from '../../data/historical_callsigns.js';
import { upsertLocalSchoolMirror } from '../../engine/school_rankings.js';

export const SIEGE_HOUSES = {
  victory: {
    id: 'victory',
    name: 'Victory',
    color: '#2563eb',
    glow: 'rgba(37, 99, 235, 0.28)',
    border: '#60a5fa',
    badgeBg: 'rgba(37, 99, 235, 0.22)',
    text: '#93c5fd',
    icon: '⚓',
  },
  invincible: {
    id: 'invincible',
    name: 'Invincible',
    color: '#eab308',
    glow: 'rgba(234, 179, 8, 0.28)',
    border: '#fde047',
    badgeBg: 'rgba(202, 138, 4, 0.24)',
    text: '#fde047',
    icon: '⚡',
  },
  warrior: {
    id: 'warrior',
    name: 'Warrior',
    color: '#dc2626',
    glow: 'rgba(220, 38, 38, 0.28)',
    border: '#f87171',
    badgeBg: 'rgba(220, 38, 38, 0.22)',
    text: '#fca5a5',
    icon: '🛡️',
  },
  dreadnought: {
    id: 'dreadnought',
    name: 'Dreadnought',
    color: '#16a34a',
    glow: 'rgba(22, 163, 74, 0.28)',
    border: '#4ade80',
    badgeBg: 'rgba(22, 163, 74, 0.22)',
    text: '#86efac',
    icon: '🚢',
  },
};

const BLOCKED_THREE_INITIALS = new Set([
  'ASS','ARS','AZS','BUM','BUT','TIT','TTS','DIK','DIC','DIX','DCK','COK','COC','COX','KOK','KOC',
  'PRK','PRC','NOB','KNB','BLJ','BJS','HJS','CUM','JIZ','JZZ','FAP','NUT','SEX','XXX','VAG','CLT',
  'PUS','PSY','FUK','FCK','FUC','FUQ','FUX','FKK','PHK','SHT','SHZ','SHI','CNT','CUN','KNT','TWT',
  'TWA','BCH','BTC','BIT','SLT','SLG','WHR','HOE','HOS','THO','PMP','PIS','PSS','PEE','POO','WEE',
  'CRP','TRD','FRT','VOM','WNK','WAN','TOS','GIT','SOD','BGR','BUG','DAM','DMN','HEL','HLL','GOD',
  'WTF','STF','FFS','OMF','LMA','SMD','KYS','DIE','KIL','MUR','RAP','PED','NON','KKK','NAZ','SSX',
  'BNP','EDL','IRA','ISI','NIG','NGR','NGA','NGG','NEG','PAK','PKI','CHK','CNK','JAP','SPK','SPC',
  'WOG','GOO','KYK','KIK','YID','JEW','GAY','FAG','FGT','FGG','DYK','LES','LEZ','TRN','RET','RTD',
  'SPZ','SPA','MNG','LSD','THC','CBD','MDM','KET','PCP','DMT','MET','HER','VAP','POT','BNG','BRA',
  'STD','HIV','AID','PMS','BBC','MIL','GIL','HOR',
]);

export function checkSafeThreeInitials(raw) {
  const lettersOnly = String(raw || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (lettersOnly.length !== 3) {
    return { valid: false, clean: lettersOnly, reason: 'Enter exactly 3 letters (A–Z) for your initials.' };
  }
  if (BLOCKED_THREE_INITIALS.has(lettersOnly)) {
    return { valid: false, clean: lettersOnly, reason: 'That 3-letter combination is not permitted — please use your real initials.' };
  }
  return { valid: true, clean: lettersOnly, reason: '' };
}

const LOCAL_STORAGE_KEY = 'hh_siege_leaderboard_v2';
const PROFILE_STORAGE_KEY = 'hh_siege_pupil_profile_v2';
const UNIFIED_PASSPORT_KEY = 'hh_pupil_passport_v1';

function generateClaimPin() {
  return String(1000 + Math.floor(Math.random() * 9000));
}

export function loadSavedPupilProfile(isKs2 = false) {
  const defaultYear = isKs2 ? 'Y5' : 'Y10';
  try {
    const rawPassport = JSON.parse(localStorage.getItem(UNIFIED_PASSPORT_KEY) || 'null');
    const rawLegacy = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || 'null');
    const raw = rawPassport || rawLegacy || {};
    const check = checkSafeThreeInitials(raw.initials || '');
    const callsign = MASTER_HISTORICAL_CALLSIGNS.includes(raw.callsign) ? raw.callsign : '';
    const house = SIEGE_HOUSES[raw.house] ? raw.house : 'victory';
    const validYears = isKs2 ? ['Y3', 'Y4', 'Y5', 'Y6'] : ['Y6', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11'];
    const yearGroup = validYears.includes(raw.yearGroup) ? raw.yearGroup : defaultYear;
    const claimPin = /^\d{4}$/.test(String(raw.claimPin || '')) ? String(raw.claimPin) : generateClaimPin();
    return {
      callsign,
      initials: check.valid ? check.clean : '',
      house,
      yearGroup,
      claimPin,
    };
  } catch (_) {
    return { callsign: '', initials: '', house: 'victory', yearGroup: defaultYear, claimPin: generateClaimPin() };
  }
}

export function savePupilProfile(profile) {
  try {
    const clean = {
      ...profile,
      callsign: MASTER_HISTORICAL_CALLSIGNS.includes(profile?.callsign) ? profile.callsign : '',
    };
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(clean));
    localStorage.setItem(UNIFIED_PASSPORT_KEY, JSON.stringify(clean));
  } catch (_) {}
}

function readLocalBoard() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || 'null');
    if (parsed && Array.isArray(parsed.entries)) return parsed;
  } catch (_) {}
  return {
    entries: [],
    houseTotals: { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 },
    dailyRuns: {},
    updatedAt: 0,
  };
}

function writeLocalBoard(board) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(board));
  } catch (_) {}
}

function isLocalDevWithoutFunctions() {
  if (typeof window === 'undefined') return true;
  const h = window.location.hostname;
  return (h === 'localhost' || h === '127.0.0.1') && !window.__FORCE_CLOUD_SYNC__;
}

function resolveApiUrl(query = '') {
  const base = '/api/chess_sync';
  return typeof getScopedChessEndpoint === 'function'
    ? getScopedChessEndpoint(base, query)
    : `${base}${query ? `?${query}` : ''}`;
}

export function computeRunRewards(score, wave, accuracy) {
  if (accuracy < 60) {
    return { eligible: false, ladderPts: 0, housePts: 0, scholarBonus: false, accMult: 0, bonusLabel: '' };
  }
  const accMult = accuracy >= 90 ? 1.5 : accuracy >= 75 ? 1.25 : 1.0;
  const scholarBonus = accuracy >= 75;
  const bonusLabel =
    accuracy >= 90 ? '1.5× Grand Historian Bonus' : accuracy >= 75 ? '1.25× Historian Bonus' : '';
  const baseLadderPts = Math.min(450, Math.round(score / 12) + wave * 15);
  const ladderPts = Math.round(baseLadderPts * accMult);
  const housePts =
    (wave >= 12 ? 8 : wave >= 10 ? 5 : wave >= 6 ? 2 : 1) + (accuracy >= 90 ? 2 : accuracy >= 75 ? 1 : 0);
  return { eligible: true, ladderPts, housePts, scholarBonus, accMult, bonusLabel };
}

function mergeBoards(localB, remoteB) {
  if (!remoteB || !Array.isArray(remoteB.entries)) return localB;
  const map = new Map();
  for (const item of [...(localB.entries || []), ...(remoteB.entries || [])]) {
    if (!item || !item.callsign || !SIEGE_HOUSES[item.house]) continue;
    const key = item.pinTag || `${item.callsign.toLowerCase()}_${item.yearGroup}_${item.house}`;
    const prev = map.get(key);
    const curPts = Number(item.seasonPts ?? item.score) || 0;
    const prevPts = prev ? Number(prev.seasonPts ?? prev.score) || 0 : -1;
    if (!prev || curPts > prevPts) {
      map.set(key, { ...item, seasonPts: curPts });
    }
  }
  const entries = Array.from(map.values())
    .sort((a, b) => (b.seasonPts || b.score || 0) - (a.seasonPts || a.score || 0) || b.wave - a.wave)
    .slice(0, 20);

  const houseTotals = {
    victory: Math.max(Number(localB.houseTotals?.victory) || 0, Number(remoteB.houseTotals?.victory) || 0),
    invincible: Math.max(Number(localB.houseTotals?.invincible) || 0, Number(remoteB.houseTotals?.invincible) || 0),
    warrior: Math.max(Number(localB.houseTotals?.warrior) || 0, Number(remoteB.houseTotals?.warrior) || 0),
    dreadnought: Math.max(Number(localB.houseTotals?.dreadnought) || 0, Number(remoteB.houseTotals?.dreadnought) || 0),
  };

  const merged = { entries, houseTotals, dailyRuns: localB.dailyRuns || {}, updatedAt: Date.now() };
  writeLocalBoard(merged);
  return merged;
}

export async function fetchSiegeLeaderboard() {
  const local = readLocalBoard();
  if (isLocalDevWithoutFunctions()) return local;
  try {
    const res = await fetch(resolveApiUrl('action=siege_leaderboard'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return local;
    const data = await res.json();
    if (data && data.ok) {
      return mergeBoards(local, data);
    }
  } catch (_) {}
  return local;
}

export async function submitSiegeScore({
  callsign = '',
  house,
  yearGroup,
  claimPin,
  score,
  wave,
  accuracy,
  unitId,
}) {
  const cleanCallsign = MASTER_HISTORICAL_CALLSIGNS.includes(callsign) ? callsign : '';
  if (!cleanCallsign) return { ok: false, error: 'Please choose an official Historical Callsign from the list.' };
  if (!SIEGE_HOUSES[house]) return { ok: false, error: 'Please pick your House.' };
  const cleanPin = String(claimPin || '').replace(/\D/g, '');
  if (!/^\d{4}$/.test(cleanPin)) {
    return { ok: false, error: 'Enter a 4-digit Claim PIN (e.g. 4829).' };
  }

  const rewards = computeRunRewards(score, wave, accuracy);
  if (!rewards.eligible) {
    return { ok: false, error: 'Reach at least 60% quiz accuracy to earn Season Ladder & House Points!' };
  }

  savePupilProfile({ callsign: cleanCallsign, house, yearGroup, claimPin: cleanPin });

  const local = readLocalBoard();
  const localTag = `${cleanCallsign.toLowerCase()}_${yearGroup}_${house}_${cleanPin}`;
  const dayKey = new Date().toISOString().slice(0, 10);
  const dailyRuns = local.dailyRuns && typeof local.dailyRuns === 'object' ? { ...local.dailyRuns } : {};
  const runKey = `${dayKey}:${localTag}`;
  const runsToday = Number(dailyRuns[runKey]) || 0;
  const dailyCapped = runsToday >= 3;
  const grantedLadderPts = dailyCapped ? 0 : rewards.ladderPts;
  const grantedHousePts = dailyCapped ? 0 : rewards.housePts;

  if (!isLocalDevWithoutFunctions()) {
    try {
      const res = await fetch(resolveApiUrl('action=siege_submit'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'siege_submit',
          callsign: cleanCallsign,
          house,
          yearGroup,
          claimPin: cleanPin,
          score: Math.round(score),
          wave,
          accuracy,
          unitId,
        }),
      });
      const remote = await res.json().catch(() => null);
      if (!res.ok || (remote && remote.ok === false)) {
        return { ok: false, error: remote?.error || 'Could not bank points.' };
      }
      if (remote && remote.ok) {
        upsertLocalSchoolMirror({
          callsign: cleanCallsign,
          yearGroup,
          house,
          source: 'siege',
          grantedPts: remote.grantedLadderPts ?? grantedLadderPts,
          grantedHousePts: remote.grantedHousePts ?? grantedHousePts,
          wave,
        });
        return {
          ok: true,
          dailyCapped: Boolean(remote.dailyCapped),
          grantedLadderPts: remote.grantedLadderPts ?? grantedLadderPts,
          grantedHousePts: remote.grantedHousePts ?? grantedHousePts,
          board: mergeBoards(local, remote),
        };
      }
    } catch (_) {}
  }

  upsertLocalSchoolMirror({
    callsign: cleanCallsign,
    yearGroup,
    house,
    source: 'siege',
    grantedPts: grantedLadderPts,
    grantedHousePts: grantedHousePts,
    wave,
  });

  if (!dailyCapped) {
    dailyRuns[runKey] = runsToday + 1;
    local.houseTotals = local.houseTotals || { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 };
    local.houseTotals[house] = (local.houseTotals[house] || 0) + grantedHousePts;
  }

  const existingIdx = local.entries.findIndex((e) => e.pinTag === localTag);
  if (existingIdx >= 0) {
    const prev = local.entries[existingIdx];
    const nextPts = (Number(prev.seasonPts) || 0) + grantedLadderPts;
    local.entries[existingIdx] = {
      ...prev,
      callsign: cleanCallsign,
      seasonPts: nextPts,
      score: nextPts,
      wave: Math.max(Number(prev.wave) || 1, wave),
      runs: (Number(prev.runs) || 1) + 1,
      accuracy: Math.max(Number(prev.accuracy) || 0, accuracy),
      updatedAt: Date.now(),
    };
  } else {
    local.entries.push({
      id: `sd_${Date.now()}`,
      pinTag: localTag,
      callsign: cleanCallsign,
      house,
      yearGroup,
      seasonPts: grantedLadderPts,
      score: grantedLadderPts,
      wave,
      runs: 1,
      accuracy,
      unitId,
      createdAt: Date.now(),
    });
  }

  local.entries.sort((a, b) => (b.seasonPts || b.score || 0) - (a.seasonPts || a.score || 0) || b.wave - a.wave);
  local.entries = local.entries.slice(0, 20);
  local.dailyRuns = dailyRuns;
  local.updatedAt = Date.now();
  writeLocalBoard(local);

  return {
    ok: true,
    dailyCapped,
    grantedLadderPts,
    grantedHousePts,
    board: local,
  };
}

export function renderLeaderboardHTML(board, highlightKey = '') {
  const entries = (board?.entries || []).slice(0, 10);
  const totals = board?.houseTotals || { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 };

  const houseOrder = ['victory', 'invincible', 'warrior', 'dreadnought'].sort(
    (a, b) => (totals[b] || 0) - (totals[a] || 0)
  );

  const houseStrip = houseOrder
    .map((hId, idx) => {
      const h = SIEGE_HOUSES[hId];
      const pts = totals[hId] || 0;
      return `
        <div class="sd-house-tally-card" style="border-color:${h.border};background:${h.badgeBg};">
          <div class="sd-ht-top">
            <span>${h.icon} <strong>${h.name}</strong></span>
            ${idx === 0 && pts > 0 ? '<span class="sd-ht-lead">👑 LEADING</span>' : ''}
          </div>
          <div class="sd-ht-pts" style="color:${h.text};">${pts.toLocaleString()} <small>House Pts</small></div>
        </div>
      `;
    })
    .join('');

  const rowsHtml =
    entries.length === 0
      ? `<div class="sd-lb-empty">No commanders on the Season Ladder yet — play a round with 60%+ accuracy to claim <strong>#1</strong>!</div>`
      : entries
          .map((e, i) => {
            const h = SIEGE_HOUSES[e.house] || SIEGE_HOUSES.victory;
            const rankBadge = i === 0 ? '🥇 #1' : i === 1 ? '🥈 #2' : i === 2 ? '🥉 #3' : `#${i + 1}`;
            const rowKey = `${e.callsign || e.initials}_${e.yearGroup}_${e.house}`;
            const isMe = highlightKey && rowKey === highlightKey;
            const pts = Number(e.seasonPts ?? e.score) || 0;
            return `
              <div class="sd-lb-row ${i === 0 ? 'top-one' : ''} ${isMe ? 'is-me' : ''}">
                <span class="sd-lb-rank">${rankBadge}</span>
                <span class="sd-lb-init" title="${e.callsign || 'Historical Scholar'}">${e.callsign || 'Historical Scholar'}</span>
                <span class="sd-lb-year">${e.yearGroup}</span>
                <span class="sd-lb-house" style="background:${h.badgeBg};border-color:${h.border};color:${h.text};">
                  ${h.icon} ${h.name}
                </span>
                <span class="sd-lb-wave">W${e.wave}</span>
                <span class="sd-lb-score">${pts.toLocaleString()}</span>
              </div>
            `;
          })
          .join('');

  return `
    <div class="sd-prize-banner">
      <span class="sd-prize-choc">🍫</span>
      <div>
        <strong>END-OF-TERM SEASON PRIZE:</strong> Whoever holds <strong>#1 on the Season Ladder on the last day of term</strong> receives a <strong>Large Chocolate Bar</strong> from their teacher (show your 4-digit Claim PIN to claim!).
      </div>
    </div>
    <div class="sd-house-tally-grid">${houseStrip}</div>
    <div class="sd-lb-table">
      <div class="sd-lb-head">
        <span>Rank</span>
        <span>Callsign</span>
        <span>Year</span>
        <span>House</span>
        <span>Best</span>
        <span style="text-align:right;">Season Pts</span>
      </div>
      ${rowsHtml}
    </div>
  `;
}
