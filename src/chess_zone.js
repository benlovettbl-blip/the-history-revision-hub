/**
 * The History Revision Hub — Chess Club & Strategy Corner
 * 100% Zero-Server Architecture:
 *  - Solo Play (Historical Bots, Daily Puzzle, 2-Player Pass-and-Play)
 *  - Offline Tactical Drills (Rookie & Classic Challenges)
 *  - Physical Room 4-Team Club Mode (memory + sessionStorage only; instant Wipe All)
 *  - Learn & History of Chess
 */

import {
  HOUSES,
  HISTORICAL_CHESS_SPOTLIGHTS,
  BETH_HARMON_PUZZLES,
  BEGINNER_ROOKIE_PUZZLES,
  BEGINNER_PIECES_GUIDE,
  BEGINNER_GOLDEN_RULES,
  HISTORICAL_CHESS_QUOTES,
} from './chess_data.js';
import { playClubSound } from './chess_sound.js';
import { renderChessPiece } from './chess_piece_styles.js';
import {
  createDefaultVirtualChessState,
  renderVirtualChessView,
  registerVirtualChessHandlers,
} from './chess_play.js';

const PHYSICAL_SESSION_KEY = 'hh_chess_physical_session_v1';
const HOUSE_IDS = ['victory', 'warrior', 'dreadnought', 'invincible'];
const BADGE_ADJECTIVES = [
  'Amber',
  'Bronze',
  'Cobalt',
  'Crimson',
  'Emerald',
  'Gilded',
  'Granite',
  'Iron',
  'Ivory',
  'Obsidian',
  'Royal',
  'Silver',
];
const BADGE_PIECES = ['Knight', 'Rook', 'Bishop', 'Queen', 'Pawn', 'Castle'];
const CLUB_TWISTS = [
  {
    title: 'Silent First 3 Moves',
    detail: 'Opening discipline: first three moves for every board are played in complete silence.',
  },
  {
    title: 'Fast Clock Check',
    detail: 'Half-time speed check: switch to crisp 10-second decisions if playing a blitz round.',
  },
  {
    title: 'Pawn Shield Focus',
    detail: 'Remind every board: castle the King early and protect the f7/f2 squares.',
  },
  {
    title: 'Good Game Handshake',
    detail: 'Sportsmanship bonus: every board shakes hands and names one strong move by their opponent.',
  },
  {
    title: 'Knight Outpost Challenge',
    detail: 'Can anyone anchor a Knight on a protected central square this round?',
  },
  {
    title: 'Open File Control',
    detail: 'Spot an open file and double your Rooks before trading down.',
  },
];

let clubState = createInitialClubState();
let physicalMemorySession = null;
let handlersRegistered = false;
let toastTimer = null;

function createEmptyPhysicalSession() {
  return {
    pupilBadge: null, // { label, teamId, allocatedAt }
    issuedBadges: [],
    playerCount: 16,
    roundNumber: 0,
    rosters: {
      victory: [],
      warrior: [],
      dreadnought: [],
      invincible: [],
    },
    pairings: [], // [{ boardNum, whiteLabel, whiteTeam, blackLabel, blackTeam }]
    scores: {
      victory: 0,
      warrior: 0,
      dreadnought: 0,
      invincible: 0,
    },
    activeTwist: null,
  };
}

function readPhysicalSession() {
  if (physicalMemorySession) return physicalMemorySession;
  try {
    if (typeof sessionStorage !== 'undefined') {
      const raw = sessionStorage.getItem(PHYSICAL_SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.scores) {
          physicalMemorySession = {
            ...createEmptyPhysicalSession(),
            ...parsed,
          };
          return physicalMemorySession;
        }
      }
    }
  } catch (_) {}
  physicalMemorySession = createEmptyPhysicalSession();
  return physicalMemorySession;
}

function writePhysicalSession(nextSession) {
  physicalMemorySession = nextSession;
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(PHYSICAL_SESSION_KEY, JSON.stringify(nextSession));
    }
  } catch (_) {}
}

function wipePhysicalSessionStorage() {
  const empty = createEmptyPhysicalSession();
  physicalMemorySession = empty;
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(PHYSICAL_SESSION_KEY);
    }
  } catch (_) {}
  return empty;
}

function createInitialClubState() {
  return {
    activeTab: 'play', // 'play' | 'puzzles' | 'physical_club' | 'learn'
    puzzleCategory: 'rookie', // 'rookie' | 'classic'
    puzzleIdx: 0,
    puzzleStepIdx: 0,
    puzzleBoard: null,
    puzzleSelected: null,
    puzzleFeedback: '',
    puzzleSolved: false,
    puzzleShowHint: false,
    puzzleShowSolution: false,
    learnSection: 'pieces', // 'pieces' | 'rules' | 'history'
    selectedPieceId: 'pawn',
    virtualChess: createDefaultVirtualChessState(),
  };
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function isChessViewActive() {
  if (typeof document === 'undefined') return false;
  if (document.body?.dataset?.activeView === 'chess') return true;
  if (document.getElementById('chess-hub-root')) return true;
  const chessView = document.getElementById('chess-view');
  return Boolean(chessView && !chessView.classList.contains('hidden') && chessView.offsetParent !== null);
}

function showChessToast(message, type = 'info') {
  if (typeof document === 'undefined') return;
  let el = document.getElementById('hh-chess-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'hh-chess-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.style.cssText = [
      'position: fixed',
      'bottom: 24px',
      'left: 50%',
      'transform: translateX(-50%)',
      'z-index: 9999',
      'max-width: min(92vw, 480px)',
      'padding: 10px 16px',
      'border-radius: 10px',
      'font-size: 0.84rem',
      'font-weight: 700',
      'box-shadow: 0 10px 24px rgba(15, 23, 42, 0.25)',
      'transition: opacity 0.2s ease',
      'pointer-events: none',
    ].join(';');
    document.body.appendChild(el);
  }
  const palette =
    type === 'success'
      ? { bg: '#065f46', fg: '#ffffff' }
      : type === 'warning'
        ? { bg: '#92400e', fg: '#ffffff' }
        : { bg: '#0f172a', fg: '#ffffff' };
  el.style.background = palette.bg;
  el.style.color = palette.fg;
  el.style.opacity = '1';
  el.textContent = String(message || '');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (el) el.style.opacity = '0';
  }, 3200);
}

