/**
 * The History Revision Hub Chess Club — 8 Touch-TV Mini-Challenges Arcade
 * + Shared Streak Combo Bonus & "NEW CLUB RECORD!" Confetti Celebration Banner
 */

import { HOUSES } from './chess_data.js';
import {
  STORM_TIER1_MATES,
  STORM_TIER2_TACTICS,
  BLUNDER_PUZZLES,
  MATE_IN_2_PUZZLES,
  SOLO_CHESS_LEVELS,
  PAWN_BREAKOUT_LEVELS,
  fenToBoard,
  cloneBoard,
  sideOfPiece,
  isKingInCheck,
  applySimpleMove,
  getLegalMovesSimple,
  isCheckmatePosition,
  getSoloChessLegalCaptures,
  hydrateSoloPieces,
  solveSoloChess,
  pickBreakoutBotMove,
  generateSniperPuzzle,
  getAttackingSquaresSources,
  generateKnightTourWave,
  generateMemoryBoard,
  rcToSq,
} from './chess_puzzle_bank.js';

const PIECE_UNICODE = {
  K: '♚',
  Q: '♛',
  R: '♜',
  B: '♝',
  N: '♞',
  P: '♟',
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
  '.': '',
};

function isWhiteCode(ch) {
  return ch >= 'A' && ch <= 'Z';
}

function emptyHouseRecordMap() {
  return { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 };
}

// ============================================================================
// 1. STATE FACTORY & BACKWARDS-COMPATIBLE HYDRATION
// ============================================================================
export function createDefaultMiniChallengesState() {
  return {
    house: 'victory',
    recordBanner: null, // { modeTitle, houseId, scoreText, isClubRecord, ts }
    highScores: {
      survival: emptyHouseRecordMap(),
      sniper_sq: emptyHouseRecordMap(),
      knight_sprint: emptyHouseRecordMap(),
      blunder: emptyHouseRecordMap(),
      solo_chess: emptyHouseRecordMap(),
      dodge_snipers: emptyHouseRecordMap(),
      memory_board: emptyHouseRecordMap(),
      pawn_breakout: emptyHouseRecordMap(),
    },

    // 1. Puzzle Survival (3 lives, untimed, Tier 1 -> Tier 4)
    survival: {
      running: false,
      score: 0,
      lives: 3,
      streak: 0,
      tier: 1,
      subStep: 0,
      deck: [],
      pos: 0,
      board: null,
      selected: null,
      lastOppMove: null,
      feedback: '',
    },

    // 2. Square Sniper (60s coordinate blitz)
    sniperSq: {
      running: false,
      timeLeft: 60,
      score: 0,
      streak: 0,
      hideCoords: true,
      orientation: 'w', // 'w' | 'b' | 'mix'
      currentFlip: 'w',
      targetR: 3,
      targetC: 4,
      targetLabel: 'e5',
      flashSq: null, // { r, c, ok }
      feedback: '',
    },

    // 3. Knight's Tour Sprint (90s wave target capture vs BFS Par)
    knightSprint: {
      running: false,
      timeLeft: 90,
      wave: 1,
      score: 0, // targets captured
      wavesCleared: 0,
      streak: 0,
      movesThisWave: 0,
      parMoves: 3,
      knightPos: [4, 3],
      targets: [[2, 4], [0, 5], [1, 3]],
      blocked: [],
      feedback: '',
    },

    // 4. Spot the Blunder (90s / 3 lives)
    blunder: {
      running: false,
      timeLeft: 90,
      score: 0,
      lives: 3,
      streak: 0,
      deck: [],
      pos: 0,
      board: null,
      selected: null,
      feedback: '',
    },

    // 5. Solo Chess ("Last Piece Standing")
    soloChess: {
      levelIdx: 0,
      pieces: hydrateSoloPieces(SOLO_CHESS_LEVELS[0].pieces),
      selectedIdx: null,
      history: [],
      hintMove: null,
      solvedIds: [],
      status: 'playing', // 'playing' | 'won' | 'stuck'
      feedback: '',
    },

    // 6. Dodge the Snipers (60s / 3 lives)
    dodgeSnipers: {
      running: false,
      timeLeft: 60,
      score: 0,
      lives: 3,
      streak: 0,
      board: null,
      kingPos: [4, 4],
      safeSquare: [3, 4],
      inCheck: false,
      attackerFlash: [], // [[r,c], ...]
      wrongFlash: null,
      feedback: '',
    },

    // 7. 5-Second Memory Board
    memoryBoard: {
      phase: 'idle', // 'idle' | 'memorize' | 'rebuild' | 'reveal'
      round: 1,
      totalScore: 0,
      memorizeTimeLeft: 5,
      targetBoard: null,
      targetPieces: [],
      pieceCounts: {},
      placedBoard: Array.from({ length: 8 }, () => Array(8).fill('.')),
      selectedPalettePiece: 'K',
      lastRoundPoints: 0,
      lastRoundSummary: '',
    },

    // 8. Pawn Breakout
    pawnBreakout: {
      levelIdx: 0,
      board: fenToBoard(PAWN_BREAKOUT_LEVELS[0].fen),
      selected: null,
      history: [],
      turn: 'w', // 'w' | 'b'
      botThinking: false,
      solvedIds: [],
      status: 'playing', // 'playing' | 'won' | 'lost'
      feedback: '',
    },
  };
}

export function ensureMiniState(cms) {
  const def = createDefaultMiniChallengesState();
  if (!cms.miniChallenges || typeof cms.miniChallenges !== 'object') {
    cms.miniChallenges = def;
    return cms.miniChallenges;
  }
  const mc = cms.miniChallenges;
  if (!mc.house) mc.house = def.house;
  if (!mc.highScores) mc.highScores = def.highScores;
  for (const k of Object.keys(def.highScores)) {
    if (!mc.highScores[k]) mc.highScores[k] = emptyHouseRecordMap();
  }
  for (const key of [
    'survival',
    'sniperSq',
    'knightSprint',
    'blunder',
    'soloChess',
    'dodgeSnipers',
    'memoryBoard',
    'pawnBreakout',
  ]) {
    if (!mc[key] || typeof mc[key] !== 'object') {
      mc[key] = def[key];
    } else {
      mc[key] = { ...def[key], ...mc[key] };
    }
  }
  return mc;
}

// ============================================================================
// 2. CONFETTI "NEW CLUB RECORD!" BANNER & STREAK HELPERS
// ============================================================================
export function renderClubRecordConfettiBanner(banner, dismissHandler = 'window.dismissMiniRecordBanner()') {
  if (!banner || !banner.modeTitle) return '';
  const house = HOUSES[banner.houseId] || HOUSES.victory;
  const confettiPieces = Array.from({ length: 24 }, (_, idx) => {
    const left = (idx * 4.2 + (idx % 3) * 2) % 98;
    const delay = ((idx % 7) * 0.14).toFixed(2);
    const colors = ['#fbbf24', '#ef4444', '#38bdf8', '#22c55e', '#a855f7', '#ffffff'];
    const c = colors[idx % colors.length];
    return `<span style="position:absolute; top:-10px; left:${left}%; width:9px; height:14px; background:${c}; border-radius:2px; opacity:0.92; animation: hhClubConfettiFall 2.1s ease-in infinite ${delay}s;"></span>`;
  }).join('');

  return `
    <style>
      @keyframes hhClubConfettiFall {
        0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
        100% { transform: translateY(115px) rotate(320deg); opacity: 0; }
      }
    </style>
    <div style="position: relative; overflow: hidden; background: linear-gradient(135deg, #78350f 0%, #b45309 45%, #f59e0b 100%); color: #ffffff; border: 3px solid #fef08a; border-radius: 14px; padding: 12px 18px; margin-bottom: 12px; box-shadow: 0 10px 26px rgba(245, 158, 11, 0.35); display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
      ${confettiPieces}
      <div style="position: relative; z-index: 2; display: flex; align-items: center; gap: 12px;">
        <span style="font-size: 2.1rem; line-height: 1;">🏆</span>
        <div>
          <div style="font-size: 0.74rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.08em; color: #fef08a;">
            ${banner.isClubRecord ? '👑 ALL-TIME CLUB RECORD SMASHED!!' : `🎉 NEW ${house.name.toUpperCase()} HOUSE RECORD!`}
          </div>
          <div style="font-size: 1.15rem; font-weight: 900; color: #ffffff;">
            ${house.name} set <span style="color: #fef08a;">${banner.scoreText}</span> in ${banner.modeTitle}!
          </div>
        </div>
      </div>
      <button type="button" onclick="${dismissHandler}" style="position: relative; z-index: 2; background: rgba(15, 23, 42, 0.75); color: #ffffff; border: 1.5px solid #fef08a; border-radius: 8px; padding: 6px 12px; font-weight: 800; font-size: 0.78rem; cursor: pointer;">
        ✕ Dismiss
      </button>
    </div>
  `;
}

export function evaluateHighScoreRecord(scoreMap, houseId, newScore, modeTitle, unitLabel) {
  if (!scoreMap || newScore <= 0) return null;
  const prevHouseBest = scoreMap[houseId] || 0;
  const prevClubBest = Math.max(0, ...Object.values(scoreMap).map((v) => Number(v) || 0));
  if (newScore > prevHouseBest) {
    scoreMap[houseId] = newScore;
    return {
      modeTitle,
      houseId,
      scoreText: `${newScore} ${unitLabel}`,
      isClubRecord: newScore > prevClubBest,
      ts: Date.now(),
    };
  }
  return null;
}

// ============================================================================
// 3. SHARED SIDEBAR & RULES STRIP HELPERS
// ============================================================================
function renderMiniRulesStrip(title, step1, step2, step3, accent = '#0284c7') {
  return `
    <div style="background: #ffffff; border: 2px solid ${accent}; border-radius: 12px; padding: 8px 14px; margin-bottom: 10px; box-shadow: 0 3px 10px rgba(15, 23, 42, 0.05);">
      <div style="font-size: 0.72rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.07em; color: ${accent}; margin-bottom: 4px;">
        📋 ${title} — 3 Simple Rules
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 8px;">
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 6px 9px; font-size: 0.8rem; color: #0f172a; font-weight: 700;">
          <span style="display:inline-flex; align-items:center; justify-content:center; width:20px; height:20px; border-radius:50%; background:${accent}; color:#fff; font-weight:900; font-size:0.74rem; margin-right:5px;">1</span>${step1}
        </div>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 6px 9px; font-size: 0.8rem; color: #0f172a; font-weight: 700;">
          <span style="display:inline-flex; align-items:center; justify-content:center; width:20px; height:20px; border-radius:50%; background:${accent}; color:#fff; font-weight:900; font-size:0.74rem; margin-right:5px;">2</span>${step2}
        </div>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 6px 9px; font-size: 0.8rem; color: #0f172a; font-weight: 700;">
          <span style="display:inline-flex; align-items:center; justify-content:center; width:20px; height:20px; border-radius:50%; background:${accent}; color:#fff; font-weight:900; font-size:0.74rem; margin-right:5px;">3</span>${step3}
        </div>
      </div>
    </div>
  `;
}

