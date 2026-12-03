/**
 * The History Portal Chess Club: Real-Time Cloud Synchronization Manager
 * Connects teacher arbiter actions to pupil devices in real time.
 */

import { CALLSIGN_TO_FIRST_NAME, DEFAULT_LOCAL_NAME_MAP } from './chess_data.js';
import {
  getStaffSyncAuthHeader,
  clearStaffSyncAuthDigest,
  getScopedChessEndpoint,
} from './engine/staff_auth.js';

const SYNC_ENDPOINT =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'https://historyrevisionhub.co.uk/api/chess_sync'
    : '/api/chess_sync';
const POLL_INTERVAL_MS = 3000;
const POLL_INTERVAL_BACKGROUND_MS = 15000;

let lastKnownSyncedAt = 0;
let lastKnownClaimsSig = '';
let lastKnownJoinSig = '';
let lastKnownFeedSig = '';
let lastKnownBotSig = '';
let lastKnownDuelsSig = '';
let lastKnownClubSessionSig = '';
let pollingIntervalId = null;
let isPushing = false;
let pushDebounceTimer = null;
let currentSyncStatus = 'idle'; // 'idle' | 'syncing' | 'synced' | 'offline'

export function isAirgapModeActive() {
  if (typeof window === 'undefined') return false;
  const val = localStorage.getItem('chess_airgap_mode');
  // Cloud Sync is active by default: Airgap is only active if explicitly enabled
  return val === 'true';
}

export function setAirgapMode(active) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('chess_airgap_mode', active ? 'true' : 'false');
    currentSyncStatus = active ? 'airgap' : 'idle';
    updateSyncStatusUI();
  }
}

export function getCloudSyncStatus() {
  return {
    status: isAirgapModeActive() ? 'airgap' : currentSyncStatus,
    lastSyncedAt: lastKnownSyncedAt,
  };
}

/**
 * Teacher Mode: Broadcasts current chess state to the live cloud room
 */