function cloneGrid(board) {
  return (board || []).map((row) => [...row]);
}

function initPuzzlePosition(cat, idx) {
  const bank = cat === 'classic' ? BETH_HARMON_PUZZLES : BEGINNER_ROOKIE_PUZZLES;
  const safeIdx = ((idx % bank.length) + bank.length) % bank.length;
  const puz = bank[safeIdx];
  clubState.puzzleCategory = cat;
  clubState.puzzleIdx = safeIdx;
  clubState.puzzleStepIdx = 0;
  clubState.puzzleBoard = cloneGrid(puz.board);
  clubState.puzzleSelected = null;
  clubState.puzzleFeedback = '';
  clubState.puzzleSolved = false;
  clubState.puzzleShowHint = false;
  clubState.puzzleShowSolution = false;
}

function ensurePuzzleBoardReady() {
  if (!clubState.puzzleBoard) {
    initPuzzlePosition(clubState.puzzleCategory, clubState.puzzleIdx);
  }
}

function renderTacticalPuzzlesTab() {
  ensurePuzzleBoardReady();
  const isClassic = clubState.puzzleCategory === 'classic';
  const bank = isClassic ? BETH_HARMON_PUZZLES : BEGINNER_ROOKIE_PUZZLES;
  const safeIdx = ((clubState.puzzleIdx % bank.length) + bank.length) % bank.length;
  const puz = bank[safeIdx];
  const board = clubState.puzzleBoard || cloneGrid(puz.board);
  const steps = Array.isArray(puz.steps) ? puz.steps : [];
  const activeStep = steps[clubState.puzzleStepIdx] || null;
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  let squaresHtml = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r]?.[c] || '.';
      const isLight = (r + c) % 2 === 0;
      const isSelected =
        clubState.puzzleSelected &&
        clubState.puzzleSelected[0] === r &&
        clubState.puzzleSelected[1] === c;
      const isHintTarget =
        clubState.puzzleShowHint &&
        activeStep &&
        ((activeStep.expectedFrom?.[0] === r && activeStep.expectedFrom?.[1] === c) ||
          (activeStep.expectedTo?.[0] === r && activeStep.expectedTo?.[1] === c));

      let bg = isLight ? '#ebecd0' : '#739552';
      if (isSelected) bg = '#f6f669';
      else if (isHintTarget) bg = '#fde68a';

      const coordTag =
        c === 0
          ? `<span style="position:absolute;top:2px;left:3px;font-size:9px;font-weight:800;color:${isLight ? '#5a763f' : '#ebecd0'};line-height:1;">${8 - r}</span>`
          : '';
      const fileTag =
        r === 7
          ? `<span style="position:absolute;bottom:2px;right:3px;font-size:9px;font-weight:800;color:${isLight ? '#5a763f' : '#ebecd0'};line-height:1;">${files[c]}</span>`
          : '';

      squaresHtml += `
        <button
          type="button"
          onclick="window.handleOfflinePuzzleTap(${r}, ${c})"
          aria-label="Square ${files[c]}${8 - r}"
          style="position:relative;aspect-ratio:1/1;border:none;padding:0;background:${bg};display:flex;align-items:center;justify-content:center;cursor:pointer;"
        >
          ${coordTag}${fileTag}
          ${piece !== '.' ? renderChessPiece(piece, 'classic', '82%') : ''}
        </button>
      `;
    }
  }

  return `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px;align-items:start;">
      <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;padding:16px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <button type="button" onclick="window.setOfflinePuzzleCategory('rookie')" style="padding:6px 12px;border-radius:8px;font-size:0.8rem;font-weight:800;cursor:pointer;border:1px solid ${!isClassic ? '#0284c7' : '#cbd5e1'};background:${!isClassic ? '#0284c7' : '#f8fafc'};color:${!isClassic ? '#ffffff' : '#334155'};">Rookie Drills (${BEGINNER_ROOKIE_PUZZLES.length})</button>
          <button type="button" onclick="window.setOfflinePuzzleCategory('classic')" style="padding:6px 12px;border-radius:8px;font-size:0.8rem;font-weight:800;cursor:pointer;border:1px solid ${isClassic ? '#0284c7' : '#cbd5e1'};background:${isClassic ? '#0284c7' : '#f8fafc'};color:${isClassic ? '#ffffff' : '#334155'};">Classic Tactics (${BETH_HARMON_PUZZLES.length})</button>
        </div>

        <div style="max-width:420px;margin:0 auto;border:3px solid #334155;border-radius:8px;overflow:hidden;display:grid;grid-template-columns:repeat(8,1fr);">
          ${squaresHtml}
        </div>
      </div>

      <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#0369a1;background:#e0f2fe;padding:3px 9px;border-radius:999px;">
            ${escapeHtml(puz.tag || puz.difficulty || 'Tactic')} · ${safeIdx + 1}/${bank.length}
          </span>
          <div style="display:flex;gap:6px;">
            <button type="button" onclick="window.stepOfflinePuzzle(-1)" style="padding:5px 10px;border:1px solid #cbd5e1;background:#f8fafc;border-radius:7px;font-size:0.78rem;font-weight:700;cursor:pointer;">← Prev</button>
            <button type="button" onclick="window.stepOfflinePuzzle(1)" style="padding:5px 10px;border:1px solid #cbd5e1;background:#f8fafc;border-radius:7px;font-size:0.78rem;font-weight:700;cursor:pointer;">Next →</button>
          </div>
        </div>

        <h3 style="margin:0;font-size:1.1rem;color:#0f172a;">${escapeHtml(puz.title)}</h3>
        <div style="font-size:0.84rem;font-weight:700;color:#1e40af;background:#eff6ff;padding:8px 10px;border-radius:8px;border-left:3px solid #2563eb;">
          ${escapeHtml(puz.toMove || 'Find the strongest move!')}
        </div>
        <p style="margin:0;font-size:0.88rem;line-height:1.5;color:#334155;">${escapeHtml(puz.intro || '')}</p>

        ${
          clubState.puzzleFeedback
            ? `<div style="padding:10px 12px;border-radius:9px;font-size:0.84rem;font-weight:700;background:${clubState.puzzleSolved ? '#dcfce7' : '#fef3c7'};color:${clubState.puzzleSolved ? '#166534' : '#92400e'};">${escapeHtml(clubState.puzzleFeedback)}</div>`
            : ''
        }

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" onclick="window.toggleOfflinePuzzleHint()" style="padding:7px 12px;border:1px solid #fcd34d;background:#fffbeb;color:#92400e;border-radius:8px;font-size:0.8rem;font-weight:800;cursor:pointer;">💡 ${clubState.puzzleShowHint ? 'Hide Hint' : 'Hint'}</button>
          <button type="button" onclick="window.toggleOfflinePuzzleSolution()" style="padding:7px 12px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;border-radius:8px;font-size:0.8rem;font-weight:800;cursor:pointer;">📖 ${clubState.puzzleShowSolution ? 'Hide Solution' : 'Show Solution'}</button>
          <button type="button" onclick="window.resetOfflinePuzzle()" style="padding:7px 12px;border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;border-radius:8px;font-size:0.8rem;font-weight:700;cursor:pointer;">🔄 Reset Board</button>
        </div>

        ${
          clubState.puzzleShowHint && puz.hint
            ? `<div style="padding:10px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:0.84rem;color:#78350f;"><strong>Hint:</strong> ${escapeHtml(puz.hint)}</div>`
            : ''
        }
        ${
          clubState.puzzleShowSolution
            ? `<div style="padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:0.84rem;color:#0f172a;">
                <div><strong>Solution:</strong> ${escapeHtml(puz.solutionMoves || '')}</div>
                <div style="margin-top:4px;color:#475569;">${escapeHtml(puz.solutionExplanation || '')}</div>
              </div>`
            : ''
        }
      </div>
    </div>
  `;
}