function renderHouseSelectorButtons(selectedHouse, disabled = false) {
  return `
    <div>
      <div style="font-size: 0.72rem; font-weight: 900; color: #67e8f9; margin-bottom: 6px;">1. SELECT HOUSE AT THE TV:</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
        ${Object.values(HOUSES)
          .map(
            (house) => `
          <button type="button" onclick="window.setMiniChallengeHouse('${house.id}')" ${disabled ? 'disabled' : ''} style="background: ${selectedHouse === house.id ? house.color : '#1e293b'}; color: #ffffff; border: 2px solid ${selectedHouse === house.id ? '#fde047' : '#334155'}; border-radius: 8px; padding: 8px 6px; font-weight: 900; font-size: 0.82rem; cursor: ${disabled ? 'not-allowed' : 'pointer'};">
            ${house.name}
          </button>
        `,
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderHouseRecordBoard(highScoreMap, unitLabel = 'pts') {
  return `
    <div style="background: rgba(255,255,255,0.05); border-radius: 10px; padding: 10px 12px;">
      <div style="font-size: 0.72rem; font-weight: 900; color: #fde68a; text-transform: uppercase; margin-bottom: 6px;">
        🏆 House Record Board:
      </div>
      ${Object.values(HOUSES)
        .map(
          (ho) => `
        <div style="display: flex; justify-content: space-between; font-size: 0.84rem; font-weight: 800; padding: 3px 0; border-bottom: 1px solid rgba(255,255,255,0.06);">
          <span>${ho.name}</span>
          <span style="color: #fbbf24;">${highScoreMap?.[ho.id] || 0} ${unitLabel}</span>
        </div>
      `,
        )
        .join('')}
    </div>
  `;
}

function renderPieceHtml(ch, sizeClamp = 'clamp(1.65rem, 4vh, 2.75rem)') {
  const glyph = PIECE_UNICODE[ch] || '';
  if (!glyph) return '';
  const pColor = isWhiteCode(ch) ? '#ffffff' : '#0f172a';
  const pStroke = isWhiteCode(ch)
    ? '-webkit-text-stroke: 1.8px #0f172a; paint-order: stroke fill; filter: drop-shadow(0 2px 2px rgba(0,0,0,0.45));'
    : '-webkit-text-stroke: 1.2px rgba(255,255,255,0.88); paint-order: stroke fill; filter: drop-shadow(0 2px 2px rgba(0,0,0,0.3));';
  return `<span style="font-size: ${sizeClamp}; font-family: 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', serif; color: ${pColor}; ${pStroke} line-height: 1;">${glyph}</span>`;
}

// ============================================================================
// 4. EIGHT MINI-CHALLENGE RENDERERS
// ============================================================================

// --- MINI 1: PUZZLE SURVIVAL (NO CLOCK, 3 LIVES, PROGRESSIVE TIER 1 -> 4) ---
export function renderPuzzleSurvivalMode(cms) {
  const mc = ensureMiniState(cms);
  const s = mc.survival;
  const h = HOUSES[mc.house] || HOUSES.victory;
  const curPuzzle = s.deck?.[s.pos] || STORM_TIER1_MATES[0];
  const board = s.board || curPuzzle.board;

  const tierLabels = {
    1: 'Tier 1: Rookie Mates',
    2: 'Tier 2: Club Tactics',
    3: 'Tier 3: Blunder Hunt',
    4: 'Tier 4: Grandmaster Mate-in-2',
  };

  let squaresHtml = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isLight = (r + c) % 2 === 0;
      const ch = board[r][c];
      const isSel = s.selected && s.selected[0] === r && s.selected[1] === c;
      const isOppFrom = s.lastOppMove && s.lastOppMove.from[0] === r && s.lastOppMove.from[1] === c;
      const isOppTo = s.lastOppMove && s.lastOppMove.to[0] === r && s.lastOppMove.to[1] === c;
      const bg = isSel
        ? '#38bdf8'
        : isOppFrom || isOppTo
          ? '#fde047'
          : isLight
            ? '#eadbc2'
            : '#8b5e3c';
      squaresHtml += `
        <div onclick="window.handleSurvivalSquareTap(${r}, ${c})"
             style="background: ${bg}; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; cursor: pointer; user-select: none;">
          ${renderPieceHtml(ch)}
        </div>
      `;
    }
  }

  return `
    ${renderClubRecordConfettiBanner(mc.recordBanner)}
    ${renderMiniRulesStrip(
      'How to Play Puzzle Survival',
      'No clock! Take your time and solve as many puzzles in a row as possible.',
      'Difficulty ramps automatically: Tier 1 Mates → Tier 2 Tactics → Tier 3 Blunders → Tier 4 Mate-in-2s!',
      '3 Strikes = Run Over! Every 3 puzzles solved banks +1 House Point!',
      '#dc2626',
    )}
    <div style="display: grid; grid-template-columns: minmax(235px, 295px) minmax(280px, min(520px, calc(100vh - 235px))); gap: 18px; justify-content: center; align-items: start;">
      <div style="background: #0f172a; color: #ffffff; border-radius: 16px; padding: 16px; border: 2px solid #ef4444; display: flex; flex-direction: column; gap: 11px;">
        ${renderHouseSelectorButtons(mc.house, s.running)}
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; text-align: center;">
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 10px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">SOLVED</div>
            <div style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #fbbf24;">💀 ${s.score}</div>
          </div>
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 10px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">STREAK</div>
            <div style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #fb923c;">🔥 ${s.streak}</div>
          </div>
        </div>
        <div style="background: #1e293b; border-radius: 8px; padding: 8px; text-align: center; font-size: 0.82rem; font-weight: 900; color: #fca5a5;">
          ${tierLabels[curPuzzle.tier || s.tier] || 'Survival Ramp'}
        </div>
        <div style="background: #1e293b; border-radius: 8px; padding: 8px; text-align: center; font-size: 1.2rem;">
          Lives: ${'❤️'.repeat(Math.max(0, s.lives))}${'🖤'.repeat(Math.max(0, 3 - s.lives))}
        </div>
        <button type="button" onclick="window.startSurvivalRun()" style="background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%); color: #ffffff; border: 2px solid #fecaca; border-radius: 10px; padding: 12px; font-size: 1rem; font-weight: 900; cursor: pointer;">
          ${s.running ? '🔄 Restart Survival' : `💀 START SURVIVAL (${h.name})!`}
        </button>
        ${renderHouseRecordBoard(mc.highScores.survival, 'solved')}
      </div>
      <div>
        <div style="background: ${s.running ? '#b91c1c' : '#334155'}; color: #ffffff; border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; font-weight: 900; font-size: 0.96rem; text-align: center;">
          ${
            s.running
              ? s.subStep === 1
                ? '🔥 Move 2 of 2! Deliver Checkmate NOW!'
                : `🎯 ${curPuzzle.prompt}`
              : s.feedback || 'Tap "💀 START SURVIVAL" on the left to test how deep you can go!'
          }
        </div>
        <div style="width: 100%; aspect-ratio: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 5px solid #0f172a; border-radius: 10px; overflow: hidden; opacity: ${s.running ? '1' : '0.65'}; pointer-events: ${s.running ? 'auto' : 'none'};">
          ${squaresHtml}
        </div>
      </div>
    </div>
  `;
}

// --- MINI 2: SQUARE SNIPER (60S BOARD VISION BLITZ) ---
export function renderSquareSniperMode(cms) {
  const mc = ensureMiniState(cms);
  const sq = mc.sniperSq;
  const h = HOUSES[mc.house] || HOUSES.victory;
  const flipped = sq.currentFlip === 'b';

  let squaresHtml = '';
  for (let dr = 0; dr < 8; dr++) {
    for (let dc = 0; dc < 8; dc++) {
      const r = flipped ? 7 - dr : dr;
      const c = flipped ? 7 - dc : dc;
      const isLight = (r + c) % 2 === 0;
      const isFlash = sq.flashSq && sq.flashSq.r === r && sq.flashSq.c === c;
      const bg = isFlash
        ? sq.flashSq.ok
          ? '#22c55e'
          : '#ef4444'
        : isLight
          ? '#eadbc2'
          : '#8b5e3c';
      const coordColor = isLight ? '#7c5333' : '#f5ebd9';
      const showFile = !sq.hideCoords && dr === 7;
      const showRank = !sq.hideCoords && dc === 0;
      const fileLbl = String.fromCharCode(97 + c);
      const rankLbl = String(8 - r);

      squaresHtml += `
        <div onclick="window.handleSquareSniperTap(${r}, ${c})"
             style="position: relative; background: ${bg}; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; cursor: pointer; user-select: none; transition: background 0.12s ease;">
          ${showRank ? `<span style="position:absolute; top:2px; left:4px; font-size:0.7rem; font-weight:900; color:${coordColor};">${rankLbl}</span>` : ''}
          ${showFile ? `<span style="position:absolute; bottom:2px; right:4px; font-size:0.7rem; font-weight:900; color:${coordColor};">${fileLbl}</span>` : ''}
        </div>
      `;
    }
  }

  return `
    ${renderClubRecordConfettiBanner(mc.recordBanner)}
    ${renderMiniRulesStrip(
      'How to Play Square Sniper',
      'Pick your House, choose Coordinates On/Off & Board Side, then tap START!',
      'A coordinate flashes huge above the board (like "f6") — tap that exact square as fast as you can!',
      '10 in a row adds +3 bonus seconds! Every 5 squares = +1 House Point!',
      '#0284c7',
    )}
    <div style="display: grid; grid-template-columns: minmax(235px, 295px) minmax(280px, min(520px, calc(100vh - 235px))); gap: 18px; justify-content: center; align-items: start;">
      <div style="background: #0f172a; color: #ffffff; border-radius: 16px; padding: 16px; border: 2px solid #38bdf8; display: flex; flex-direction: column; gap: 10px;">
        ${renderHouseSelectorButtons(mc.house, sq.running)}
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; text-align: center;">
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 9px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">CLOCK</div>
            <div id="mini-sniper-clock" style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #4ade80;">0:${String(sq.timeLeft).padStart(2, '0')}</div>
          </div>
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 9px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">HITS</div>
            <div style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #fbbf24;">🎯 ${sq.score}</div>
          </div>
        </div>
        <div style="background: #1e293b; border-radius: 8px; padding: 7px 10px; display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 900;">
          <span>Streak: <strong style="color:#fb923c;">🔥 x${sq.streak}</strong></span>
          <span style="color:#94a3b8;">${flipped ? 'Black View' : 'White View'}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
          <button type="button" onclick="window.toggleSniperCoords()" ${sq.running ? 'disabled' : ''} style="background: #1e293b; color: #e2e8f0; border: 1.5px solid #475569; border-radius: 8px; padding: 7px; font-size: 0.76rem; font-weight: 800; cursor: pointer;">
            ${sq.hideCoords ? '🙈 Coords: HIDDEN' : '👁️ Coords: SHOWN'}
          </button>
          <button type="button" onclick="window.cycleSniperOrientation()" ${sq.running ? 'disabled' : ''} style="background: #1e293b; color: #e2e8f0; border: 1.5px solid #475569; border-radius: 8px; padding: 7px; font-size: 0.76rem; font-weight: 800; cursor: pointer;">
            🔄 Side: ${sq.orientation === 'w' ? 'White' : sq.orientation === 'b' ? 'Black' : 'Mixed'}
          </button>
        </div>
        <button type="button" onclick="window.startSquareSniperRun()" style="background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%); color: #ffffff; border: 2px solid #bae6fd; border-radius: 10px; padding: 12px; font-size: 1rem; font-weight: 900; cursor: pointer;">
          ${sq.running ? '🔄 Restart 60s Blitz' : `🎯 START 60s SNIPER (${h.name})!`}
        </button>
        ${renderHouseRecordBoard(mc.highScores.sniper_sq, 'hits')}
      </div>
      <div>
        <div style="background: ${sq.running ? '#0369a1' : '#334155'}; color: #ffffff; border-radius: 12px; padding: 10px 14px; margin-bottom: 8px; font-weight: 900; text-align: center;">
          ${
            sq.running
              ? `<span style="font-size: 1rem;">TAP SQUARE: </span><span style="font-size: 1.9rem; color: #fde047; letter-spacing: 0.06em; vertical-align: middle;">${sq.targetLabel}</span>`
              : sq.feedback || 'Tap "🎯 START 60s SNIPER" to test your board vision!'
          }
        </div>
        <div style="width: 100%; aspect-ratio: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 5px solid #0f172a; border-radius: 10px; overflow: hidden; opacity: ${sq.running ? '1' : '0.65'}; pointer-events: ${sq.running ? 'auto' : 'none'};">
          ${squaresHtml}
        </div>
      </div>
    </div>
  `;
}

// --- MINI 3: KNIGHT'S TOUR SPRINT (90S WAVE CAPTURE VS BFS PAR) ---
export function renderKnightSprintMode(cms) {
  const mc = ensureMiniState(cms);
  const ks = mc.knightSprint;
  const h = HOUSES[mc.house] || HOUSES.victory;
  const [kr, kc] = ks.knightPos;
  const targetSet = new Set((ks.targets || []).map(([r, c]) => `${r},${c}`));
  const blockedSet = new Set((ks.blocked || []).map(([r, c]) => `${r},${c}`));

  let squaresHtml = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isLight = (r + c) % 2 === 0;
      const isKnight = r === kr && c === kc;
      const isTarget = targetSet.has(`${r},${c}`);
      const isBlocked = blockedSet.has(`${r},${c}`);
      const dr = Math.abs(r - kr);
      const dc = Math.abs(c - kc);
      const isLegalJump = !isBlocked && ((dr === 2 && dc === 1) || (dr === 1 && dc === 2));

      const bg = isKnight
        ? '#38bdf8'
        : isBlocked
          ? '#7f1d1d'
          : isTarget
            ? '#fef08a'
            : isLight
              ? '#eadbc2'
              : '#8b5e3c';

      let inner = '';
      if (isKnight) {
        inner = renderPieceHtml('N');
      } else if (isBlocked) {
        inner = `<span style="font-size: 1.5rem;">🚫</span>`;
      } else if (isTarget) {
        inner = `<span style="font-size: 1.75rem; filter: drop-shadow(0 2px 3px rgba(0,0,0,0.35));">⭐</span>`;
      } else if (isLegalJump && ks.running) {
        inner = `<span style="width: 16px; height: 16px; border-radius: 50%; background: rgba(16, 185, 129, 0.72); border: 2px solid #ffffff;"></span>`;
      }

      squaresHtml += `
        <div onclick="window.handleKnightSprintTap(${r}, ${c})"
             style="background: ${bg}; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; cursor: ${isLegalJump ? 'pointer' : 'default'}; user-select: none; box-shadow: ${isLegalJump && ks.running ? 'inset 0 0 0 3px rgba(16, 185, 129, 0.75)' : 'none'};">
          ${inner}
        </div>
      `;
    }
  }

  const m = Math.floor(ks.timeLeft / 60);
  const s = ks.timeLeft % 60;

  return `
    ${renderClubRecordConfettiBanner(mc.recordBanner)}
    ${renderMiniRulesStrip(
      "How to Play Knight's Tour Sprint",
      'Tap any green dot in an L-shape to hop your Knight onto every gold ⭐ Star!',
      'Watch out for red 🚫 Trap squares on Wave 3+ — you cannot land on them!',
      'Clear a wave in PAR moves or fewer for +5 bonus seconds! Every 4 Stars = +1 House Point!',
      '#059669',
    )}
    <div style="display: grid; grid-template-columns: minmax(235px, 295px) minmax(280px, min(520px, calc(100vh - 235px))); gap: 18px; justify-content: center; align-items: start;">
      <div style="background: #0f172a; color: #ffffff; border-radius: 16px; padding: 16px; border: 2px solid #10b981; display: flex; flex-direction: column; gap: 10px;">
        ${renderHouseSelectorButtons(mc.house, ks.running)}
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; text-align: center;">
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 9px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">CLOCK</div>
            <div id="mini-knight-clock" style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #4ade80;">${m}:${String(s).padStart(2, '0')}</div>
          </div>
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 9px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">STARS</div>
            <div style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #fbbf24;">⭐ ${ks.score}</div>
          </div>
        </div>
        <div style="background: #1e293b; border-radius: 8px; padding: 8px 10px; display: flex; justify-content: space-between; font-size: 0.84rem; font-weight: 900;">
          <span>Wave <strong style="color:#34d399;">#${ks.wave}</strong></span>
          <span>Moves: <strong>${ks.movesThisWave}</strong> / Par <strong>${ks.parMoves}</strong></span>
        </div>
        <button type="button" onclick="window.startKnightSprintRun()" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; border: 2px solid #a7f3d0; border-radius: 10px; padding: 12px; font-size: 1rem; font-weight: 900; cursor: pointer;">
          ${ks.running ? '🔄 Restart 90s Sprint' : `🐴 START 90s SPRINT (${h.name})!`}
        </button>
        ${renderHouseRecordBoard(mc.highScores.knight_sprint, 'stars')}
      </div>
      <div>
        <div style="background: ${ks.running ? '#059669' : '#334155'}; color: #ffffff; border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; font-weight: 900; font-size: 0.96rem; text-align: center;">
          ${
            ks.running
              ? `🐴 Wave ${ks.wave}: Capture ${ks.targets.length} more ⭐ Star(s)! (Par ${ks.parMoves} moves)`
              : ks.feedback || 'Tap "🐴 START 90s SPRINT" to race the Knight around the board!'
          }
        </div>
        <div style="width: 100%; aspect-ratio: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 5px solid #0f172a; border-radius: 10px; overflow: hidden; opacity: ${ks.running ? '1' : '0.65'}; pointer-events: ${ks.running ? 'auto' : 'none'};">
          ${squaresHtml}
        </div>
      </div>
    </div>
  `;
}

// --- MINI 4: SPOT THE BLUNDER (90S / 3 LIVES) ---
export function renderSpotBlunderMode(cms) {
  const mc = ensureMiniState(cms);
  const bl = mc.blunder;
  const h = HOUSES[mc.house] || HOUSES.victory;
  const cur = bl.deck?.[bl.pos] || BLUNDER_PUZZLES[0];
  const board = bl.board || cur.board;

  let squaresHtml = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isLight = (r + c) % 2 === 0;
      const ch = board[r][c];
      const isSel = bl.selected && bl.selected[0] === r && bl.selected[1] === c;
      const isBlunderFrom = cur.blunderFrom && cur.blunderFrom[0] === r && cur.blunderFrom[1] === c;
      const isBlunderTo = cur.blunderTo && cur.blunderTo[0] === r && cur.blunderTo[1] === c;

      const bg = isSel
        ? '#38bdf8'
        : isBlunderTo
          ? '#fca5a5'
          : isBlunderFrom
            ? '#fecaca'
            : isLight
              ? '#eadbc2'
              : '#8b5e3c';

      squaresHtml += `
        <div onclick="window.handleBlunderSquareTap(${r}, ${c})"
             style="position: relative; background: ${bg}; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; cursor: pointer; user-select: none; box-shadow: ${isBlunderTo ? 'inset 0 0 0 3px #dc2626' : 'none'};">
          ${isBlunderTo ? '<span style="position:absolute; top:2px; right:3px; font-size:0.75rem; font-weight:900; color:#b91c1c;">??</span>' : ''}
          ${renderPieceHtml(ch)}
        </div>
      `;
    }
  }

  const m = Math.floor(bl.timeLeft / 60);
  const s = bl.timeLeft % 60;

  return `
    ${renderClubRecordConfettiBanner(mc.recordBanner)}
    ${renderMiniRulesStrip(
      'How to Play Spot the Blunder',
      'Your opponent just made a terrible ?? blunder (highlighted in RED)!',
      'Play the exact winning punishment move before the 90-second timer runs out!',
      '10-Streak = +5 bonus seconds! Every 3 blunders punished = +1 House Point!',
      '#e11d48',
    )}
    <div style="display: grid; grid-template-columns: minmax(235px, 295px) minmax(280px, min(520px, calc(100vh - 235px))); gap: 18px; justify-content: center; align-items: start;">
      <div style="background: #0f172a; color: #ffffff; border-radius: 16px; padding: 16px; border: 2px solid #f43f5e; display: flex; flex-direction: column; gap: 10px;">
        ${renderHouseSelectorButtons(mc.house, bl.running)}
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; text-align: center;">
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 9px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">CLOCK</div>
            <div id="mini-blunder-clock" style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #4ade80;">${m}:${String(s).padStart(2, '0')}</div>
          </div>
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 9px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">PUNISHED</div>
            <div style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #fbbf24;">🚨 ${bl.score}</div>
          </div>
        </div>
        <div style="background: #1e293b; border-radius: 8px; padding: 8px; text-align: center; font-size: 1.15rem;">
          Lives: ${'❤️'.repeat(Math.max(0, bl.lives))}${'🖤'.repeat(Math.max(0, 3 - bl.lives))} &nbsp;|&nbsp; 🔥 x${bl.streak}
        </div>
        <button type="button" onclick="window.startBlunderRun()" style="background: linear-gradient(135deg, #e11d48 0%, #be123c 100%); color: #ffffff; border: 2px solid #fecdd3; border-radius: 10px; padding: 12px; font-size: 1rem; font-weight: 900; cursor: pointer;">
          ${bl.running ? '🔄 Restart 90s Hunt' : `🚨 START BLUNDER HUNT (${h.name})!`}
        </button>
        ${renderHouseRecordBoard(mc.highScores.blunder, 'punished')}
      </div>
      <div>
        <div style="background: ${bl.running ? '#be123c' : '#334155'}; color: #ffffff; border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; font-weight: 900; font-size: 0.94rem; text-align: center;">
          ${bl.running ? `🚨 ${cur.blunderText || cur.prompt}` : bl.feedback || 'Tap "🚨 START BLUNDER HUNT" to punish terrible moves!'}
        </div>
        <div style="width: 100%; aspect-ratio: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 5px solid #0f172a; border-radius: 10px; overflow: hidden; opacity: ${bl.running ? '1' : '0.65'}; pointer-events: ${bl.running ? 'auto' : 'none'};">
          ${squaresHtml}
        </div>
      </div>
    </div>
  `;
}

// --- MINI 5: SOLO CHESS ("LAST PIECE STANDING") ---
export function renderSoloChessMode(cms) {
  const mc = ensureMiniState(cms);
  const sc = mc.soloChess;
  const lvl = SOLO_CHESS_LEVELS[sc.levelIdx] || SOLO_CHESS_LEVELS[0];
  const h = HOUSES[mc.house] || HOUSES.victory;

  const occMap = new Map();
  sc.pieces.forEach((p, idx) => occMap.set(`${p.r},${p.c}`, { ...p, idx }));
  const legalCaptureIndices =
    sc.selectedIdx !== null && sc.status === 'playing'
      ? new Set(getSoloChessLegalCaptures(sc.pieces, sc.selectedIdx))
      : new Set();

  let squaresHtml = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isLight = (r + c) % 2 === 0;
      const entry = occMap.get(`${r},${c}`);
      const isSel = entry && entry.idx === sc.selectedIdx;
      const isTarget = entry && legalCaptureIndices.has(entry.idx);
      const isHintFrom = sc.hintMove && sc.hintMove.fromR === r && sc.hintMove.fromC === c;
      const isHintTo = sc.hintMove && sc.hintMove.toR === r && sc.hintMove.toC === c;

      const bg = isSel
        ? '#38bdf8'
        : isTarget
          ? '#86efac'
          : isHintFrom || isHintTo
            ? '#fde047'
            : isLight
              ? '#eadbc2'
              : '#8b5e3c';

      let inner = '';
      if (entry) {
        const exhausted = entry.movesLeft <= 0;
        const pipColor = entry.movesLeft === 2 ? '#16a34a' : entry.movesLeft === 1 ? '#d97706' : '#dc2626';
        inner = `
          <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; opacity: ${exhausted ? '0.65' : '1'};">
            ${renderPieceHtml(entry.type)}
            <span style="position: absolute; bottom: 2px; right: 3px; width: 17px; height: 17px; border-radius: 50%; background: ${pipColor}; color: #ffffff; font-size: 0.68rem; font-weight: 900; display: flex; align-items: center; justify-content: center; border: 1.5px solid #ffffff;">
              ${entry.movesLeft}
            </span>
          </div>
        `;
      }

      squaresHtml += `
        <div onclick="window.handleSoloChessTap(${r}, ${c})"
             style="background: ${bg}; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; cursor: pointer; user-select: none; box-shadow: ${isTarget ? 'inset 0 0 0 3px #16a34a' : 'none'};">
          ${inner}
        </div>
      `;
    }
  }

  return `
    ${renderClubRecordConfettiBanner(mc.recordBanner)}
    ${renderMiniRulesStrip(
      'How to Play Solo Chess (Last Piece Standing)',
      'Every move MUST capture another piece — keep capturing until ONLY 1 piece remains!',
      'The green/amber corner badge shows how many moves each piece has left (max 2 moves per piece!).',
      'If a King (♔) is on the board, it CANNOT be captured — it must be the Last Piece Standing!',
      '#7c3aed',
    )}
    <div style="display: grid; grid-template-columns: minmax(245px, 310px) minmax(280px, min(520px, calc(100vh - 235px))); gap: 18px; justify-content: center; align-items: start;">
      <div style="background: #0f172a; color: #ffffff; border-radius: 16px; padding: 16px; border: 2px solid #a855f7; display: flex; flex-direction: column; gap: 10px;">
        ${renderHouseSelectorButtons(mc.house, false)}
        <div style="display: flex; justify-content: space-between; align-items: center; background: #1e293b; border-radius: 10px; padding: 9px 12px;">
          <div>
            <div style="font-size: 0.68rem; color: #c4b5fd; font-weight: 800;">PUZZLE #${lvl.level} / 20</div>
            <div style="font-size: 0.92rem; font-weight: 900;">${lvl.title}</div>
          </div>
          <span style="background: #581c87; color: #f3e8ff; padding: 3px 8px; border-radius: 12px; font-size: 0.72rem; font-weight: 800;">${lvl.difficulty}</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px;">
          ${SOLO_CHESS_LEVELS.map((lv, idx) => {
            const done = (sc.solvedIds || []).includes(lv.id);
            const active = idx === sc.levelIdx;
            return `
              <button type="button" onclick="window.selectSoloChessLevel(${idx})"
                      style="padding: 5px 2px; border-radius: 6px; font-size: 0.74rem; font-weight: 900; cursor: pointer; background: ${active ? '#9333ea' : done ? '#166534' : '#1e293b'}; color: #ffffff; border: 1.5px solid ${active ? '#fde047' : '#334155'};">
                ${lv.level}${done ? '✓' : ''}
              </button>
            `;
          }).join('')}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px;">
          <button type="button" onclick="window.undoSoloChessMove()" ${sc.history.length === 0 ? 'disabled' : ''} style="background: #334155; color: #ffffff; border: none; border-radius: 8px; padding: 9px 4px; font-weight: 800; font-size: 0.78rem; cursor: pointer;">↩️ Undo</button>
          <button type="button" onclick="window.resetSoloChessLevel()" style="background: #475569; color: #ffffff; border: none; border-radius: 8px; padding: 9px 4px; font-weight: 800; font-size: 0.78rem; cursor: pointer;">🔄 Reset</button>
          <button type="button" onclick="window.hintSoloChess()" style="background: #d97706; color: #ffffff; border: none; border-radius: 8px; padding: 9px 4px; font-weight: 800; font-size: 0.78rem; cursor: pointer;">💡 Hint</button>
        </div>
        <div style="font-size: 0.78rem; color: #cbd5e1; text-align: center;">
          Cleared this session: <strong style="color:#fbbf24;">${(sc.solvedIds || []).length} / 20</strong> (+1 House Pt per 2 cleared!)
        </div>
        ${renderHouseRecordBoard(mc.highScores.solo_chess, 'cleared')}
      </div>
      <div>
        <div style="background: ${sc.status === 'won' ? '#15803d' : sc.status === 'stuck' ? '#b91c1c' : '#6b21a8'}; color: #ffffff; border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; font-weight: 900; font-size: 0.94rem; text-align: center; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
          <span>${sc.feedback || `🧩 ${sc.pieces.length} pieces left — capture down to 1!`}</span>
          ${sc.status === 'won' && sc.levelIdx < SOLO_CHESS_LEVELS.length - 1 ? `<button type="button" onclick="window.selectSoloChessLevel(${sc.levelIdx + 1})" style="background:#fde047; color:#0f172a; border:none; border-radius:7px; padding:6px 12px; font-weight:900; cursor:pointer;">Next Level ➡</button>` : ''}
        </div>
        <div style="width: 100%; aspect-ratio: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 5px solid #0f172a; border-radius: 10px; overflow: hidden;">
          ${squaresHtml}
        </div>
      </div>
    </div>
  `;
}

// --- MINI 6: DODGE THE SNIPERS (60S / 3 LIVES) ---
export function renderDodgeSnipersMode(cms) {
  const mc = ensureMiniState(cms);
  const ds = mc.dodgeSnipers;
  const h = HOUSES[mc.house] || HOUSES.victory;
  const board = ds.board || fenToBoard('4k3/8/8/3r4/2b1K3/8/8/5r2');
  const [kr, kc] = ds.kingPos || [4, 4];
  const atkSet = new Set((ds.attackerFlash || []).map(([r, c]) => `${r},${c}`));

  let squaresHtml = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isLight = (r + c) % 2 === 0;
      const ch = board[r][c];
      const isKing = r === kr && c === kc;
      const isAtk = atkSet.has(`${r},${c}`);
      const isWrong = ds.wrongFlash && ds.wrongFlash[0] === r && ds.wrongFlash[1] === c;
      const isAdjKing = Math.max(Math.abs(r - kr), Math.abs(c - kc)) === 1;

      const bg = isAtk
        ? '#ef4444'
        : isWrong
          ? '#fca5a5'
          : isKing
            ? ds.inCheck
              ? '#f87171'
              : '#38bdf8'
            : isLight
              ? '#eadbc2'
              : '#8b5e3c';

      squaresHtml += `
        <div onclick="window.handleDodgeSniperTap(${r}, ${c})"
             style="background: ${bg}; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; cursor: ${isAdjKing ? 'pointer' : 'default'}; user-select: none; box-shadow: ${isAdjKing && ds.running ? 'inset 0 0 0 2px rgba(255,255,255,0.45)' : 'none'};">
          ${renderPieceHtml(ch)}
        </div>
      `;
    }
  }

  return `
    ${renderClubRecordConfettiBanner(mc.recordBanner)}
    ${renderMiniRulesStrip(
      'How to Play Dodge the Snipers',
      'Your White King (♔) is surrounded by enemy Rooks, Bishops, Knights & Queens!',
      'Out of all squares around your King, ONLY ONE SQUARE IS SAFE — tap it fast!',
      'Survive 60 seconds with 3 Lives! Every 4 dodges = +1 House Point!',
      '#ea580c',
    )}
    <div style="display: grid; grid-template-columns: minmax(235px, 295px) minmax(280px, min(520px, calc(100vh - 235px))); gap: 18px; justify-content: center; align-items: start;">
      <div style="background: #0f172a; color: #ffffff; border-radius: 16px; padding: 16px; border: 2px solid #fb923c; display: flex; flex-direction: column; gap: 10px;">
        ${renderHouseSelectorButtons(mc.house, ds.running)}
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; text-align: center;">
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 9px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">CLOCK</div>
            <div id="mini-dodge-clock" style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #4ade80;">0:${String(ds.timeLeft).padStart(2, '0')}</div>
          </div>
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 9px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">DODGED</div>
            <div style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #fbbf24;">🛡️ ${ds.score}</div>
          </div>
        </div>
        <div style="background: #1e293b; border-radius: 8px; padding: 8px; text-align: center; font-size: 1.15rem;">
          Lives: ${'❤️'.repeat(Math.max(0, ds.lives))}${'🖤'.repeat(Math.max(0, 3 - ds.lives))} &nbsp;|&nbsp; 🔥 x${ds.streak}
        </div>
        <button type="button" onclick="window.startDodgeSnipersRun()" style="background: linear-gradient(135deg, #f97316 0%, #c2410c 100%); color: #ffffff; border: 2px solid #fed7aa; border-radius: 10px; padding: 12px; font-size: 1rem; font-weight: 900; cursor: pointer;">
          ${ds.running ? '🔄 Restart 60s Dodge' : `🛡️ START 60s DODGE (${h.name})!`}
        </button>
        ${renderHouseRecordBoard(mc.highScores.dodge_snipers, 'dodges')}
      </div>
      <div>
        <div style="background: ${ds.running ? '#c2410c' : '#334155'}; color: #ffffff; border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; font-weight: 900; font-size: 0.95rem; text-align: center;">
          ${ds.running ? `🛡️ Tap the ONLY SAFE SQUARE next to your White King!` : ds.feedback || 'Tap "🛡️ START 60s DODGE" to spot hidden crossfire!'}
        </div>
        <div style="width: 100%; aspect-ratio: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 5px solid #0f172a; border-radius: 10px; overflow: hidden; opacity: ${ds.running ? '1' : '0.65'}; pointer-events: ${ds.running ? 'auto' : 'none'};">
          ${squaresHtml}
        </div>
      </div>
    </div>
  `;
}

// --- MINI 7: 5-SECOND MEMORY BOARD ---
export function renderMemoryBoardMode(cms) {
  const mc = ensureMiniState(cms);
  const mb = mc.memoryBoard;
  const h = HOUSES[mc.house] || HOUSES.victory;

  const placedCounts = {};
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const ch = mb.placedBoard[r][c];
      if (ch !== '.') placedCounts[ch] = (placedCounts[ch] || 0) + 1;
    }
  }

  const displayBoard =
    mb.phase === 'memorize'
      ? mb.targetBoard || mb.placedBoard
      : mb.placedBoard;

  let squaresHtml = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isLight = (r + c) % 2 === 0;
      const ch = displayBoard[r][c];
      const targetCh = mb.targetBoard ? mb.targetBoard[r][c] : '.';

      let bg = isLight ? '#eadbc2' : '#8b5e3c';
      let extraOverlay = '';
      if (mb.phase === 'reveal') {
        if (targetCh !== '.' && ch === targetCh) bg = '#86efac'; // exact match
        else if (ch !== '.' && ch !== targetCh) bg = '#fca5a5'; // wrong placement
        else if (targetCh !== '.' && ch === '.') {
          bg = '#fde047';
          extraOverlay = `<span style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; opacity:0.55;">${renderPieceHtml(targetCh)}</span>`;
        }
      }

      squaresHtml += `
        <div onclick="window.handleMemorySquareTap(${r}, ${c})"
             style="position: relative; background: ${bg}; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; cursor: ${mb.phase === 'rebuild' ? 'pointer' : 'default'}; user-select: none;">
          ${extraOverlay}
          ${renderPieceHtml(ch)}
        </div>
      `;
    }
  }

  const paletteKeys = Object.keys(mb.pieceCounts || {});

  return `
    ${renderClubRecordConfettiBanner(mc.recordBanner)}
    ${renderMiniRulesStrip(
      'How to Play 5-Second Memory Board',
      'Stare at the chessboard for 5 seconds — memorise where every piece stands!',
      'When the board clears, select pieces from the tray and tap squares to rebuild it!',
      'Tap "✅ CHECK BOARD" to score! +1 Point per exact square, +2 Perfect Round Bonus!',
      '#4f46e5',
    )}
    <div style="display: grid; grid-template-columns: minmax(245px, 310px) minmax(280px, min(520px, calc(100vh - 235px))); gap: 18px; justify-content: center; align-items: start;">
      <div style="background: #0f172a; color: #ffffff; border-radius: 16px; padding: 16px; border: 2px solid #818cf8; display: flex; flex-direction: column; gap: 10px;">
        ${renderHouseSelectorButtons(mc.house, mb.phase === 'memorize' || mb.phase === 'rebuild')}
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; text-align: center;">
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 9px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">ROUND</div>
            <div style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #a5b4fc;">#${mb.round}</div>
          </div>
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 9px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">SCORE</div>
            <div style="font-family: monospace; font-size: 1.9rem; font-weight: 900; color: #fbbf24;">🧠 ${mb.totalScore}</div>
          </div>
        </div>

        ${
          mb.phase === 'rebuild'
            ? `
          <div style="background: #1e293b; border-radius: 10px; padding: 10px;">
            <div style="font-size: 0.72rem; font-weight: 900; color: #c7d2fe; margin-bottom: 6px;">PIECE TRAY (TAP PIECE, THEN SQUARE):</div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
              ${paletteKeys
                .map((p) => {
                  const needed = mb.pieceCounts[p] || 0;
                  const used = placedCounts[p] || 0;
                  const rem = Math.max(0, needed - used);
                  const active = mb.selectedPalettePiece === p;
                  return `
                  <button type="button" onclick="window.selectMemoryPalettePiece('${p}')"
                          style="background: ${active ? '#4f46e5' : '#0f172a'}; border: 2px solid ${active ? '#fde047' : '#475569'}; border-radius: 8px; padding: 5px 9px; display: inline-flex; align-items: center; gap: 4px; cursor: pointer; opacity: ${rem === 0 && !active ? '0.45' : '1'};">
                    ${renderPieceHtml(p, '1.3rem')}
                    <span style="color:#ffffff; font-weight:900; font-size:0.78rem;">×${rem}</span>
                  </button>
                `;
                })
                .join('')}
            </div>
            <div style="font-size: 0.72rem; color: #94a3b8; margin-top: 6px;">Tip: Tap a placed piece again to remove it!</div>
          </div>
          <button type="button" onclick="window.checkMemoryBoardAnswer()" style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); color: #ffffff; border: 2px solid #bbf7d0; border-radius: 10px; padding: 12px; font-size: 1rem; font-weight: 900; cursor: pointer;">
            ✅ CHECK BOARD!
          </button>
        `
            : mb.phase === 'reveal'
              ? `
          <button type="button" onclick="window.nextMemoryBoardRound()" style="background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%); color: #ffffff; border: 2px solid #c7d2fe; border-radius: 10px; padding: 12px; font-size: 1rem; font-weight: 900; cursor: pointer;">
            ➡ NEXT ROUND (HARDER!)
          </button>
          <button type="button" onclick="window.finishMemoryBoardGame()" style="background: #f59e0b; color: #0f172a; border: none; border-radius: 10px; padding: 10px; font-size: 0.92rem; font-weight: 900; cursor: pointer;">
            🏁 FINISH & BANK HOUSE POINTS
          </button>
        `
              : `
          <button type="button" onclick="window.startMemoryBoardGame()" ${mb.phase === 'memorize' ? 'disabled' : ''} style="background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%); color: #ffffff; border: 2px solid #c7d2fe; border-radius: 10px; padding: 12px; font-size: 1rem; font-weight: 900; cursor: pointer;">
            ${mb.phase === 'memorize' ? `👀 MEMORIZING...` : `🧠 START MEMORY GAME (${h.name})!`}
          </button>
        `
        }
        ${renderHouseRecordBoard(mc.highScores.memory_board, 'pts')}
      </div>

      <div>
        <div style="background: ${mb.phase === 'memorize' ? '#4338ca' : mb.phase === 'rebuild' ? '#0f766e' : mb.phase === 'reveal' ? '#1e293b' : '#334155'}; color: #ffffff; border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; font-weight: 900; font-size: 0.95rem; text-align: center;">
          ${
            mb.phase === 'memorize'
              ? `👀 MEMORIZE THIS BOARD! <span id="mini-memory-clock" style="color:#fde047; font-size:1.2rem; margin-left:6px;">${mb.memorizeTimeLeft}s</span>`
              : mb.phase === 'rebuild'
                ? '✋ Board Cleared! Place every piece back on its exact square!'
                : mb.phase === 'reveal'
                  ? mb.lastRoundSummary
                  : 'Tap "🧠 START MEMORY GAME" to test your photographic chess memory!'
          }
        </div>
        ${
          mb.phase === 'memorize'
            ? `<div style="height: 8px; background: #cbd5e1; border-radius: 99px; overflow: hidden; margin-bottom: 8px;"><div id="mini-memory-bar" style="height: 100%; width: ${(mb.memorizeTimeLeft / 5) * 100}%; background: #4f46e5; transition: width 0.9s linear;"></div></div>`
            : ''
        }
        <div style="width: 100%; aspect-ratio: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 5px solid #0f172a; border-radius: 10px; overflow: hidden; opacity: ${mb.phase === 'idle' ? '0.65' : '1'};">
          ${squaresHtml}
        </div>
      </div>
    </div>
  `;
}

