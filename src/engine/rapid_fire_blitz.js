/**
 * Rapid-Fire Solo Blitz — Gizmo-Style Active Recall, Historical Relic Cabinet & Zero-Login Leaderboard
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * - 100% Deterministic ($0.00 AI runtime cost): mines cloze blanks & plausible distractors directly
 *   from the active Do Now scope + prior taught lessons in the current unit.
 * - Spaced Repetition: syncs every answer with 5-Box Leitner storage (`updateLeitnerBox`) and
 *   re-queues missed cards 2–3 steps later as Redemption Cards until mastered.
 * - Addictive Reward Loop: Hearts (or KS2 Calm Shield), Combo Multipliers (x1–x5), Hub XP/Daily Streak,
 *   and 12 collectible Museum Relics stored locally (`hh_blitz_relics_v1`).
 * - Zero-Login Year-Group & House Leaderboard: shares Siege Defense's 3-Initials + Year Group + House +
 *   4-digit Claim PIN profile (`hh_siege_pupil_profile_v2`) backed by Cloudflare KV (`chess_sync.js`).
 */

import './rapid_fire_blitz.css';
import { updateLeitnerBox, generateQuestionId } from '../storage.js';
import { awardXp, getGamificationSummary } from '../mobile_gamification.js';
import {
  SIEGE_HOUSES,
  checkSafeThreeInitials,
  loadSavedPupilProfile,
  savePupilProfile,
} from '../arcade/games/siege_leaderboard.js';
import { getScopedChessEndpoint } from './staff_auth.js';
import { MASTER_HISTORICAL_CALLSIGNS } from '../data/historical_callsigns.js';
import {
  renderCallsignSelectOptionsHTML,
  upsertLocalSchoolMirror,
  loadUnifiedPupilPassport,
} from './school_rankings.js';
import { getUnitRelicCollection, isMuseumExcludedUnit } from '../data/unit_relics.js';
import {
  recordUnitRetrievalProgress,
  getAllSyncedRelicIds,
  getUnitCabinetProgress,
  renderUnitMuseumGridHTML,
} from './museum_archive.js';

const RELICS_STORAGE_KEY = 'hh_blitz_relics_v1';
const LOCAL_RECALL_BOARD_KEY = 'hh_recall_leaderboard_v1';

export const HISTORICAL_RELICS = [
  {
    id: 'wax_seal',
    emoji: '🕯️',
    name: "Scholar's Wax Seal",
    desc: 'Complete your first Solo Blitz round.',
    check: (stats) => stats.totalRuns >= 1,
  },
  {
    id: 'tudor_astrolabe',
    emoji: '🧭',
    name: "Mariner's Astrolabe",
    desc: 'Hit an unbroken 5-card combo streak.',
    check: (stats) => stats.bestCombo >= 5,
  },
  {
    id: 'magna_carta_seal',
    emoji: '📜',
    name: 'Magna Carta Great Seal',
    desc: 'Finish a Blitz round with 100% first-try accuracy.',
    check: (stats, run) => Boolean(run && run.accuracy === 100 && run.totalCards >= 5),
  },
  {
    id: 'lightning_chronometer',
    emoji: '⚡',
    name: 'Lightning Chronometer',
    desc: 'Clear 10+ cards in under 60s with 80%+ accuracy.',
    check: (stats, run) =>
      Boolean(run && run.totalCards >= 10 && run.elapsedSec <= 60 && run.accuracy >= 80),
  },
  {
    id: 'athena_coin',
    emoji: '🦉',
    name: 'Owl of Athena Coin',
    desc: 'Master 25 cumulative cards across Solo Blitz.',
    check: (stats) => stats.totalCardsMastered >= 25,
  },
  {
    id: 'redemption_cross',
    emoji: '🎖️',
    name: 'Redemption Cross',
    desc: 'Recover every missed Redemption Card to finish a round.',
    check: (stats, run) => Boolean(run && run.recoveredCount >= 1 && run.completedCleanly),
  },
  {
    id: 'house_standard',
    emoji: '🛡️',
    name: 'House Champion Standard',
    desc: 'Post an eligible score (60%+) to the Leaderboard.',
    check: (stats) => Boolean(stats.hasPostedLeaderboard),
  },
  {
    id: 'revision_torch',
    emoji: '🔥',
    name: '3-Day Revision Torch',
    desc: 'Build a 3-day daily study streak on the Hub.',
    check: (stats) => stats.bestStreakDays >= 3,
  },
  {
    id: 'crown_jewel',
    emoji: '👑',
    name: 'Sovereign Crown Orb',
    desc: 'Reach an unbroken 10-card combo (x5 MAX multiplier).',
    check: (stats) => stats.bestCombo >= 10,
  },
  {
    id: 'enigma_rotor',
    emoji: '🔑',
    name: 'Bletchley Enigma Rotor',
    desc: 'Master 75 cumulative cards across Solo Blitz.',
    check: (stats) => stats.totalCardsMastered >= 75,
  },
  {
    id: 'rosetta_tablet',
    emoji: '🏛️',
    name: 'Rosetta Decree Tablet',
    desc: 'Master 150 cumulative cards across Solo Blitz.',
    check: (stats) => stats.totalCardsMastered >= 150,
  },
  {
    id: 'laureate_medal',
    emoji: '🌟',
    name: 'Grade 9 Laureate Medal',
    desc: 'Accumulate 1,500+ Season Points in Solo Blitz.',
    check: (stats) => stats.seasonBlitzPts >= 1500,
  },
];

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHtml(val) {
  return String(val ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function loadBlitzStats() {
  const fallback = {
    totalRuns: 0,
    totalCardsMastered: 0,
    bestCombo: 0,
    bestStreakDays: 1,
    seasonBlitzPts: 0,
    hasPostedLeaderboard: false,
    unlockedRelics: {},
  };
  try {
    const raw = JSON.parse(localStorage.getItem(RELICS_STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return fallback;
    return {
      totalRuns: Math.max(0, Number(raw.totalRuns) || 0),
      totalCardsMastered: Math.max(0, Number(raw.totalCardsMastered) || 0),
      bestCombo: Math.max(0, Number(raw.bestCombo) || 0),
      bestStreakDays: Math.max(1, Number(raw.bestStreakDays) || 1),
      seasonBlitzPts: Math.max(0, Number(raw.seasonBlitzPts) || 0),
      hasPostedLeaderboard: Boolean(raw.hasPostedLeaderboard),
      unlockedRelics: raw.unlockedRelics && typeof raw.unlockedRelics === 'object' ? { ...raw.unlockedRelics } : {},
    };
  } catch (_) {
    return fallback;
  }
}

function saveBlitzStats(stats) {
  try {
    localStorage.setItem(RELICS_STORAGE_KEY, JSON.stringify(stats));
  } catch (_) {}
}

function evaluateNewRelics(stats, runContext = null) {
  const newlyUnlocked = [];
  const now = Date.now();
  for (const relic of HISTORICAL_RELICS) {
    if (!stats.unlockedRelics[relic.id] && relic.check(stats, runContext)) {
      stats.unlockedRelics[relic.id] = now;
      newlyUnlocked.push(relic);
    }
  }
  saveBlitzStats(stats);
  return newlyUnlocked;
}

export function getUnlockedRelicCount() {
  const s = loadBlitzStats();
  return Object.keys(s.unlockedRelics || {}).length;
}

/* ==========================================================================
   CLOUDFLARE KV + LOCAL FALLBACK LEADERBOARD CLIENT
   ========================================================================== */

function getCurrentMondayIso() {
  const d = new Date();
  const dow = d.getUTCDay() || 7;
  const mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow + 1));
  return mon.toISOString().slice(0, 10);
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

function readLocalRecallBoard() {
  const weekKey = getCurrentMondayIso();
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_RECALL_BOARD_KEY) || 'null');
    if (parsed && Array.isArray(parsed.entries)) {
      if (parsed.weekKey && parsed.weekKey !== weekKey) {
        parsed.entries = parsed.entries.map((e) => ({ ...e, weeklyPts: 0 }));
        parsed.weekKey = weekKey;
      }
      return parsed;
    }
  } catch (_) {}
  return {
    entries: [],
    houseTotals: { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 },
    dailyRuns: {},
    weekKey,
    updatedAt: 0,
  };
}

function writeLocalRecallBoard(board) {
  try {
    localStorage.setItem(LOCAL_RECALL_BOARD_KEY, JSON.stringify(board));
  } catch (_) {}
}