function generateUniqueRandomBadge(issuedBadges) {
  const taken = new Set(issuedBadges || []);
  for (let attempt = 0; attempt < 30; attempt++) {
    const adj = BADGE_ADJECTIVES[Math.floor(Math.random() * BADGE_ADJECTIVES.length)];
    const piece = BADGE_PIECES[Math.floor(Math.random() * BADGE_PIECES.length)];
    const num = 1 + Math.floor(Math.random() * 9);
    const label = `${adj} ${piece} #${num}`;
    if (!taken.has(label)) return label;
  }
  return `Chess Badge #${(issuedBadges?.length || 0) + 1}`;
}

function pickBalancedTeam(session) {
  const counts = HOUSE_IDS.map((id) => ({
    id,
    count: (session.rosters?.[id] || []).length,
  }));
  const minCount = Math.min(...counts.map((c) => c.count));
  const candidates = counts.filter((c) => c.count === minCount);
  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  return picked ? picked.id : HOUSE_IDS[Math.floor(Math.random() * HOUSE_IDS.length)];
}

function buildPhysicalPairings(rosters, roundNum) {
  const queues = HOUSE_IDS.map((id) => [...(rosters[id] || [])]);
  const allPlayers = [];
  const maxLen = Math.max(0, ...queues.map((q) => q.length));
  for (let i = 0; i < maxLen; i++) {
    for (let t = 0; t < HOUSE_IDS.length; t++) {
      const teamIdx = (t + roundNum) % HOUSE_IDS.length;
      const badge = queues[teamIdx][i];
      if (badge) {
        allPlayers.push({ label: badge, teamId: HOUSE_IDS[teamIdx] });
      }
    }
  }
  const pairings = [];
  let boardNum = 1;
  for (let i = 0; i + 1 < allPlayers.length; i += 2) {
    let a = allPlayers[i];
    let b = allPlayers[i + 1];
    if (roundNum % 2 === 1) {
      [a, b] = [b, a];
    }
    pairings.push({
      boardNum: boardNum++,
      whiteLabel: a.label,
      whiteTeam: a.teamId,
      blackLabel: b.label,
      blackTeam: b.teamId,
    });
  }
  if (allPlayers.length % 2 === 1) {
    const byePlayer = allPlayers[allPlayers.length - 1];
    pairings.push({
      boardNum: boardNum++,
      whiteLabel: byePlayer.label,
      whiteTeam: byePlayer.teamId,
      blackLabel: 'BYE / Rotation Coach',
      blackTeam: null,
    });
  }
  return pairings;
}