// --- MINI 8: PAWN BREAKOUT (15 ENDGAME MICRO-DUELS VS MINI-BOT) ---
export function renderPawnBreakoutMode(cms) {
  const mc = ensureMiniState(cms);
  const pb = mc.pawnBreakout;
  const lvl = PAWN_BREAKOUT_LEVELS[pb.levelIdx] || PAWN_BREAKOUT_LEVELS[0];
  const board = pb.board || fenToBoard(lvl.fen);
  const legalW = pb.status === 'playing' && pb.turn === 'w' ? getLegalMovesSimple(board, 'w') : [];
  const destTargets = pb.selected
    ? new Set(
        legalW
          .filter((m) => m.fromR === pb.selected[0] && m.fromC === pb.selected[1])
          .map((m) => `${m.toR},${m.toC}`),
      )
    : new Set();

  let squaresHtml = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isLight = (r + c) % 2 === 0;
      const ch = board[r][c];
      const isSel = pb.selected && pb.selected[0] === r && pb.selected[1] === c;
      const isDest = destTargets.has(`${r},${c}`);
      const isFinishLine = r === 0;
      const bg = isSel
        ? '#38bdf8'
        : isDest
          ? '#86efac'
          : isFinishLine
            ? isLight
              ? '#fef3c7'
              : '#d97706'
            : isLight
              ? '#eadbc2'
              : '#8b5e3c';

      squaresHtml += `
        <div onclick="window.handlePawnBreakoutTap(${r}, ${c})"
             style="position: relative; background: ${bg}; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; cursor: pointer; user-select: none; box-shadow: ${isDest ? 'inset 0 0 0 3px #16a34a' : 'none'};">
          ${isDest && ch === '.' ? '<span style="width:14px; height:14px; border-radius:50%; background:rgba(22,163,74,0.7);"></span>' : ''}
          ${renderPieceHtml(ch)}
        </div>
      `;
    }
  }

  return `
    ${renderClubRecordConfettiBanner(mc.recordBanner)}
    ${renderMiniRulesStrip(
      'How to Play Pawn Breakout',
      'You play WHITE! Push a single pawn all the way to the GOLD 8th RANK to promote & WIN!',
      'The smart Black Mini-Bot will try to blockade or capture every pawn you advance!',
      'Every 2 Endgames won automatically banks +1 House Point!',
      '#b45309',
    )}
    <div style="display: grid; grid-template-columns: minmax(245px, 310px) minmax(280px, min(520px, calc(100vh - 235px))); gap: 18px; justify-content: center; align-items: start;">
      <div style="background: #0f172a; color: #ffffff; border-radius: 16px; padding: 16px; border: 2px solid #f59e0b; display: flex; flex-direction: column; gap: 10px;">
        ${renderHouseSelectorButtons(mc.house, false)}
        <div style="background: #1e293b; border-radius: 10px; padding: 9px 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 0.68rem; color: #fcd34d; font-weight: 800;">ENDGAME #${lvl.level} / 15</span>
            <span style="background: #78350f; color: #fef3c7; padding: 2px 7px; border-radius: 10px; font-size: 0.7rem; font-weight: 800;">${lvl.badge}</span>
          </div>
          <div style="font-size: 0.92rem; font-weight: 900; margin-top: 2px;">${lvl.title}</div>
          <div style="font-size: 0.76rem; color: #cbd5e1; margin-top: 4px; line-height: 1.35;">💡 ${lvl.tip}</div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px;">
          ${PAWN_BREAKOUT_LEVELS.map((lv, idx) => {
            const done = (pb.solvedIds || []).includes(lv.id);
            const active = idx === pb.levelIdx;
            return `
              <button type="button" onclick="window.selectPawnBreakoutLevel(${idx})"
                      style="padding: 5px 2px; border-radius: 6px; font-size: 0.74rem; font-weight: 900; cursor: pointer; background: ${active ? '#d97706' : done ? '#166534' : '#1e293b'}; color: #ffffff; border: 1.5px solid ${active ? '#fde047' : '#334155'};">
                ${lv.level}${done ? '✓' : ''}
              </button>
            `;
          }).join('')}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
          <button type="button" onclick="window.undoPawnBreakoutMove()" ${pb.history.length === 0 ? 'disabled' : ''} style="background: #334155; color: #ffffff; border: none; border-radius: 8px; padding: 9px; font-weight: 800; font-size: 0.8rem; cursor: pointer;">↩️ Undo Move</button>
          <button type="button" onclick="window.resetPawnBreakoutLevel()" style="background: #475569; color: #ffffff; border: none; border-radius: 8px; padding: 9px; font-weight: 800; font-size: 0.8rem; cursor: pointer;">🔄 Reset Duel</button>
        </div>
        ${renderHouseRecordBoard(mc.highScores.pawn_breakout, 'wins')}
      </div>
      <div>
        <div style="background: ${pb.status === 'won' ? '#15803d' : pb.status === 'lost' ? '#b91c1c' : '#b45309'}; color: #ffffff; border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; font-weight: 900; font-size: 0.94rem; text-align: center; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
          <span>${pb.feedback || (pb.botThinking ? '🤖 Black Bot is defending...' : '🏃 White to Move! Reach the GOLD 8th rank with any Pawn!')}</span>
          ${pb.status === 'won' && pb.levelIdx < PAWN_BREAKOUT_LEVELS.length - 1 ? `<button type="button" onclick="window.selectPawnBreakoutLevel(${pb.levelIdx + 1})" style="background:#fde047; color:#0f172a; border:none; border-radius:7px; padding:6px 12px; font-weight:900; cursor:pointer;">Next Duel ➡</button>` : ''}
        </div>
        <div style="width: 100%; aspect-ratio: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 5px solid #0f172a; border-radius: 10px; overflow: hidden;">
          ${squaresHtml}
        </div>
      </div>
    </div>
  `;
}