function mergeRecallBoards(localB, remoteB) {
  if (!remoteB || !Array.isArray(remoteB.entries)) return localB;
  const map = new Map();
  for (const item of [...(localB.entries || []), ...(remoteB.entries || [])]) {
    if (!item || !item.callsign || !SIEGE_HOUSES[item.house]) continue;
    const key = `${item.callsign.toLowerCase()}_${item.yearGroup}_${item.house}`;
    const prev = map.get(key);
    const curSeason = Number(item.seasonPts) || 0;
    const prevSeason = prev ? Number(prev.seasonPts) || 0 : -1;
    if (!prev || curSeason >= prevSeason) {
      map.set(key, {
        ...prev,
        ...item,
        seasonPts: Math.max(curSeason, prevSeason, 0),
        weeklyPts: Math.max(Number(item.weeklyPts) || 0, Number(prev?.weeklyPts) || 0),
        maxCombo: Math.max(Number(item.maxCombo) || 1, Number(prev?.maxCombo) || 1),
        relicsCount: Math.max(Number(item.relicsCount) || 0, Number(prev?.relicsCount) || 0),
      });
    }
  }
  const entries = Array.from(map.values()).sort(
    (a, b) => (b.seasonPts || 0) - (a.seasonPts || 0) || (b.maxCombo || 0) - (a.maxCombo || 0),
  );
  const houseTotals = {
    victory: Math.max(Number(localB.houseTotals?.victory) || 0, Number(remoteB.houseTotals?.victory) || 0),
    invincible: Math.max(Number(localB.houseTotals?.invincible) || 0, Number(remoteB.houseTotals?.invincible) || 0),
    warrior: Math.max(Number(localB.houseTotals?.warrior) || 0, Number(remoteB.houseTotals?.warrior) || 0),
    dreadnought: Math.max(Number(localB.houseTotals?.dreadnought) || 0, Number(remoteB.houseTotals?.dreadnought) || 0),
  };
  const merged = {
    entries,
    houseTotals,
    dailyRuns: localB.dailyRuns || {},
    weekKey: remoteB.weekKey || localB.weekKey || getCurrentMondayIso(),
    updatedAt: Date.now(),
  };
  writeLocalRecallBoard(merged);
  return merged;
}

export function computeBlitzLadderRewards(cardsMastered, maxCombo, accuracy) {
  if (accuracy < 60) {
    return { eligible: false, ladderPts: 0, housePts: 0, scholarBonus: false };
  }
  const safeCards = Math.max(1, Math.round(Number(cardsMastered) || 1));
  const safeCombo = Math.max(1, Math.round(Number(maxCombo) || 1));
  const scholarBonus = accuracy >= 85;
  const basePts = Math.min(40, safeCards * 2 + Math.min(10, safeCombo));
  const ladderPts = Math.round(basePts * (scholarBonus ? 1.5 : 1.0));
  const housePts = safeCards >= 12 && scholarBonus ? 2 : 1;
  return { eligible: true, ladderPts, housePts, scholarBonus };
}

export async function fetchRecallLeaderboard() {
  const local = readLocalRecallBoard();
  if (isLocalDevWithoutFunctions()) return local;
  try {
    const res = await fetch(resolveApiUrl('action=recall_leaderboard'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return local;
    const data = await res.json();
    if (data && data.ok) {
      return mergeRecallBoards(local, data);
    }
  } catch (_) {}
  return local;
}

export async function submitRecallBlitzScore({
  callsign = '',
  house,
  yearGroup,
  claimPin,
  cardsMastered,
  maxCombo,
  accuracy,
  relicsCount,
  relicIds = null,
  unitId,
  allowLegacy = false,
}) {
  const rawCs = String(callsign || '').trim();
  const isOfficial = MASTER_HISTORICAL_CALLSIGNS.includes(rawCs);
  const cleanCallsign = isOfficial
    ? rawCs
    : allowLegacy && rawCs && rawCs.toLowerCase() !== 'sophie scholl'
      ? rawCs
      : '';
  if (!cleanCallsign) return { ok: false, error: 'Please choose an official Historical Callsign from the list.' };
  if (!SIEGE_HOUSES[house]) return { ok: false, error: 'Please select your House.' };
  const cleanPin = String(claimPin || '').replace(/\D/g, '');
  if (!/^\d{4}$/.test(cleanPin)) {
    return { ok: false, error: 'Enter a 4-digit Claim PIN (e.g. 4829) so only you can update your score.' };
  }
  const rewards = computeBlitzLadderRewards(cardsMastered, maxCombo, accuracy);
  if (!rewards.eligible) {
    return { ok: false, error: 'Score at least 60% first-try accuracy to post to the Leaderboard!' };
  }

  if (isOfficial) {
    savePupilProfile({ callsign: cleanCallsign, house, yearGroup, claimPin: cleanPin });
  }

  const local = readLocalRecallBoard();
  const localTag = `${cleanCallsign.toLowerCase()}_${yearGroup}_${house}_${cleanPin}`;
  const dayKey = new Date().toISOString().slice(0, 10);
  const dailyRuns = local.dailyRuns && typeof local.dailyRuns === 'object' ? { ...local.dailyRuns } : {};
  const runKey = `${dayKey}:${localTag}`;
  const runsToday = Number(dailyRuns[runKey]) || 0;
  const dailyCapped = runsToday >= 5;
  const grantedLadderPts = dailyCapped ? 0 : rewards.ladderPts;
  const grantedHousePts = dailyCapped ? 0 : rewards.housePts;

  const stats = loadBlitzStats();
  const syncedRelicIds = Array.isArray(relicIds) && relicIds.length > 0 ? relicIds : getAllSyncedRelicIds();
  const effectiveRelicCount = Math.max(
    Number(relicsCount) || 0,
    syncedRelicIds.length,
    Object.keys(stats.unlockedRelics || {}).length,
  );

  if (!isLocalDevWithoutFunctions()) {
    try {
      const res = await fetch(resolveApiUrl('action=recall_submit'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'recall_submit',
          callsign: cleanCallsign,
          house,
          yearGroup,
          claimPin: cleanPin,
          cardsMastered,
          maxCombo,
          accuracy,
          relicsCount: effectiveRelicCount,
          relicIds: syncedRelicIds,
          unitId,
        }),
      });
      const remote = await res.json().catch(() => null);
      if (!res.ok || (remote && remote.ok === false)) {
        return { ok: false, error: remote?.error || 'Could not post score.' };
      }
      if (remote && remote.ok) {
        stats.hasPostedLeaderboard = true;
        stats.seasonBlitzPts += remote.grantedLadderPts ?? grantedLadderPts;
        const newRelics = evaluateNewRelics(stats);
        upsertLocalSchoolMirror({
          callsign: cleanCallsign,
          yearGroup,
          house,
          source: 'blitz',
          grantedPts: remote.grantedLadderPts ?? grantedLadderPts,
          grantedHousePts: remote.grantedHousePts ?? grantedHousePts,
          maxCombo,
          relicIds: syncedRelicIds,
          relicsCount: effectiveRelicCount,
        });
        return {
          ok: true,
          dailyCapped: Boolean(remote.dailyCapped),
          grantedLadderPts: remote.grantedLadderPts ?? grantedLadderPts,
          grantedHousePts: remote.grantedHousePts ?? grantedHousePts,
          newRelics,
          board: mergeRecallBoards(local, remote),
        };
      }
    } catch (_) {}
  }

  if (!dailyCapped) {
    dailyRuns[runKey] = runsToday + 1;
    local.houseTotals = local.houseTotals || { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 };
    local.houseTotals[house] = (local.houseTotals[house] || 0) + grantedHousePts;
  }

  const existingIdx = local.entries.findIndex(
    (e) => e.pinTag === localTag || `${(e.callsign || '').toLowerCase()}_${e.yearGroup}` === `${cleanCallsign.toLowerCase()}_${yearGroup}`,
  );
  if (existingIdx >= 0) {
    const prev = local.entries[existingIdx];
    local.entries[existingIdx] = {
      ...prev,
      pinTag: localTag,
      callsign: cleanCallsign,
      seasonPts: (Number(prev.seasonPts) || 0) + grantedLadderPts,
      weeklyPts: (Number(prev.weeklyPts) || 0) + grantedLadderPts,
      maxCombo: Math.max(Number(prev.maxCombo) || 1, maxCombo),
      runs: (Number(prev.runs) || 1) + 1,
      accuracy: Math.max(Number(prev.accuracy) || 0, accuracy),
      relicsCount: Math.max(Number(prev.relicsCount) || 0, relicsCount),
      unitId,
      updatedAt: Date.now(),
    };
  } else {
    local.entries.push({
      id: `rb_${Date.now()}`,
      pinTag: localTag,
      callsign: cleanCallsign,
      house,
      yearGroup,
      seasonPts: grantedLadderPts,
      weeklyPts: grantedLadderPts,
      maxCombo,
      runs: 1,
      accuracy,
      relicsCount,
      unitId,
      createdAt: Date.now(),
    });
  }
  local.entries.sort((a, b) => (b.seasonPts || 0) - (a.seasonPts || 0) || (b.maxCombo || 0) - (a.maxCombo || 0));
  local.dailyRuns = dailyRuns;
  local.updatedAt = Date.now();
  writeLocalRecallBoard(local);

  stats.hasPostedLeaderboard = true;
  stats.seasonBlitzPts += grantedLadderPts;
  const newRelics = evaluateNewRelics(stats);
  upsertLocalSchoolMirror({
    callsign: cleanCallsign,
    yearGroup,
    house,
    source: 'blitz',
    grantedPts: grantedLadderPts,
    grantedHousePts,
    maxCombo,
    relicIds: syncedRelicIds,
    relicsCount: effectiveRelicCount,
  });

  return {
    ok: true,
    dailyCapped,
    grantedLadderPts,
    grantedHousePts,
    newRelics,
    board: local,
  };
}