function renderPhysicalClubTab() {
  const session = readPhysicalSession();
  const allocated = session.pupilBadge;
  const allocatedHouse = allocated ? HOUSES[allocated.teamId] : null;
  const totalDealPlayers = Number(session.playerCount || 16);

  const teamCardsHtml = HOUSE_IDS.map((id) => {
    const team = HOUSES[id];
    const score = Number(session.scores?.[id] || 0);
    const members = session.rosters?.[id] || [];
    return `
      <div style="background:${team.bgLight};border:2px solid ${team.borderColor};border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <div style="font-weight:900;font-size:0.96rem;color:${team.colorDark};">
            <i class="fa-solid ${team.icon}" aria-hidden="true"></i> ${escapeHtml(team.name)}
          </div>
          <span style="font-size:1.3rem;font-weight:900;color:${team.colorDark};">${score}</span>
        </div>
        <div style="font-size:0.74rem;color:#475569;">${members.length} session badge${members.length === 1 ? '' : 's'} · ${escapeHtml(team.ship)}</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          <button type="button" onclick="window.adjustPhysicalTeamScore('${id}', 3)" style="padding:4px 8px;border:none;border-radius:6px;background:${team.color};color:#ffffff;font-size:0.75rem;font-weight:800;cursor:pointer;">+3 Win</button>
          <button type="button" onclick="window.adjustPhysicalTeamScore('${id}', 2)" style="padding:4px 8px;border:1px solid ${team.borderColor};border-radius:6px;background:#ffffff;color:${team.colorDark};font-size:0.75rem;font-weight:800;cursor:pointer;">+2 Draw</button>
          <button type="button" onclick="window.adjustPhysicalTeamScore('${id}', 1)" style="padding:4px 8px;border:1px solid ${team.borderColor};border-radius:6px;background:#ffffff;color:${team.colorDark};font-size:0.75rem;font-weight:800;cursor:pointer;">+1</button>
          <button type="button" onclick="window.adjustPhysicalTeamScore('${id}', -1)" style="padding:4px 8px;border:1px solid #cbd5e1;border-radius:6px;background:#ffffff;color:#475569;font-size:0.75rem;font-weight:700;cursor:pointer;">-1</button>
        </div>
      </div>
    `;
  }).join('');

  const pairingsHtml =
    session.pairings.length > 0
      ? `
      <div style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;">
        ${session.pairings
          .map((p) => {
            const wHouse = HOUSES[p.whiteTeam];
            const bHouse = p.blackTeam ? HOUSES[p.blackTeam] : null;
            return `
            <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:9px 11px;">
              <div style="font-size:0.7rem;font-weight:800;text-transform:uppercase;color:#64748b;margin-bottom:4px;">Physical Board ${p.boardNum}</div>
              <div style="font-size:0.84rem;font-weight:800;color:${wHouse?.colorDark || '#0f172a'};">♔ ${escapeHtml(p.whiteLabel)} <span style="font-weight:600;color:#64748b;">(${escapeHtml(wHouse?.name || '')})</span></div>
              <div style="font-size:0.72rem;color:#94a3b8;margin:2px 0;">vs</div>
              <div style="font-size:0.84rem;font-weight:800;color:${bHouse?.colorDark || '#475569'};">♚ ${escapeHtml(p.blackLabel)}${bHouse ? ` <span style="font-weight:600;color:#64748b;">(${escapeHtml(bHouse.name)})</span>` : ''}</div>
            </div>
          `;
          })
          .join('')}
      </div>
    `
      : '<p style="margin:10px 0 0;font-size:0.84rem;color:#64748b;">Choose the number of physical players in the room and click <strong>Deal 4 Teams &amp; Board Pairings</strong> to seat everyone on real boards.</p>';

  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div style="font-size:0.84rem;color:#166534;">
          <strong>Zero-Server Physical Room Mode:</strong> Temporary random chess badges and 4-team scores stay only in this browser tab (<code>sessionStorage</code> / memory). Zero accounts, zero permanent names, and zero server uploads.
        </div>
        <button type="button" onclick="window.wipePhysicalChessSession()" style="padding:8px 14px;border:none;border-radius:9px;background:#dc2626;color:#ffffff;font-size:0.82rem;font-weight:800;cursor:pointer;white-space:nowrap;">
          🧹 End Session &amp; Wipe All
        </button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;align-items:start;">
        <!-- Pupil 1-Tap Throwaway Badge & Team Allocator -->
        <section style="background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;padding:18px;">
          <h3 style="margin:0 0 6px;font-size:1.05rem;color:#0f172a;">1. Pupil Throwaway Badge &amp; Team</h3>
          <p style="margin:0 0 12px;font-size:0.84rem;color:#475569;">
            Tap once at the start of a club session for a random session badge and team. Tap <em>Next Pupil / Clear</em> when finished.
          </p>

          ${
            allocated && allocatedHouse
              ? `
              <div style="background:${allocatedHouse.bgLight};border:2px solid ${allocatedHouse.color};border-radius:12px;padding:16px;text-align:center;margin-bottom:12px;">
                <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:${allocatedHouse.colorDark};">Session Badge</div>
                <div style="font-size:1.45rem;font-weight:900;color:#0f172a;margin:4px 0;">${escapeHtml(allocated.label)}</div>
                <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:${allocatedHouse.color};color:#ffffff;font-size:0.82rem;font-weight:800;">
                  <i class="fa-solid ${allocatedHouse.icon}" aria-hidden="true"></i> Team ${escapeHtml(allocatedHouse.name)} (${escapeHtml(allocatedHouse.ship)})
                </div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" onclick="window.clearCurrentPupilBadge()" style="flex:1;padding:10px 14px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;border-radius:9px;font-size:0.86rem;font-weight:800;cursor:pointer;">Next Pupil / Clear Screen</button>
              </div>
            `
              : `
              <button type="button" onclick="window.allocateRandomPupilBadge()" style="width:100%;padding:12px 16px;border:none;border-radius:10px;background:#0284c7;color:#ffffff;font-size:0.94rem;font-weight:900;cursor:pointer;">
                🎲 Allocate Random Name &amp; Team
              </button>
            `
          }
        </section>

        <!-- Club Twist & Score Summary -->
        <section style="background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;padding:18px;">
          <h3 style="margin:0 0 6px;font-size:1.05rem;color:#0f172a;">2. Round Focus Spinner (Offline)</h3>
          <p style="margin:0 0 12px;font-size:0.84rem;color:#475569;">Pick an optional tactical or sportsmanship focus for real-board games in the room.</p>
          <button type="button" onclick="window.spinPhysicalClubTwist()" style="padding:9px 14px;border:1px solid #7c3aed;background:#f5f3ff;color:#5b21b6;border-radius:9px;font-size:0.84rem;font-weight:800;cursor:pointer;">
            ✨ Spin Round Focus
          </button>
          ${
            session.activeTwist
              ? `
              <div style="margin-top:12px;padding:12px;border-radius:10px;background:#faf5ff;border:1px solid #ddd6fe;">
                <div style="font-weight:900;color:#4c1d95;font-size:0.92rem;">${escapeHtml(session.activeTwist.title)}</div>
                <div style="margin-top:4px;font-size:0.82rem;color:#475569;">${escapeHtml(session.activeTwist.detail)}</div>
              </div>
            `
              : ''
          }
        </section>
      </div>

      <!-- Live 4-Team Scoreboard -->
      <section style="background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;padding:18px;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;color:#0f172a;">3. Room 4-Team Scoreboard</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;">
          ${teamCardsHtml}
        </div>
      </section>

      <!-- Teacher 4-Team Board & Physical Seating Pairings -->
      <section style="background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;padding:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <h3 style="margin:0;font-size:1.05rem;color:#0f172a;">4. Physical Board Pairings ${session.roundNumber > 0 ? `(Round ${session.roundNumber})` : ''}</h3>
            <div style="font-size:0.8rem;color:#64748b;">Deal 4–32 room players across balanced teams onto numbered physical boards.</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <label for="phys-player-count" style="font-size:0.82rem;font-weight:700;color:#334155;">Players:</label>
            <input id="phys-player-count" type="number" min="4" max="32" value="${totalDealPlayers}" onchange="window.setPhysicalPlayerCount(this.value)" style="width:68px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:16px;font-weight:700;" />
            <button type="button" onclick="window.dealPhysicalFourTeams()" style="padding:8px 13px;border:none;border-radius:8px;background:#0f172a;color:#ffffff;font-size:0.82rem;font-weight:800;cursor:pointer;">🔀 Deal 4 Teams &amp; Board Pairings</button>
            ${
              session.pairings.length > 0
                ? `<button type="button" onclick="window.advancePhysicalRound()" style="padding:8px 13px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;border-radius:8px;font-size:0.82rem;font-weight:800;cursor:pointer;">⏭️ Next Round Pairings</button>`
                : ''
            }
          </div>
        </div>
        ${pairingsHtml}
      </section>
    </div>
  `;
}

function renderLearnTab() {
  const sec = clubState.learnSection || 'pieces';
  const piece =
    BEGINNER_PIECES_GUIDE.find((p) => p.id === clubState.selectedPieceId) ||
    BEGINNER_PIECES_GUIDE[0];

  let bodyHtml = '';
  if (sec === 'pieces') {
    const miniBoardSquares = [];
    const coordSet = new Set((piece.matrixCoords || []).map(([r, c]) => `${r},${c}`));
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const isCenter = r === 2 && c === 2;
        const canReach = coordSet.has(`${r},${c}`);
        const bg = isCenter
          ? '#0284c7'
          : canReach
            ? '#bbf7d0'
            : (r + c) % 2 === 0
              ? '#f8fafc'
              : '#e2e8f0';
        miniBoardSquares.push(
          `<div style="aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;background:${bg};border:1px solid #cbd5e1;font-size:1.25rem;color:${isCenter ? '#ffffff' : '#0f172a'};">${isCenter ? escapeHtml(piece.symbol) : canReach ? '●' : ''}</div>`,
        );
      }
    }

    bodyHtml = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        ${BEGINNER_PIECES_GUIDE.map(
          (p) => `
          <button type="button" onclick="window.selectLearnChessPiece('${p.id}')" style="padding:7px 12px;border-radius:8px;font-size:0.84rem;font-weight:800;cursor:pointer;border:1px solid ${p.id === piece.id ? p.colorHex : '#cbd5e1'};background:${p.id === piece.id ? p.colorHex : '#ffffff'};color:${p.id === piece.id ? '#ffffff' : '#0f172a'};">
            ${escapeHtml(p.symbol)} ${escapeHtml(p.name)}
          </button>
        `,
        ).join('')}
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;padding:18px;align-items:center;">
        <div>
          <span style="font-size:0.75rem;font-weight:800;text-transform:uppercase;color:${piece.colorHex};">${escapeHtml(piece.nickname)} · ${escapeHtml(piece.value)}</span>
          <h3 style="margin:4px 0 8px;font-size:1.2rem;color:#0f172a;">${escapeHtml(piece.symbol)} ${escapeHtml(piece.name)}</h3>
          <p style="margin:0 0 10px;font-size:0.88rem;color:#334155;">${escapeHtml(piece.movementSummary)}</p>
          <ul style="margin:0 0 10px;padding-left:18px;font-size:0.84rem;color:#334155;line-height:1.5;">
            ${(piece.rules || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
          </ul>
          <div style="padding:8px 10px;background:#f8fafc;border-left:3px solid ${piece.colorHex};font-size:0.82rem;font-weight:700;color:#0f172a;">
            Memory Cue: ${escapeHtml(piece.funMnemonic)}
          </div>
        </div>
        <div style="max-width:210px;width:100%;margin:0 auto;display:grid;grid-template-columns:repeat(5,1fr);border:2px solid #334155;border-radius:6px;overflow:hidden;">
          ${miniBoardSquares.join('')}
        </div>
      </div>
    `;
  } else if (sec === 'rules') {
    bodyHtml = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;">
        ${BEGINNER_GOLDEN_RULES.map(
          (rule) => `
          <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;padding:16px;">
            <span style="font-size:0.72rem;font-weight:800;text-transform:uppercase;color:${rule.color};">${escapeHtml(rule.badge)}</span>
            <h4 style="margin:4px 0 6px;font-size:1rem;color:#0f172a;">${escapeHtml(rule.title)}</h4>
            <p style="margin:0 0 8px;font-size:0.84rem;color:#475569;">${escapeHtml(rule.summary)}</p>
            <ul style="margin:0 0 8px;padding-left:18px;font-size:0.82rem;color:#334155;line-height:1.45;">
              ${(rule.points || []).map((pt) => `<li>${pt}</li>`).join('')}
            </ul>
            <div style="font-size:0.78rem;font-weight:800;color:#0f172a;background:#f8fafc;padding:6px 9px;border-radius:7px;">${escapeHtml(rule.catchphrase)}</div>
          </div>
        `,
        ).join('')}
      </div>
    `;
  } else {
    bodyHtml = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">
        ${HISTORICAL_CHESS_SPOTLIGHTS.map(
          (sp) => `
          <article style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;padding:16px;">
            <span style="font-size:0.72rem;font-weight:800;text-transform:uppercase;color:${sp.color};">${escapeHtml(sp.period)}</span>
            <h4 style="margin:4px 0 8px;font-size:1rem;color:#0f172a;">${escapeHtml(sp.title)}</h4>
            <p style="margin:0 0 8px;font-size:0.84rem;color:#334155;line-height:1.5;">${escapeHtml(sp.excerpt)}</p>
            ${
              sp.didYouKnow
                ? `<div style="font-size:0.8rem;color:#475569;background:#f8fafc;padding:8px 10px;border-radius:8px;margin-bottom:8px;"><strong>Did you know?</strong> ${escapeHtml(sp.didYouKnow)}</div>`
                : ''
            }
            ${
              sp.drill?.solution
                ? `<div style="font-size:0.78rem;color:#1e40af;background:#eff6ff;padding:8px 10px;border-radius:8px;"><strong>Line:</strong> ${escapeHtml(sp.drill.solution)}</div>`
                : ''
            }
          </article>
        `,
        ).join('')}
      </div>
      <div style="margin-top:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;">
        <h4 style="margin:0 0 8px;font-size:0.94rem;color:#0f172a;">Classic Strategy Quotes</h4>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
          ${HISTORICAL_CHESS_QUOTES.slice(0, 6)
            .map(
              (q) => `
            <blockquote style="margin:0;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;padding:10px;">
              <p style="margin:0 0 4px;font-size:0.82rem;font-style:italic;color:#1e293b;">&ldquo;${escapeHtml(q.quote)}&rdquo;</p>
              <footer style="font-size:0.74rem;font-weight:700;color:#64748b;">&mdash; ${escapeHtml(q.figure)}</footer>
            </blockquote>
          `,
            )
            .join('')}
        </div>
      </div>
    `;
  }

  return `
    <div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <button type="button" onclick="window.setChessLearnSection('pieces')" style="padding:7px 13px;border-radius:8px;font-size:0.84rem;font-weight:800;cursor:pointer;border:1px solid ${sec === 'pieces' ? '#0f172a' : '#cbd5e1'};background:${sec === 'pieces' ? '#0f172a' : '#ffffff'};color:${sec === 'pieces' ? '#ffffff' : '#334155'};">Piece Guide</button>
        <button type="button" onclick="window.setChessLearnSection('rules')" style="padding:7px 13px;border-radius:8px;font-size:0.84rem;font-weight:800;cursor:pointer;border:1px solid ${sec === 'rules' ? '#0f172a' : '#cbd5e1'};background:${sec === 'rules' ? '#0f172a' : '#ffffff'};color:${sec === 'rules' ? '#ffffff' : '#334155'};">Golden Habits &amp; Castling</button>
        <button type="button" onclick="window.setChessLearnSection('history')" style="padding:7px 13px;border-radius:8px;font-size:0.84rem;font-weight:800;cursor:pointer;border:1px solid ${sec === 'history' ? '#0f172a' : '#cbd5e1'};background:${sec === 'history' ? '#0f172a' : '#ffffff'};color:${sec === 'history' ? '#ffffff' : '#334155'};">History Spotlights</button>
      </div>
      ${bodyHtml}
    </div>
  `;
}