// ============================================================================
// 5. LIVE CLOCK TICKER FOR ALL TIMED MINI-CHALLENGES
// ============================================================================
export function tickMiniChallengesClock(cms, st, ctx, playClubSound) {
  if (!cms || !cms.miniChallenges) return;
  const mc = ensureMiniState(cms);
  const activeTabOk = st.activeTab === 'modes' || cms.tvFullscreen;
  if (!activeTabOk) return;

  // Square Sniper (60s)
  if (cms.activeMode === 'sniper_sq' && mc.sniperSq.running) {
    mc.sniperSq.timeLeft = Math.max(0, (mc.sniperSq.timeLeft || 0) - 1);
    const el = document.getElementById('mini-sniper-clock');
    if (el) {
      el.textContent = `0:${String(mc.sniperSq.timeLeft).padStart(2, '0')}`;
      el.style.color = mc.sniperSq.timeLeft <= 10 ? '#ef4444' : '#4ade80';
    }
    if (mc.sniperSq.timeLeft === 0) window.finishSquareSniperRun('⏰ TIME UP!');
  }

  // Knight Sprint (90s)
  if (cms.activeMode === 'knight_sprint' && mc.knightSprint.running) {
    mc.knightSprint.timeLeft = Math.max(0, (mc.knightSprint.timeLeft || 0) - 1);
    const el = document.getElementById('mini-knight-clock');
    if (el) {
      const m = Math.floor(mc.knightSprint.timeLeft / 60);
      const s = mc.knightSprint.timeLeft % 60;
      el.textContent = `${m}:${String(s).padStart(2, '0')}`;
      el.style.color = mc.knightSprint.timeLeft <= 15 ? '#ef4444' : '#4ade80';
    }
    if (mc.knightSprint.timeLeft === 0) window.finishKnightSprintRun('⏰ TIME UP!');
  }

  // Spot the Blunder (90s)
  if (cms.activeMode === 'blunder' && mc.blunder.running) {
    mc.blunder.timeLeft = Math.max(0, (mc.blunder.timeLeft || 0) - 1);
    const el = document.getElementById('mini-blunder-clock');
    if (el) {
      const m = Math.floor(mc.blunder.timeLeft / 60);
      const s = mc.blunder.timeLeft % 60;
      el.textContent = `${m}:${String(s).padStart(2, '0')}`;
      el.style.color = mc.blunder.timeLeft <= 15 ? '#ef4444' : '#4ade80';
    }
    if (mc.blunder.timeLeft === 0) window.finishBlunderRun('⏰ TIME UP!');
  }

  // Dodge the Snipers (60s)
  if (cms.activeMode === 'dodge_snipers' && mc.dodgeSnipers.running) {
    mc.dodgeSnipers.timeLeft = Math.max(0, (mc.dodgeSnipers.timeLeft || 0) - 1);
    const el = document.getElementById('mini-dodge-clock');
    if (el) {
      el.textContent = `0:${String(mc.dodgeSnipers.timeLeft).padStart(2, '0')}`;
      el.style.color = mc.dodgeSnipers.timeLeft <= 10 ? '#ef4444' : '#4ade80';
    }
    if (mc.dodgeSnipers.timeLeft === 0) window.finishDodgeSnipersRun('⏰ TIME UP!');
  }

  // 5-Second Memory Board memorize countdown
  if (cms.activeMode === 'memory_board' && mc.memoryBoard.phase === 'memorize') {
    mc.memoryBoard.memorizeTimeLeft = Math.max(0, (mc.memoryBoard.memorizeTimeLeft || 0) - 1);
    const el = document.getElementById('mini-memory-clock');
    const bar = document.getElementById('mini-memory-bar');
    if (el) el.textContent = `${mc.memoryBoard.memorizeTimeLeft}s`;
    if (bar) bar.style.width = `${(mc.memoryBoard.memorizeTimeLeft / 5) * 100}%`;
    if (mc.memoryBoard.memorizeTimeLeft <= 0) {
      mc.memoryBoard.phase = 'rebuild';
      playClubSound('tick');
      ctx.renderChessHubView();
    }
  }
}