/* ==========================================================================
   DETERMINISTIC CLOZE & DISTRACTOR GENERATOR (ZERO AI CALLS)
   ========================================================================== */

function normalizeForMatch(str) {
  return stripHtml(str)
    .toLowerCase()
    .replace(/^(the|a|an)\s+/i, '')
    .replace(/[^a-z0-9]/g, '');
}

function isLooseTypedMatch(typedRaw, answerRaw) {
  const t = normalizeForMatch(typedRaw);
  const a = normalizeForMatch(answerRaw);
  if (!t || !a) return false;
  if (t === a) return true;
  if (a.length >= 5 && t.length >= 4) {
    if (a.includes(t) && t.length >= Math.ceil(a.length * 0.72)) return true;
    // Allow 1-character typo on longer historical terms
    if (Math.abs(t.length - a.length) <= 1) {
      let mismatches = 0;
      let i = 0;
      let j = 0;
      while (i < t.length && j < a.length) {
        if (t[i] === a[j]) {
          i++;
          j++;
        } else {
          mismatches++;
          if (mismatches > 1) break;
          if (t.length > a.length) i++;
          else if (a.length > t.length) j++;
          else {
            i++;
            j++;
          }
        }
      }
      mismatches += t.length - i + (a.length - j);
      if (mismatches <= 1) return true;
    }
  }
  return false;
}

function collectSafeDistractorPools(questions, activeUnit) {
  const shortTerms = [];
  const fullAnswers = [];

  for (const q of questions || []) {
    const ans = stripHtml(q.answer || q.a || '');
    if (!ans) continue;
    if (ans.split(/\s+/).length <= 4 && ans.length <= 34) {
      shortTerms.push(ans);
    }
    fullAnswers.push(ans);
  }

  // Pull strictly from earlier lessons in the unit to avoid spoiling untaught lessons
  const lessons = Array.isArray(activeUnit?.lessons) ? activeUnit.lessons : [];
  const currentLessonId = typeof window !== 'undefined' ? window.currentDoNowUnitMeta?.lessonId : '';
  let currentIdx = lessons.findIndex((l) => l && l.id && l.id === currentLessonId);
  if (currentIdx < 0) currentIdx = lessons.length;
  const maxIdx = Math.max(1, currentIdx);

  for (let i = 0; i < maxIdx && i < lessons.length; i++) {
    const les = lessons[i];
    if (!les) continue;
    if (Array.isArray(les.vocab)) {
      for (const v of les.vocab) {
        const term = stripHtml(v?.term || v?.word || '');
        const def = stripHtml(v?.definition || v?.meaning || '');
        if (term && term.length <= 34) shortTerms.push(term);
        if (def && def.length <= 120) fullAnswers.push(def);
      }
    }
    if (Array.isArray(les.quiz)) {
      for (const qz of les.quiz) {
        if (Array.isArray(qz?.options)) {
          for (const opt of qz.options) {
            const cleanOpt = stripHtml(opt);
            if (!cleanOpt) continue;
            if (cleanOpt.split(/\s+/).length <= 4 && cleanOpt.length <= 34) shortTerms.push(cleanOpt);
            else fullAnswers.push(cleanOpt);
          }
        }
      }
    }
  }

  return {
    shortTerms: Array.from(new Set(shortTerms)),
    fullAnswers: Array.from(new Set(fullAnswers)),
  };
}

function classifyAnswerShape(text) {
  const s = stripHtml(text);
  if (!s) return 'other';
  if (/^(?:c\.\s*)?\d{3,4}(?:\s*[–-]\s*\d{2,4})?\.?$/i.test(s)) return 'year';
  if (/^(?:(?:early|mid|late)\s+)?(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{4}\.?$/i.test(s)) return 'date';
  if (/^because\b/i.test(s)) return 'because';
  if (/^that\b/i.test(s)) return 'that_clause';
  if (/^to\s+[a-z]/i.test(s)) return 'to_infinitive';
  if (/^by\s+[a-z]+ing\b/i.test(s)) return 'by_gerund';
  if (/^it\s+(?:was|were|allowed|gave|forced|created|ended|enabled|stopped|prevented|meant|led|made)\b/i.test(s)) return 'it_clause';
  if ((s.match(/,/g) || []).length >= 2 || /,\s+and\s+/i.test(s)) return 'list';
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length <= 4 && s.length <= 36) return 'short_term';
  return 'phrase';
}

function pickDistractors(correctText, pool, fallbackPool, count = 3, excludeList = []) {
  const normTarget = normalizeForMatch(correctText);
  const targetLen = correctText.length;
  const targetShape = classifyAnswerShape(correctText);
  const strictShapes = new Set(['year', 'date', 'because', 'that_clause', 'to_infinitive', 'by_gerund', 'list']);

  const excludedNorms = new Set([normTarget]);
  for (const ex of excludeList || []) {
    const n = normalizeForMatch(ex);
    if (n) excludedNorms.add(n);
  }

  const candidates = [...pool, ...fallbackPool].filter((item) => {
    const clean = stripHtml(item);
    if (!clean) return false;
    const norm = normalizeForMatch(clean);
    if (!norm || excludedNorms.has(norm)) return false;
    if (norm.includes(normTarget) || normTarget.includes(norm)) return false;
    return true;
  });

  const unique = [];
  const seen = new Set();
  for (const c of candidates) {
    const n = normalizeForMatch(c);
    if (!seen.has(n)) {
      seen.add(n);
      unique.push(stripHtml(c));
    }
  }

  // Score by grammatical-shape compatibility first, then length proximity, so distractors never give away the answer
  const scored = unique.map((text) => {
    const candShape = classifyAnswerShape(text);
    let penalty = Math.abs(text.length - targetLen) + Math.random() * 12;
    if (candShape === targetShape) {
      penalty -= 120;
    } else if (strictShapes.has(targetShape) || strictShapes.has(candShape)) {
      penalty += 180;
    }
    return { text, penalty };
  });
  scored.sort((a, b) => a.penalty - b.penalty);

  const picked = scored.slice(0, count).map((s) => s.text);
  const genericFallbacks = [
    'Treaty of Versailles (1919)',
    'Parliamentary Royal Charter',
    'Local Parish Magistrates',
    'Emergency Privy Council Decree',
  ];
  for (const fb of genericFallbacks) {
    if (picked.length >= count) break;
    const n = normalizeForMatch(fb);
    if (n && !excludedNorms.has(n) && !picked.some((p) => normalizeForMatch(p) === n)) {
      picked.push(fb);
    }
  }
  return picked.slice(0, count);
}