export async function broadcastStateToCloud(chessState, showToast = false, isIntentionalReset = false) {
  if (!chessState) return;

  if (isAirgapModeActive()) {
    currentSyncStatus = 'airgap';
    updateSyncStatusUI();
    if (showToast && typeof window !== 'undefined' && window.showChessToast) {
      window.showChessToast(
        '🛡️ Airgap Mode Active: Data stays strictly on this school laptop (GDPR Compliant)',
        'info',
      );
    }
    return false;
  }

  if (pushDebounceTimer) {
    clearTimeout(pushDebounceTimer);
  }

  return new Promise((resolve) => {
    pushDebounceTimer = setTimeout(async () => {
      isPushing = true;
      currentSyncStatus = 'syncing';
      updateSyncStatusUI();

      try {
        const nameMap = {};
        (chessState.players || []).forEach((p) => {
          const cleanName =
            DEFAULT_LOCAL_NAME_MAP[p.id] ||
            CALLSIGN_TO_FIRST_NAME[p.name] ||
            CALLSIGN_TO_FIRST_NAME[p.nickname] ||
            p.realName ||
            p.name;
          nameMap[p.id] = cleanName;
          if (p.realName) nameMap[p.realName] = cleanName;
          if (p.nickname) nameMap[p.nickname] = cleanName;
          nameMap[p.name] = cleanName;
        });

        // Broadcast players with clean first names
        const broadcastPlayers = (chessState.players || []).map((p) => {
          const { realName, year, ...rest } = p;
          const cleanName =
            DEFAULT_LOCAL_NAME_MAP[p.id] ||
            CALLSIGN_TO_FIRST_NAME[p.name] ||
            CALLSIGN_TO_FIRST_NAME[p.nickname] ||
            p.realName ||
            p.name;
          return {
            ...rest,
            name: cleanName,
            nickname: cleanName,
            realName: cleanName,
          };
        });

        // Player names in matches
        const broadcastMatches = (chessState.matches || []).map((m) => {
          return {
            ...m,
            white: nameMap[m.white] || CALLSIGN_TO_FIRST_NAME[m.white] || m.white,
            black: nameMap[m.black] || CALLSIGN_TO_FIRST_NAME[m.black] || m.black,
          };
        });

        // Active pairings if any
        const broadcastPairings = (chessState.activePairings || []).map((pair) => {
          const white = pair.white
            ? {
                ...pair.white,
                name:
                  nameMap[pair.white.id] ||
                  CALLSIGN_TO_FIRST_NAME[pair.white.name] ||
                  pair.white.name,
                nickname:
                  nameMap[pair.white.id] ||
                  CALLSIGN_TO_FIRST_NAME[pair.white.name] ||
                  pair.white.name,
              }
            : null;
          const black = pair.black
            ? {
                ...pair.black,
                name:
                  nameMap[pair.black.id] ||
                  CALLSIGN_TO_FIRST_NAME[pair.black.name] ||
                  pair.black.name,
                nickname:
                  nameMap[pair.black.id] ||
                  CALLSIGN_TO_FIRST_NAME[pair.black.name] ||
                  pair.black.name,
              }
            : null;
          const p1 = pair.p1
            ? {
                ...pair.p1,
                name: nameMap[pair.p1.id] || CALLSIGN_TO_FIRST_NAME[pair.p1.name] || pair.p1.name,
              }
            : null;
          const p2 = pair.p2
            ? {
                ...pair.p2,
                name: nameMap[pair.p2.id] || CALLSIGN_TO_FIRST_NAME[pair.p2.name] || pair.p2.name,
              }
            : null;
          return {
            ...pair,
            white: white || p1,
            black: black || p2,
            p1: p1 || white,
            p2: p2 || black,
          };
        });

        const payload = {
          players: broadcastPlayers,
          matches: broadcastMatches,
          activePairings: broadcastPairings,
          checkedInPlayerIds: chessState.checkedInPlayerIds || [],
          sessionTimeRemaining: chessState.sessionTimeRemaining,
          sessionActive: chessState.sessionActive,
          knockoutBracket: chessState.knockoutBracket || null,
          isIntentionalReset: Boolean(isIntentionalReset),
        };

        const authHeader = getStaffSyncAuthHeader();
        const res = await fetch(getScopedChessEndpoint(SYNC_ENDPOINT), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-teacher-passkey': authHeader,
          },
          body: JSON.stringify(payload),
        });

        if (res.status === 401) {
          clearStaffSyncAuthDigest();
          currentSyncStatus = 'offline';
          updateSyncStatusUI();
          if (typeof window !== 'undefined') {
            if (window.showChessToast) {
              window.showChessToast(
                '🔒 Please enter your Teacher Passkey once to authorise live cloud broadcast.',
                'info',
              );
            }
            if (typeof window.openTeacherUnlockModal === 'function') {
              window.openTeacherUnlockModal();
            }
          }
          resolve(false);
          return;
        }

        if (res.ok) {
          const json = await res.json();
          lastKnownSyncedAt = json.syncedAt || Date.now();
          currentSyncStatus = 'synced';
          updateSyncStatusUI();
          if (showToast && typeof window !== 'undefined' && window.showChessToast) {
            window.showChessToast('☁️ Live Room Broadcasted to Pupil Devices!', 'success');
          }
          resolve(true);
        } else {
          currentSyncStatus = 'offline';
          updateSyncStatusUI();
          resolve(false);
        }
      } catch (err) {
        console.warn('Realtime cloud sync broadcast failed:', err.message);
        currentSyncStatus = 'offline';
        updateSyncStatusUI();
        resolve(false);
      } finally {
        isPushing = false;
      }
    }, 400); // 400ms debounce
  });
}

/**
 * Pupil / Spectator Mode: Listens for live updates from teacher
 */