function renderAllTabsHtml() {
  const tabs = [
    { id: 'play', label: '♟️ Play (Bots & 2P)' },
    { id: 'puzzles', label: '🧩 Tactical Puzzles' },
    { id: 'physical_club', label: '🎲 Physical Room Club' },
    { id: 'learn', label: '📖 Learn & Rules' },
  ];
  const activeTab = clubState.activeTab || 'play';

  let bodyHtml = '';
  if (activeTab === 'play') {
    bodyHtml = renderVirtualChessView(clubState);
  } else if (activeTab === 'puzzles') {
    bodyHtml = renderTacticalPuzzlesTab();
  } else if (activeTab === 'physical_club') {
    bodyHtml = renderPhysicalClubTab();
  } else {
    bodyHtml = renderLearnTab();
  }

  return `
    <div class="chess-hub-shell" style="max-width:1160px;margin:0 auto;padding:16px;">
      <header style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
        <div>
          <button type="button" onclick="window.switchView && window.switchView('games')" style="padding:5px 11px;border:1px solid #cbd5e1;background:#ffffff;color:#334155;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;margin-bottom:6px;">
            ← Back to Games
          </button>
          <h1 style="margin:0;font-size:1.35rem;color:#0f172a;">Chess Strategy Corner</h1>
          <p style="margin:2px 0 0;font-size:0.82rem;color:#64748b;">Solo bots, daily checkmates, 2-player pass-and-play &amp; zero-server room club tools.</p>
        </div>
        <nav aria-label="Chess Modes" style="display:flex;gap:6px;flex-wrap:wrap;">
          ${tabs
            .map((t) => {
              const isAct = activeTab === t.id;
              return `<button type="button" onclick="window.setChessHubTab('${t.id}')" style="padding:8px 13px;border-radius:9px;font-size:0.82rem;font-weight:800;cursor:pointer;border:1px solid ${isAct ? '#0f172a' : '#cbd5e1'};background:${isAct ? '#0f172a' : '#ffffff'};color:${isAct ? '#ffffff' : '#334155'};">${t.label}</button>`;
            })
            .join('')}
        </nav>
      </header>
      <main>
        ${bodyHtml}
      </main>
    </div>
  `;
}