function buildBlitzDeck(questions, activeUnit, unitId) {
  const pools = collectSafeDistractorPools(questions, activeUnit);

  return (questions || []).map((q, idx) => {
    const rawQ = stripHtml(q.question || q.q || '');
    const rawA = stripHtml(q.answer || q.a || '');
    const rawExp = stripHtml(q.explanation || '');
    const wordCountA = rawA.split(/\s+/).filter(Boolean).length;

    const isShortTerm = wordCountA >= 1 && wordCountA <= 4 && rawA.length <= 36;
    let cardType = 'mcq';
    let clozePromptHtml = '';

    // Rotate ~50% of short-term items into Gizmo-style Cloze Gap-Fill cards
    if (isShortTerm && idx % 2 === 0) {
      cardType = 'cloze';
      const escapedAnsRegex = rawA.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const expMatch = rawExp && new RegExp(`\\b${escapedAnsRegex}\\b`, 'i').test(rawExp);
      if (expMatch && rawExp.length <= 165) {
        clozePromptHtml = escapeHtml(rawExp).replace(
          new RegExp(`\\b${escapeHtml(rawA).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
          '<span class="rfb-cloze-blank" id="rfb-live-blank">_______</span>',
        );
      } else {
        clozePromptHtml = `${escapeHtml(rawQ)} <span class="rfb-cloze-blank" id="rfb-live-blank">_______</span>`;
      }
    }

    // Priority 1: Use the question's own pre-authored, grammatically parallel quiz distractors whenever present
    const normA = normalizeForMatch(rawA);
    const curatedDistractors = [];
    const seenCurated = new Set([normA]);
    if (Array.isArray(q.options) && q.options.length >= 2) {
      for (const opt of q.options) {
        const cleanOpt = stripHtml(opt);
        const normOpt = normalizeForMatch(cleanOpt);
        if (!cleanOpt || !normOpt || seenCurated.has(normOpt)) continue;
        seenCurated.add(normOpt);
        curatedDistractors.push(cleanOpt);
      }
    }

    let distractors = curatedDistractors.slice(0, 3);
    if (distractors.length < 3) {
      const needed = 3 - distractors.length;
      const fallbackPicked = isShortTerm
        ? pickDistractors(rawA, pools.shortTerms, pools.fullAnswers, needed, distractors)
        : pickDistractors(rawA, pools.fullAnswers, pools.shortTerms, needed, distractors);
      distractors = [...distractors, ...fallbackPicked].slice(0, 3);
    }

    const options = shuffleList([rawA, ...distractors]);
    const qId = generateQuestionId(unitId || 'general', q.unitLabel || 'donow', rawQ);

    return {
      origIndex: idx,
      qId,
      cardType,
      canTypeRecall: isShortTerm,
      questionText: rawQ,
      clozePromptHtml,
      answerText: rawA,
      explanationText: rawExp,
      unitLabel: stripHtml(q.unitLabel || ''),
      lessonNum: q.lessonNum,
      options,
      attempt: 1,
    };
  });
}

/* ==========================================================================
   SOLO BLITZ RUNTIME CONTROLLER
   ========================================================================== */

let blitzState = null;

function playBlitzTone(kind) {
  if (typeof window === 'undefined' || window._speedRunMuted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window._speedRunAudioCtx) window._speedRunAudioCtx = new AudioCtx();
    const ctx = window._speedRunAudioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const notes =
      kind === 'correct'
        ? [523.25, 659.25, 783.99]
        : kind === 'combo'
          ? [587.33, 783.99, 987.77, 1174.66]
          : kind === 'wrong'
            ? [260, 195]
            : kind === 'relic'
              ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
              : [440, 554.37];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'wrong' ? 'sawtooth' : 'triangle';
      const t0 = ctx.currentTime + i * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(kind === 'wrong' ? 0.07 : 0.11, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.26);
    });
  } catch (_) {}
}

function getComboMultiplier(combo) {
  if (combo >= 10) return 5;
  if (combo >= 8) return 4;
  if (combo >= 5) return 3;
  if (combo >= 3) return 2;
  return 1;
}

export function initSoloBlitzSession({ questions, activeUnit, unitId, subtitle, isKs2 = false, initialTab = 'play' }) {
  const deck = buildBlitzDeck(questions, activeUnit, unitId);
  blitzState = {
    tab: initialTab, // 'play' | 'relics' | 'leaderboard'
    unitId: unitId || 'general',
    subtitle: subtitle || 'Solo Recall Blitz',
    isKs2: Boolean(isKs2),
    totalInitial: deck.length,
    queue: deck,
    cursor: 0,
    hearts: isKs2 ? 99 : 4,
    maxHearts: 4,
    secondWindActive: false,
    combo: 0,
    maxCombo: 0,
    xpEarned: 0,
    firstTryCorrect: 0,
    recoveredCount: 0,
    missedOrigIndices: new Set(),
    masteredOrigIndices: new Set(),
    typeModeEnabled: false,
    answeredCurrent: null, // { isCorrect, chosenText, bonusTyped }
    startedAt: Date.now(),
    finishedAt: null,
    newlyUnlockedRelics: [],
    newlyUnlockedExhibits: [],
    runRecorded: false,
    lbTimeframe: 'weekly', // 'weekly' | 'season'
    lbYearFilter: 'ALL',
    cachedBoard: readLocalRecallBoard(),
    lastSubmitStatus: null,
  };

  if (initialTab === 'leaderboard') {
    fetchRecallLeaderboard().then((board) => {
      if (blitzState) {
        blitzState.cachedBoard = board;
        if (blitzState.tab === 'leaderboard') renderSoloBlitzIntoStage();
      }
    });
  }

  renderSoloBlitzIntoStage();
}

export function isSoloBlitzActive() {
  return Boolean(window._speedRunIsActive && window._speedRunMode === 'blitz' && blitzState);
}

export function handleSoloBlitzKeydown(e) {
  if (!isSoloBlitzActive() || blitzState.tab !== 'play') return false;
  if (blitzState.cursor >= blitzState.queue.length) return false;

  const key = e.key;
  if (blitzState.answeredCurrent) {
    if (key === 'Enter' || e.code === 'Space' || key === 'ArrowRight') {
      e.preventDefault();
      window.rfbAdvanceCard();
      return true;
    }
    return false;
  }

  if (!blitzState.typeModeEnabled && ['1', '2', '3', '4'].includes(key)) {
    const idx = parseInt(key, 10) - 1;
    const card = blitzState.queue[blitzState.cursor];
    if (card && card.options[idx] !== undefined) {
      e.preventDefault();
      window.rfbChooseOption(idx);
      return true;
    }
  }
  return false;
}

function finalizeBlitzRunIfNeeded() {
  if (!blitzState || blitzState.runRecorded) return;
  blitzState.runRecorded = true;
  blitzState.finishedAt = Date.now();

  const totalCards = Math.max(1, blitzState.totalInitial);
  const accuracy = Math.round((blitzState.firstTryCorrect / totalCards) * 100);
  const elapsedSec = Math.max(1, Math.round((blitzState.finishedAt - blitzState.startedAt) / 1000));
  const completedCleanly = blitzState.masteredOrigIndices.size >= blitzState.totalInitial;

  const savedPassport = loadUnifiedPupilPassport(blitzState.isKs2);
  const activeCallsign = savedPassport.callsign || savedPassport.legacyCallsign || '';
  const isLegacy = !savedPassport.callsign && Boolean(savedPassport.legacyCallsign);
  const willAutoBankBlitzLadder = Boolean(
    accuracy >= 60 &&
      activeCallsign &&
      /^\d{4}$/.test(savedPassport.claimPin) &&
      !blitzState.lastSubmitStatus?.ok,
  );

  // Sync with Hub global XP & Daily Streak (also syncs participation XP to Rankings if <60% or not yet logged in)
  try {
    awardXp({
      amount: Math.max(15, Math.min(120, Math.round(blitzState.xpEarned / 2))),
      source: willAutoBankBlitzLadder ? 'recall_blitz' : 'blitz',
      unitId: blitzState.unitId,
      skipCloudSync: willAutoBankBlitzLadder,
    });
  } catch (_) {}

  const hubSummary = getGamificationSummary();
  const isExcludedUnit = isMuseumExcludedUnit(blitzState.unitId);
  const stats = loadBlitzStats();
  if (!isExcludedUnit) {
    stats.totalRuns += 1;
    stats.totalCardsMastered += blitzState.masteredOrigIndices.size;
    stats.bestCombo = Math.max(stats.bestCombo, blitzState.maxCombo);
    stats.bestStreakDays = Math.max(stats.bestStreakDays, Number(hubSummary?.streak) || 1);
  }

  const unlocked = isExcludedUnit
    ? []
    : evaluateNewRelics(stats, {
        accuracy,
        totalCards,
        elapsedSec,
        recoveredCount: blitzState.recoveredCount,
        completedCleanly,
      });
  blitzState.newlyUnlockedRelics = unlocked;

  const museumRes = recordUnitRetrievalProgress({
    unitId: blitzState.unitId,
    cardsAnswered: blitzState.masteredOrigIndices.size,
    accuracy,
    maxCombo: blitzState.maxCombo,
    totalCards,
    source: 'blitz',
  });
  blitzState.newlyUnlockedExhibits = museumRes.newlyUnlocked || [];

  if (blitzState.newlyUnlockedExhibits.length > 0 || unlocked.length > 0) {
    playBlitzTone('relic');
  } else {
    playBlitzTone('combo');
  }

  // Auto-bank eligible 60%+ runs immediately for pupils already logged in with their Callsign & PIN (zero extra clicks!)
  // (Desktop/laptop/Chromebook screens >= 933px have staff-mode-active by default, so gate on logged-in Callsign+PIN.)
  if (willAutoBankBlitzLadder) {
    const allSyncedIds = getAllSyncedRelicIds();
    submitRecallBlitzScore({
      callsign: activeCallsign,
      yearGroup: savedPassport.yearGroup,
      house: savedPassport.house,
      claimPin: savedPassport.claimPin,
      cardsMastered: Math.max(1, blitzState.masteredOrigIndices.size),
      accuracy,
      maxCombo: blitzState.maxCombo,
      relicsCount: allSyncedIds.length,
      relicIds: allSyncedIds,
      unitId: blitzState.unitId,
      allowLegacy: isLegacy,
    }).then((res) => {
      if (!blitzState) return;
      if (res.ok) {
        blitzState.lastSubmitStatus = {
          ok: true,
          autoBanked: true,
          isLegacy,
          grantedLadderPts: res.grantedLadderPts,
          grantedHousePts: res.grantedHousePts,
          dailyCapped: res.dailyCapped,
        };
        if (res.board) blitzState.cachedBoard = res.board;
      } else {
        blitzState.lastSubmitStatus = { ok: false, error: res.error || '' };
      }
      if (blitzState.cursor >= blitzState.queue.length || blitzState.tab === 'leaderboard') {
        renderSoloBlitzIntoStage();
      }
    });
  }

  // Refresh live leaderboard in background for instant comparison
  fetchRecallLeaderboard().then((board) => {
    if (blitzState) {
      blitzState.cachedBoard = board;
      if (blitzState.cursor >= blitzState.queue.length || blitzState.tab === 'leaderboard') {
        renderSoloBlitzIntoStage();
      }
    }
  });
}

function renderRelicsTabHTML() {
  const unitId = blitzState?.unitId || '';
  if (isMuseumExcludedUnit(unitId) || getUnitRelicCollection(unitId)) {
    return `<div class="rfb-summary-card">${renderUnitMuseumGridHTML(unitId, { showBackToBlitz: true })}</div>`;
  }

  const stats = loadBlitzStats();
  const unlockedCount = Object.keys(stats.unlockedRelics || {}).length;

  const tilesHtml = HISTORICAL_RELICS.map((r) => {
    const isUnlocked = Boolean(stats.unlockedRelics[r.id]);
    return `
      <div class="rfb-relic-tile ${isUnlocked ? 'unlocked' : 'locked'}">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span class="relic-emoji">${r.emoji}</span>
          <span style="font-size:0.66rem;font-weight:800;color:${isUnlocked ? '#fbbf24' : '#64748b'};">
            ${isUnlocked ? '✓ UNLOCKED' : '🔒 LOCKED'}
          </span>
        </div>
        <div class="relic-name">${escapeHtml(r.name)}</div>
        <div class="relic-desc">${escapeHtml(r.desc)}</div>
      </div>
    `;
  }).join('');

  return `
    <div class="rfb-summary-card">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div>
          <h3 style="margin:0;font-size:1.22rem;color:#ffffff;">🏛️ Cabinet of Historical Relics (${unlockedCount}/${HISTORICAL_RELICS.length})</h3>
          <p style="margin:4px 0 0;font-size:0.8rem;color:#94a3b8;">
            Master cards, build high combos, and hit 100% accuracy rounds to collect all 12 artefacts on this device.
          </p>
        </div>
        <button type="button" class="rfb-top-pill-btn" onclick="window.rfbSwitchSubTab('play');">
          <i class="fa-solid fa-play"></i> Back to Blitz
        </button>
      </div>
      <div class="rfb-stat-tile" style="margin-top:12px;display:flex;justify-content:space-around;flex-wrap:wrap;gap:10px;">
        <div><strong>${stats.totalCardsMastered}</strong><span>Cards Mastered</span></div>
        <div><strong>${stats.bestCombo}x</strong><span>Best Combo</span></div>
        <div><strong>${stats.totalRuns}</strong><span>Blitz Runs</span></div>
        <div><strong>${stats.seasonBlitzPts.toLocaleString()}</strong><span>Season Pts</span></div>
      </div>
      <div class="rfb-relic-grid">${tilesHtml}</div>
    </div>
  `;
}

function renderLeaderboardSectionHTML(allowBackBtn = false) {
  const board = blitzState?.cachedBoard || readLocalRecallBoard();
  const isKs2 = Boolean(blitzState?.isKs2);
  const yearTabs = isKs2 ? ['ALL', 'Y6', 'Y5', 'Y4', 'Y3'] : ['ALL', 'Y11', 'Y10', 'Y9', 'Y8', 'Y7', 'Y6'];
  const activeYear = blitzState?.lbYearFilter || 'ALL';
  const timeframe = blitzState?.lbTimeframe || 'weekly';
  const profile = loadSavedPupilProfile(isKs2);
  const meKey = profile.initials ? `${profile.initials}_${profile.yearGroup}_${profile.house}` : '';

  const totals = board?.houseTotals || { victory: 0, invincible: 0, warrior: 0, dreadnought: 0 };
  const houseOrder = ['victory', 'invincible', 'warrior', 'dreadnought'].sort(
    (a, b) => (totals[b] || 0) - (totals[a] || 0),
  );

  const houseHtml = houseOrder
    .map((hId, idx) => {
      const h = SIEGE_HOUSES[hId];
      const pts = totals[hId] || 0;
      return `
        <div class="rfb-house-card" style="border-color:${h.border};background:${h.badgeBg};color:${h.text};">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${h.icon} ${h.name}</strong>
            ${idx === 0 && pts > 0 ? '<span style="font-size:0.65rem;">👑 #1</span>' : ''}
          </div>
          <div style="font-size:0.95rem;font-weight:900;color:#ffffff;margin-top:2px;">
            ${pts.toLocaleString()} <span style="font-size:0.66rem;font-weight:600;color:${h.text};">House Pts</span>
          </div>
        </div>
      `;
    })
    .join('');

  const filtered = (board?.entries || [])
    .filter((e) => activeYear === 'ALL' || e.yearGroup === activeYear)
    .filter((e) => (timeframe === 'weekly' ? (Number(e.weeklyPts) || 0) > 0 || (Number(e.seasonPts) || 0) > 0 : true))
    .sort((a, b) => {
      const pa = timeframe === 'weekly' ? Number(a.weeklyPts ?? a.seasonPts) || 0 : Number(a.seasonPts) || 0;
      const pb = timeframe === 'weekly' ? Number(b.weeklyPts ?? b.seasonPts) || 0 : Number(b.seasonPts) || 0;
      return pb - pa || (Number(b.maxCombo) || 0) - (Number(a.maxCombo) || 0);
    })
    .slice(0, 15);

  const rowsHtml =
    filtered.length === 0
      ? `<div style="padding:18px;text-align:center;font-size:0.84rem;color:#94a3b8;">
          No scores posted for <strong>${activeYear === 'ALL' ? 'this board' : activeYear}</strong> yet — score 60%+ in Solo Blitz to claim <strong>#1</strong>!
        </div>`
      : filtered
          .map((e, i) => {
            const h = SIEGE_HOUSES[e.house] || SIEGE_HOUSES.victory;
            const rankStr = i === 0 ? '🥇 #1' : i === 1 ? '🥈 #2' : i === 2 ? '🥉 #3' : `#${i + 1}`;
            const rowKey = `${e.initials}_${e.yearGroup}_${e.house}`;
            const isMe = meKey && rowKey === meKey;
            const pts = timeframe === 'weekly' ? Number(e.weeklyPts ?? e.seasonPts) || 0 : Number(e.seasonPts) || 0;
            const handleHtml = escapeHtml(e.callsign || 'Historical Scholar');
            return `
              <div class="rfb-lb-row ${i === 0 ? 'top-one' : ''} ${isMe ? 'is-me' : ''}">
                <span style="font-weight:900;">${rankStr}</span>
                <span style="font-weight:800;color:#ffffff;overflow:hidden;text-overflow:ellipsis;">${handleHtml}</span>
                <span style="color:#38bdf8;font-weight:800;">${escapeHtml(e.yearGroup)}</span>
                <span>
                  <span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:0.71rem;border:1px solid ${h.border};background:${h.badgeBg};color:${h.text};">
                    ${h.icon} ${h.name}
                  </span>
                </span>
                <span class="rfb-lb-col-combo" style="color:#fde68a;font-weight:800;">🔥 ${Number(e.maxCombo) || 1}x</span>
                <span style="text-align:right;font-weight:900;color:#ffffff;">${pts.toLocaleString()}</span>
              </div>
            `;
          })
          .join('');

  return `
    <div class="${allowBackBtn ? 'rfb-summary-card' : ''}">
      ${
        allowBackBtn
          ? `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:1.22rem;color:#ffffff;">🏆 Recall Blitz Leaderboard</h3>
            <p style="margin:3px 0 0;font-size:0.78rem;color:#94a3b8;">Zero logins — enter your 3 initials, Year Group &amp; 4-digit Claim PIN after any 60%+ round.</p>
          </div>
          <button type="button" class="rfb-top-pill-btn" onclick="window.rfbSwitchSubTab('play');">
            <i class="fa-solid fa-play"></i> Back to Blitz
          </button>
        </div>
      `
          : ''
      }
      <div class="rfb-prize-banner">
        <span class="rfb-prize-choc">🍫</span>
        <div>
          <strong style="color:#fde68a;">END-OF-TERM SEASON PRIZE:</strong> Highest score holding <strong>#1 on the Season Rankings on the last day of term</strong> wins <del style="opacity: 0.65; text-decoration-thickness: 1.5px;">a Healthy Bunch of Broccoli 🥦</del> a <strong>Large Chocolate Bar</strong> from their teacher (keep your 4-digit Claim PIN to claim!).
        </div>
      </div>
      <div class="rfb-house-strip">${houseHtml}</div>
      <div class="rfb-filter-bar">
        <div class="rfb-pill-row">
          <button type="button" class="rfb-filter-pill ${timeframe === 'weekly' ? 'active' : ''}" onclick="window.rfbSetLbTimeframe('weekly');">🔥 This Week</button>
          <button type="button" class="rfb-filter-pill ${timeframe === 'season' ? 'active' : ''}" onclick="window.rfbSetLbTimeframe('season');">🏆 All-Time Season</button>
          <button type="button" class="rfb-filter-pill" style="border-color:#fbbf24;color:#fde68a;" onclick="window.openSchoolRankingsModal && window.openSchoolRankingsModal();">🌍 Whole-School Board</button>
        </div>
        <div class="rfb-pill-row">
          ${yearTabs
            .map(
              (yg) => `
            <button type="button" class="rfb-filter-pill ${activeYear === yg ? 'active' : ''}" onclick="window.rfbSetLbYear('${yg}');">
              ${yg === 'ALL' ? 'All Years' : yg}
            </button>
          `,
            )
            .join('')}
        </div>
      </div>
      <div class="rfb-lb-table">
        <div class="rfb-lb-head">
          <span>Rank</span>
          <span>Historical Callsign</span>
          <span>Year</span>
          <span>House</span>
          <span class="rfb-lb-col-combo">Combo</span>
          <span style="text-align:right;">${timeframe === 'weekly' ? 'Week Pts' : 'Season Pts'}</span>
        </div>
        ${rowsHtml}
      </div>
    </div>
  `;
}

function renderEndSummaryHTML() {
  finalizeBlitzRunIfNeeded();
  const totalCards = Math.max(1, blitzState.totalInitial);
  const mastered = blitzState.masteredOrigIndices.size;
  const accuracy = Math.round((blitzState.firstTryCorrect / totalCards) * 100);
  const rewards = computeBlitzLadderRewards(mastered, blitzState.maxCombo, accuracy);
  const profile = loadSavedPupilProfile(blitzState.isKs2);
  const validYears = blitzState.isKs2 ? ['Y3', 'Y4', 'Y5', 'Y6'] : ['Y6', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11'];
  const unlockedCount = getUnlockedRelicCount();

  const isExcluded = isMuseumExcludedUnit(blitzState.unitId);
  const unitMuseumCol = !isExcluded ? getUnitRelicCollection(blitzState.unitId) : null;
  const unitMuseumProg = unitMuseumCol ? getUnitCabinetProgress(blitzState.unitId) : null;

  const exhibitBannerHtml = !isExcluded
    ? (blitzState.newlyUnlockedExhibits || [])
        .map((ex) => {
          const safeId = escapeHtml(ex.id).replace(/'/g, "\\'");
          return `
          <div class="rfb-relic-unlock-toast" style="cursor:pointer;" onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit('${safeId}', true);">
            <img src="/${escapeHtml(ex.image.replace(/^\/+/, ''))}" alt="${escapeHtml(ex.name)}" style="width:58px;height:44px;object-fit:cover;border-radius:8px;border:1px solid rgba(251,191,36,0.7);flex-shrink:0;" />
            <div style="flex:1;min-width:0;">
              <div style="font-size:0.7rem;font-weight:900;color:#fbbf24;text-transform:uppercase;letter-spacing:0.05em;">
                🏛️ Added to ${escapeHtml(ex.unitTitle || 'Unit')} Museum Archive!
              </div>
              <div style="font-size:0.98rem;font-weight:800;color:#ffffff;">${escapeHtml(ex.name)} <span style="font-size:0.74rem;font-weight:700;color:#fde68a;">(${escapeHtml(ex.date)})</span></div>
              <div style="font-size:0.76rem;color:#fde68a;">Click to inspect full photograph &amp; museum placard &rarr;</div>
            </div>
          </div>
        `;
        })
        .join('')
    : '';

  const relicBannerHtml =
    isExcluded || unitMuseumCol
      ? exhibitBannerHtml
      : (blitzState.newlyUnlockedRelics || [])
          .map(
            (r) => `
      <div class="rfb-relic-unlock-toast">
        <span class="rfb-relic-unlock-icon">${r.emoji}</span>
        <div>
          <div style="font-size:0.7rem;font-weight:900;color:#fbbf24;text-transform:uppercase;letter-spacing:0.05em;">
            ✨ New Historical Relic Won!
          </div>
          <div style="font-size:0.98rem;font-weight:800;color:#ffffff;">${escapeHtml(r.name)}</div>
          <div style="font-size:0.78rem;color:#fde68a;">${escapeHtml(r.desc)}</div>
        </div>
      </div>
    `,
          )
          .join('');

  let submitBlockHtml = '';
  if (blitzState.lastSubmitStatus?.ok) {
    const st = blitzState.lastSubmitStatus;
    submitBlockHtml = `
      <div class="rfb-feedback-box correct" style="margin:12px 0;">
        <strong>✅ ${st.autoBanked ? 'Automatically Banked to School Rankings!' : 'Score Posted to Leaderboard!'}</strong>
        ${
          st.dailyCapped
            ? 'Daily point cap reached for today — great extra practice!'
            : `Earned <strong>+${st.grantedLadderPts} Academic Blitz Pts</strong> &amp; <strong>+${st.grantedHousePts} House Pts</strong>!`
        }
        ${
          st.isLegacy
            ? ` <button type="button" onclick="window.openSchoolRankingsPage ? window.openSchoolRankingsPage({ openPassport: true }) : (window.switchView && window.switchView('rankings'));" style="border:none;background:none;color:#fbbf24;font-weight:800;padding:0;margin-left:6px;cursor:pointer;text-decoration:underline;">Swap to a new Historical Title &rarr;</button>`
            : ''
        }
      </div>
    `;
  } else if (rewards.eligible) {
    submitBlockHtml = `
      <div class="rfb-submit-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <strong style="font-size:0.9rem;color:#ffffff;">
            🏆 Claim +${rewards.ladderPts} Blitz Pts ${rewards.scholarBonus ? '<span style="color:#fbbf24;">(1.5x Scholar Bonus!)</span>' : ''} &amp; +${rewards.housePts} House Pts
          </strong>
          <span style="font-size:0.72rem;color:#94a3b8;">Zero account needed — keep your 4-digit PIN to build your score</span>
        </div>
        ${
          blitzState.lastSubmitStatus?.error
            ? `<div style="color:#fda4af;font-size:0.78rem;font-weight:700;margin-top:6px;">⚠️ ${escapeHtml(blitzState.lastSubmitStatus.error)}</div>`
            : ''
        }
        <div class="rfb-field" style="margin-top:8px;">
          <label for="rfb-inp-callsign">
            Historical Callsign (100% Anonymous — Zero Real Names or Initials)
            <button type="button" onclick="window.wsrRollRandomCallsign && window.wsrRollRandomCallsign('rfb-inp-callsign');" style="border:none;background:none;color:#38bdf8;font-size:0.68rem;font-weight:800;cursor:pointer;padding:0;margin-left:6px;">🎲 Random</button>
          </label>
          <div style="display:grid;grid-template-columns:150px 1fr;gap:6px;">
            <input type="search" placeholder="🔍 Search name…" oninput="window.wsrFilterCallsignSelect && window.wsrFilterCallsignSelect(this.value, 'rfb-inp-callsign');" />
            <select id="rfb-inp-callsign" required>
              ${renderCallsignSelectOptionsHTML(profile.callsign, '', blitzState.unitId)}
            </select>
          </div>
        </div>
        <form class="rfb-form-row" onsubmit="event.preventDefault(); window.rfbSubmitLeaderboardForm();">
          <div class="rfb-field">
            <label for="rfb-inp-year">Year Group</label>
            <select id="rfb-inp-year">
              ${validYears.map((yg) => `<option value="${yg}" ${profile.yearGroup === yg ? 'selected' : ''}>${yg}</option>`).join('')}
            </select>
          </div>
          <div class="rfb-field">
            <label for="rfb-inp-house">House</label>
            <select id="rfb-inp-house">
              ${Object.values(SIEGE_HOUSES)
                .map((h) => `<option value="${h.id}" ${profile.house === h.id ? 'selected' : ''}>${h.icon} ${h.name}</option>`)
                .join('')}
            </select>
          </div>
          <div class="rfb-field">
            <label for="rfb-inp-pin">4-Digit PIN</label>
            <input id="rfb-inp-pin" type="text" inputmode="numeric" maxlength="4" pattern="\\d{4}" value="${escapeHtml(profile.claimPin)}" required />
          </div>
          <button type="submit" class="rfb-post-btn" id="rfb-btn-submit-score">
            Post Score &rarr;
          </button>
        </form>
      </div>
    `;
  } else {
    submitBlockHtml = `
      <div class="rfb-feedback-box wrong" style="margin:12px 0;">
        <strong>Almost on the Board!</strong> Score <strong>60%+ first-try accuracy</strong> (you got ${accuracy}%) to post to the Year-Group &amp; House Leaderboard. Hit <em>Play Shuffled Blitz</em> below to go again!
      </div>
    `;
  }

  return `
    <div class="rfb-summary-card">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div>
          <h2 style="margin:0;font-size:1.35rem;color:#ffffff;">
            ${mastered >= totalCards ? '⚡ Blitz Cleared!' : '💪 Strong Practice Effort!'}
          </h2>
          <div style="font-size:0.82rem;color:#94a3b8;margin-top:2px;">${escapeHtml(blitzState.subtitle)}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${
            isExcluded
              ? ''
              : unitMuseumProg
                ? `<button type="button" class="rfb-top-pill-btn" onclick="window.rfbSwitchSubTab('relics');">
                    🏛️ Museum (${unitMuseumProg.unlockedCount}/${unitMuseumProg.total})
                  </button>`
                : `<button type="button" class="rfb-top-pill-btn" onclick="window.rfbSwitchSubTab('relics');">
                    🏛️ Relics (${unlockedCount}/${HISTORICAL_RELICS.length})
                  </button>`
          }
          <button type="button" class="rfb-post-btn" style="background:linear-gradient(135deg,#0284c7,#2563eb);" onclick="window.startDoNowSpeedRun(true, 'blitz');">
            <i class="fa-solid fa-shuffle"></i> Play Shuffled Blitz
          </button>
        </div>
      </div>

      ${relicBannerHtml}

      <div class="rfb-summary-stats-grid">
        <div class="rfb-stat-tile">
          <strong>${accuracy}%</strong>
          <span>1st-Try Accuracy</span>
        </div>
        <div class="rfb-stat-tile">
          <strong>🔥 ${blitzState.maxCombo}x</strong>
          <span>Best Combo</span>
        </div>
        <div class="rfb-stat-tile">
          <strong>+${blitzState.xpEarned} XP</strong>
          <span>Blitz XP</span>
        </div>
        <div class="rfb-stat-tile">
          <strong>${mastered}/${totalCards}</strong>
          <span>Cards Mastered</span>
        </div>
      </div>

      ${submitBlockHtml}
      ${renderLeaderboardSectionHTML(false)}
    </div>
  `;
}

function renderActiveCardHTML() {
  const card = blitzState.queue[blitzState.cursor];
  const progressPct = Math.min(
    100,
    Math.max(6, Math.round((blitzState.masteredOrigIndices.size / Math.max(1, blitzState.totalInitial)) * 100)),
  );
  const mult = getComboMultiplier(blitzState.combo);
  const ansState = blitzState.answeredCurrent;

  const heartsHtml = blitzState.isKs2
    ? `<span class="rfb-calm-shield"><i class="fa-solid fa-shield-heart"></i> Practice Boost</span>`
    : `<div class="rfb-hearts-row" aria-label="${blitzState.hearts} of ${blitzState.maxHearts} hearts remaining">
        ${Array.from({ length: blitzState.maxHearts })
          .map(
            (_, idx) =>
              `<i class="fa-solid fa-heart rfb-heart ${idx < blitzState.hearts ? 'alive' : 'lost'}"></i>`,
          )
          .join('')}
      </div>`;

  let badgeClass = 'rfb-type-badge';
  let badgeText = '4-Way Recall';
  if (card.attempt > 1) {
    badgeClass = 'rfb-type-badge redemption';
    badgeText = '🔄 Redemption Card';
  } else if (card.cardType === 'cloze') {
    badgeClass = 'rfb-type-badge cloze';
    badgeText = '✨ Fill the Blank';
  }

  let promptHtml = '';
  if (card.cardType === 'cloze') {
    promptHtml = card.clozePromptHtml;
    if (ansState) {
      const replacement = `<span class="rfb-cloze-blank ${ansState.isCorrect ? 'filled-correct' : 'filled-wrong'}">${escapeHtml(card.answerText)}</span>`;
      promptHtml = card.clozePromptHtml.replace(
        /<span class="rfb-cloze-blank"[^>]*>_______<\/span>/,
        replacement,
      );
    }
  } else {
    promptHtml = escapeHtml(card.questionText);
  }

  let interactionHtml = '';
  if (blitzState.typeModeEnabled && card.canTypeRecall && !ansState) {
    interactionHtml = `
      <form class="rfb-type-form" onsubmit="event.preventDefault(); window.rfbSubmitTypedAnswer();">
        <input id="rfb-typed-input" class="rfb-type-input" type="text" autocomplete="off" placeholder="Type the exact historical answer (+25% Bonus XP)…" required />
        <button type="submit" class="rfb-type-submit">Check &rarr;</button>
      </form>
    `;
  } else {
    interactionHtml = `
      <div class="rfb-options-grid">
        ${card.options
          .map((opt, idx) => {
            let stateCls = '';
            if (ansState) {
              if (normalizeForMatch(opt) === normalizeForMatch(card.answerText)) stateCls = 'is-correct';
              else if (ansState.chosenText === opt && !ansState.isCorrect) stateCls = 'is-wrong';
            }
            return `
              <button type="button" class="rfb-option-btn ${stateCls}" ${ansState ? 'disabled' : ''} onclick="window.rfbChooseOption(${idx});">
                <span class="rfb-option-key">${idx + 1}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  }

  let feedbackHtml = '';
  if (ansState) {
    if (ansState.isCorrect) {
      feedbackHtml = `
        <div class="rfb-feedback-box correct">
          <strong>✅ Spot on! +${ansState.xpGained} XP ${ansState.bonusTyped ? '(Typed Recall Bonus!)' : ''}</strong>
          ${card.explanationText ? `<div style="margin-top:4px;opacity:0.92;">${escapeHtml(card.explanationText)}</div>` : ''}
        </div>
      `;
    } else {
      feedbackHtml = `
        <div class="rfb-feedback-box wrong">
          <strong>💡 Exact Answer: ${escapeHtml(card.answerText)}</strong>
          <div style="margin-top:3px;font-size:0.8rem;">
            ${card.explanationText ? `${escapeHtml(card.explanationText)} ` : ''}<em>Re-queued ahead so you lock it in!</em>
          </div>
        </div>
      `;
    }
  }

  return `
    ${
      blitzState.secondWindActive
        ? `<div class="rfb-second-wind-banner">
            <span>💔</span>
            <span><strong>Out of Hearts — Second-Wind Check!</strong> Get this card right to win back <strong>+1 Heart ❤️</strong>, or one more slip ends the run!</span>
          </div>`
        : ''
    }

    <div class="rfb-hud-bar">
      ${heartsHtml}
      <div class="rfb-progress-wrap">
        <div class="rfb-progress-track">
          <div class="rfb-progress-fill" style="width:${progressPct}%;"></div>
        </div>
        <div class="rfb-progress-label">${blitzState.masteredOrigIndices.size} / ${blitzState.totalInitial} Mastered</div>
      </div>
      <div class="rfb-stats-right">
        <span class="rfb-combo-pill ${blitzState.combo >= 3 ? 'hot' : ''}">
          🔥 ${blitzState.combo} ${mult > 1 ? `(${mult}x)` : ''}
        </span>
        <span class="rfb-xp-pill">+${blitzState.xpEarned} XP</span>
      </div>
    </div>

    <div class="rfb-card">
      <div class="rfb-card-top-meta">
        <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="${badgeClass}">${badgeText}</span>
          ${
            card.unitLabel
              ? `<span style="font-size:0.7rem;color:#94a3b8;font-weight:700;">${escapeHtml(card.unitLabel)}${card.lessonNum ? ` • L${card.lessonNum}` : ''}</span>`
              : ''
          }
        </div>
        ${
          card.canTypeRecall && !ansState
            ? `<button type="button" class="rfb-input-mode-btn ${blitzState.typeModeEnabled ? 'active' : ''}" onclick="window.rfbToggleTypeMode();">
                ⌨️ ${blitzState.typeModeEnabled ? 'Word Choices' : 'Type It (+25% XP)'}
              </button>`
            : ''
        }
      </div>

      <p class="rfb-prompt-text">${promptHtml}</p>

      ${interactionHtml}
      ${feedbackHtml}

      <div class="rfb-card-footer">
        ${
          ansState
            ? `<button type="button" class="rfb-next-btn ${ansState.isCorrect ? '' : 'after-wrong'}" onclick="window.rfbAdvanceCard();">
                <span>${blitzState.cursor >= blitzState.queue.length - 1 && ansState.isCorrect ? 'Finish & View Relics / Leaderboard 🏁' : 'Continue'}</span>
                <i class="fa-solid fa-arrow-right"></i>
              </button>`
            : ''
        }
      </div>
    </div>
  `;
}

export function renderSoloBlitzIntoStage() {
  if (typeof document === 'undefined' || !blitzState) return;
  const stage = document.getElementById('speedrun-stage');
  const bottomBar = document.getElementById('speedrun-bottom-bar');
  if (!stage) return;
  if (bottomBar) bottomBar.style.display = 'none';

  // Sync top-bar Relic / Museum counter if present
  const relicCountEl = document.getElementById('rfb-top-relic-count');
  if (relicCountEl) {
    const unitMuseumCol = getUnitRelicCollection(blitzState.unitId);
    if (unitMuseumCol) {
      const mProg = getUnitCabinetProgress(blitzState.unitId);
      relicCountEl.textContent = `${mProg.unlockedCount}/${mProg.total}`;
    } else {
      relicCountEl.textContent = `${getUnlockedRelicCount()}/${HISTORICAL_RELICS.length}`;
    }
  }

  let innerHtml = '';
  if (blitzState.tab === 'relics') {
    innerHtml = renderRelicsTabHTML();
  } else if (blitzState.tab === 'leaderboard') {
    innerHtml = renderLeaderboardSectionHTML(true);
  } else if (blitzState.cursor >= blitzState.queue.length) {
    innerHtml = renderEndSummaryHTML();
  } else {
    innerHtml = renderActiveCardHTML();
  }

  stage.style.justifyContent = 'flex-start';
  stage.style.overflowY = 'visible';
  stage.innerHTML = `<div class="rfb-shell">${innerHtml}</div>`;

  if (blitzState.tab === 'play' && blitzState.typeModeEnabled && !blitzState.answeredCurrent) {
    const inp = document.getElementById('rfb-typed-input');
    if (inp && window.innerWidth >= 768) {
      setTimeout(() => inp.focus(), 30);
    }
  } else if (blitzState.tab === 'play' && blitzState.answeredCurrent && window.innerWidth <= 768) {
    const nextBtn = stage.querySelector('.rfb-next-btn');
    if (nextBtn) {
      requestAnimationFrame(() => {
        nextBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  }
}

function processCardAnswer(isCorrect, chosenText = '', bonusTyped = false) {
  if (!blitzState || blitzState.answeredCurrent) return;
  const card = blitzState.queue[blitzState.cursor];
  if (!card) return;

  let xpGained = 0;
  if (isCorrect) {
    blitzState.combo += 1;
    blitzState.maxCombo = Math.max(blitzState.maxCombo, blitzState.combo);
    const mult = getComboMultiplier(blitzState.combo);
    xpGained = Math.round(15 * mult * (bonusTyped ? 1.25 : 1));
    blitzState.xpEarned += xpGained;

    if (card.attempt === 1) {
      blitzState.firstTryCorrect += 1;
      updateLeitnerBox(card.qId, true);
    } else {
      blitzState.recoveredCount += 1;
    }
    blitzState.masteredOrigIndices.add(card.origIndex);

    if (blitzState.secondWindActive) {
      blitzState.hearts = 1;
      blitzState.secondWindActive = false;
    }

    playBlitzTone(blitzState.combo >= 5 ? 'combo' : 'correct');
  } else {
    blitzState.combo = 0;
    if (card.attempt === 1) {
      blitzState.missedOrigIndices.add(card.origIndex);
      updateLeitnerBox(card.qId, false);
    }

    if (!blitzState.isKs2) {
      if (blitzState.secondWindActive) {
        // Sudden-death failed -> end run after showing feedback
        blitzState.hearts = 0;
        blitzState._endRunAfterFeedback = true;
      } else {
        blitzState.hearts = Math.max(0, blitzState.hearts - 1);
        if (blitzState.hearts === 0) {
          blitzState.secondWindActive = true;
        }
      }
    }

    // Re-queue missed card 2–3 slots ahead (unless ending run or capped at 3 attempts)
    if (!blitzState._endRunAfterFeedback && card.attempt < 3) {
      const retryCard = {
        ...card,
        attempt: card.attempt + 1,
        options: shuffleList(card.options),
      };
      const insertAt = Math.min(blitzState.queue.length, blitzState.cursor + 3);
      blitzState.queue.splice(insertAt, 0, retryCard);
    }

    playBlitzTone('wrong');
  }

  blitzState.answeredCurrent = { isCorrect, chosenText, xpGained, bonusTyped };
  renderSoloBlitzIntoStage();
}

/* ==========================================================================
   WINDOW HANDLERS FOR INLINE DOM EVENTS
   ========================================================================== */

if (typeof window !== 'undefined') {
  window.rfbChooseOption = function (idx) {
    if (!blitzState || blitzState.answeredCurrent) return;
    const card = blitzState.queue[blitzState.cursor];
    if (!card) return;
    const chosen = card.options[idx];
    if (chosen === undefined) return;
    const isCorrect = normalizeForMatch(chosen) === normalizeForMatch(card.answerText);
    processCardAnswer(isCorrect, chosen, false);
  };

  window.rfbSubmitTypedAnswer = function () {
    if (!blitzState || blitzState.answeredCurrent) return;
    const inp = document.getElementById('rfb-typed-input');
    const typed = inp ? inp.value.trim() : '';
    if (!typed) return;
    const card = blitzState.queue[blitzState.cursor];
    if (!card) return;
    const isCorrect = isLooseTypedMatch(typed, card.answerText);
    processCardAnswer(isCorrect, typed, true);
  };

  window.rfbToggleTypeMode = function () {
    if (!blitzState) return;
    blitzState.typeModeEnabled = !blitzState.typeModeEnabled;
    renderSoloBlitzIntoStage();
  };

  window.rfbAdvanceCard = function () {
    if (!blitzState) return;
    if (blitzState._endRunAfterFeedback) {
      blitzState._endRunAfterFeedback = false;
      blitzState.cursor = blitzState.queue.length;
    } else {
      blitzState.cursor += 1;
    }
    blitzState.answeredCurrent = null;
    renderSoloBlitzIntoStage();
  };

  window.rfbSwitchSubTab = function (tab) {
    if (!blitzState) return;
    blitzState.tab = tab;
    if (tab === 'leaderboard') {
      fetchRecallLeaderboard().then((board) => {
        if (blitzState) {
          blitzState.cachedBoard = board;
          renderSoloBlitzIntoStage();
        }
      });
    }
    renderSoloBlitzIntoStage();
  };

  window.rfbSetLbTimeframe = function (tf) {
    if (!blitzState) return;
    blitzState.lbTimeframe = tf === 'season' ? 'season' : 'weekly';
    renderSoloBlitzIntoStage();
  };

  window.rfbSetLbYear = function (yg) {
    if (!blitzState) return;
    blitzState.lbYearFilter = yg || 'ALL';
    renderSoloBlitzIntoStage();
  };

  window.rfbSubmitLeaderboardForm = async function () {
    if (!blitzState) return;
    const callsign = document.getElementById('rfb-inp-callsign')?.value || '';
    const yearGroup = document.getElementById('rfb-inp-year')?.value || 'Y11';
    const house = document.getElementById('rfb-inp-house')?.value || 'victory';
    const claimPin = document.getElementById('rfb-inp-pin')?.value || '';
    const btn = document.getElementById('rfb-btn-submit-score');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Posting…';
    }

    const totalCards = Math.max(1, blitzState.totalInitial);
    const mastered = Math.max(1, blitzState.masteredOrigIndices.size);
    const accuracy = Math.round((blitzState.firstTryCorrect / totalCards) * 100);

    const allSyncedIds = getAllSyncedRelicIds();
    const res = await submitRecallBlitzScore({
      callsign,
      house,
      yearGroup,
      claimPin,
      cardsMastered: mastered,
      maxCombo: Math.max(1, blitzState.maxCombo),
      accuracy,
      relicsCount: allSyncedIds.length,
      relicIds: allSyncedIds,
      unitId: blitzState.unitId,
    });

    if (res.ok) {
      blitzState.lastSubmitStatus = res;
      blitzState.cachedBoard = res.board || blitzState.cachedBoard;
      if (Array.isArray(res.newRelics) && res.newRelics.length > 0) {
        blitzState.newlyUnlockedRelics = [...(blitzState.newlyUnlockedRelics || []), ...res.newRelics];
        playBlitzTone('relic');
      }
    } else {
      blitzState.lastSubmitStatus = { ok: false, error: res.error || 'Could not post score.' };
    }
    renderSoloBlitzIntoStage();
  };
}