export function startPupilRealtimeSync(onUpdateReceived) {
  if (pollingIntervalId) {
    clearInterval(pollingIntervalId);
  }

  async function checkRemoteState() {
    if (isPushing) return;

    // Hard Guardrail: Do not poll or fetch if user is not currently in the chess view
    const isChessActive =
      (typeof window !== 'undefined' &&
        window.appStore &&
        window.appStore.state &&
        window.appStore.state.currentView === 'chess') ||
      (typeof window !== 'undefined' && window.state && window.state.currentView === 'chess') ||
      (typeof document !== 'undefined' &&
        (document.getElementById('chess-hub-root') ||
          document.getElementById('projector-whiteboard-root')));

    if (!isChessActive) return;

    try {
      const res = await fetch(getScopedChessEndpoint(SYNC_ENDPOINT), {
        method: 'GET',
        cache: 'no-store',
      });

      if (!res.ok) {
        currentSyncStatus = 'offline';
        updateSyncStatusUI();
        return;
      }

      const remoteData = await res.json();
      if (
        !remoteData ||
        (!remoteData.syncedAt &&
          !Array.isArray(remoteData.pendingXpClaims) &&
          !Array.isArray(remoteData.pendingJoinRequests) &&
          !Array.isArray(remoteData.clubFeed) &&
          !Array.isArray(remoteData.activeDuels) &&
          !remoteData.clubSession &&
          !remoteData.botStats)
      ) {
        currentSyncStatus = 'idle';
        updateSyncStatusUI();
        return;
      }

      currentSyncStatus = 'synced';
      updateSyncStatusUI();

      const hasNewSync = Boolean(remoteData.syncedAt && remoteData.syncedAt > lastKnownSyncedAt);
      const claimsSig = Array.isArray(remoteData.pendingXpClaims)
        ? remoteData.pendingXpClaims.map((c) => c.claimId).join('|')
        : '';
      const joinSig = Array.isArray(remoteData.pendingJoinRequests)
        ? remoteData.pendingJoinRequests.map((r) => r.requestId).join('|')
        : '';
      const feedSig = Array.isArray(remoteData.clubFeed)
        ? remoteData.clubFeed.slice(0, 12).map((f) => f.eventId).join('|')
        : '';
      const botSig =
        remoteData.botStats && typeof remoteData.botStats === 'object'
          ? Object.values(remoteData.botStats)
              .map((b) => `${b.botId}:${b.games || 0}:${b.pupilWins || 0}`)
              .join('|')
          : '';
      const duelsSig = Array.isArray(remoteData.activeDuels)
        ? remoteData.activeDuels
            .map((d) => `${d.roomCode}:${d.seq || 0}:${d.status}`)
            .join('|')
        : '';
      const clubSessionSig = remoteData.clubSession
        ? `${remoteData.clubSession.activeMode || 'none'}:${remoteData.clubSession.updatedAt || 0}`
        : '';
      const hasChangedInbox =
        claimsSig !== lastKnownClaimsSig ||
        joinSig !== lastKnownJoinSig ||
        feedSig !== lastKnownFeedSig ||
        botSig !== lastKnownBotSig ||
        duelsSig !== lastKnownDuelsSig ||
        clubSessionSig !== lastKnownClubSessionSig;

      if (hasNewSync || hasChangedInbox) {
        if (hasNewSync) {
          lastKnownSyncedAt = remoteData.syncedAt;
        }
        lastKnownClaimsSig = claimsSig;
        lastKnownJoinSig = joinSig;
        lastKnownFeedSig = feedSig;
        lastKnownBotSig = botSig;
        lastKnownDuelsSig = duelsSig;
        lastKnownClubSessionSig = clubSessionSig;
        if (typeof onUpdateReceived === 'function') {
          onUpdateReceived(remoteData);
        }
      }
    } catch (e) {
      currentSyncStatus = 'offline';
      updateSyncStatusUI();
    }
  }

  // Initial fetch immediately
  checkRemoteState();

  // Smart polling based on tab visibility
  function resetInterval() {
    if (pollingIntervalId) clearInterval(pollingIntervalId);
    const interval = document.hidden ? POLL_INTERVAL_BACKGROUND_MS : POLL_INTERVAL_MS;
    pollingIntervalId = setInterval(checkRemoteState, interval);
  }

  resetInterval();
  document.addEventListener('visibilitychange', resetInterval);

  return () => {
    if (pollingIntervalId) clearInterval(pollingIntervalId);
    document.removeEventListener('visibilitychange', resetInterval);
  };
}

/**
 * UI Status Pill in Header
 */