function rerenderRoot() {
  renderChessHubView();
}

function ensureHandlersRegistered() {
  if (handlersRegistered || typeof window === 'undefined') return;
  handlersRegistered = true;

  registerVirtualChessHandlers({
    getState: () => clubState,
    renderChessHubView: () => rerenderRoot(),
    isChessViewActive,
    showChessToast,
  });

  window.setChessHubTab = function (tabId) {
    if (!['play', 'puzzles', 'physical_club', 'learn'].includes(tabId)) return;
    clubState.activeTab = tabId;
    rerenderRoot();
  };

  // Tactical Puzzle Handlers
  window.setOfflinePuzzleCategory = function (cat) {
    initPuzzlePosition(cat === 'classic' ? 'classic' : 'rookie', 0);
    rerenderRoot();
  };

  window.stepOfflinePuzzle = function (delta) {
    initPuzzlePosition(clubState.puzzleCategory, (clubState.puzzleIdx || 0) + Number(delta || 1));
    rerenderRoot();
  };

  window.resetOfflinePuzzle = function () {
    initPuzzlePosition(clubState.puzzleCategory, clubState.puzzleIdx);
    rerenderRoot();
  };

  window.toggleOfflinePuzzleHint = function () {
    clubState.puzzleShowHint = !clubState.puzzleShowHint;
    rerenderRoot();
  };

  window.toggleOfflinePuzzleSolution = function () {
    clubState.puzzleShowSolution = !clubState.puzzleShowSolution;
    rerenderRoot();
  };

  window.handleOfflinePuzzleTap = function (r, c) {
    ensurePuzzleBoardReady();
    if (clubState.puzzleSolved) return;
    const isClassic = clubState.puzzleCategory === 'classic';
    const bank = isClassic ? BETH_HARMON_PUZZLES : BEGINNER_ROOKIE_PUZZLES;
    const puz = bank[clubState.puzzleIdx % bank.length];
    const step = (puz.steps || [])[clubState.puzzleStepIdx];
    const piece = clubState.puzzleBoard?.[r]?.[c] || '.';

    if (!step) {
      clubState.puzzleShowSolution = true;
      rerenderRoot();
      return;
    }

    if (!clubState.puzzleSelected) {
      if (piece !== '.') {
        clubState.puzzleSelected = [r, c];
        rerenderRoot();
      }
      return;
    }

    const [sr, sc] = clubState.puzzleSelected;
    if (sr === r && sc === c) {
      clubState.puzzleSelected = null;
      rerenderRoot();
      return;
    }

    const expectedFromOk =
      step.expectedFrom && step.expectedFrom[0] === sr && step.expectedFrom[1] === sc;
    const expectedToOk =
      step.expectedTo && step.expectedTo[0] === r && step.expectedTo[1] === c;

    if (expectedFromOk && expectedToOk) {
      const movedPiece = clubState.puzzleBoard[sr][sc];
      clubState.puzzleBoard[sr][sc] = '.';
      clubState.puzzleBoard[r][c] = step.promoteTo || movedPiece;
      clubState.puzzleSelected = null;
      clubState.puzzleShowHint = false;
      playClubSound('capture');

      if (step.replyFrom && step.replyTo) {
        const rr = step.replyFrom[0];
        const rc = step.replyFrom[1];
        const tr = step.replyTo[0];
        const tc = step.replyTo[1];
        const replyPiece = step.replyPiece || clubState.puzzleBoard[rr][rc];
        clubState.puzzleBoard[rr][rc] = '.';
        clubState.puzzleBoard[tr][tc] = replyPiece;
      }

      if (clubState.puzzleStepIdx + 1 >= (puz.steps || []).length) {
        clubState.puzzleSolved = true;
        clubState.puzzleFeedback = `${step.successMsg || 'Puzzle solved!'} ${step.replyMsg || ''}`.trim();
        playClubSound('win');
      } else {
        clubState.puzzleStepIdx += 1;
        clubState.puzzleFeedback = `${step.successMsg || 'Strong move!'} ${step.replyMsg || 'Find the next move.'}`.trim();
      }
      rerenderRoot();
      return;
    }

    playClubSound('wrong');
    clubState.puzzleSelected = null;
    clubState.puzzleFeedback = 'Not quite that move — check the threat or tap Hint.';
    rerenderRoot();
  };

  // Zero-Server Physical Room 4-Team Handlers (sessionStorage + memory only)
  window.allocateRandomPupilBadge = function () {
    const session = readPhysicalSession();
    const label = generateUniqueRandomBadge(session.issuedBadges);
    const teamId = pickBalancedTeam(session);
    session.issuedBadges = [...(session.issuedBadges || []), label];
    session.rosters = {
      ...session.rosters,
      [teamId]: [...(session.rosters?.[teamId] || []), label],
    };
    session.pupilBadge = { label, teamId, allocatedAt: Date.now() };
    writePhysicalSession(session);
    playClubSound('bounty');
    rerenderRoot();
  };

  window.clearCurrentPupilBadge = function () {
    const session = readPhysicalSession();
    session.pupilBadge = null;
    writePhysicalSession(session);
    rerenderRoot();
  };

  window.setPhysicalPlayerCount = function (rawVal) {
    const session = readPhysicalSession();
    const clamped = Math.max(4, Math.min(32, Math.round(Number(rawVal) || 16)));
    session.playerCount = clamped;
    writePhysicalSession(session);
  };

  window.dealPhysicalFourTeams = function () {
    const session = readPhysicalSession();
    const countEl = document.getElementById('phys-player-count');
    const count = Math.max(
      4,
      Math.min(32, Math.round(Number(countEl?.value || session.playerCount || 16))),
    );
    const rosters = { victory: [], warrior: [], dreadnought: [], invincible: [] };
    const issued = [];
    for (let i = 0; i < count; i++) {
      const teamId = HOUSE_IDS[i % HOUSE_IDS.length];
      const badge = generateUniqueRandomBadge(issued);
      issued.push(badge);
      rosters[teamId].push(badge);
    }
    session.playerCount = count;
    session.issuedBadges = issued;
    session.rosters = rosters;
    session.roundNumber = 1;
    session.pairings = buildPhysicalPairings(rosters, 1);
    writePhysicalSession(session);
    playClubSound('bounty');
    rerenderRoot();
    showChessToast(`Dealt ${count} badges across 4 teams onto ${session.pairings.length} boards.`, 'success');
  };

  window.advancePhysicalRound = function () {
    const session = readPhysicalSession();
    const hasRoster = HOUSE_IDS.some((id) => (session.rosters?.[id] || []).length > 0);
    if (!hasRoster) return;
    session.roundNumber = (session.roundNumber || 1) + 1;
    session.pairings = buildPhysicalPairings(session.rosters, session.roundNumber);
    writePhysicalSession(session);
    playClubSound('move');
    rerenderRoot();
  };

  window.adjustPhysicalTeamScore = function (teamId, delta) {
    if (!HOUSE_IDS.includes(teamId)) return;
    const session = readPhysicalSession();
    const cur = Number(session.scores?.[teamId] || 0);
    session.scores = {
      ...session.scores,
      [teamId]: Math.max(0, cur + Number(delta || 0)),
    };
    writePhysicalSession(session);
    playClubSound(delta > 0 ? 'bounty' : 'move');
    rerenderRoot();
  };

  window.spinPhysicalClubTwist = function () {
    const session = readPhysicalSession();
    const next = CLUB_TWISTS[Math.floor(Math.random() * CLUB_TWISTS.length)];
    session.activeTwist = next;
    writePhysicalSession(session);
    playClubSound('gong');
    rerenderRoot();
  };

  window.wipePhysicalChessSession = function () {
    wipePhysicalSessionStorage();
    playClubSound('move');
    rerenderRoot();
    showChessToast('Physical club session wiped — zero badges or scores retained.', 'info');
  };

  // Learn Tab Handlers
  window.setChessLearnSection = function (sec) {
    if (!['pieces', 'rules', 'history'].includes(sec)) return;
    clubState.learnSection = sec;
    rerenderRoot();
  };

  window.selectLearnChessPiece = function (pieceId) {
    clubState.selectedPieceId = pieceId;
    rerenderRoot();
  };
}

export function renderChessHubView(containerOrId) {
  if (typeof document === 'undefined') return;
  ensureHandlersRegistered();
  if (containerOrId) {
    const explicit =
      typeof containerOrId === 'string' ? document.getElementById(containerOrId) : containerOrId;
    if (!explicit) return;
    explicit.innerHTML = `<div id="chess-hub-root">${renderAllTabsHtml()}</div>`;
    return;
  }
  const existingRoot = document.getElementById('chess-hub-root');
  if (existingRoot) {
    existingRoot.innerHTML = renderAllTabsHtml();
    return;
  }
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;
  mainContent.innerHTML = `<div id="chess-hub-root">${renderAllTabsHtml()}</div>`;
}