// ============================================================================
// 6. INTERACTIVE WINDOW HANDLERS FOR ALL 8 MINI-CHALLENGES
// ============================================================================
export function registerMiniChallengeHandlers(
  ctx,
  { playClubSound, ensureClassroomTvUnlocked, creditPlayersXpAndHouse },
) {
  if (typeof window === 'undefined') return;

  const getCms = () => {
    const st = ctx.getState();
    if (!st.clubModes) return null;
    ensureMiniState(st.clubModes);
    return st.clubModes;
  };

  const bankHousePoints = (houseId, bonusPts, modeLabel, detailText) => {
    if (bonusPts <= 0) return;
    const st = ctx.getState();
    const hName = HOUSES[houseId]?.name || houseId;
    ctx.pushChessUndoSnapshot(`${modeLabel} (+${bonusPts} ${hName})`);
    st.matches.unshift({
      id: 'mini_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      date: `Thursday Period 6 ${modeLabel}`,
      timestamp: Date.now(),
      round: modeLabel,
      white: `${hName} Squad (${detailText})`,
      black: modeLabel,
      whiteHouse: houseId,
      blackHouse: 'none',
      result: 'BONUS',
      bonusPoints: bonusPts,
      opening: modeLabel,
    });
    if (typeof creditPlayersXpAndHouse === 'function') {
      creditPlayersXpAndHouse([], [{ house: houseId, housePts: bonusPts }]);
    }
  };

  const buildProgressiveSurvivalDeck = () => {
    const shuffle = (arr) => [...arr].sort(() => 0.5 - Math.random());
    return [
      ...shuffle(STORM_TIER1_MATES).slice(0, 8),
      ...shuffle(STORM_TIER2_TACTICS).slice(0, 10),
      ...shuffle(BLUNDER_PUZZLES).slice(0, 10),
      ...shuffle(MATE_IN_2_PUZZLES),
      ...shuffle(STORM_TIER1_MATES).slice(8),
      ...shuffle(STORM_TIER2_TACTICS).slice(10),
      ...shuffle(BLUNDER_PUZZLES).slice(10),
    ];
  };

  window.setMiniChallengeHouse = function (houseId) {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    mc.house = houseId;
    ctx.renderChessHubView();
  };

  window.dismissMiniRecordBanner = function () {
    const cms = getCms();
    if (!cms) return;
    ensureMiniState(cms).recordBanner = null;
    ctx.renderChessHubView();
  };

  // --- 1. PUZZLE SURVIVAL ---
  window.startSurvivalRun = function () {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const deck = buildProgressiveSurvivalDeck();
    mc.survival = {
      running: true,
      score: 0,
      lives: 3,
      streak: 0,
      tier: 1,
      subStep: 0,
      deck,
      pos: 0,
      board: cloneBoard(deck[0].board),
      selected: null,
      lastOppMove: null,
      feedback: '',
    };
    mc.recordBanner = null;
    playClubSound('move');
    ctx.renderChessHubView();
  };

  window.finishSurvivalRun = function (reason = 'Run Over!') {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const s = mc.survival;
    if (!s.running) return;
    s.running = false;
    const hId = mc.house || 'victory';
    const hName = HOUSES[hId]?.name || hId;
    const rec = evaluateHighScoreRecord(mc.highScores.survival, hId, s.score, 'Puzzle Survival', 'solved');
    if (rec) mc.recordBanner = rec;

    const pts = Math.floor(s.score / 3);
    bankHousePoints(hId, pts, 'Puzzle Survival', `${s.score} solved`);
    s.feedback = `${reason} ${hName} solved ${s.score} puzzles${pts > 0 ? ` → +${pts} House Points Banked!` : '!'}`;
    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(s.feedback, 'success');
  };

  window.handleSurvivalSquareTap = function (r, c) {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const s = mc.survival;
    if (!s.running) return;
    const cur = s.deck[s.pos];
    if (!cur) return;

    const ch = s.board[r][c];
    const side = sideOfPiece(ch);

    if (!s.selected) {
      if (side === cur.side) {
        s.selected = [r, c];
        ctx.renderChessHubView();
      }
      return;
    }

    const [sr, sc] = s.selected;
    if (sr === r && sc === c) {
      s.selected = null;
      ctx.renderChessHubView();
      return;
    }
    if (side === cur.side) {
      s.selected = [r, c];
      ctx.renderChessHubView();
      return;
    }

    const opp = cur.side === 'w' ? 'b' : 'w';
    const legalMoves = getLegalMovesSimple(s.board, cur.side);
    const chosen = legalMoves.find((m) => m.fromR === sr && m.fromC === sc && m.toR === r && m.toC === c);

    // Move 2 of Mate-in-2: any legal checkmate wins
    if (cur.movesRequired === 2 && s.subStep === 1) {
      const after2 = chosen ? applySimpleMove(s.board, sr, sc, r, c) : null;
      if (chosen && isCheckmatePosition(after2, opp)) {
        advanceSurvivalPuzzle(s, mc);
      } else {
        handleSurvivalWrong(s);
      }
      return;
    }

    const matchFrom = cur.from[0] === sr && cur.from[1] === sc;
    const matchTo = cur.to.some(([tr, tc]) => tr === r && tc === c);
    let isAltMate = false;
    if (cur.isMate && cur.movesRequired === 1 && chosen) {
      const after = applySimpleMove(s.board, sr, sc, r, c);
      if (isCheckmatePosition(after, opp)) isAltMate = true;
    }

    if ((matchFrom && matchTo) || isAltMate) {
      if (cur.movesRequired === 2) {
        const after1 = applySimpleMove(s.board, sr, sc, r, c);
        s.board = after1;
        s.selected = null;
        const oppReplies = getLegalMovesSimple(after1, opp);
        if (oppReplies.length === 0) {
          advanceSurvivalPuzzle(s, mc);
          return;
        }
        const rep = oppReplies[0];
        const snapPos = s.pos;
        playClubSound('move');
        ctx.renderChessHubView();
        setTimeout(() => {
          if (!s.running || s.pos !== snapPos) return;
          s.board = applySimpleMove(s.board, rep.fromR, rep.fromC, rep.toR, rep.toC);
          s.lastOppMove = { from: [rep.fromR, rep.fromC], to: [rep.toR, rep.toC] };
          s.subStep = 1;
          playClubSound('tick');
          ctx.renderChessHubView();
        }, 300);
      } else {
        advanceSurvivalPuzzle(s, mc);
      }
    } else {
      handleSurvivalWrong(s);
    }
  };

  function advanceSurvivalPuzzle(s, mc) {
    s.score++;
    s.streak++;
    s.subStep = 0;
    s.lastOppMove = null;
    s.selected = null;
    playClubSound(s.streak % 10 === 0 ? 'bounty' : 'win');
    s.pos = (s.pos + 1) % s.deck.length;
    if (s.pos === 0) {
      s.deck = buildProgressiveSurvivalDeck();
    }
    s.board = cloneBoard(s.deck[s.pos].board);
    ctx.renderChessHubView();
  }

  function handleSurvivalWrong(s) {
    s.lives--;
    s.streak = 0;
    s.selected = null;
    playClubSound('wrong');
    if (s.lives <= 0) {
      window.finishSurvivalRun('💀 3 STRIKES!');
    } else {
      ctx.showChessToast(`❌ Not quite! ${s.lives} ❤️ left!`, 'warning');
      ctx.renderChessHubView();
    }
  }

  // --- 2. SQUARE SNIPER ---
  function pickNextSniperTarget(sq) {
    let nr = Math.floor(Math.random() * 8);
    let nc = Math.floor(Math.random() * 8);
    if (nr === sq.targetR && nc === sq.targetC) {
      nr = (nr + 3) % 8;
      nc = (nc + 5) % 8;
    }
    sq.targetR = nr;
    sq.targetC = nc;
    sq.targetLabel = rcToSq(nr, nc);
    if (sq.orientation === 'mix') {
      sq.currentFlip = Math.random() < 0.5 ? 'w' : 'b';
    } else {
      sq.currentFlip = sq.orientation;
    }
  }

  window.toggleSniperCoords = function () {
    const cms = getCms();
    if (!cms) return;
    const sq = ensureMiniState(cms).sniperSq;
    if (sq.running) return;
    sq.hideCoords = !sq.hideCoords;
    ctx.renderChessHubView();
  };

  window.cycleSniperOrientation = function () {
    const cms = getCms();
    if (!cms) return;
    const sq = ensureMiniState(cms).sniperSq;
    if (sq.running) return;
    sq.orientation = sq.orientation === 'w' ? 'b' : sq.orientation === 'b' ? 'mix' : 'w';
    sq.currentFlip = sq.orientation === 'b' ? 'b' : 'w';
    ctx.renderChessHubView();
  };

  window.startSquareSniperRun = function () {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const sq = mc.sniperSq;
    sq.running = true;
    sq.timeLeft = 60;
    sq.score = 0;
    sq.streak = 0;
    sq.flashSq = null;
    sq.feedback = '';
    mc.recordBanner = null;
    pickNextSniperTarget(sq);
    playClubSound('move');
    ctx.renderChessHubView();
  };

  window.finishSquareSniperRun = function (reason = 'Time Up!') {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const sq = mc.sniperSq;
    if (!sq.running) return;
    sq.running = false;
    const hId = mc.house || 'victory';
    const hName = HOUSES[hId]?.name || hId;
    const rec = evaluateHighScoreRecord(mc.highScores.sniper_sq, hId, sq.score, 'Square Sniper', 'hits');
    if (rec) mc.recordBanner = rec;

    const pts = Math.floor(sq.score / 5);
    bankHousePoints(hId, pts, 'Square Sniper', `${sq.score} hits`);
    sq.feedback = `${reason} ${hName} sniped ${sq.score} squares${pts > 0 ? ` → +${pts} House Points Banked!` : '!'}`;
    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(sq.feedback, 'success');
  };

  window.handleSquareSniperTap = function (r, c) {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const sq = mc.sniperSq;
    if (!sq.running) return;

    const ok = r === sq.targetR && c === sq.targetC;
    sq.flashSq = { r, c, ok };
    if (ok) {
      sq.score++;
      sq.streak++;
      if (sq.streak > 0 && sq.streak % 10 === 0) {
        sq.timeLeft += 3;
        playClubSound('bounty');
        ctx.showChessToast(`🔥 ${sq.streak}x STREAK! +3 Bonus Seconds!`, 'success');
      } else {
        playClubSound('move');
      }
      pickNextSniperTarget(sq);
    } else {
      sq.streak = 0;
      playClubSound('wrong');
    }
    ctx.renderChessHubView();
  };

  // --- 3. KNIGHT'S TOUR SPRINT ---
  function loadKnightWave(ks, waveNum) {
    const w = generateKnightTourWave(waveNum);
    ks.wave = waveNum;
    ks.knightPos = w.knightPos;
    ks.targets = w.targets;
    ks.blocked = w.blocked;
    ks.parMoves = w.parMoves;
    ks.movesThisWave = 0;
  }

  window.startKnightSprintRun = function () {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const ks = mc.knightSprint;
    ks.running = true;
    ks.timeLeft = 90;
    ks.score = 0;
    ks.wavesCleared = 0;
    ks.streak = 0;
    ks.feedback = '';
    mc.recordBanner = null;
    loadKnightWave(ks, 1);
    playClubSound('move');
    ctx.renderChessHubView();
  };

  window.finishKnightSprintRun = function (reason = 'Time Up!') {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const ks = mc.knightSprint;
    if (!ks.running) return;
    ks.running = false;
    const hId = mc.house || 'victory';
    const hName = HOUSES[hId]?.name || hId;
    const rec = evaluateHighScoreRecord(
      mc.highScores.knight_sprint,
      hId,
      ks.score,
      "Knight's Tour Sprint",
      'stars',
    );
    if (rec) mc.recordBanner = rec;

    const pts = Math.floor(ks.score / 4);
    bankHousePoints(hId, pts, "Knight's Tour Sprint", `${ks.score} stars`);
    ks.feedback = `${reason} ${hName} captured ${ks.score} stars across ${ks.wavesCleared} waves${pts > 0 ? ` → +${pts} House Points Banked!` : '!'}`;
    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(ks.feedback, 'success');
  };

  window.handleKnightSprintTap = function (r, c) {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const ks = mc.knightSprint;
    if (!ks.running) return;

    const [kr, kc] = ks.knightPos;
    const dr = Math.abs(r - kr);
    const dc = Math.abs(c - kc);
    const isJump = (dr === 2 && dc === 1) || (dr === 1 && dc === 2);
    if (!isJump) return;
    if (ks.blocked.some(([br, bc]) => br === r && bc === c)) {
      playClubSound('wrong');
      return;
    }

    ks.knightPos = [r, c];
    ks.movesThisWave++;
    const hitIdx = ks.targets.findIndex(([tr, tc]) => tr === r && tc === c);
    if (hitIdx !== -1) {
      ks.targets.splice(hitIdx, 1);
      ks.score++;
      playClubSound('capture');
      if (ks.targets.length === 0) {
        ks.wavesCleared++;
        if (ks.movesThisWave <= ks.parMoves) {
          ks.timeLeft += 5;
          playClubSound('bounty');
          ctx.showChessToast(`⭐ Wave ${ks.wave} cleared ON PAR (${ks.movesThisWave}/${ks.parMoves})! +5s!`, 'success');
        } else {
          playClubSound('win');
        }
        loadKnightWave(ks, ks.wave + 1);
      }
    } else {
      playClubSound('move');
    }
    ctx.renderChessHubView();
  };

  // --- 4. SPOT THE BLUNDER ---
  window.startBlunderRun = function () {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const deck = [...BLUNDER_PUZZLES].sort(() => 0.5 - Math.random());
    mc.blunder = {
      running: true,
      timeLeft: 90,
      score: 0,
      lives: 3,
      streak: 0,
      deck,
      pos: 0,
      board: cloneBoard(deck[0].board),
      selected: null,
      feedback: '',
    };
    mc.recordBanner = null;
    playClubSound('move');
    ctx.renderChessHubView();
  };

  window.finishBlunderRun = function (reason = 'Time Up!') {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const bl = mc.blunder;
    if (!bl.running) return;
    bl.running = false;
    const hId = mc.house || 'victory';
    const hName = HOUSES[hId]?.name || hId;
    const rec = evaluateHighScoreRecord(mc.highScores.blunder, hId, bl.score, 'Spot the Blunder', 'punished');
    if (rec) mc.recordBanner = rec;

    const pts = Math.floor(bl.score / 3);
    bankHousePoints(hId, pts, 'Spot the Blunder', `${bl.score} punished`);
    bl.feedback = `${reason} ${hName} punished ${bl.score} blunders${pts > 0 ? ` → +${pts} House Points Banked!` : '!'}`;
    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(bl.feedback, 'success');
  };

  window.handleBlunderSquareTap = function (r, c) {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const bl = mc.blunder;
    if (!bl.running) return;
    const cur = bl.deck[bl.pos];
    if (!cur) return;

    const ch = bl.board[r][c];
    const side = sideOfPiece(ch);
    if (!bl.selected) {
      if (side === cur.side) {
        bl.selected = [r, c];
        ctx.renderChessHubView();
      }
      return;
    }

    const [sr, sc] = bl.selected;
    if (sr === r && sc === c) {
      bl.selected = null;
      ctx.renderChessHubView();
      return;
    }
    if (side === cur.side) {
      bl.selected = [r, c];
      ctx.renderChessHubView();
      return;
    }

    const matchFrom = cur.from[0] === sr && cur.from[1] === sc;
    const matchTo = cur.to.some(([tr, tc]) => tr === r && tc === c);
    let isAltMate = false;
    if (cur.isMate) {
      const legal = getLegalMovesSimple(bl.board, cur.side);
      if (legal.some((m) => m.fromR === sr && m.fromC === sc && m.toR === r && m.toC === c)) {
        const opp = cur.side === 'w' ? 'b' : 'w';
        if (isCheckmatePosition(applySimpleMove(bl.board, sr, sc, r, c), opp)) isAltMate = true;
      }
    }

    if ((matchFrom && matchTo) || isAltMate) {
      bl.score++;
      bl.streak++;
      if (bl.streak % 10 === 0) {
        bl.timeLeft += 5;
        playClubSound('bounty');
        ctx.showChessToast(`🔥 ${bl.streak}x STREAK! +5s Bonus!`, 'success');
      } else {
        playClubSound('win');
        if (cur.explanation) ctx.showChessToast(`✓ ${cur.explanation}`, 'success');
      }
      bl.pos = (bl.pos + 1) % bl.deck.length;
      if (bl.pos === 0) bl.deck = [...BLUNDER_PUZZLES].sort(() => 0.5 - Math.random());
      bl.board = cloneBoard(bl.deck[bl.pos].board);
      bl.selected = null;
      ctx.renderChessHubView();
    } else {
      bl.lives--;
      bl.streak = 0;
      bl.selected = null;
      playClubSound('wrong');
      if (bl.lives <= 0) {
        window.finishBlunderRun('💥 3 STRIKES!');
      } else {
        ctx.showChessToast(`❌ Missed the punishment! ${bl.lives} ❤️ left!`, 'warning');
        ctx.renderChessHubView();
      }
    }
  };

  // --- 5. SOLO CHESS ---
  function loadSoloLevel(sc, idx) {
    const safeIdx = Math.max(0, Math.min(SOLO_CHESS_LEVELS.length - 1, idx));
    const lvl = SOLO_CHESS_LEVELS[safeIdx];
    sc.levelIdx = safeIdx;
    sc.pieces = hydrateSoloPieces(lvl.pieces);
    sc.selectedIdx = null;
    sc.history = [];
    sc.hintMove = null;
    sc.status = 'playing';
    sc.feedback = '';
  }

  window.selectSoloChessLevel = function (idx) {
    const cms = getCms();
    if (!cms) return;
    const sc = ensureMiniState(cms).soloChess;
    loadSoloLevel(sc, idx);
    ctx.renderChessHubView();
  };

  window.resetSoloChessLevel = function () {
    const cms = getCms();
    if (!cms) return;
    const sc = ensureMiniState(cms).soloChess;
    loadSoloLevel(sc, sc.levelIdx);
    ctx.renderChessHubView();
  };

  window.undoSoloChessMove = function () {
    const cms = getCms();
    if (!cms) return;
    const sc = ensureMiniState(cms).soloChess;
    if (!sc.history || sc.history.length === 0) return;
    sc.pieces = sc.history.pop();
    sc.selectedIdx = null;
    sc.hintMove = null;
    sc.status = 'playing';
    sc.feedback = '';
    playClubSound('tick');
    ctx.renderChessHubView();
  };

  window.hintSoloChess = function () {
    const cms = getCms();
    if (!cms) return;
    const sc = ensureMiniState(cms).soloChess;
    const sol = solveSoloChess(sc.pieces);
    if (sol && sol.length > 0) {
      sc.hintMove = sol[0];
      playClubSound('tick');
      ctx.renderChessHubView();
    } else {
      ctx.showChessToast('No winning path from here — hit ↩️ Undo or 🔄 Reset!', 'warning');
    }
  };

  window.handleSoloChessTap = function (r, c) {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const sc = mc.soloChess;
    if (sc.status !== 'playing') return;

    const tappedIdx = sc.pieces.findIndex((p) => p.r === r && p.c === c);
    if (sc.selectedIdx === null) {
      if (tappedIdx !== -1 && sc.pieces[tappedIdx].movesLeft > 0) {
        sc.selectedIdx = tappedIdx;
        ctx.renderChessHubView();
      }
      return;
    }

    if (tappedIdx === sc.selectedIdx) {
      sc.selectedIdx = null;
      ctx.renderChessHubView();
      return;
    }

    const legalTargets = getSoloChessLegalCaptures(sc.pieces, sc.selectedIdx);
    if (tappedIdx !== -1 && legalTargets.includes(tappedIdx)) {
      sc.history.push(JSON.parse(JSON.stringify(sc.pieces)));
      const mover = sc.pieces[sc.selectedIdx];
      const victim = sc.pieces[tappedIdx];
      const nextPieces = [];
      for (let i = 0; i < sc.pieces.length; i++) {
        if (i === tappedIdx) continue;
        if (i === sc.selectedIdx) {
          nextPieces.push({
            ...mover,
            r: victim.r,
            c: victim.c,
            movesLeft: mover.movesLeft - 1,
          });
        } else {
          nextPieces.push({ ...sc.pieces[i] });
        }
      }
      sc.pieces = nextPieces;
      sc.selectedIdx = null;
      sc.hintMove = null;
      playClubSound('capture');

      if (sc.pieces.length === 1) {
        sc.status = 'won';
        const lvl = SOLO_CHESS_LEVELS[sc.levelIdx];
        if (!sc.solvedIds.includes(lvl.id)) {
          sc.solvedIds.push(lvl.id);
          const hId = mc.house || 'victory';
          const rec = evaluateHighScoreRecord(
            mc.highScores.solo_chess,
            hId,
            sc.solvedIds.length,
            'Solo Chess',
            'cleared',
          );
          if (rec) mc.recordBanner = rec;
          if (sc.solvedIds.length % 2 === 0) {
            bankHousePoints(hId, 1, 'Solo Chess', `${sc.solvedIds.length} puzzles cleared`);
          }
          ctx.saveChessState();
        }
        sc.feedback = `🎉 LAST PIECE STANDING! Level ${lvl.level} Cleared!`;
        playClubSound('win');
      } else {
        // Check if any legal capture remains
        const anyMoves = sc.pieces.some((_, idx) => getSoloChessLegalCaptures(sc.pieces, idx).length > 0);
        if (!anyMoves) {
          sc.status = 'stuck';
          sc.feedback = '🚧 Stuck! Hit ↩️ Undo or 🔄 Reset to try another order!';
          playClubSound('wrong');
        }
      }
      ctx.renderChessHubView();
      return;
    }

    if (tappedIdx !== -1 && sc.pieces[tappedIdx].movesLeft > 0) {
      sc.selectedIdx = tappedIdx;
      ctx.renderChessHubView();
    } else {
      sc.selectedIdx = null;
      ctx.renderChessHubView();
    }
  };

  // --- 6. DODGE THE SNIPERS ---
  function loadNextSniperBoard(ds) {
    const next = generateSniperPuzzle(ds.score + 1);
    ds.board = next.board;
    ds.kingPos = next.kingPos;
    ds.safeSquare = next.safeSquare;
    ds.inCheck = next.inCheck;
    ds.attackerFlash = [];
    ds.wrongFlash = null;
  }

  window.startDodgeSnipersRun = function () {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const ds = mc.dodgeSnipers;
    ds.running = true;
    ds.timeLeft = 60;
    ds.score = 0;
    ds.lives = 3;
    ds.streak = 0;
    ds.feedback = '';
    mc.recordBanner = null;
    loadNextSniperBoard(ds);
    playClubSound('move');
    ctx.renderChessHubView();
  };

  window.finishDodgeSnipersRun = function (reason = 'Time Up!') {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const ds = mc.dodgeSnipers;
    if (!ds.running) return;
    ds.running = false;
    const hId = mc.house || 'victory';
    const hName = HOUSES[hId]?.name || hId;
    const rec = evaluateHighScoreRecord(
      mc.highScores.dodge_snipers,
      hId,
      ds.score,
      'Dodge the Snipers',
      'dodges',
    );
    if (rec) mc.recordBanner = rec;

    const pts = Math.floor(ds.score / 4);
    bankHousePoints(hId, pts, 'Dodge the Snipers', `${ds.score} dodges`);
    ds.feedback = `${reason} ${hName} dodged ${ds.score} crossfires${pts > 0 ? ` → +${pts} House Points Banked!` : '!'}`;
    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(ds.feedback, 'success');
  };

  window.handleDodgeSniperTap = function (r, c) {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const ds = mc.dodgeSnipers;
    if (!ds.running) return;

    const [kr, kc] = ds.kingPos;
    if (Math.max(Math.abs(r - kr), Math.abs(c - kc)) !== 1) return;

    if (r === ds.safeSquare[0] && c === ds.safeSquare[1]) {
      ds.score++;
      ds.streak++;
      if (ds.streak % 10 === 0) {
        ds.timeLeft += 4;
        playClubSound('bounty');
        ctx.showChessToast(`🔥 ${ds.streak}x DODGE STREAK! +4s!`, 'success');
      } else {
        playClubSound('win');
      }
      loadNextSniperBoard(ds);
      ctx.renderChessHubView();
    } else {
      ds.lives--;
      ds.streak = 0;
      ds.wrongFlash = [r, c];
      ds.attackerFlash = getAttackingSquaresSources(ds.board, r, c, 'b');
      playClubSound('wrong');
      if (ds.lives <= 0) {
        window.finishDodgeSnipersRun('💥 SNIPED (3 STRIKES)!');
      } else {
        ctx.showChessToast(`🚨 Sniped on ${rcToSq(r, c)}! Look at the red attacker — ${ds.lives} ❤️ left!`, 'warning');
        ctx.renderChessHubView();
      }
    }
  };

  // --- 7. 5-SECOND MEMORY BOARD ---
  function startMemoryRound(mb, roundNum) {
    const gen = generateMemoryBoard(roundNum);
    mb.round = roundNum;
    mb.phase = 'memorize';
    mb.memorizeTimeLeft = 5;
    mb.targetBoard = gen.board;
    mb.targetPieces = gen.pieces;
    mb.pieceCounts = gen.pieceCounts;
    mb.placedBoard = Array.from({ length: 8 }, () => Array(8).fill('.'));
    mb.selectedPalettePiece = Object.keys(gen.pieceCounts)[0] || 'K';
    mb.lastRoundPoints = 0;
    mb.lastRoundSummary = '';
  }

  window.startMemoryBoardGame = function () {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    mc.memoryBoard.totalScore = 0;
    mc.recordBanner = null;
    startMemoryRound(mc.memoryBoard, 1);
    playClubSound('move');
    ctx.renderChessHubView();
  };

  window.nextMemoryBoardRound = function () {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    startMemoryRound(mc.memoryBoard, (mc.memoryBoard.round || 1) + 1);
    playClubSound('move');
    ctx.renderChessHubView();
  };

  window.selectMemoryPalettePiece = function (p) {
    const cms = getCms();
    if (!cms) return;
    ensureMiniState(cms).memoryBoard.selectedPalettePiece = p;
    ctx.renderChessHubView();
  };

  window.handleMemorySquareTap = function (r, c) {
    const cms = getCms();
    if (!cms) return;
    const mb = ensureMiniState(cms).memoryBoard;
    if (mb.phase !== 'rebuild') return;

    if (mb.placedBoard[r][c] !== '.') {
      mb.placedBoard[r][c] = '.';
      playClubSound('tick');
      ctx.renderChessHubView();
      return;
    }

    const sel = mb.selectedPalettePiece;
    if (!sel) return;
    const needed = mb.pieceCounts[sel] || 0;
    let used = 0;
    for (let rr = 0; rr < 8; rr++) for (let cc = 0; cc < 8; cc++) if (mb.placedBoard[rr][cc] === sel) used++;
    if (used >= needed) {
      ctx.showChessToast(`All ${sel} pieces are already on the board!`, 'info');
      return;
    }

    mb.placedBoard[r][c] = sel;
    playClubSound('move');
    // Auto-select next unplaced piece type for super-fast Touch-TV play
    const nextKey = Object.keys(mb.pieceCounts).find((k) => {
      let cUsed = 0;
      for (let rr = 0; rr < 8; rr++) for (let cc = 0; cc < 8; cc++) if (mb.placedBoard[rr][cc] === k) cUsed++;
      return cUsed < mb.pieceCounts[k];
    });
    if (nextKey) mb.selectedPalettePiece = nextKey;
    ctx.renderChessHubView();
  };

  window.checkMemoryBoardAnswer = function () {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const mb = mc.memoryBoard;
    if (mb.phase !== 'rebuild') return;

    let matches = 0;
    const total = mb.targetPieces.length;
    for (const item of mb.targetPieces) {
      if (mb.placedBoard[item.r][item.c] === item.piece) matches++;
    }
    const perfectBonus = matches === total ? 2 : 0;
    const earned = matches + perfectBonus;
    mb.totalScore += earned;
    mb.lastRoundPoints = earned;
    mb.lastRoundSummary =
      matches === total
        ? `🌟 PERFECT MEMORY! ${matches}/${total} exact (+${perfectBonus} Bonus = +${earned} pts)!`
        : `🧠 Round ${mb.round}: ${matches}/${total} pieces exact (+${earned} pts)! Yellow = missed square.`;
    mb.phase = 'reveal';
    playClubSound(matches === total ? 'bounty' : 'win');
    ctx.renderChessHubView();
  };

  window.finishMemoryBoardGame = function () {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const mb = mc.memoryBoard;
    const hId = mc.house || 'victory';
    const hName = HOUSES[hId]?.name || hId;
    const rec = evaluateHighScoreRecord(
      mc.highScores.memory_board,
      hId,
      mb.totalScore,
      '5-Second Memory Board',
      'pts',
    );
    if (rec) mc.recordBanner = rec;

    const pts = Math.floor(mb.totalScore / 5);
    bankHousePoints(hId, pts, '5-Second Memory Board', `${mb.totalScore} pts`);
    mb.phase = 'idle';
    mb.lastRoundSummary = `${hName} finished with ${mb.totalScore} memory pts${pts > 0 ? ` → +${pts} House Points Banked!` : '!'}`;
    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(mb.lastRoundSummary, 'success');
  };

  // --- 8. PAWN BREAKOUT ---
  function loadBreakoutLevel(pb, idx) {
    const safeIdx = Math.max(0, Math.min(PAWN_BREAKOUT_LEVELS.length - 1, idx));
    const lvl = PAWN_BREAKOUT_LEVELS[safeIdx];
    pb.levelIdx = safeIdx;
    pb.board = fenToBoard(lvl.fen);
    pb.selected = null;
    pb.history = [];
    pb.turn = 'w';
    pb.botThinking = false;
    pb.status = 'playing';
    pb.feedback = '';
  }

  window.selectPawnBreakoutLevel = function (idx) {
    const cms = getCms();
    if (!cms) return;
    loadBreakoutLevel(ensureMiniState(cms).pawnBreakout, idx);
    ctx.renderChessHubView();
  };

  window.resetPawnBreakoutLevel = function () {
    const cms = getCms();
    if (!cms) return;
    const pb = ensureMiniState(cms).pawnBreakout;
    loadBreakoutLevel(pb, pb.levelIdx);
    ctx.renderChessHubView();
  };

  window.undoPawnBreakoutMove = function () {
    const cms = getCms();
    if (!cms) return;
    const pb = ensureMiniState(cms).pawnBreakout;
    if (!pb.history || pb.history.length === 0) return;
    pb.board = pb.history.pop();
    pb.selected = null;
    pb.turn = 'w';
    pb.botThinking = false;
    pb.status = 'playing';
    pb.feedback = '';
    playClubSound('tick');
    ctx.renderChessHubView();
  };

  window.handlePawnBreakoutTap = function (r, c) {
    const cms = getCms();
    if (!cms) return;
    const mc = ensureMiniState(cms);
    const pb = mc.pawnBreakout;
    if (pb.status !== 'playing' || pb.turn !== 'w' || pb.botThinking) return;

    const ch = pb.board[r][c];
    const side = sideOfPiece(ch);

    if (!pb.selected) {
      if (side === 'w') {
        pb.selected = [r, c];
        ctx.renderChessHubView();
      }
      return;
    }

    const [sr, sc] = pb.selected;
    if (sr === r && sc === c) {
      pb.selected = null;
      ctx.renderChessHubView();
      return;
    }
    if (side === 'w') {
      pb.selected = [r, c];
      ctx.renderChessHubView();
      return;
    }

    const legalW = getLegalMovesSimple(pb.board, 'w');
    const chosen = legalW.find((m) => m.fromR === sr && m.fromC === sc && m.toR === r && m.toC === c);
    if (!chosen) return;

    pb.history.push(cloneBoard(pb.board));
    const movedPiece = pb.board[sr][sc];
    pb.board = applySimpleMove(pb.board, sr, sc, r, c);
    pb.selected = null;

    // Win conditions: Pawn reached 8th rank OR Checkmate!
    if ((movedPiece === 'P' && r === 0) || isCheckmatePosition(pb.board, 'b')) {
      markBreakoutWin(pb, mc, movedPiece === 'P' && r === 0 ? '👑 PAWN PROMOTED — BREAKOUT WON!' : '🏆 CHECKMATE — BREAKOUT WON!');
      return;
    }

    // Check if Black has legal moves
    const botMv = pickBreakoutBotMove(pb.board);
    if (!botMv) {
      pb.status = 'lost';
      pb.feedback = '🤝 Stalemate! Hit 🔄 Reset Duel and try to keep Black moving!';
      playClubSound('wrong');
      ctx.renderChessHubView();
      return;
    }

    pb.turn = 'b';
    pb.botThinking = true;
    const snapLevelIdx = pb.levelIdx;
    const snapHistLen = pb.history.length;
    playClubSound('move');
    ctx.renderChessHubView();

    setTimeout(() => {
      if (pb.status !== 'playing' || pb.levelIdx !== snapLevelIdx || pb.history.length !== snapHistLen) return;
      pb.board = applySimpleMove(pb.board, botMv.fromR, botMv.fromC, botMv.toR, botMv.toC);
      pb.turn = 'w';
      pb.botThinking = false;
      playClubSound('capture');

      // Check if White lost all pawns or got checkmated/stalemated
      let whitePawns = 0;
      for (let rr = 0; rr < 8; rr++) for (let cc = 0; cc < 8; cc++) if (pb.board[rr][cc] === 'P') whitePawns++;
      const nextWhiteLegal = getLegalMovesSimple(pb.board, 'w');

      if (whitePawns === 0) {
        pb.status = 'lost';
        pb.feedback = '💥 All White pawns were stopped! Hit ↩️ Undo or 🔄 Reset!';
        playClubSound('wrong');
      } else if (nextWhiteLegal.length === 0) {
        pb.status = 'lost';
        pb.feedback = isKingInCheck(pb.board, 'w')
          ? '💥 Checkmated by Black Bot! Try again!'
          : '🤝 Stalemate — no legal moves! Try again!';
        playClubSound('wrong');
      }
      ctx.renderChessHubView();
    }, 300);
  };

  function markBreakoutWin(pb, mc, msg) {
    pb.status = 'won';
    pb.feedback = msg;
    const lvl = PAWN_BREAKOUT_LEVELS[pb.levelIdx];
    if (!pb.solvedIds.includes(lvl.id)) {
      pb.solvedIds.push(lvl.id);
      const hId = mc.house || 'victory';
      const rec = evaluateHighScoreRecord(
        mc.highScores.pawn_breakout,
        hId,
        pb.solvedIds.length,
        'Pawn Breakout',
        'wins',
      );
      if (rec) mc.recordBanner = rec;
      if (pb.solvedIds.length % 2 === 0) {
        bankHousePoints(hId, 1, 'Pawn Breakout', `${pb.solvedIds.length} endgames won`);
      }
      ctx.saveChessState();
    }
    playClubSound('win');
    ctx.renderChessHubView();
  }
}