export function renderCloudSyncStatusPill(userRole = 'pupil') {
  if (isAirgapModeActive()) {
    return `
      <div id="chess-cloud-sync-pill" onclick="window.openAirgapInfoModal && window.openAirgapInfoModal()" style="cursor: pointer; display: inline-flex; align-items: center; gap: 7px; background: #f0fdf4; color: #166534; border: 1.5px solid #86efac; padding: 6px 14px; border-radius: 20px; font-size: 0.74rem; font-weight: 800; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-shadow: 0 1px 4px rgba(0,0,0,0.06); transition: all 0.15s;" title="Airgap Mode Active: Data stored strictly on this school laptop and never sent to the internet (Click for GDPR & privacy settings)">
        <i class="fa-solid fa-shield-halved" style="color: #16a34a; font-size: 0.88rem;"></i>
        <span>Airgap Mode: Local Laptop</span>
        <span style="background: #dcfce7; color: #166534; font-size: 0.65rem; padding: 1px 6px; border-radius: 10px; text-transform: uppercase; font-weight: 800; letter-spacing: 0.05em;">100% GDPR Safe</span>
      </div>
    `;
  }

  let badgeText = 'Live Cloud';
  let badgeColor = '#10b981'; // Green
  let badgeBg = '#ecfdf5';
  let badgeBorder = '#a7f3d0';
  let icon = 'fa-cloud';

  if (currentSyncStatus === 'syncing') {
    badgeText = 'Syncing...';
    badgeColor = '#3b82f6'; // Blue
    badgeBg = '#eff6ff';
    badgeBorder = '#bfdbfe';
    icon = 'fa-rotate fa-spin';
  } else if (currentSyncStatus === 'offline') {
    badgeText = 'Local Cache';
    badgeColor = '#f59e0b'; // Amber
    badgeBg = '#fffbeb';
    badgeBorder = '#fde68a';
    icon = 'fa-cloud-slash';
  } else if (currentSyncStatus === 'synced') {
    badgeText = userRole === 'teacher' ? 'Room Live' : 'Live Sync';
    badgeColor = '#059669';
    badgeBg = '#ecfdf5';
    badgeBorder = '#6ee7b7';
    icon = 'fa-circle-check';
  }

  const timeStr = lastKnownSyncedAt
    ? new Date(lastKnownSyncedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : 'Ready';

  return `
    <div id="chess-cloud-sync-pill" style="display: inline-flex; align-items: center; gap: 6px; background: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; padding: 4px 10px; border-radius: 20px; font-size: 0.72rem; font-weight: 700; font-family: monospace;" title="Last cloud update: ${timeStr}">
      <i class="fa-solid ${icon}"></i>
      <span>${badgeText}</span>
      <span style="font-size: 0.65rem; opacity: 0.75;">(${timeStr})</span>
    </div>
  `;
}

function updateSyncStatusUI() {
  const el = document.getElementById('chess-cloud-sync-pill');
  if (el) {
    const parent = el.parentElement;
    if (parent) {
      // Re-render pill
      const temp = document.createElement('div');
      temp.innerHTML = renderCloudSyncStatusPill();
      if (temp.firstElementChild) {
        parent.replaceChild(temp.firstElementChild, el);
      }
    }
  }
}

/**
 * Pupil Practice XP Claim Submitter (GDPR-Safe Callsign + Integer XP Only)
 */
export async function submitPracticeXpClaimToCloud(claimPayload) {
  if (!claimPayload || isAirgapModeActive()) return { ok: false, offline: true };
  try {
    const endpoint = getScopedChessEndpoint(SYNC_ENDPOINT);
    const sep = endpoint.includes('?') ? '&' : '?';
    const res = await fetch(`${endpoint}${sep}action=xp_claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'xp_claim', ...claimPayload }),
    });
    if (!res.ok) return { ok: false };
    const data = await res.json();
    return { ok: true, ...data };
  } catch (e) {
    return { ok: false, offline: true };
  }
}

/**
 * Pupil Club Join Request Submitter (Strictly Whitelisted History Callsign + House)
 */
export async function submitClubJoinRequestToCloud(joinPayload) {
  if (!joinPayload || isAirgapModeActive()) return { ok: false, offline: true };
  try {
    const endpoint = getScopedChessEndpoint(SYNC_ENDPOINT);
    const sep = endpoint.includes('?') ? '&' : '?';
    const res = await fetch(`${endpoint}${sep}action=join_request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'join_request', ...joinPayload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      // Only block the pupil for genuine validation/conflict errors returned by the API (400/409).
      // If the host endpoint is unavailable (404/405/5xx), fall back gracefully so the pupil still gets their Callsign card.
      if (data && data.error && (res.status === 400 || res.status === 409)) {
        return { ok: false, error: data.error };
      }
      return { ok: false, offline: true };
    }
    return { ok: true, ...data };
  } catch (e) {
    return { ok: false, offline: true };
  }
}

/**
 * Teacher Action: Clear Approved or Declined Join Requests from Cloud Inbox
 */
export async function clearClubJoinRequestsFromCloud(requestIds = null) {
  if (isAirgapModeActive()) return false;
  try {
    const authHeader = getStaffSyncAuthHeader();
    const endpoint = getScopedChessEndpoint(SYNC_ENDPOINT);
    const sep = endpoint.includes('?') ? '&' : '?';
    const res = await fetch(`${endpoint}${sep}action=clear_join_requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-teacher-passkey': authHeader,
      },
      body: JSON.stringify({ action: 'clear_join_requests', requestIds }),
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

export async function clearPracticeXpClaimsFromCloud(claimIds = null) {
  if (isAirgapModeActive()) return false;
  try {
    const authHeader = getStaffSyncAuthHeader();
    const endpoint = getScopedChessEndpoint(SYNC_ENDPOINT);
    const sep = endpoint.includes('?') ? '&' : '?';
    const res = await fetch(`${endpoint}${sep}action=clear_xp_claims`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-teacher-passkey': authHeader,
      },
      body: JSON.stringify({ action: 'clear_xp_claims', claimIds }),
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

function buildActionUrl(action, extraQuery = '') {
  const endpoint = getScopedChessEndpoint(SYNC_ENDPOINT);
  const sep = endpoint.includes('?') ? '&' : '?';
  return `${endpoint}${sep}action=${encodeURIComponent(action)}${extraQuery ? '&' + extraQuery : ''}`;
}

export async function createOnlineDuelRoom(payload) {
  if (!payload || isAirgapModeActive()) {
    return { ok: false, error: 'Live Online Duels require Cloud Sync (turn off Airgap Mode).' };
  }
  try {
    const res = await fetch(buildActionUrl('duel_create'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'duel_create', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || 'Could not create online duel room.' };
    return { ok: true, room: data.room };
  } catch {
    return { ok: false, error: 'Network offline — check school Wi-Fi connection.' };
  }
}

export async function joinOnlineDuelRoom(payload) {
  if (!payload || isAirgapModeActive()) {
    return { ok: false, error: 'Live Online Duels require Cloud Sync (turn off Airgap Mode).' };
  }
  try {
    const res = await fetch(buildActionUrl('duel_join'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'duel_join', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || 'Could not join duel room.' };
    return { ok: true, room: data.room, assignedSide: data.assignedSide };
  } catch {
    return { ok: false, error: 'Network offline — check school Wi-Fi connection.' };
  }
}

export async function pollOnlineDuelRoom(roomCode, side = '') {
  if (!roomCode || isAirgapModeActive()) return { ok: false };
  try {
    const sideParam = side === 'w' || side === 'b' ? `&side=${side}` : '';
    const res = await fetch(
      buildActionUrl('duel_poll', `roomCode=${encodeURIComponent(roomCode)}${sideParam}`),
      { method: 'GET', cache: 'no-store' },
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        expired: Boolean(data.expired || res.status === 410 || res.status === 404),
        error: data.error,
      };
    }
    return { ok: true, room: data.room };
  } catch {
    return { ok: false, offline: true };
  }
}

export async function leaveOnlineDuelRoom(payload) {
  if (!payload || !payload.roomCode || isAirgapModeActive()) return { ok: false };
  try {
    const res = await fetch(buildActionUrl('duel_leave'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ action: 'duel_leave', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, ...data };
  } catch {
    return { ok: false };
  }
}

export async function pushOnlineDuelMove(payload) {
  if (!payload || isAirgapModeActive()) return { ok: false };
  try {
    const res = await fetch(buildActionUrl('duel_move'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'duel_move', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 409 && data.room) {
      return { ok: false, conflict: true, room: data.room };
    }
    if (!res.ok) return { ok: false, error: data.error };
    return { ok: true, room: data.room };
  } catch {
    return { ok: false, offline: true };
  }
}

export async function sendOnlineDuelReaction(payload) {
  if (!payload || isAirgapModeActive()) return { ok: false };
  try {
    const res = await fetch(buildActionUrl('duel_react'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'duel_react', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false };
    return { ok: true, room: data.room };
  } catch {
    return { ok: false };
  }
}

export async function requestOnlineDuelQuickEnd(payload) {
  if (!payload || isAirgapModeActive()) return { ok: false };
  try {
    const res = await fetch(buildActionUrl('duel_quick_end'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'duel_quick_end', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error };
    return { ok: true, room: data.room, finalized: Boolean(data.finalized) };
  } catch {
    return { ok: false };
  }
}

export async function postClubHighlightToCloud(payload) {
  if (!payload || isAirgapModeActive()) return { ok: false };
  try {
    const res = await fetch(buildActionUrl('post_highlight'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'post_highlight', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, item: data.item };
  } catch {
    return { ok: false };
  }
}

export async function recordBotResultToCloud(payload) {
  if (!payload || isAirgapModeActive()) return { ok: false };
  try {
    const res = await fetch(buildActionUrl('record_bot_result'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'record_bot_result', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, botStats: data.botStats };
  } catch {
    return { ok: false };
  }
}

export async function updateClubSessionToCloud(sessionPatch) {
  if (!sessionPatch || isAirgapModeActive()) return { ok: false, offline: true };
  try {
    const authHeader = getStaffSyncAuthHeader();
    const res = await fetch(buildActionUrl('club_session_update'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-teacher-passkey': authHeader,
      },
      body: JSON.stringify({ action: 'club_session_update', ...sessionPatch }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error };
    return { ok: true, clubSession: data.clubSession };
  } catch {
    return { ok: false, offline: true };
  }
}

export async function creditClubActivityToCloud(payload) {
  if (!payload || isAirgapModeActive()) return { ok: false, offline: true };
  try {
    const authHeader = getStaffSyncAuthHeader();
    const res = await fetch(buildActionUrl('club_activity_credit'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-teacher-passkey': authHeader,
      },
      body: JSON.stringify({ action: 'club_activity_credit', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error };
    return { ok: true, clubSession: data.clubSession };
  } catch {
    return { ok: false, offline: true };
  }
}

export async function submitOtbSelfLogToCloud(payload) {
  if (!payload || isAirgapModeActive()) return { ok: false, error: 'Cloud Sync is offline.' };
  try {
    const res = await fetch(buildActionUrl('otb_self_log'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'otb_self_log', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || 'Could not log board match.' };
    return { ok: true, ...data };
  } catch {
    return { ok: false, error: 'Network offline — check school Wi-Fi.' };
  }
}

export async function submitClubBountyClaimToCloud(payload) {
  if (!payload || isAirgapModeActive()) return { ok: false, error: 'Cloud Sync is offline.' };
  try {
    const res = await fetch(buildActionUrl('club_bounty_claim'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'club_bounty_claim', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || 'Could not claim bounty.' };
    return { ok: true, ...data };
  } catch {
    return { ok: false, error: 'Network offline — check school Wi-Fi.' };
  }
}

export async function submitClubStormSolveToCloud(payload) {
  if (!payload || isAirgapModeActive()) return { ok: false, error: 'Cloud Sync is offline.' };
  try {
    const res = await fetch(buildActionUrl('club_storm_solve'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'club_storm_solve', ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || 'Could not record solve.', expired: Boolean(data.expired) };
    return { ok: true, ...data };
  } catch {
    return { ok: false, error: 'Network offline — check school Wi-Fi.' };
  }
}
