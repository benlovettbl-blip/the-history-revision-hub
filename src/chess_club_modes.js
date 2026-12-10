/**
 * The History Portal Chess Club — 7 Interactive Classroom & Touch-TV Game Modes
 * Built for zero-prep teacher ease and giant smartboard pupil touch controls.
 */

import { HOUSES, SCORING_RULES, BETH_HARMON_PUZZLES, BEGINNER_ROOKIE_PUZZLES } from './chess_data.js';
import { renderChessPiece, renderPieceStyleDropdown } from './chess_piece_styles.js';
import {
  ALL_STORM_PUZZLES,
  STORM_TIER1_MATES,
  STORM_TIER2_TACTICS,
  BLUNDER_PUZZLES,
  MATE_IN_2_PUZZLES,
  getLegalMovesSimple,
  applySimpleMove,
  isCheckmatePosition,
} from './chess_puzzle_bank.js';
import {
  createDefaultMiniChallengesState,
  ensureMiniState,
  renderClubRecordConfettiBanner,
  evaluateHighScoreRecord,
  renderPuzzleSurvivalMode,
  renderSquareSniperMode,
  renderKnightSprintMode,
  renderSpotBlunderMode,
  renderSoloChessMode,
  renderDodgeSnipersMode,
  renderMemoryBoardMode,
  renderPawnBreakoutMode,
  tickMiniChallengesClock,
  registerMiniChallengeHandlers,
} from './chess_mini_challenges.js';

// ============================================================================
// SOUND EFFECTS (Pure Web Audio API — Zero External Assets Required)
// ============================================================================
export function playClubSound(kind = 'tap') {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window.__chessSharedAudioCtx || window.__chessSharedAudioCtx.state === 'closed') {
      window.__chessSharedAudioCtx = new AudioCtx();
    }
    const ctx = window.__chessSharedAudioCtx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const tone = (freq, start, dur, type = 'triangle', vol = 0.22) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.04);
    };

    if (kind === 'tick') {
      tone(520, 0, 0.05, 'sine', 0.12);
    } else if (kind === 'win' || kind === 'bounty') {
      tone(523.25, 0, 0.16, 'triangle', 0.25);
      tone(659.25, 0.12, 0.16, 'triangle', 0.25);
      tone(783.99, 0.24, 0.18, 'triangle', 0.26);
      tone(1046.5, 0.38, 0.45, 'triangle', 0.3);
    } else if (kind === 'gong') {
      // Dramatic Chair-Swap Siren + Brass Gong!
      tone(220, 0, 0.9, 'sawtooth', 0.28);
      tone(440, 0, 0.7, 'triangle', 0.25);
      tone(880, 0.25, 0.35, 'square', 0.18);
      tone(660, 0.55, 0.35, 'square', 0.18);
      tone(880, 0.85, 0.55, 'triangle', 0.28);
    } else if (kind === 'check') {
      // Urgent 2-tone Check alert chime (distinct from win fanfare!)
      tone(880, 0, 0.11, 'triangle', 0.26);
      tone(659.25, 0.09, 0.18, 'triangle', 0.26);
      tone(987.77, 0.2, 0.22, 'sine', 0.22);
    } else if (kind === 'draw') {
      // Neutral balanced cadence for Stalemate / Draw
      tone(523.25, 0, 0.14, 'triangle', 0.2);
      tone(440, 0.13, 0.16, 'triangle', 0.2);
      tone(523.25, 0.28, 0.28, 'sine', 0.2);
    } else if (kind === 'premove') {
      // Crisp light tactile pop when queuing a pre-move
      tone(740, 0, 0.045, 'sine', 0.14);
    } else if (kind === 'capture') {
      tone(420, 0, 0.06, 'triangle', 0.2);
      tone(300, 0.035, 0.07, 'sine', 0.18);
    } else if (kind === 'wrong') {
      tone(240, 0, 0.18, 'sawtooth', 0.2);
      tone(180, 0.15, 0.28, 'sawtooth', 0.2);
    } else if (kind === 'move') {
      tone(600, 0, 0.06, 'sine', 0.15);
    }
  } catch (e) {}
}

// ============================================================================
// 1. CHAOS WHEEL DEFINITIONS
// ============================================================================
export const CHAOS_WHEEL_TWISTS = [
  {
    id: 'chair_swap',
    icon: '🔄',
    title: 'THE CHAIR-SWAP GONG!',
    badge: 'Pupil Favourite',
    color: '#dc2626',
    pupilRule:
      'Play normal chess — BUT when the secret TV Siren rings (between 2 and 4 minutes), BOTH players must jump up, SWAP CHAIRS, and finish the game playing with their opponent’s pieces!',
    tip: 'Tip: Don’t make your position TOO strong early on, or you might have to play against it!',
    hasSecretGong: true,
  },
  {
    id: 'king_of_hill',
    icon: '⛰️',
    title: 'KING OF THE HILL!',
    badge: 'Fast & Aggressive',
    color: '#0284c7',
    pupilRule:
      'Normal checkmate still wins — PLUS if you march your King safely onto ANY of the 4 very middle squares of the board (d4, e4, d5, or e5) without being in check, you WIN ON THE SPOT!',
    tip: 'Tip: Guard the 4 centre squares like your life depends on it!',
  },
  {
    id: 'no_queens',
    icon: '🚫',
    title: 'NO-QUEEN BRAWL!',
    badge: 'Equaliser',
    color: '#7c3aed',
    pupilRule:
      'Before Move 1, BOTH players take their Queens off the board and put them in the box! Fight it out using pure Knights, Bishops, Rooks, and Pawns!',
    tip: 'Tip: No early Queen traps today — develop your Knights and Rooks fast!',
  },
  {
    id: 'david_goliath',
    icon: '⚖️',
    title: 'DAVID vs GOLIATH ODDS!',
    badge: 'Fair Handicap',
    color: '#d97706',
    pupilRule:
      'Check your Ladder Rank! If one player is 3+ rungs higher on the Ladder, they take 1 ROOK off the board before Move 1 (if 1–2 rungs higher, take 1 KNIGHT off)!',
    tip: 'Tip: Underdogs — trade pieces down! Favourites — attack with everything left!',
  },
  {
    id: 'knightmare',
    icon: '🐴',
    title: 'CAVALRY STAMPEDE!',
    badge: 'Double Bonus',
    color: '#059669',
    pupilRule:
      'Normal rules, EXCEPT Knights are royal heroes today: if you deliver Checkmate with a Knight (or capture the enemy Queen with a Knight), your Team wins DOUBLE POINTS!',
    tip: 'Tip: Keep your jumping Knights alive — nobody sees the L-shape coming!',
  },
  {
    id: 'vip_pawn',
    icon: '🛡️',
    title: 'PROTECT THE VIP PAWN!',
    badge: 'Bodyguard Mode',
    color: '#be185d',
    pupilRule:
      'Before Move 1, point to your middle King-pawn (e2 for White, e7 for Black). That pawn is your VIP! If your VIP pawn gets captured at ANY point, you LOSE IMMEDIATELY! (Normal checkmate also wins.)',
    tip: 'Tip: Surround your VIP pawn with bodyguards before attacking!',
  },
  {
    id: 'traitor_pawn',
    icon: '🕵️',
    title: 'ONE TRAITOR PAWN!',
    badge: 'Mind Games',
    color: '#4338ca',
    pupilRule:
      'ONCE during the whole game, instead of moving your own piece, you may shout "TRAITOR!" and push ONE of your opponent’s pawns 1 empty square forward (cannot capture or expose their King to check)!',
    tip: 'Tip: Save your Traitor call for the perfect moment to block their Bishop or open their King!',
  },
  {
    id: 'blitz_count',
    icon: '⚡',
    title: '5-MINUTE PIECE COUNTDOWN!',
    badge: 'Speed Round',
    color: '#b45309',
    pupilRule:
      '5 minutes on the TV clock! Checkmate wins immediately — if the bell rings first, Hands Off Pieces and add up your surviving army (Queen=9, Rook=5, Bishop=3, Knight=3, Pawn=1). Highest score wins!',
    tip: 'Tip: Grab every free pawn and protect your heavy pieces!',
  },
];

// ============================================================================
// 2. BOUNTY BOARD CHALLENGES
// ============================================================================
export const CLUB_BOUNTIES = [
  {
    id: 'b_pawn_mate',
    icon: '♟️',
    title: 'Humble Pawn Checkmate',
    desc: 'Deliver the final checkmate move using a 1-point Pawn!',
    pts: 4,
    color: '#dc2626',
  },
  {
    id: 'b_knight_fork',
    icon: '🐴',
    title: 'Royal Knight Fork',
    desc: 'Attack your opponent’s King AND Queen at the exact same time with a Knight!',
    pts: 3,
    color: '#7c3aed',
  },
  {
    id: 'b_giant_slayer',
    icon: '🗡️',
    title: 'Giant Slayer',
    desc: 'Win a game against someone ranked 3 or more places higher than you!',
    pts: 4,
    color: '#d97706',
  },
  {
    id: 'b_castle_win',
    icon: '🏰',
    title: 'Fortress Commander',
    desc: 'Castle your King in your first 7 moves AND go on to win the game!',
    pts: 2,
    color: '#0284c7',
  },
  {
    id: 'b_twin_towers',
    icon: '♖',
    title: 'Twin Towers Survivor',
    desc: 'Win by checkmate with BOTH of your Rooks still alive on the board!',
    pts: 2,
    color: '#059669',
  },
  {
    id: 'b_double_queen',
    icon: '👑',
    title: 'Double Queen Coronation',
    desc: 'March a Pawn to the far side to make a 2nd Queen while your 1st Queen is alive!',
    pts: 3,
    color: '#db2777',
  },
  {
    id: 'b_coach_buddy',
    icon: '🤝',
    title: 'Grandmaster Coach',
    desc: 'Teach a newer club member a chess trick or play a friendly coaching game together!',
    pts: 3,
    color: '#0d9488',
  },
  {
    id: 'b_center_mate',
    icon: '🎯',
    title: 'Middle-of-the-Board Mate',
    desc: 'Checkmate the enemy King while it is standing in the middle 4 ranks (ranks 3–6)!',
    pts: 3,
    color: '#4f46e5',
  },
];

// ============================================================================
// 3. PUZZLE STORM — 90 VERIFIED TACTICAL, BLUNDER & MATE-IN-2 PUZZLES
// ============================================================================
export const PUZZLE_STORM_DECK = ALL_STORM_PUZZLES;

// ============================================================================
// 4. COMPLETE LEGAL CHESS ENGINE FOR TOUCH-TV 5-SECOND RELAY BULLET
// ============================================================================
// Use SOLID filled Unicode chess glyphs for BOTH sides so White pieces (#fff fill + dark outline)
// never fade into cream squares on Windows Segoe UI Symbol!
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

const PIECE_POINTS = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export function createInitialRelayGame(whiteHouse = 'victory', blackHouse = 'warrior', shotLimit = 8) {
  return {
    board: [
      ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
      ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
      ['.', '.', '.', '.', '.', '.', '.', '.'],
      ['.', '.', '.', '.', '.', '.', '.', '.'],
      ['.', '.', '.', '.', '.', '.', '.', '.'],
      ['.', '.', '.', '.', '.', '.', '.', '.'],
      ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
    ],
    turn: 'w',
    castling: { K: true, Q: true, k: true, q: true },
    enPassant: null, // [r, c]
    selected: null, // [r, c]
    lastMove: null, // { from: [r,c], to: [r,c] }
    history: [],
    status: 'ready', // 'ready' | 'playing' | 'paused' | 'checkmate' | 'stalemate' | 'awarded'
    winnerSide: null, // 'w' | 'b' | 'draw'
    whiteHouse,
    blackHouse,
    shotLimit, // 5, 8, 10, or 0 (untimed)
    shotRemaining: shotLimit,
    moveCount: 0,
    bannerMsg: 'Line up in two queues in front of the TV! Tap ▶ START RELAY when ready!',
  };
}

function isWhiteCode(ch) {
  return ch >= 'A' && ch <= 'Z';
}
function isBlackCode(ch) {
  return ch >= 'a' && ch <= 'z';
}
function sideOfPiece(ch) {
  if (!ch || ch === '.') return null;
  return isWhiteCode(ch) ? 'w' : 'b';
}
function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function cloneBoard(b) {
  return b.map((row) => [...row]);
}

function findKing(board, side) {
  const target = side === 'w' ? 'K' : 'k';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === target) return [r, c];
    }
  }
  return null;
}

export function isSquareAttacked(board, targetR, targetC, bySide) {
  // Pawn attacks
  const pawnRow = bySide === 'w' ? targetR + 1 : targetR - 1;
  const pawnChar = bySide === 'w' ? 'P' : 'p';
  if (inBounds(pawnRow, targetC - 1) && board[pawnRow][targetC - 1] === pawnChar) return true;
  if (inBounds(pawnRow, targetC + 1) && board[pawnRow][targetC + 1] === pawnChar) return true;

  // Knight attacks
  const knightChar = bySide === 'w' ? 'N' : 'n';
  const kJumps = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of kJumps) {
    const nr = targetR + dr;
    const nc = targetC + dc;
    if (inBounds(nr, nc) && board[nr][nc] === knightChar) return true;
  }

  // King attacks
  const kingChar = bySide === 'w' ? 'K' : 'k';
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = targetR + dr;
      const nc = targetC + dc;
      if (inBounds(nr, nc) && board[nr][nc] === kingChar) return true;
    }
  }

  // Orthogonal sliders (Rook / Queen)
  const rookChar = bySide === 'w' ? 'R' : 'r';
  const queenChar = bySide === 'w' ? 'Q' : 'q';
  const orthoDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of orthoDirs) {
    let nr = targetR + dr;
    let nc = targetC + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p !== '.') {
        if (p === rookChar || p === queenChar) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Diagonal sliders (Bishop / Queen)
  const bishopChar = bySide === 'w' ? 'B' : 'b';
  const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let nr = targetR + dr;
    let nc = targetC + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p !== '.') {
        if (p === bishopChar || p === queenChar) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

export function isKingInCheck(board, side) {
  const kp = findKing(board, side);
  if (!kp) return false;
  return isSquareAttacked(board, kp[0], kp[1], side === 'w' ? 'b' : 'w');
}

function applyRawMoveOnClone(board, move) {
  const nb = cloneBoard(board);
  const piece = nb[move.fromR][move.fromC];
  nb[move.fromR][move.fromC] = '.';

  if (move.isEnPassant) {
    nb[move.fromR][move.toC] = '.';
  }
  if (move.castleRookFrom && move.castleRookTo) {
    const rPiece = nb[move.castleRookFrom[0]][move.castleRookFrom[1]];
    nb[move.castleRookFrom[0]][move.castleRookFrom[1]] = '.';
    nb[move.castleRookTo[0]][move.castleRookTo[1]] = rPiece;
  }

  let placed = piece;
  if (piece === 'P' && move.toR === 0) placed = 'Q';
  if (piece === 'p' && move.toR === 7) placed = 'q';
  nb[move.toR][move.toC] = placed;
  return nb;
}

export function getLegalMovesForSquare(game, r, c) {
  const board = game.board;
  const piece = board[r][c];
  const side = sideOfPiece(piece);
  if (!side || side !== game.turn) return [];

  const enemy = side === 'w' ? 'b' : 'w';
  const pseudo = [];
  const lower = piece.toLowerCase();

  if (lower === 'p') {
    const dir = side === 'w' ? -1 : 1;
    const startRank = side === 'w' ? 6 : 1;
    const oneR = r + dir;
    if (inBounds(oneR, c) && board[oneR][c] === '.') {
      pseudo.push({ fromR: r, fromC: c, toR: oneR, toC: c });
      const twoR = r + dir * 2;
      if (r === startRank && board[twoR][c] === '.') {
        pseudo.push({ fromR: r, fromC: c, toR: twoR, toC: c, doublePush: true });
      }
    }
    for (const dc of [-1, 1]) {
      const nc = c + dc;
      if (!inBounds(oneR, nc)) continue;
      if (sideOfPiece(board[oneR][nc]) === enemy) {
        pseudo.push({ fromR: r, fromC: c, toR: oneR, toC: nc });
      } else if (
        game.enPassant &&
        game.enPassant[0] === oneR &&
        game.enPassant[1] === nc
      ) {
        pseudo.push({ fromR: r, fromC: c, toR: oneR, toC: nc, isEnPassant: true });
      }
    }
  } else if (lower === 'n') {
    const jumps = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of jumps) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && sideOfPiece(board[nr][nc]) !== side) {
        pseudo.push({ fromR: r, fromC: c, toR: nr, toC: nc });
      }
    }
  } else if (lower === 'b' || lower === 'r' || lower === 'q') {
    const dirs = [];
    if (lower === 'b' || lower === 'q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    if (lower === 'r' || lower === 'q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const occ = sideOfPiece(board[nr][nc]);
        if (!occ) {
          pseudo.push({ fromR: r, fromC: c, toR: nr, toC: nc });
        } else {
          if (occ === enemy) pseudo.push({ fromR: r, fromC: c, toR: nr, toC: nc });
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  } else if (lower === 'k') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && sideOfPiece(board[nr][nc]) !== side) {
          pseudo.push({ fromR: r, fromC: c, toR: nr, toC: nc });
        }
      }
    }
    // Castling
    if (!isKingInCheck(board, side)) {
      const homeR = side === 'w' ? 7 : 0;
      const rookCh = side === 'w' ? 'R' : 'r';
      if (r === homeR && c === 4) {
        const canKS = side === 'w' ? game.castling?.K : game.castling?.k;
        const canQS = side === 'w' ? game.castling?.Q : game.castling?.q;
        if (
          canKS &&
          board[homeR][5] === '.' &&
          board[homeR][6] === '.' &&
          board[homeR][7] === rookCh &&
          !isSquareAttacked(board, homeR, 5, enemy) &&
          !isSquareAttacked(board, homeR, 6, enemy)
        ) {
          pseudo.push({
            fromR: homeR,
            fromC: 4,
            toR: homeR,
            toC: 6,
            castleRookFrom: [homeR, 7],
            castleRookTo: [homeR, 5],
          });
        }
        if (
          canQS &&
          board[homeR][3] === '.' &&
          board[homeR][2] === '.' &&
          board[homeR][1] === '.' &&
          board[homeR][0] === rookCh &&
          !isSquareAttacked(board, homeR, 3, enemy) &&
          !isSquareAttacked(board, homeR, 2, enemy)
        ) {
          pseudo.push({
            fromR: homeR,
            fromC: 4,
            toR: homeR,
            toC: 2,
            castleRookFrom: [homeR, 0],
            castleRookTo: [homeR, 3],
          });
        }
      }
    }
  }

  return pseudo.filter((mv) => {
    const after = applyRawMoveOnClone(board, mv);
    return !isKingInCheck(after, side);
  });
}

export function getAllLegalMoves(game) {
  const all = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (sideOfPiece(game.board[r][c]) === game.turn) {
        all.push(...getLegalMovesForSquare(game, r, c));
      }
    }
  }
  return all;
}

export function executeRelayMove(game, move, isPanicAutoMove = false) {
  // Snapshot for instant 1-tap Takeback on the Relay Board
  game.history.push(
    JSON.parse(
      JSON.stringify({
        board: game.board,
        turn: game.turn,
        castling: game.castling,
        enPassant: game.enPassant,
        lastMove: game.lastMove,
        moveCount: game.moveCount,
        status: game.status,
        winnerSide: game.winnerSide,
      }),
    ),
  );
  if (game.history.length > 30) game.history.shift();

  const movingPiece = game.board[move.fromR][move.fromC];
  const captured = move.isEnPassant ? (game.turn === 'w' ? 'p' : 'P') : game.board[move.toR][move.toC];

  // Update castling rights
  if (movingPiece === 'K') {
    game.castling.K = false;
    game.castling.Q = false;
  } else if (movingPiece === 'k') {
    game.castling.k = false;
    game.castling.q = false;
  }
  if ((move.fromR === 7 && move.fromC === 0) || (move.toR === 7 && move.toC === 0)) game.castling.Q = false;
  if ((move.fromR === 7 && move.fromC === 7) || (move.toR === 7 && move.toC === 7)) game.castling.K = false;
  if ((move.fromR === 0 && move.fromC === 0) || (move.toR === 0 && move.toC === 0)) game.castling.q = false;
  if ((move.fromR === 0 && move.fromC === 7) || (move.toR === 0 && move.toC === 7)) game.castling.k = false;

  game.board = applyRawMoveOnClone(game.board, move);
  game.enPassant = move.doublePush
    ? [Math.floor((move.fromR + move.toR) / 2), move.fromC]
    : null;
  game.lastMove = { from: [move.fromR, move.fromC], to: [move.toR, move.toC] };
  game.slideAnimAt = Date.now();
  game.selected = null;
  game.moveCount = (game.moveCount || 0) + 1;
  game.turn = game.turn === 'w' ? 'b' : 'w';
  game.shotRemaining = game.shotLimit || 0;

  const sqFrom = `${String.fromCharCode(97 + move.fromC)}${8 - move.fromR}`;
  const sqTo = `${String.fromCharCode(97 + move.toC)}${8 - move.toR}`;

  const nextLegal = getAllLegalMoves(game);
  const inCheck = isKingInCheck(game.board, game.turn);

  if (nextLegal.length === 0) {
    if (inCheck) {
      game.status = 'checkmate';
      game.winnerSide = game.turn === 'w' ? 'b' : 'w';
      const wHouseId = game.winnerSide === 'w' ? game.whiteHouse : game.blackHouse;
      const wHouseName = HOUSES[wHouseId]?.name || wHouseId;
      game.bannerMsg = `🏆 CHECKMATE!! ${wHouseName.toUpperCase()} WINS THE RELAY! Tap "Award +5 Team Points" below!`;
      playClubSound('win');
    } else {
      game.status = 'stalemate';
      game.winnerSide = 'draw';
      game.bannerMsg = `🤝 STALEMATE DRAW! Tap "Award +2 Team Points Each" below!`;
      playClubSound('win');
    }
    return;
  }

  if (isPanicAutoMove) {
    game.bannerMsg = `⏰ SHOT CLOCK BUZZER! Auto-played ${sqFrom}→${sqTo}! NEXT PUPIL IN LINE (${game.turn === 'w' ? 'WHITE ♔' : 'BLACK ♚'}) — GO!`;
    playClubSound('wrong');
  } else if (inCheck) {
    game.bannerMsg = `🚨 CHECK!! (${sqFrom}→${sqTo}) — NEXT PUPIL FOR ${game.turn === 'w' ? 'WHITE ♔' : 'BLACK ♚'}, SAVE YOUR KING!`;
    playClubSound('bounty');
  } else {
    const capTxt = captured && captured !== '.' ? ' (Captured!)' : '';
    game.bannerMsg = `✓ Played ${sqFrom}→${sqTo}${capTxt}! RUN TO BACK OF LINE — ${game.turn === 'w' ? 'WHITE ♔' : 'BLACK ♚'} UP NEXT!`;
    playClubSound('move');
  }
}

export function computeMaterialScore(board) {
  let w = 0;
  let b = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const ch = board[r][c];
      if (ch === '.') continue;
      const val = PIECE_POINTS[ch.toLowerCase()] || 0;
      if (isWhiteCode(ch)) w += val;
      else b += val;
    }
  }
  return { w, b };
}

// ============================================================================
// 5. DEFAULT CLUB MODES STATE FACTORY
// ============================================================================
export function createDefaultClubModesState() {
  return {
    activeMode: 'hub', // 'hub' | 'chaos' | 'bughouse' | 'throne' | 'civilwar' | 'relay' | 'storm' | 'bounties'
    tvFullscreen: false,

    // 1. Chaos Wheel
    chaosSelectedId: 'chair_swap',
    chaosSpinning: false,
    gongArmed: false,
    gongFireAt: 0,
    gongFiredBanner: false,

    // 2. 2v2 Bughouse
    bughouseMatches: [],
    bughouseExtraSingles: [],

    // 3. Hold the Throne
    throneMonarchId: '',
    throneStreak: 0,
    throneQueueIds: [],
    throneHistory: [],

    // 4. Team Tug-of-War (Tug of War)
    civilWarTeamA: ['victory', 'dreadnought'], // Fleet Alliance
    civilWarTeamB: ['warrior', 'invincible'], // Iron Alliance
    civilWarScoreA: 0,
    civilWarScoreB: 0,
    civilWarBoards: [],

    // 5. 5-Second Touch-TV Relay Chess
    relayGame: createInitialRelayGame('victory', 'warrior', 8),

    // 6. Team Puzzle Storm
    stormHouse: 'victory',
    stormTier: 'standard', // 'standard' | 'grandmaster'
    stormRunning: false,
    stormTimeLeft: 120,
    stormDuration: 120,
    stormLives: 3,
    stormScore: 0,
    stormStreak: 0,
    stormBestStreak: 0,
    stormSubStep: 0,
    stormLastOppMove: null,
    stormDeckOrder: [],
    stormDeckPos: 0,
    stormBoard: null,
    stormSelected: null,
    stormFeedback: '',
    stormHighScores: {
      victory: 0,
      warrior: 0,
      dreadnought: 0,
      invincible: 0,
    },
    stormGrandmasterHighScores: {
      victory: 0,
      warrior: 0,
      dreadnought: 0,
      invincible: 0,
    },
    stormRecordBanner: null,

    // 7. Bounty Board
    bountySelectedPlayerId: '',
    bountyClaimsLog: [],

    // 8. 8 Quick-Fire Mini-Challenges Arcade
    miniChallenges: createDefaultMiniChallengesState(),
  };
}

// ============================================================================
// 6. SHARED UI HELPERS (PLAIN-ENGLISH HYBRID GUIDE + TOP NAV)
// ============================================================================
function renderHybridModeGuideCard({
  title,
  modeType = 'both', // 'both' | 'physical'
  staffSteps = [],
  physicalSteps = '',
  laptopSteps = '',
  accent = '#0284c7',
  compact = false,
}) {
  const isBoth = modeType === 'both';
  const badgeHtml = isBoth
    ? `<span style="background: #dcfce7; color: #166534; border: 1px solid #86efac; padding: 2px 9px; border-radius: 999px; font-size: 0.72rem; font-weight: 900;">♟️ + 💻 BOTH Physical Boards &amp; Laptops</span>`
    : `<span style="background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; padding: 2px 9px; border-radius: 999px; font-size: 0.72rem; font-weight: 900;">♟️ Physical Boards + Touch TV</span>`;

  return `
    <details open style="background: #ffffff; border: 2px solid ${accent}; border-radius: 12px; padding: ${compact ? '8px 14px' : '10px 16px'}; margin-bottom: ${compact ? '10px' : '14px'}; box-shadow: 0 3px 10px rgba(15, 23, 42, 0.05);">
      <summary style="cursor: pointer; list-style: none; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; font-weight: 900; color: #0f172a; font-size: 0.84rem;">
        <span style="display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <span style="color: ${accent};">📢 ${title}</span>
          ${badgeHtml}
        </span>
        <span style="font-size: 0.72rem; color: #64748b; font-weight: 800;">▾ Tap to hide / show instructions</span>
      </summary>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-top: 10px; padding-top: 10px; border-top: 1px solid #e2e8f0;">
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 9px; padding: 9px 11px;">
          <div style="font-size: 0.72rem; font-weight: 900; color: ${accent}; text-transform: uppercase; margin-bottom: 4px;">🧑‍🏫 For You (Staff)</div>
          <div style="font-size: 0.81rem; font-weight: 700; color: #0f172a; line-height: 1.4;">
            ${staffSteps.map((s, idx) => `<div><strong>${idx + 1}.</strong> ${s}</div>`).join('')}
          </div>
        </div>
        <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 9px; padding: 9px 11px;">
          <div style="font-size: 0.72rem; font-weight: 900; color: #92400e; text-transform: uppercase; margin-bottom: 4px;">♟️ Pupils on Physical Boards</div>
          <div style="font-size: 0.81rem; font-weight: 700; color: #0f172a; line-height: 1.4;">${physicalSteps}</div>
        </div>
        <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 9px; padding: 9px 11px;">
          <div style="font-size: 0.72rem; font-weight: 900; color: #0369a1; text-transform: uppercase; margin-bottom: 4px;">💻 Pupils on Laptops</div>
          <div style="font-size: 0.81rem; font-weight: 700; color: #0f172a; line-height: 1.4;">${laptopSteps}</div>
        </div>
      </div>
    </details>
  `;
}

function formatClubRoundClock(chessState, fallbackMins = 8) {
  const secsTotal =
    typeof chessState.sessionTimeRemaining === 'number'
      ? chessState.sessionTimeRemaining
      : fallbackMins * 60;
  const m = Math.floor(secsTotal / 60);
  const s = secsTotal % 60;
  return {
    secsTotal,
    formatted: `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
    isUrgent: secsTotal > 0 && secsTotal <= 120,
    isZero: secsTotal === 0,
    running: Boolean(chessState.sessionTimerRunning),
    hasActiveOrPausedRound:
      Boolean(chessState.sessionTimerRunning) ||
      Boolean(chessState.roundTimerExpiredAlert) ||
      (typeof chessState.sessionTimeRemaining === 'number' &&
        typeof chessState.roundTimerDuration === 'number' &&
        chessState.sessionTimeRemaining > 0 &&
        chessState.sessionTimeRemaining < chessState.roundTimerDuration),
  };
}

function renderInlineChaosRoundClockControl(chessState, defaultMins = 8) {
  const clk = formatClubRoundClock(chessState, defaultMins);
  if (!clk.hasActiveOrPausedRound) {
    return `
      <div style="display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap;">
        <button type="button" onclick="window.setRoundTimer(${defaultMins})" style="background: #0f172a; color: #4ade80; border: 2px solid #334155; border-radius: 12px; padding: 14px 20px; font-size: 1rem; font-weight: 900; cursor: pointer; box-shadow: 0 4px 12px rgba(15,23,42,0.18);">
          ⏱ Start ${defaultMins}-Min Round Clock
        </button>
        ${
          defaultMins !== 5
            ? `<button type="button" onclick="window.setRoundTimer(5)" style="background: #f8fafc; color: #334155; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 12px 12px; font-size: 0.85rem; font-weight: 900; cursor: pointer;" title="Start a 5-minute blitz clock">5m</button>`
            : `<button type="button" onclick="window.setRoundTimer(8)" style="background: #f8fafc; color: #334155; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 12px 12px; font-size: 0.85rem; font-weight: 800; cursor: pointer;" title="Start an 8-minute clock">8m</button>`
        }
        <button type="button" onclick="window.setRoundTimer(10)" style="background: #f8fafc; color: #334155; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 12px 12px; font-size: 0.85rem; font-weight: 900; cursor: pointer;" title="Start a 10-minute clock">10m</button>
      </div>
    `;
  }

  const digitColor = clk.isZero ? '#ef4444' : clk.isUrgent ? '#fbbf24' : '#4ade80';
  const borderCol = clk.isZero ? '#ef4444' : clk.isUrgent ? '#f59e0b' : '#22c55e';
  return `
    <div style="display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; background: #020617; border: 2.5px solid ${borderCol}; border-radius: 12px; padding: 8px 14px; box-shadow: 0 6px 18px rgba(15,23,42,0.28);">
      <span style="font-size: 0.78rem; font-weight: 900; letter-spacing: 0.05em; color: #94a3b8; text-transform: uppercase;">⏱ Round:</span>
      <span class="chess-live-round-clock" data-dark="true" style="font-family: 'JetBrains Mono', 'Courier New', monospace; font-size: 1.65rem; font-weight: 900; line-height: 1; min-width: 78px; text-align: center; color: ${digitColor}; text-shadow: 0 0 14px rgba(74,222,128,0.28);">
        ${clk.formatted}
      </span>
      <button type="button" onclick="window.toggleSessionTimer()" style="background: ${clk.running ? '#334155' : '#16a34a'}; color: #ffffff; border: 1px solid ${clk.running ? '#64748b' : '#4ade80'}; border-radius: 8px; padding: 7px 12px; font-size: 0.84rem; font-weight: 900; cursor: pointer;">
        ${clk.running ? '⏸ Pause' : '▶ Resume'}
      </button>
      <button type="button" onclick="window.adjustRoundTimer(60)" style="background: #1e293b; color: #38bdf8; border: 1px solid #0284c7; border-radius: 8px; padding: 7px 10px; font-size: 0.82rem; font-weight: 900; cursor: pointer;" title="Add 1 minute">+1m</button>
      <button type="button" onclick="window.setRoundTimer(${defaultMins})" style="background: #1e293b; color: #cbd5e1; border: 1px solid #475569; border-radius: 8px; padding: 7px 10px; font-size: 0.82rem; font-weight: 800; cursor: pointer;" title="Restart ${defaultMins}-minute clock">↺ ${defaultMins}m</button>
      <button type="button" onclick="window.resetSessionTimer(); window.dismissRoundTimerAlert && window.dismissRoundTimerAlert();" style="background: #450a0a; color: #fca5a5; border: 1px solid #dc2626; border-radius: 8px; padding: 7px 10px; font-size: 0.82rem; font-weight: 800; cursor: pointer;" title="Stop and hide clock">✕ Stop</button>
    </div>
  `;
}

function renderModeTopBar(cms, chessState, modeTitle, modeIcon, sortedHouses = []) {
  const isPupilMode = chessState.userRole !== 'teacher' || Boolean(chessState.isPupilPreview);
  const undoCount = Array.isArray(chessState.undoStack) ? chessState.undoStack.length : 0;
  const isFs = Boolean(cms.tvFullscreen);
  const topClk = formatClubRoundClock(chessState, 8);
  const liveSessionMode = chessState.clubSession?.activeMode || 'none';
  const isBroadcasting = !isPupilMode && liveSessionMode && liveSessionMode !== 'none';
  return `
    <div style="background: #0f172a; color: #ffffff; border-radius: 12px; padding: 8px 14px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; border: 2px solid #334155;">
      <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
        ${
          cms.activeMode !== 'hub'
            ? `
          <button type="button" onclick="window.selectClubGameMode('hub')" style="background: #334155; color: #ffffff; border: 1.5px solid #64748b; padding: 7px 13px; border-radius: 8px; font-weight: 800; font-size: 0.84rem; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
            ${isPupilMode ? '← All Mini-Challenges' : '← All Club Games'}
          </button>
        `
            : ''
        }
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 1.3rem;">${modeIcon}</span>
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.12rem; font-weight: 800; color: #fbbf24;">
            ${modeTitle}
          </span>
        </div>
        ${
          isBroadcasting
            ? `
          <div style="display: inline-flex; align-items: center; gap: 6px; background: rgba(220, 38, 38, 0.2); border: 1px solid #f87171; border-radius: 999px; padding: 3px 10px; font-size: 0.72rem; font-weight: 900; color: #fecaca;">
            <span>🔴 LIVE ON PUPIL LAPTOPS</span>
            ${
              chessState.userRole === 'teacher'
                ? `<button type="button" onclick="window.stopLiveClubSession()" style="background: #dc2626; color: #ffffff; border: none; border-radius: 999px; padding: 2px 7px; font-size: 0.68rem; font-weight: 900; cursor: pointer;">⏹ Stop</button>`
                : ''
            }
          </div>
        `
            : ''
        }
      </div>

      ${
        sortedHouses && sortedHouses.length > 0
          ? `
        <div style="display: flex; gap: 5px; align-items: center; flex-wrap: wrap;">
          ${sortedHouses
            .map((hs) => {
              const hd = HOUSES[hs.id];
              if (!hd) return '';
              return `<span style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2); padding: 3px 9px; border-radius: 12px; font-size: 0.75rem; font-weight: 800; color: #ffffff;">${hd.name}: <strong style="color: #fbbf24;">${hs.points}</strong></span>`;
            })
            .join('')}
        </div>
      `
          : ''
      }

      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
        ${
          !isPupilMode
            ? `
          <button type="button" onclick="if (window.toggleClubModesFullscreen && ${isFs}) window.toggleClubModesFullscreen(false); window.openLogMatchModal && window.openLogMatchModal();" style="background: #10b981; color: #ffffff; border: 1.5px solid #34d399; padding: 7px 12px; border-radius: 8px; font-weight: 900; font-size: 0.82rem; cursor: pointer;">
            ⚡ Log Match
          </button>
        `
            : ''
        }
        ${
          topClk.hasActiveOrPausedRound
            ? `
          <div style="display: inline-flex; align-items: center; gap: 6px; background: #020617; border: 1.5px solid ${topClk.isZero ? '#ef4444' : topClk.isUrgent ? '#f59e0b' : '#22c55e'}; border-radius: 8px; padding: 4px 10px;">
            <span style="font-size: 0.75rem; color: #94a3b8; font-weight: 800;">⏱</span>
            <span class="chess-live-round-clock" data-dark="true" style="font-family: 'JetBrains Mono', monospace; font-size: 1.08rem; font-weight: 900; min-width: 54px; text-align: center; color: ${topClk.isZero ? '#ef4444' : topClk.isUrgent ? '#fbbf24' : '#4ade80'};">
              ${topClk.formatted}
            </span>
            <button type="button" onclick="window.toggleSessionTimer()" style="background: ${topClk.running ? '#334155' : '#16a34a'}; color: #ffffff; border: none; border-radius: 5px; padding: 3px 7px; font-size: 0.72rem; font-weight: 800; cursor: pointer;">
              ${topClk.running ? '⏸' : '▶'}
            </button>
          </div>
        `
            : ''
        }
        ${renderPieceStyleDropdown({ variant: 'dark' })}
        ${
          !isPupilMode
            ? `
        <button type="button" onclick="window.undoTournamentAction()" ${undoCount === 0 ? 'disabled' : ''} style="background: ${undoCount > 0 ? '#f59e0b' : '#1e293b'}; color: ${undoCount > 0 ? '#0f172a' : '#64748b'}; border: 1.5px solid ${undoCount > 0 ? '#fbbf24' : '#334155'}; padding: 7px 13px; border-radius: 8px; font-weight: 900; font-size: 0.82rem; cursor: ${undoCount > 0 ? 'pointer' : 'not-allowed'};">
          ↩️ Undo${undoCount > 0 ? ` (${undoCount})` : ''}
        </button>
        `
            : ''
        }
        <button type="button" onclick="window.toggleClubModesFullscreen()" style="background: ${isFs ? '#dc2626' : '#0284c7'}; color: #ffffff; border: 1.5px solid ${isFs ? '#f87171' : '#38bdf8'}; padding: 7px 13px; border-radius: 8px; font-weight: 900; font-size: 0.82rem; cursor: pointer;">
          ${isFs ? '✕ Exit Full Screen' : isPupilMode ? '⛶ Full Screen' : '📺 Full-Screen TV Mode'}
        </button>
      </div>
    </div>
  `;
}

// ============================================================================
// 7. RENDERERS FOR HUB + EACH OF THE 7 GAME MODES
// ============================================================================

function renderClubModesHub(cms, chessState = {}) {
  const isPupilMode = chessState.userRole !== 'teacher' || Boolean(chessState.isPupilPreview);
  const hybridModes = [
    {
      id: 'civilwar',
      icon: '⚔️',
      title: 'Team Tug-of-War (Tug-of-War)',
      where: '♟️ + 💻 BOTH Together',
      whereBg: '#dcfce7',
      whereColor: '#166534',
      desc: 'Splits the 4 Teams into 2 giant alliances! Every physical board win tapped on the projector AND every laptop win pulls the live rope automatically.',
      bg: '#eff6ff',
      border: '#93c5fd',
      btnBg: '#2563eb',
    },
    {
      id: 'storm',
      icon: '⚡',
      title: '2-Min Team Puzzle Storm (90 Puzzles!)',
      where: '♟️ + 💻 BOTH Together',
      whereBg: '#dcfce7',
      whereColor: '#166534',
      desc: 'Now with 90 verified puzzles, Standard & Grandmaster Mate-in-2 Tiers, 10x Streak Bonus Time (+5s), and a Confetti Club Record Banner!',
      bg: '#ecfeff',
      border: '#67e8f9',
      btnBg: '#0891b2',
    },
    {
      id: 'bounties',
      icon: '🎯',
      title: 'Live Bounty Hunter Board',
      where: '♟️ + 💻 BOTH Together',
      whereBg: '#dcfce7',
      whereColor: '#166534',
      desc: 'Bonus Team Points + XP for cool tricks (Pawn Checkmate, Knight Fork, Coaching). Tap on the TV or claim straight from a pupil laptop!',
      bg: '#fdf2f8',
      border: '#f9a8d4',
      btnBg: '#db2777',
    },
    {
      id: 'chaos',
      icon: '🎡',
      title: 'Chaos Wheel & Chair-Swap Gong',
      where: '♟️ + 💻 BOTH Together',
      whereBg: '#dcfce7',
      whereColor: '#166534',
      desc: 'Spin the wheel on the projector for wild rules (No Queens, King of the Hill, Chair-Swap Gong)—flashes onto pupil laptops automatically!',
      bg: '#fef2f2',
      border: '#fca5a5',
      btnBg: '#dc2626',
    },
  ];

  const tvOnlyModes = [
    {
      id: 'throne',
      icon: '👑',
      title: 'Hold the Throne (Boss Gauntlet)',
      where: '♟️ Physical Board 1 + TV',
      whereBg: '#fef3c7',
      whereColor: '#92400e',
      desc: 'Winner stays on Board 1 with bigger handicaps each win (lose Knight → Rook → Queen) while the rest of the room plays practice games.',
      bg: '#fffbeb',
      border: '#fcd34d',
      btnBg: '#d97706',
    },
    {
      id: 'bughouse',
      icon: '🤝',
      title: '2v2 "Bughouse" Pass-the-Piece',
      where: '♟️ 2 Physical Boards + TV',
      whereBg: '#fef3c7',
      whereColor: '#92400e',
      desc: 'Put 2 real boards side-by-side! Hand captured pieces to your teammate to drop onto their board. Tap the winning team on the TV.',
      bg: '#f0fdf4',
      border: '#86efac',
      btnBg: '#16a34a',
    },
    {
      id: 'relay',
      icon: '🏃‍♂️',
      title: '5-Second Touch-TV Relay Chess',
      where: '📺 Whole Class at Touch TV',
      whereBg: '#f3e8ff',
      whereColor: '#6b21a8',
      desc: 'Two silent lines at the interactive board—tap 1 move before the shot clock hits 0 and sprint to the back! Great for the last 10 minutes.',
      bg: '#faf5ff',
      border: '#d8b4fe',
      btnBg: '#7c3aed',
    },
  ];

  const miniChallengeModes = [
    {
      id: 'survival',
      icon: '💀',
      title: 'Puzzle Survival (No Clock)',
      where: '📺 3 Lives · Tier 1 → Mate-in-2',
      whereBg: '#fee2e2',
      whereColor: '#991b1b',
      desc: 'No timer! Climb from Rookie Mates through Tactics, Blunders & Forced Mate-in-2s until 3 strikes!',
      bg: '#fef2f2',
      border: '#fca5a5',
      btnBg: '#dc2626',
    },
    {
      id: 'sniper_sq',
      icon: '🎯',
      title: 'Square Sniper (60s Vision Blitz)',
      where: '📺 60s · Coords Toggle & Flip',
      whereBg: '#e0f2fe',
      whereColor: '#075985',
      desc: 'Tap the called square (like f6) as fast as possible with coordinates hidden! 10x streak adds +3s!',
      bg: '#f0f9ff',
      border: '#7dd3fc',
      btnBg: '#0284c7',
    },
    {
      id: 'knight_sprint',
      icon: '🐴',
      title: "Knight's Tour Sprint",
      where: '📺 90s · Shortest-Path Par',
      whereBg: '#d1fae5',
      whereColor: '#065f46',
      desc: 'Hop your Knight in L-shapes to collect all gold ⭐ Stars while dodging red traps! Beat Par for +5s!',
      bg: '#ecfdf5',
      border: '#6ee7b7',
      btnBg: '#059669',
    },
    {
      id: 'blunder',
      icon: '🚨',
      title: 'Spot the Blunder',
      where: '📺 90s · 3 Lives · 20 Traps',
      whereBg: '#ffe4e6',
      whereColor: '#9f1239',
      desc: 'Your opponent just played a terrible ?? move (marked in RED)! Punish it immediately for House points!',
      bg: '#fff1f2',
      border: '#fda4af',
      btnBg: '#e11d48',
    },
    {
      id: 'solo_chess',
      icon: '🧩',
      title: 'Solo Chess (Last Piece Standing)',
      where: '📺 20 Verified Brain-Teasers',
      whereBg: '#f3e8ff',
      whereColor: '#6b21a8',
      desc: 'Every move must capture another piece (max 2 moves per piece) until only ONE piece remains!',
      bg: '#faf5ff',
      border: '#d8b4fe',
      btnBg: '#7c3aed',
    },
    {
      id: 'dodge_snipers',
      icon: '🛡️',
      title: 'Dodge the Snipers',
      where: '📺 60s · Crossfire Survival',
      whereBg: '#ffedd5',
      whereColor: '#9a3412',
      desc: 'Hidden Bishops, Rooks & Knights surround your King — tap the ONLY safe escape square in 60 seconds!',
      bg: '#fff7ed',
      border: '#fdba74',
      btnBg: '#ea580c',
    },
    {
      id: 'memory_board',
      icon: '🧠',
      title: '5-Second Memory Board',
      where: '📺 5s Flash · Rebuild Challenge',
      whereBg: '#e0e7ff',
      whereColor: '#3730a3',
      desc: 'Memorise a chess position in 5 seconds before it vanishes — then rebuild it from the tray!',
      bg: '#eef2ff',
      border: '#a5b4fc',
      btnBg: '#4f46e5',
    },
    {
      id: 'pawn_breakout',
      icon: '🏃',
      title: 'Pawn Breakout vs. Mini-Bot',
      where: '📺 15 Endgame Micro-Duels',
      whereBg: '#fef3c7',
      whereColor: '#92400e',
      desc: 'Promote just ONE pawn past the smart Black Defender Bot across 15 classic endgame breakthroughs!',
      bg: '#fffbeb',
      border: '#fcd34d',
      btnBg: '#b45309',
    },
  ];

  const renderCard = (m) => `
    <div style="background: ${m.bg}; border: 2px solid ${m.border}; border-radius: 14px; padding: 15px 17px; display: flex; flex-direction: column; justify-content: space-between; gap: 11px; box-shadow: 0 4px 10px rgba(0,0,0,0.03);">
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; flex-wrap: wrap;">
          <span style="font-size: 1.9rem; line-height: 1;">${m.icon}</span>
          <span style="background: ${m.whereBg}; color: ${m.whereColor}; border: 1px solid rgba(15,23,42,0.12); font-size: 0.7rem; font-weight: 900; padding: 3px 9px; border-radius: 20px;">
            ${m.where}
          </span>
        </div>
        <h3 style="margin: 0 0 6px 0; font-size: 1.08rem; font-weight: 900; color: #0f172a;">
          ${m.title}
        </h3>
        <p style="margin: 0; font-size: 0.84rem; color: #334155; line-height: 1.4;">
          ${m.desc}
        </p>
      </div>
      <button type="button" onclick="window.selectClubGameMode('${m.id}')" style="width: 100%; background: ${m.btnBg}; color: #ffffff; border: none; border-radius: 9px; padding: 11px 14px; font-size: 0.92rem; font-weight: 900; cursor: pointer; box-shadow: 0 3px 8px rgba(0,0,0,0.15);">
        ▶ Open This Mode
      </button>
    </div>
  `;

  if (isPupilMode) {
    return `
      <div>
        <div style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color: #ffffff; border-radius: 12px; padding: 14px 18px; margin-bottom: 16px; border: 1.5px solid #334155;">
          <div style="font-size: 1.02rem; font-weight: 900; color: #fbbf24; margin-bottom: 4px;">
            🎯 Solo Tactical Mini-Challenges
          </div>
          <div style="font-size: 0.85rem; color: #cbd5e1; line-height: 1.45;">
            Practise your board vision, checkmates, and endgames solo on your own device — zero logins, instant play!
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(245px, 1fr)); gap: 14px;">
          ${miniChallengeModes.map(renderCard).join('')}
        </div>
      </div>
    `;
  }

  return `
    <div>
      <div style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color: #ffffff; border-radius: 12px; padding: 14px 18px; margin-bottom: 16px; border: 1.5px solid #334155;">
        <div style="font-size: 1.02rem; font-weight: 900; color: #fbbf24; margin-bottom: 4px;">
          👋 Zero Prep Needed! Every Mode Banks Both Team Points &amp; Chess XP Automatically
        </div>
        <div style="font-size: 0.85rem; color: #cbd5e1; line-height: 1.45;">
          Pick a mode below. Each one opens with <strong>simple step-by-step instructions</strong> for you, physical-board pupils, and laptop pupils—plus big touch buttons for the projector and <strong>↩️ Undo</strong> at the top if anyone mis-taps.
        </div>
      </div>

      <div style="font-size: 0.82rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; color: #166534; margin-bottom: 8px;">
        ♟️ + 💻 Best for Mixed Rooms (Physical Boards + Laptops Live Together)
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(255px, 1fr)); gap: 14px; margin-bottom: 20px;">
        ${hybridModes.map(renderCard).join('')}
      </div>

      <div style="font-size: 0.82rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; margin-bottom: 8px;">
        ♟️ Physical Boards &amp; Whole-Room Touch TV Classics
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(265px, 1fr)); gap: 14px; margin-bottom: 22px;">
        ${tvOnlyModes.map(renderCard).join('')}
      </div>

      <div style="font-size: 0.82rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; color: #7c3aed; margin-bottom: 8px;">
        🕹️ Quick-Fire Touch-TV Mini-Challenges Arcade (8 New Modes!)
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(245px, 1fr)); gap: 14px;">
        ${miniChallengeModes.map(renderCard).join('')}
      </div>
    </div>
  `;
}

// MODE 1: CHAOS WHEEL + SECRET CHAIR-SWAP GONG
function renderChaosWheelMode(cms, chessState, getShortName) {
  const twist =
    CHAOS_WHEEL_TWISTS.find((t) => t.id === cms.chaosSelectedId) || CHAOS_WHEEL_TWISTS[0];
  const activeBoards = (chessState.activePairings || []).filter((p) => !p.isBye);

  return `
    <style>
      @keyframes relayPieceSlide {
        from { transform: translate(var(--rl-dx, 0%), var(--rl-dy, 0%)); }
        to { transform: translate(0%, 0%); }
      }
    </style>
    ${renderHybridModeGuideCard({
      title: 'How Chaos Wheel Works',
      modeType: 'both',
      staffSteps: [
        'Tap <strong>🎡 SPIN THE CHAOS WHEEL!</strong> below (it broadcasts the rule to open pupil laptops automatically).',
        'Optional: tap <strong>⏱ Start 8-Min Round Clock</strong>.',
        'When games finish, tap the winner below (or let laptop/board players log their own result).',
      ],
      physicalSteps: 'Set up your real chessboard using the rule shown on the big screen. When you finish, tap your winner on the board OR tap "🤝 Log Board Match" on a laptop.',
      laptopSteps: 'Check the rule banner at the top of your screen, then play a Live Online Duel or Bot using that fun rule (where possible)—your XP and Team Points bank automatically!',
      accent: twist.color,
    })}

    ${
      cms.gongFiredBanner
        ? `
      <div style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: #ffffff; border: 4px solid #fde047; border-radius: 16px; padding: 24px; margin-bottom: 16px; text-align: center; box-shadow: 0 12px 32px rgba(220, 38, 38, 0.45);">
        <div style="font-size: 3rem; line-height: 1; margin-bottom: 6px;">🚨 🔄 🚨</div>
        <div style="font-size: 2.1rem; font-weight: 900; letter-spacing: 0.03em; color: #fde047; text-transform: uppercase;">
          CHAIR-SWAP GONG!! HANDS OFF PIECES!
        </div>
        <div style="font-size: 1.15rem; font-weight: 800; margin-top: 6px;">
          EVERY BOARD IN THE ROOM: STAND UP, SWAP CHAIRS WITH YOUR OPPONENT, AND PLAY ON!
        </div>
        <button type="button" onclick="window.dismissChaosGongBanner()" style="margin-top: 14px; background: #ffffff; color: #991b1b; border: none; font-weight: 900; font-size: 0.95rem; padding: 10px 22px; border-radius: 8px; cursor: pointer;">
          ✓ Everyone Has Swapped Chairs — Continue!
        </button>
      </div>
    `
        : ''
    }

    ${
      chessState.roundTimerExpiredAlert
        ? `
      <div style="background: linear-gradient(135deg, #b91c1c 0%, #7f1d1d 100%); color: #ffffff; border: 3px solid #fde047; border-radius: 14px; padding: 18px 22px; margin-bottom: 14px; text-align: center; box-shadow: 0 10px 28px rgba(185, 28, 28, 0.4);">
        <div style="font-size: 1.8rem; font-weight: 900; color: #fde047; letter-spacing: 0.02em;">⏰ ROUND TIME UP! HANDS OFF PIECES!</div>
        <div style="font-size: 1rem; font-weight: 700; margin-top: 4px; color: #fecaca;">Count surviving piece points (Queen=9, Rook=5, Bishop=3, Knight=3, Pawn=1) or tap your board result below!</div>
        <div style="margin-top: 10px; display: inline-flex; gap: 8px; flex-wrap: wrap;">
          <button type="button" onclick="window.setRoundTimer(${twist.id === 'blitz_count' ? 5 : 8})" style="background: #16a34a; color: #ffffff; border: none; font-weight: 900; font-size: 0.88rem; padding: 8px 16px; border-radius: 8px; cursor: pointer;">▶ Start Next ${twist.id === 'blitz_count' ? '5' : '8'}-Min Round</button>
          <button type="button" onclick="window.dismissRoundTimerAlert()" style="background: #ffffff; color: #7f1d1d; border: none; font-weight: 900; font-size: 0.88rem; padding: 8px 16px; border-radius: 8px; cursor: pointer;">✓ Dismiss Banner</button>
        </div>
      </div>
    `
        : ''
    }

    <!-- Giant Spin & Active Twist Display -->
    <div style="background: #ffffff; border: 3px solid ${twist.color}; border-radius: 16px; padding: 20px 22px; margin-bottom: 16px; text-align: center; box-shadow: 0 8px 24px rgba(0,0,0,0.06);">
      <div style="display: flex; justify-content: center; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 14px;">
        <button type="button" onclick="window.spinChaosWheel()" ${cms.chaosSpinning ? 'disabled' : ''} style="background: linear-gradient(135deg, #f59e0b 0%, #dc2626 100%); color: #ffffff; border: 2px solid #fde047; border-radius: 12px; padding: 14px 28px; font-size: 1.2rem; font-weight: 900; cursor: pointer; box-shadow: 0 6px 18px rgba(220, 38, 38, 0.3);">
          ${cms.chaosSpinning ? '🎡 SPINNING...' : '🎡 SPIN THE CHAOS WHEEL!'}
        </button>

        ${
          twist.hasSecretGong
            ? `
          <button type="button" onclick="window.toggleSecretChairSwapGong()" style="background: ${cms.gongArmed ? '#dc2626' : '#0f172a'}; color: #ffffff; border: 2px solid ${cms.gongArmed ? '#fde047' : '#475569'}; border-radius: 12px; padding: 14px 22px; font-size: 1.02rem; font-weight: 900; cursor: pointer;">
            ${cms.gongArmed ? '🔔 SECRET GONG ARMED! (2–4m — Tap to Cancel)' : '🔔 ARM SECRET 2–4 MIN CHAIR-SWAP GONG!'}
          </button>
          <button type="button" onclick="window.triggerChaosGongNow()" style="background: #fef2f2; color: #991b1b; border: 1.5px solid #fca5a5; border-radius: 12px; padding: 14px 16px; font-size: 0.9rem; font-weight: 800; cursor: pointer;" title="Ring the swap gong right now!">
            📢 Ring Gong Now!
          </button>
        `
            : ''
        }

        ${renderInlineChaosRoundClockControl(chessState, twist.id === 'blitz_count' ? 5 : 8)}
      </div>

      <!-- Giant Rule Card -->
      <div style="background: #f8fafc; border: 2px dashed ${twist.color}; border-radius: 14px; padding: 18px 20px; max-width: 880px; margin: 0 auto;">
        <div style="font-size: 3rem; line-height: 1; margin-bottom: 6px;">${twist.icon}</div>
        <span style="display: inline-block; background: ${twist.color}; color: #ffffff; font-size: 0.74rem; font-weight: 900; padding: 3px 10px; border-radius: 20px; text-transform: uppercase; margin-bottom: 6px;">
          THIS ROUND’S RULE · ${twist.badge}
        </span>
        <h2 style="margin: 0 0 8px 0; font-family: 'Playfair Display', Georgia, serif; font-size: 2rem; color: #0f172a; font-weight: 900;">
          ${twist.title}
        </h2>
        <p style="margin: 0 0 8px 0; font-size: 1.15rem; font-weight: 700; color: #1e293b; line-height: 1.45;">
          ${twist.pupilRule}
        </p>
        <div style="font-size: 0.9rem; font-weight: 700; color: #64748b;">
          💡 ${twist.tip}
        </div>
      </div>

      <!-- Quick Manual Picker Pills -->
      <div style="margin-top: 12px; display: flex; justify-content: center; gap: 6px; flex-wrap: wrap;">
        ${CHAOS_WHEEL_TWISTS.map(
          (t) => `
          <button type="button" onclick="window.pickChaosTwist('${t.id}')" style="background: ${t.id === twist.id ? t.color : '#f1f5f9'}; color: ${t.id === twist.id ? '#ffffff' : '#334155'}; border: 1px solid #cbd5e1; padding: 5px 10px; border-radius: 20px; font-size: 0.74rem; font-weight: 800; cursor: pointer;">
            ${t.icon} ${t.title.replace(/!$/, '')}
          </button>
        `,
        ).join('')}
      </div>
    </div>

    <!-- Quick Board Pairing & Pupil Touch Scoring -->
    <div style="background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 16px 18px;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
        <h3 style="margin: 0; font-size: 1.05rem; font-weight: 900; color: #0f172a;">
          ⚔️ Chaos Round Boards (Tap Winner on TV to Award Team Points!)
        </h3>
        <button type="button" onclick="window.pairChaosRoundBoards()" style="background: #0284c7; color: #ffffff; border: none; border-radius: 8px; padding: 10px 16px; font-size: 0.88rem; font-weight: 900; cursor: pointer;">
          🔀 Shuffle &amp; Pair New Chaos Boards
        </button>
      </div>

      ${
        activeBoards.length === 0
          ? `<div style="text-align: center; padding: 18px; color: #64748b; font-weight: 700;">Tap <strong>"🔀 Shuffle &amp; Pair New Chaos Boards"</strong> above to put everyone onto boards!</div>`
          : `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px;">
          ${activeBoards
            .map(
              (b) => `
            <div style="background: #f8fafc; border: 1.5px solid ${b.completed ? '#86efac' : '#cbd5e1'}; border-radius: 10px; padding: 12px;">
              <div style="font-size: 0.74rem; font-weight: 900; color: #0284c7; margin-bottom: 4px;">BOARD ${b.board}</div>
              <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.95rem; font-weight: 800; color: #0f172a; margin-bottom: 10px;">
                <span>♔ ${b.white.name}</span>
                <span style="color: #94a3b8; font-size: 0.76rem;">vs</span>
                <span>♚ ${b.black.name}</span>
              </div>
              ${
                !b.completed
                  ? `
                <div style="display: grid; grid-template-columns: 1fr auto 1fr; gap: 6px;">
                  <button type="button" onclick="window.recordQuickMatchResult(${b.board}, 'white')" style="background: #16a34a; color: #ffffff; border: none; border-radius: 7px; padding: 10px 6px; font-weight: 900; font-size: 0.8rem; cursor: pointer;">
                    ${getShortName(b.white)} Won
                  </button>
                  <button type="button" onclick="window.recordQuickMatchResult(${b.board}, 'draw')" style="background: #f59e0b; color: #0f172a; border: none; border-radius: 7px; padding: 10px 8px; font-weight: 900; font-size: 0.8rem; cursor: pointer;">
                    🤝 Draw
                  </button>
                  <button type="button" onclick="window.recordQuickMatchResult(${b.board}, 'black')" style="background: #16a34a; color: #ffffff; border: none; border-radius: 7px; padding: 10px 6px; font-weight: 900; font-size: 0.8rem; cursor: pointer;">
                    ${getShortName(b.black)} Won
                  </button>
                </div>
              `
                  : `<div style="text-align: center; font-weight: 900; font-size: 0.84rem; color: #15803d;">✓ Result Logged (${b.winnerName === 'Draw' ? 'Draw +2 each' : `${b.winnerName} Won +3`})</div>`
              }
            </div>
          `,
            )
            .join('')}
        </div>
      `
      }
    </div>
  `;
}

// MODE 2: 2v2 BUGHOUSE PASS-THE-PIECE
function renderBughouseMode(cms) {
  const matches = cms.bughouseMatches || [];
  const singles = cms.bughouseExtraSingles || [];

  return `
    <style>
      @keyframes relayPieceSlide {
        from { transform: translate(var(--rl-dx, 0%), var(--rl-dy, 0%)); }
        to { transform: translate(0%, 0%); }
      }
    </style>
    ${renderHybridModeGuideCard({
      title: 'How 2v2 Bughouse Works',
      modeType: 'physical',
      staffSteps: [
        'Tap <strong>⚡ Auto-Build Fair 2v2 Teams!</strong> to pair stronger + newer pupils together.',
        'Tell each 4-player group to push <strong>2 real chessboards side-by-side</strong>.',
        'Tap <strong>🏆 Team Alpha Won</strong> or <strong>Team Bravo Won</strong> when either board checkmates.',
      ],
      physicalSteps: 'Sit next to your teammate (one plays White, one plays Black). Whenever you capture an enemy piece, hand it to your teammate—on their turn they can drop it onto any empty square!',
      laptopSteps: 'This is a physical-board team game—join a 4-player table on the wooden boards, or play Practice / Bots on your laptop if tables are full!',
      accent: '#16a34a',
    })}

    <div style="background: #ffffff; border: 2px solid #86efac; border-radius: 14px; padding: 16px 18px;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 14px;">
        <div>
          <h3 style="margin: 0; font-size: 1.15rem; font-weight: 900; color: #14532d;">
            🤝 Fair 2v2 Team Tables (Top Players Paired WITH Newer Players!)
          </h3>
          <div style="font-size: 0.82rem; color: #475569;">
            Automatically pairs #1 seed + newest player vs #2 seed + 2nd newest player so every team is balanced!
          </div>
        </div>
        <button type="button" onclick="window.generateBughouseTeams()" style="background: #16a34a; color: #ffffff; border: none; border-radius: 10px; padding: 12px 20px; font-size: 0.95rem; font-weight: 900; cursor: pointer; box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3);">
          ⚡ Auto-Build Fair 2v2 Teams!
        </button>
      </div>

      ${
        matches.length === 0
          ? `<div style="text-align: center; padding: 28px; background: #f0fdf4; border-radius: 10px; color: #166534; font-weight: 800; font-size: 0.98rem;">Tap <strong>"⚡ Auto-Build Fair 2v2 Teams!"</strong> above to create balanced 4-player tables!</div>`
          : `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 14px;">
          ${matches
            .map(
              (m, idx) => `
            <div style="background: #f8fafc; border: 2px solid ${m.winner ? '#22c55e' : '#cbd5e1'}; border-radius: 12px; padding: 14px 16px;">
              <div style="font-size: 0.78rem; font-weight: 900; color: #15803d; text-transform: uppercase; margin-bottom: 8px;">
                ♟️♟️ DOUBLE TABLE ${idx + 1} (Put 2 Chessboards Side-by-Side!)
              </div>

              <div style="display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; align-items: center; margin-bottom: 12px;">
                <div style="background: #ffffff; border: 1.5px solid #93c5fd; border-radius: 8px; padding: 10px;">
                  <div style="font-size: 0.7rem; font-weight: 900; color: #1d4ed8; margin-bottom: 4px;">TEAM ALPHA</div>
                  <div style="font-size: 0.9rem; font-weight: 800; color: #0f172a;">♔ ${m.teamA[0].name}</div>
                  <div style="font-size: 0.9rem; font-weight: 800; color: #0f172a; margin-top: 2px;">♚ ${m.teamA[1].name}</div>
                </div>
                <div style="font-weight: 900; color: #64748b;">VS</div>
                <div style="background: #ffffff; border: 1.5px solid #fca5a5; border-radius: 8px; padding: 10px;">
                  <div style="font-size: 0.7rem; font-weight: 900; color: #b91c1c; margin-bottom: 4px;">TEAM BRAVO</div>
                  <div style="font-size: 0.9rem; font-weight: 800; color: #0f172a;">♚ ${m.teamB[0].name}</div>
                  <div style="font-size: 0.9rem; font-weight: 800; color: #0f172a; margin-top: 2px;">♔ ${m.teamB[1].name}</div>
                </div>
              </div>

              ${
                !m.winner
                  ? `
                <div style="display: grid; grid-template-columns: 1fr auto 1fr; gap: 6px;">
                  <button type="button" onclick="window.scoreBughouseMatch('${m.id}', 'A')" style="background: #2563eb; color: #ffffff; border: none; border-radius: 8px; padding: 11px 8px; font-weight: 900; font-size: 0.84rem; cursor: pointer;">
                    🏆 Team Alpha Won (+3 each)
                  </button>
                  <button type="button" onclick="window.scoreBughouseMatch('${m.id}', 'draw')" style="background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; border-radius: 8px; padding: 11px 10px; font-weight: 900; font-size: 0.84rem; cursor: pointer;">
                    🤝 Draw
                  </button>
                  <button type="button" onclick="window.scoreBughouseMatch('${m.id}', 'B')" style="background: #dc2626; color: #ffffff; border: none; border-radius: 8px; padding: 11px 8px; font-weight: 900; font-size: 0.84rem; cursor: pointer;">
                    🏆 Team Bravo Won (+3 each)
                  </button>
                </div>
              `
                  : `<div style="text-align: center; font-weight: 900; color: #15803d; font-size: 0.9rem; padding-top: 4px;">✓ ${m.winner === 'draw' ? 'Drawn Match (+2 House pts each!)' : `Team ${m.winner === 'A' ? 'Alpha' : 'Bravo'} Won (+3 House pts each!)`}</div>`
              }
            </div>
          `,
            )
            .join('')}
        </div>
      `
      }

      ${
        singles.length > 0
          ? `
        <div style="margin-top: 14px; background: #fffbeb; border: 1.5px solid #fcd34d; border-radius: 10px; padding: 10px 14px; font-size: 0.85rem; color: #92400e; font-weight: 700;">
          ⚡ Extra Rapid / Sub Rotation Players (swap into next 2v2 table as soon as a game finishes!): <strong>${singles.map((p) => p.name).join(', ')}</strong>
        </div>
      `
          : ''
      }
    </div>
  `;
}

// MODE 3: HOLD THE THRONE (BOSS GAUNTLET)
function renderHoldTheThroneMode(cms, chessState) {
  const players = chessState.players || [];
  const monarch = players.find((p) => p.id === cms.throneMonarchId) || null;
  const queue = (cms.throneQueueIds || [])
    .map((id) => players.find((p) => p.id === id))
    .filter(Boolean);
  const challenger = queue[0] || null;
  const streak = cms.throneStreak || 0;

  let handicapBanner = 'Even Game — Monarch plays White (5-Min Blitz)';
  let bountyPts = 3;
  if (streak === 1) {
    handicapBanner = 'Streak 1: Even Pieces — Challenger gets White!';
    bountyPts = 3;
  } else if (streak === 2) {
    handicapBanner = '🔥 Streak 2 HANDICAP: Monarch removes 1 KNIGHT before Move 1!';
    bountyPts = 4;
  } else if (streak === 3) {
    handicapBanner = '🔥🔥 Streak 3 HANDICAP: Monarch removes 1 ROOK before Move 1!';
    bountyPts = 5;
  } else if (streak >= 4) {
    handicapBanner = '🔥🔥🔥 Streak 4+ BOSS HANDICAP: Monarch removes THEIR QUEEN before Move 1!';
    bountyPts = 6;
  }

  return `
    <style>
      @keyframes relayPieceSlide {
        from { transform: translate(var(--rl-dx, 0%), var(--rl-dy, 0%)); }
        to { transform: translate(0%, 0%); }
      }
    </style>
    ${renderHybridModeGuideCard({
      title: 'How Hold the Throne Works',
      modeType: 'physical',
      staffSteps: [
        'Tap <strong>👑 Launch Throne &amp; Challenger Queue!</strong> to put #1 seed on Board 1.',
        'When the Board 1 game finishes, tap who won—the next challenger steps straight up.',
      ],
      physicalSteps: 'Board 1 is The Throne! Watch the handicap banner (the longer the Monarch wins, the more pieces they lose at the start). Waiting pupils play friendly games on spare boards.',
      laptopSteps: 'Play Bots, Daily Puzzles, or Online Duels while waiting for your turn on Board 1—all your wins still bank live XP and Team Points!',
      accent: '#d97706',
    })}

    ${
      !monarch
        ? `
      <div style="background: #fffbeb; border: 2.5px solid #f59e0b; border-radius: 14px; padding: 28px; text-align: center;">
        <div style="font-size: 3rem; margin-bottom: 8px;">👑</div>
        <h3 style="margin: 0 0 8px 0; font-size: 1.4rem; font-weight: 900; color: #78350f;">Ready to Crown the First Monarch?</h3>
        <p style="margin: 0 auto 16px; max-width: 500px; color: #92400e; font-weight: 700;">Tap below to place #1 seed on The Throne and line up all arrived pupils in the Challenger Queue!</p>
        <button type="button" onclick="window.startHoldTheThrone()" style="background: linear-gradient(135deg, #f59e0b 0%, #b45309 100%); color: #ffffff; border: none; border-radius: 10px; padding: 14px 28px; font-size: 1.1rem; font-weight: 900; cursor: pointer;">
          👑 Launch Throne &amp; Challenger Queue!
        </button>
      </div>
    `
        : `
      <div style="display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; align-items: stretch;">
        <!-- Left: Giant Throne Match Card -->
        <div style="background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); border: 3px solid #d97706; border-radius: 16px; padding: 20px; text-align: center; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: inline-block; background: #92400e; color: #fde68a; font-size: 0.78rem; font-weight: 900; padding: 4px 12px; border-radius: 20px; text-transform: uppercase; margin-bottom: 10px;">
              👑 BOARD 1 · THE ROYAL THRONE · STREAK: ${streak} WIN${streak === 1 ? '' : 'S'}
            </div>

            <div style="background: #78350f; color: #fde047; border-radius: 10px; padding: 10px 14px; font-size: 1rem; font-weight: 900; margin-bottom: 16px;">
              ⚖️ ${handicapBanner}
            </div>

            <div style="display: grid; grid-template-columns: 1fr auto 1fr; gap: 12px; align-items: center; margin-bottom: 18px;">
              <div style="background: #ffffff; border: 2.5px solid #f59e0b; border-radius: 12px; padding: 14px 10px;">
                <div style="font-size: 0.72rem; font-weight: 900; color: #b45309;">👑 REIGNING MONARCH</div>
                <div style="font-size: 1.3rem; font-weight: 900; color: #0f172a; margin-top: 4px;">${monarch.name}</div>
                <div style="font-size: 0.8rem; font-weight: 800; color: ${HOUSES[monarch.house]?.color || '#334155'};">${HOUSES[monarch.house]?.name || monarch.house}</div>
              </div>
              <div style="font-size: 1.3rem; font-weight: 900; color: #92400e;">VS</div>
              <div style="background: #ffffff; border: 2.5px solid #0284c7; border-radius: 12px; padding: 14px 10px;">
                <div style="font-size: 0.72rem; font-weight: 900; color: #0369a1;">⚔️ CHALLENGER (BOUNTY: +${bountyPts} PTS!)</div>
                <div style="font-size: 1.3rem; font-weight: 900; color: #0f172a; margin-top: 4px;">${challenger ? challenger.name : 'No Queue'}</div>
                <div style="font-size: 0.8rem; font-weight: 800; color: ${challenger ? HOUSES[challenger.house]?.color || '#334155' : '#94a3b8'};">${challenger ? HOUSES[challenger.house]?.name || challenger.house : ''}</div>
              </div>
            </div>
          </div>

          ${
            challenger
              ? `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <button type="button" onclick="window.resolveThroneMatch('monarch')" style="background: #d97706; color: #ffffff; border: none; border-radius: 10px; padding: 16px 10px; font-size: 1rem; font-weight: 900; cursor: pointer; box-shadow: 0 4px 12px rgba(217, 119, 6, 0.3);">
                👑 ${monarch.name} Held Throne! (+3 pts)
              </button>
              <button type="button" onclick="window.resolveThroneMatch('challenger')" style="background: #0284c7; color: #ffffff; border: none; border-radius: 10px; padding: 16px 10px; font-size: 1rem; font-weight: 900; cursor: pointer; box-shadow: 0 4px 12px rgba(2, 132, 199, 0.3);">
                ⚔️ ${challenger.name} NEW MONARCH! (+${bountyPts} pts!)
              </button>
            </div>
          `
              : ''
          }
        </div>

        <!-- Right: Challenger Queue -->
        <div style="background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
              <h4 style="margin: 0; font-size: 1rem; font-weight: 900; color: #0f172a;">📋 Next Up for Board 1 (${queue.length})</h4>
              <button type="button" onclick="window.startHoldTheThrone(true)" style="background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; border-radius: 6px; padding: 5px 10px; font-size: 0.74rem; font-weight: 800; cursor: pointer;">
                🔀 Shuffle Queue
              </button>
            </div>
            <div style="display: flex; flex-direction: column; gap: 6px; max-height: 290px; overflow-y: auto;">
              ${queue
                .map(
                  (p, idx) => `
                <div style="display: flex; justify-content: space-between; align-items: center; background: ${idx === 0 ? '#e0f2fe' : '#f8fafc'}; border: 1px solid ${idx === 0 ? '#38bdf8' : '#e2e8f0'}; border-radius: 8px; padding: 7px 10px; font-size: 0.85rem; font-weight: 800;">
                  <span>${idx === 0 ? '👉 PLAYING NOW:' : `#${idx + 1} Waiting:`} ${p.name}</span>
                  ${
                    idx > 0
                      ? `<button type="button" onclick="window.bumpChallengerToFront('${p.id}')" style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 5px; padding: 3px 7px; font-size: 0.7rem; font-weight: 800; cursor: pointer;">Move Next ▲</button>`
                      : ''
                  }
                </div>
              `,
                )
                .join('')}
            </div>
          </div>
          <div style="font-size: 0.78rem; color: #64748b; margin-top: 10px; font-weight: 700;">
            💡 Waiting challengers can play practice games on Boards 2–6 until their name hits #2!
          </div>
        </div>
      </div>
    `
    }
  `;
}

// MODE 4: TEAM TUG-OF-WAR (TUG-OF-WAR)
function renderCivilWarMode(cms, getShortName, chessState) {
  const sA = cms.civilWarScoreA || 0;
  const sB = cms.civilWarScoreB || 0;
  const total = sA + sB;
  const pctA = total === 0 ? 50 : Math.max(12, Math.min(88, Math.round((sA / total) * 100)));
  const teamANames = (cms.civilWarTeamA || ['victory', 'dreadnought'])
    .map((h) => HOUSES[h]?.name || h)
    .join(' + ');
  const teamBNames = (cms.civilWarTeamB || ['warrior', 'invincible'])
    .map((h) => HOUSES[h]?.name || h)
    .join(' + ');
  const boards = cms.civilWarBoards || [];
  const recentPulls = Array.isArray(chessState?.clubSession?.civilWar?.recentEvents)
    ? chessState.clubSession.civilWar.recentEvents
    : [];

  return `
    <style>
      @keyframes relayPieceSlide {
        from { transform: translate(var(--rl-dx, 0%), var(--rl-dy, 0%)); }
        to { transform: translate(0%, 0%); }
      }
    </style>
    ${renderHybridModeGuideCard({
      title: 'How Team Tug-of-War Works',
      modeType: 'both',
      staffSteps: [
        'All 4 Teams are split into 2 giant alliances: <strong>' + teamANames + '</strong> vs <strong>' + teamBNames + '</strong>.',
        'Optional: tap <strong>⚔️ Pair New Alliance Clashes!</strong> to pair physical boards—or just tap the giant <strong>+3 Win</strong> buttons below when any board finishes!',
        'Leave this up on the board: every laptop win AND every physical board win pulls the rope live automatically!',
      ],
      physicalSteps: 'Play anyone from the other Alliance on a real board. When you finish, tap your Alliance button below on the big screen OR tap "🤝 Log Board Match" on a laptop (gives +3 Team Pts & +30 XP)!',
      laptopSteps: 'Play a Live Online Duel, beat a History Bot, or claim a Bounty—every win pulls the Tug-of-War rope live on the projector automatically!',
      accent: '#2563eb',
    })}

    <!-- GIANT LIVE TUG-OF-WAR ROPE BAR -->
    <div style="background: #0f172a; color: #ffffff; border-radius: 16px; padding: 18px 20px; margin-bottom: 16px; border: 2px solid #334155;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
        <div>
          <div style="font-size: 0.74rem; font-weight: 900; color: #60a5fa; text-transform: uppercase;">⚓ FLEET ALLIANCE</div>
          <div style="font-size: 1.25rem; font-weight: 900;">${teamANames} — <span style="color: #60a5fa;">${sA} PTS</span></div>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button type="button" onclick="window.rotateCivilWarAlliances()" style="background: #1e293b; color: #cbd5e1; border: 1px solid #475569; border-radius: 7px; padding: 7px 12px; font-size: 0.76rem; font-weight: 800; cursor: pointer;">
            🔄 Swap Team Alliances
          </button>
          <button type="button" onclick="window.pairCivilWarBoards()" style="background: #f59e0b; color: #0f172a; border: none; border-radius: 7px; padding: 8px 16px; font-size: 0.85rem; font-weight: 900; cursor: pointer;">
            ⚔️ Pair New Alliance Clashes!
          </button>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 0.74rem; font-weight: 900; color: #f87171; text-transform: uppercase;">🔥 IRON ALLIANCE</div>
          <div style="font-size: 1.25rem; font-weight: 900;"><span style="color: #f87171;">${sB} PTS</span> — ${teamBNames}</div>
        </div>
      </div>

      <div style="width: 100%; height: 38px; background: #dc2626; border-radius: 20px; overflow: hidden; display: flex; border: 3px solid #ffffff; position: relative;">
        <div style="width: ${pctA}%; background: linear-gradient(90deg, #1d4ed8, #0284c7); height: 100%; transition: width 0.4s ease; display: flex; align-items: center; padding-left: 14px; font-weight: 900; font-size: 0.88rem;">
          ${pctA}%
        </div>
        <div style="flex: 1; display: flex; align-items: center; justify-content: flex-end; padding-right: 14px; font-weight: 900; font-size: 0.88rem;">
          ${100 - pctA}%
        </div>
        <div style="position: absolute; left: calc(${pctA}% - 16px); top: 1px; width: 32px; height: 30px; background: #fde047; color: #0f172a; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 0.9rem; box-shadow: 0 2px 8px rgba(0,0,0,0.4);">
          ⚔️
        </div>
      </div>

      <!-- Giant Touch-Projector Quick-Pull Buttons for Unpaired Physical Boards -->
      <div style="display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; margin-top: 12px;">
        <button type="button" onclick="window.recordCivilWarTouchWin('A')" style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; border: 1.5px solid #93c5fd; border-radius: 10px; padding: 12px 10px; font-size: 0.92rem; font-weight: 900; cursor: pointer;">
          ⚓ +3 Fleet Physical Board Win
        </button>
        <button type="button" onclick="window.recordCivilWarTouchWin('draw')" style="background: #334155; color: #fde68a; border: 1.5px solid #64748b; border-radius: 10px; padding: 12px 14px; font-size: 0.85rem; font-weight: 900; cursor: pointer;">
          🤝 Draw (+1 Each)
        </button>
        <button type="button" onclick="window.recordCivilWarTouchWin('B')" style="background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: #ffffff; border: 1.5px solid #fca5a5; border-radius: 10px; padding: 12px 10px; font-size: 0.92rem; font-weight: 900; cursor: pointer;">
          🔥 +3 Iron Physical Board Win
        </button>
      </div>

      ${
        recentPulls.length > 0
          ? `
        <div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.12); display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
          <span style="font-size: 0.68rem; font-weight: 900; color: #94a3b8; text-transform: uppercase;">Live Pulls:</span>
          ${recentPulls
            .slice(0, 6)
            .map((ev) => {
              const badgeColor = ev.alliance === 'A' ? '#60a5fa' : ev.alliance === 'B' ? '#f87171' : '#fde047';
              return `<span style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: ${badgeColor}; border-radius: 999px; padding: 2px 9px; font-size: 0.72rem; font-weight: 800;">${ev.label} (+${ev.pts})</span>`;
            })
            .join('')}
        </div>
      `
          : ''
      }
    </div>

    <!-- Alliance Clash Boards -->
    <div style="background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 16px;">
      ${
        boards.length === 0
          ? `<div style="text-align: center; padding: 24px; color: #64748b; font-weight: 800;">Tap <strong>"⚔️ Pair New Alliance Clashes!"</strong> above to launch Round 1!</div>`
          : `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
          ${boards
            .map(
              (b, idx) => `
            <div style="background: #f8fafc; border: 2px solid ${b.winner ? '#86efac' : '#cbd5e1'}; border-radius: 10px; padding: 12px;">
              <div style="font-size: 0.72rem; font-weight: 900; color: #475569; margin-bottom: 6px;">CLASH BOARD ${idx + 1}</div>
              <div style="display: flex; justify-content: space-between; align-items: center; font-weight: 800; font-size: 0.94rem; margin-bottom: 10px;">
                <span style="color: #1d4ed8;">⚓ ${b.pA.name}</span>
                <span style="color: #94a3b8; font-size: 0.75rem;">vs</span>
                <span style="color: #b91c1c;">🔥 ${b.pB.name}</span>
              </div>
              ${
                !b.winner
                  ? `
                <div style="display: grid; grid-template-columns: 1fr auto 1fr; gap: 6px;">
                  <button type="button" onclick="window.scoreCivilWarBoard('${b.id}', 'A')" style="background: #2563eb; color: #ffffff; border: none; border-radius: 7px; padding: 10px 6px; font-weight: 900; font-size: 0.8rem; cursor: pointer;">
                    ${getShortName(b.pA)} Won
                  </button>
                  <button type="button" onclick="window.scoreCivilWarBoard('${b.id}', 'draw')" style="background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; border-radius: 7px; padding: 10px 8px; font-weight: 900; font-size: 0.8rem; cursor: pointer;">
                    🤝 Draw
                  </button>
                  <button type="button" onclick="window.scoreCivilWarBoard('${b.id}', 'B')" style="background: #dc2626; color: #ffffff; border: none; border-radius: 7px; padding: 10px 6px; font-weight: 900; font-size: 0.8rem; cursor: pointer;">
                    ${getShortName(b.pB)} Won
                  </button>
                </div>
              `
                  : `<div style="text-align: center; font-weight: 900; font-size: 0.82rem; color: #15803d;">✓ Scored for ${b.winner === 'draw' ? 'Both Alliances (+1 each)' : b.winner === 'A' ? `Fleet (${b.pA.name})` : `Iron (${b.pB.name})`}!</div>`
              }
            </div>
          `,
            )
            .join('')}
        </div>
      `
      }
    </div>
  `;
}

// MODE 5: 5-SECOND RELAY CHESS LIVE ON THE TOUCH TV!
function renderRelayChessMode(cms) {
  const g = cms.relayGame || createInitialRelayGame();
  const legalTargets = new Map();
  if (g.selected && (g.status === 'playing' || g.status === 'ready')) {
    const moves = getLegalMovesForSquare(g, g.selected[0], g.selected[1]);
    moves.forEach((mv) => legalTargets.set(`${mv.toR},${mv.toC}`, mv));
  }

  const mat = computeMaterialScore(g.board);
  const wHouse = HOUSES[g.whiteHouse] || HOUSES.victory;
  const bHouse = HOUSES[g.blackHouse] || HOUSES.warrior;

  const shouldRelaySlide =
    Boolean(g.lastMove) && Date.now() - Number(g.slideAnimAt || 0) < 500;

  let squaresHtml = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isLight = (r + c) % 2 === 0;
      const ch = g.board[r][c];
      const glyph = PIECE_UNICODE[ch] || '';
      const isSel = g.selected && g.selected[0] === r && g.selected[1] === c;
      const isTarget = legalTargets.has(`${r},${c}`);
      const isLast =
        g.lastMove &&
        ((g.lastMove.from[0] === r && g.lastMove.from[1] === c) ||
          (g.lastMove.to[0] === r && g.lastMove.to[1] === c));

      let bg = isLight ? '#eadbc2' : '#8b5e3c';
      if (isLast) bg = isLight ? '#fde68a' : '#d97706';
      if (isSel) bg = '#38bdf8';

      const isRelaySlideSq =
        shouldRelaySlide &&
        ch !== '.' &&
        g.lastMove.to[0] === r &&
        g.lastMove.to[1] === c;
      const relaySlideCss = isRelaySlideSq
        ? `--rl-dx: ${(g.lastMove.from[1] - c) * 100}%; --rl-dy: ${(g.lastMove.from[0] - r) * 100}%; animation: relayPieceSlide 0.42s cubic-bezier(0.25, 0.82, 0.25, 1) both; will-change: transform;`
        : '';

      squaresHtml += `
        <div onclick="window.handleRelaySquareTap(${r}, ${c})"
             style="background: ${bg}; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; cursor: pointer; user-select: none; position: relative; ${isRelaySlideSq ? 'z-index: 12;' : ''}">
          ${renderChessPiece(ch, { extraStyle: relaySlideCss })}
          ${
            isTarget
              ? ch === '.'
                ? `<div style="position: absolute; width: 32%; height: 32%; border-radius: 50%; background: rgba(34, 197, 94, 0.9); box-shadow: 0 0 8px #16a34a; pointer-events: none;"></div>`
                : `<div style="position: absolute; inset: 3px; border: 4px solid #22c55e; border-radius: 6px; pointer-events: none;"></div>`
              : ''
          }
        </div>
      `;
    }
  }

  return `
    <style>
      @keyframes relayPieceSlide {
        from { transform: translate(var(--rl-dx, 0%), var(--rl-dy, 0%)); }
        to { transform: translate(0%, 0%); }
      }
    </style>
    ${renderHybridModeGuideCard({
      title: 'How 5-Second Touch-TV Relay Works',
      modeType: 'physical',
      staffSteps: [
        'Pick the 2 Teams at top-left, then tap <strong>▶ START RELAY CLOCK!</strong>',
        'When checkmate happens (or time runs out), tap <strong>🏆 Award Team Points!</strong>',
      ],
      physicalSteps: 'Stand in 2 silent lines in front of the big Touch TV (White on the left, Black on the right). Tap 1 legal move before the shot clock hits 0, then sprint to the back of your line!',
      laptopSteps: 'This is a whole-class Touch TV relay! Join one of the 2 lines at the front of the room.',
      accent: '#7c3aed',
      compact: true,
    })}

    <div style="display: grid; grid-template-columns: minmax(235px, 295px) minmax(280px, min(520px, calc(100vh - 235px))); gap: 18px; justify-content: center; align-items: start;">
      <!-- Left Control & Shot Clock Panel -->
      <div style="background: #1e1b4b; color: #ffffff; border-radius: 16px; padding: 16px; border: 2px solid #6366f1; display: flex; flex-direction: column; gap: 12px;">
        <!-- Team Selectors -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          <div>
            <label style="font-size: 0.7rem; font-weight: 900; color: #cbd5e1;">♔ WHITE LINE</label>
            <select onchange="window.setRelayHouse('w', this.value)" style="width: 100%; padding: 7px; border-radius: 6px; font-weight: 800; font-size: 0.85rem; margin-top: 2px;">
              ${Object.values(HOUSES)
                .map((h) => `<option value="${h.id}" ${h.id === g.whiteHouse ? 'selected' : ''}>${h.name}</option>`)
                .join('')}
            </select>
          </div>
          <div>
            <label style="font-size: 0.7rem; font-weight: 900; color: #cbd5e1;">♚ BLACK LINE</label>
            <select onchange="window.setRelayHouse('b', this.value)" style="width: 100%; padding: 7px; border-radius: 6px; font-weight: 800; font-size: 0.85rem; margin-top: 2px;">
              ${Object.values(HOUSES)
                .map((h) => `<option value="${h.id}" ${h.id === g.blackHouse ? 'selected' : ''}>${h.name}</option>`)
                .join('')}
            </select>
          </div>
        </div>

        <!-- Turn Indicator -->
        <div style="background: ${g.turn === 'w' ? '#ffffff' : '#090d16'}; color: ${g.turn === 'w' ? '#0f172a' : '#ffffff'}; border: 3px solid #fbbf24; border-radius: 12px; padding: 12px; text-align: center;">
          <div style="font-size: 0.74rem; font-weight: 900; text-transform: uppercase; opacity: 0.8;">UP AT THE TV NOW:</div>
          <div style="font-size: 1.45rem; font-weight: 900; margin-top: 2px;">
            ${g.turn === 'w' ? `♔ WHITE (${wHouse.name})` : `♚ BLACK (${bHouse.name})`}
          </div>
        </div>

        <!-- Giant Shot Clock -->
        <div style="background: #090d16; border: 2px solid #4f46e5; border-radius: 12px; padding: 10px; text-align: center;">
          <div style="font-size: 0.7rem; font-weight: 900; color: #a5b4fc; text-transform: uppercase;">MOVE SHOT CLOCK</div>
          <div id="relay-shot-clock-readout" style="font-family: 'JetBrains Mono', monospace; font-size: 2.8rem; font-weight: 900; color: ${g.shotLimit === 0 ? '#38bdf8' : g.shotRemaining <= 2 ? '#ef4444' : '#4ade80'}; line-height: 1.1;">
            ${g.shotLimit === 0 ? '∞' : `${g.shotRemaining}s`}
          </div>
          <div style="display: flex; justify-content: center; gap: 5px; margin-top: 6px;">
            ${[5, 8, 12, 0]
              .map(
                (sec) => `
              <button type="button" onclick="window.setRelayShotLimit(${sec})" style="background: ${g.shotLimit === sec ? '#f59e0b' : '#312e81'}; color: ${g.shotLimit === sec ? '#0f172a' : '#e0e7ff'}; border: none; border-radius: 5px; padding: 4px 9px; font-size: 0.75rem; font-weight: 900; cursor: pointer;">
                ${sec === 0 ? 'No Clock' : `${sec}s`}
              </button>
            `,
              )
              .join('')}
          </div>
        </div>

        <!-- Material Score -->
        <div style="display: flex; justify-content: space-between; font-size: 0.82rem; font-weight: 800; background: rgba(255,255,255,0.08); padding: 8px 10px; border-radius: 8px;">
          <span>♔ Material: ${mat.w}</span>
          <span>♚ Material: ${mat.b}</span>
        </div>

        <!-- Action Buttons -->
        <div style="display: flex; flex-direction: column; gap: 7px;">
          ${
            g.status === 'checkmate' || g.status === 'stalemate'
              ? `
            <button type="button" onclick="window.awardRelayWinnerPoints()" style="background: #16a34a; color: #ffffff; border: 2px solid #86efac; border-radius: 10px; padding: 13px; font-size: 0.98rem; font-weight: 900; cursor: pointer;">
              🏆 Award Team Points!
            </button>
          `
              : `
            <button type="button" onclick="window.toggleRelayRunning()" style="background: ${g.status === 'playing' ? '#f59e0b' : '#16a34a'}; color: ${g.status === 'playing' ? '#0f172a' : '#ffffff'}; border: none; border-radius: 10px; padding: 12px; font-size: 1rem; font-weight: 900; cursor: pointer;">
              ${g.status === 'playing' ? '⏸ Pause Shot Clock' : '▶ START RELAY CLOCK!'}
            </button>
          `
          }
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
            <button type="button" onclick="window.undoRelayMove()" ${g.history.length === 0 ? 'disabled' : ''} style="background: #312e81; color: #ffffff; border: 1px solid #6366f1; border-radius: 8px; padding: 9px; font-size: 0.8rem; font-weight: 800; cursor: pointer;">
              ↩️ Takeback
            </button>
            <button type="button" onclick="window.resetRelayGame()" style="background: #312e81; color: #fda4af; border: 1px solid #6366f1; border-radius: 8px; padding: 9px; font-size: 0.8rem; font-weight: 800; cursor: pointer;">
              🔄 New Game
            </button>
          </div>
          ${
            g.status !== 'awarded' && g.moveCount >= 4
              ? `
            <button type="button" onclick="window.adjudicateRelayByMaterial()" style="background: rgba(255,255,255,0.1); color: #fde68a; border: 1px solid #fbbf24; border-radius: 8px; padding: 8px; font-size: 0.76rem; font-weight: 800; cursor: pointer;">
              ⚖️ Time Up? Decide Winner by Piece Points!
            </button>
          `
              : ''
          }
        </div>
      </div>

      <!-- Right: Giant Touch-TV Legal Chessboard -->
      <div>
        <div style="background: #0f172a; color: #fde68a; border-radius: 10px; padding: 9px 14px; margin-bottom: 8px; font-weight: 900; font-size: 0.92rem; text-align: center;">
          ${g.bannerMsg}
        </div>
        <div style="width: 100%; aspect-ratio: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 5px solid #1e293b; border-radius: 10px; overflow: hidden; box-shadow: 0 14px 34px rgba(0,0,0,0.28);">
          ${squaresHtml}
        </div>
      </div>
    </div>
  `;
}

// MODE 6: TEAM PUZZLE STORM (2-MIN HYBRID TOUCH-TV + LIVE LAPTOP RACE)
function renderPuzzleStormMode(cms, chessState) {
  const curPuzzle =
    PUZZLE_STORM_DECK[cms.stormDeckOrder?.[cms.stormDeckPos] ?? 0] || PUZZLE_STORM_DECK[0];
  const board = cms.stormBoard || curPuzzle.board;
  const h = HOUSES[cms.stormHouse] || HOUSES.victory;
  const tierMode = cms.stormTier === 'grandmaster' ? 'grandmaster' : 'standard';
  const highScoresMap =
    tierMode === 'grandmaster'
      ? cms.stormGrandmasterHighScores || { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 }
      : cms.stormHighScores || { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 };

  let squaresHtml = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isLight = (r + c) % 2 === 0;
      const ch = board[r][c];
      const glyph = PIECE_UNICODE[ch] || '';
      const isSel = cms.stormSelected && cms.stormSelected[0] === r && cms.stormSelected[1] === c;
      const isOppFrom =
        cms.stormLastOppMove && cms.stormLastOppMove.from[0] === r && cms.stormLastOppMove.from[1] === c;
      const isOppTo =
        cms.stormLastOppMove && cms.stormLastOppMove.to[0] === r && cms.stormLastOppMove.to[1] === c;
      const bg = isSel
        ? '#38bdf8'
        : isOppFrom || isOppTo
          ? '#fde047'
          : isLight
            ? '#eadbc2'
            : '#8b5e3c';
      squaresHtml += `
        <div onclick="window.handleStormSquareTap(${r}, ${c})"
             style="background: ${bg}; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; cursor: pointer; user-select: none;">
          ${renderChessPiece(ch)}
        </div>
      `;
    }
  }

  const m = Math.floor((cms.stormTimeLeft || 0) / 60);
  const s = (cms.stormTimeLeft || 0) % 60;
  const timeFmt = `${m}:${String(s).padStart(2, '0')}`;

  const liveStorm =
    chessState?.clubSession?.activeMode === 'storm' ? chessState.clubSession.storm : null;
  const liveStormSecsLeft =
    liveStorm && liveStorm.endsAt
      ? Math.max(0, Math.ceil((Number(liveStorm.endsAt) - Date.now()) / 1000))
      : 0;
  const liveStormActive = Boolean(liveStorm && liveStormSecsLeft > 0);
  const liveHouseTotals = liveStorm?.houseTotals || {
    victory: 0,
    warrior: 0,
    dreadnought: 0,
    invincible: 0,
  };
  const liveTopPupils = liveStorm?.pupilScores
    ? Object.values(liveStorm.pupilScores)
        .sort((a, b) => (b.solved || 0) - (a.solved || 0))
        .slice(0, 8)
    : [];

  return `
    <style>
      @keyframes relayPieceSlide {
        from { transform: translate(var(--rl-dx, 0%), var(--rl-dy, 0%)); }
        to { transform: translate(0%, 0%); }
      }
    </style>
    ${renderClubRecordConfettiBanner(cms.stormRecordBanner, 'window.dismissStormRecordBanner()')}
    ${renderHybridModeGuideCard({
      title: 'How 2-Min Team Puzzle Storm Works',
      modeType: 'both',
      staffSteps: [
        'For <strong>laptops + projector together</strong>, tap <strong>🚀 START LIVE 2-MIN LAPTOP + TV STORM!</strong>',
        'For a <strong>single House taking turns on the big TV</strong>, pick their House and tap <strong>Start Touch-TV Run</strong>.',
        'Every puzzle solved banks <strong>+10 XP</strong>, and every 3 puzzles banks <strong>+1 Team Point</strong> automatically!',
      ],
      physicalSteps: 'Step up to the Touch TV when your Team is called (or play on a spare laptop): tap the winning piece, then tap the target square!',
      laptopSteps: 'Watch the green banner at the top of your Chess screen—tap <strong>▶ Play Puzzle Storm on My Laptop</strong> as soon as the 2-minute round starts!',
      accent: '#0891b2',
      compact: true,
    })}

    <!-- Live Laptop + Projector Hybrid Race Banner -->
    <div style="background: linear-gradient(135deg, #0c4a6e 0%, #0f172a 100%); color: #ffffff; border: 2px solid #38bdf8; border-radius: 14px; padding: 12px 16px; margin-bottom: 14px;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div>
          <div style="font-size: 0.72rem; font-weight: 900; color: #7dd3fc; text-transform: uppercase;">
            💻 + 📺 LIVE WHOLE-ROOM PUZZLE STORM RACE
          </div>
          <div style="font-size: 0.95rem; font-weight: 800; color: #ffffff;">
            ${
              liveStormActive
                ? `🔥 LIVE NOW — ${Math.floor(liveStormSecsLeft / 60)}:${String(liveStormSecsLeft % 60).padStart(2, '0')} left! Pupil laptops are racing live!`
                : 'Launch a 2-minute storm so EVERY pupil laptop races live on this scoreboard!'
            }
          </div>
        </div>
        <button type="button" onclick="window.startLiveClubPuzzleStorm()" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; border: 2px solid #6ee7b7; border-radius: 10px; padding: 10px 18px; font-size: 0.92rem; font-weight: 900; cursor: pointer;">
          ${liveStormActive ? '🔄 Restart 2-Min Laptop Storm' : '🚀 START LIVE 2-MIN LAPTOP + TV STORM!'}
        </button>
      </div>

      ${
        liveStorm
          ? `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; margin-top: 10px;">
          ${Object.values(HOUSES)
            .map(
              (ho) => `
            <div style="background: rgba(255,255,255,0.08); border: 1.5px solid ${ho.color}; border-radius: 9px; padding: 7px 10px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-weight: 800; font-size: 0.82rem;">${ho.name}</span>
              <span style="font-family: monospace; font-size: 1.1rem; font-weight: 900; color: #fbbf24;">⚡ ${liveHouseTotals[ho.id] || 0}</span>
            </div>
          `,
            )
            .join('')}
        </div>
        ${
          liveTopPupils.length > 0
            ? `
          <div style="margin-top: 8px; display: flex; gap: 6px; flex-wrap: wrap; align-items: center;">
            <span style="font-size: 0.7rem; font-weight: 900; color: #bae6fd; text-transform: uppercase;">Top Solvers:</span>
            ${liveTopPupils
              .map(
                (ps, i) => `
              <span style="background: #ffffff; color: #0f172a; border-radius: 999px; padding: 2px 9px; font-size: 0.74rem; font-weight: 800;">
                #${i + 1} ${ps.callsign}: ${ps.solved} (${ps.xpAwarded || ps.solved * 10} XP)
              </span>
            `,
              )
              .join('')}
          </div>
        `
            : ''
        }
      `
          : ''
      }
    </div>

    <div style="display: grid; grid-template-columns: minmax(235px, 295px) minmax(280px, min(520px, calc(100vh - 235px))); gap: 18px; justify-content: center; align-items: start;">
      <!-- Left Score & Team Leaderboard -->
      <div style="background: #0f172a; color: #ffffff; border-radius: 16px; padding: 16px; border: 2px solid #06b6d4; display: flex; flex-direction: column; gap: 12px;">
        <div>
          <div style="font-size: 0.72rem; font-weight: 900; color: #67e8f9; margin-bottom: 6px;">TOUCH-TV SOLO SQUAD HOUSE:</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
            ${Object.values(HOUSES)
              .map(
                (house) => `
              <button type="button" onclick="window.setStormHouse('${house.id}')" ${cms.stormRunning ? 'disabled' : ''} style="background: ${cms.stormHouse === house.id ? house.color : '#1e293b'}; color: #ffffff; border: 2px solid ${cms.stormHouse === house.id ? '#fde047' : '#334155'}; border-radius: 8px; padding: 8px 6px; font-weight: 900; font-size: 0.82rem; cursor: pointer;">
                ${house.name}
              </button>
            `,
              )
              .join('')}
          </div>
        </div>

        <div>
          <div style="font-size: 0.72rem; font-weight: 900; color: #67e8f9; margin-bottom: 6px;">PUZZLE STORM TIER (90 PUZZLES):</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
            <button type="button" onclick="window.setStormTier('standard')" ${cms.stormRunning ? 'disabled' : ''} style="background: ${tierMode === 'standard' ? '#0891b2' : '#1e293b'}; color: #ffffff; border: 2px solid ${tierMode === 'standard' ? '#fde047' : '#334155'}; border-radius: 8px; padding: 7px 6px; font-weight: 900; font-size: 0.76rem; cursor: pointer;">
              ⚡ Standard Ramp
            </button>
            <button type="button" onclick="window.setStormTier('grandmaster')" ${cms.stormRunning ? 'disabled' : ''} style="background: ${tierMode === 'grandmaster' ? '#7c3aed' : '#1e293b'}; color: #ffffff; border: 2px solid ${tierMode === 'grandmaster' ? '#fde047' : '#334155'}; border-radius: 8px; padding: 7px 6px; font-weight: 900; font-size: 0.76rem; cursor: pointer;">
              👑 GM (Mate-in-2s)
            </button>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; text-align: center;">
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 10px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">TV CLOCK</div>
            <div id="storm-clock-readout" style="font-family: monospace; font-size: 2rem; font-weight: 900; color: #4ade80;">${timeFmt}</div>
          </div>
          <div style="background: #020617; border: 1.5px solid #334155; border-radius: 10px; padding: 10px;">
            <div style="font-size: 0.68rem; color: #94a3b8; font-weight: 800;">TV SOLVED</div>
            <div style="font-family: monospace; font-size: 2rem; font-weight: 900; color: #fbbf24;">⚡ ${cms.stormScore}</div>
          </div>
        </div>

        <div style="background: #1e293b; border-radius: 8px; padding: 8px; text-align: center; font-size: 1.15rem; display: flex; justify-content: space-around; align-items: center;">
          <span>${'❤️'.repeat(Math.max(0, cms.stormLives))}${'🖤'.repeat(Math.max(0, 3 - cms.stormLives))}</span>
          <span style="font-size: 0.92rem; font-weight: 900; color: ${(cms.stormStreak || 0) >= 5 ? '#fb923c' : '#cbd5e1'};">🔥 x${cms.stormStreak || 0}</span>
        </div>

        <button type="button" onclick="window.startPuzzleStormRun()" style="background: linear-gradient(135deg, #06b6d4 0%, #0284c7 100%); color: #ffffff; border: 2px solid #bae6fd; border-radius: 10px; padding: 13px; font-size: 1rem; font-weight: 900; cursor: pointer;">
          ${cms.stormRunning ? '🔄 Restart Touch-TV Run' : `📺 Start Touch-TV Run (${h.name})`}
        </button>

        <!-- Club High Score Table -->
        <div style="background: rgba(255,255,255,0.05); border-radius: 10px; padding: 10px 12px;">
          <div style="font-size: 0.72rem; font-weight: 900; color: #fde68a; text-transform: uppercase; margin-bottom: 6px;">
            🏆 ${tierMode === 'grandmaster' ? 'GM Tier Record Board:' : 'Touch-TV Record Board:'}
          </div>
          ${Object.values(HOUSES)
            .map(
              (ho) => `
            <div style="display: flex; justify-content: space-between; font-size: 0.84rem; font-weight: 800; padding: 3px 0; border-bottom: 1px solid rgba(255,255,255,0.06);">
              <span>${ho.name}</span>
              <span style="color: #fbbf24;">${highScoresMap?.[ho.id] || 0} puzzles</span>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>

      <!-- Right: Giant Storm Board -->
      <div>
        <div style="background: ${cms.stormRunning ? (cms.stormSubStep === 1 ? '#7c3aed' : '#0891b2') : '#334155'}; color: #ffffff; border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; font-weight: 900; font-size: 0.96rem; text-align: center;">
          ${
            cms.stormRunning
              ? cms.stormSubStep === 1
                ? '🔥 MATE-IN-2 (MOVE 2 OF 2): Deliver Checkmate NOW!'
                : `🎯 [Tier ${curPuzzle.tier || 1}] ${curPuzzle.prompt}`
              : cms.stormFeedback || 'Tap "📺 Start Touch-TV Run" for board pupils or "🚀 START LIVE LAPTOP STORM" for everyone!'
          }
        </div>
        <div style="width: 100%; aspect-ratio: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 5px solid #0f172a; border-radius: 10px; overflow: hidden; opacity: ${cms.stormRunning ? '1' : '0.65'}; pointer-events: ${cms.stormRunning ? 'auto' : 'none'};">
          ${squaresHtml}
        </div>
      </div>
    </div>
  `;
}

// MODE 7: LIVE BOUNTY HUNTER BOARD
function renderBountyBoardMode(cms, chessState) {
  const players = chessState.players || [];
  const selectedId = cms.bountySelectedPlayerId || (players[0]?.id || '');
  const cloudClaims = Array.isArray(chessState?.clubSession?.bounties?.recentClaims)
    ? chessState.clubSession.bounties.recentClaims
    : [];
  const seenClaimIds = new Set();
  const log = [];
  [...cloudClaims, ...(cms.bountyClaimsLog || [])].forEach((item) => {
    if (!item || seenClaimIds.has(item.id)) return;
    seenClaimIds.add(item.id);
    log.push(item);
  });

  return `
    <style>
      @keyframes relayPieceSlide {
        from { transform: translate(var(--rl-dx, 0%), var(--rl-dy, 0%)); }
        to { transform: translate(0%, 0%); }
      }
    </style>
    ${renderHybridModeGuideCard({
      title: 'How the Live Bounty Hunter Board Works',
      modeType: 'both',
      staffSteps: [
        'Leave this screen up on the big board while everyone plays (it stays open on pupil laptops too!).',
        'For physical boards, pupils tap their name in Step A, then tap the trick card in Step B—both Team Points &amp; XP bank automatically!',
      ],
      physicalSteps: 'Pulled off a trick below? Bring your opponent up as a witness, tap your Callsign in Step A, then tap the Bounty Card in Step B!',
      laptopSteps: 'Spot a trick in your game? Tap <strong>🎉 Claim a Bounty</strong> on the pink banner at the top of your laptop screen—it pops straight onto the big screen!',
      accent: '#db2777',
    })}

    <!-- Step A: Pupil Name Picker -->
    <div style="background: #fdf2f8; border: 2.5px solid #ec4899; border-radius: 14px; padding: 14px 18px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
      <div style="font-size: 1.05rem; font-weight: 900; color: #831843;">
        👤 STEP A — Tap Your Name First:
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 7px; flex: 1; justify-content: flex-end;">
        ${players
          .map((p) => {
            const active = p.id === selectedId;
            const h = HOUSES[p.house];
            return `
            <button type="button" onclick="window.selectBountyPlayer('${p.id}')" style="background: ${active ? h?.color || '#db2777' : '#ffffff'}; color: ${active ? '#ffffff' : '#0f172a'}; border: 2px solid ${active ? '#0f172a' : '#cbd5e1'}; border-radius: 20px; padding: 7px 14px; font-size: 0.86rem; font-weight: 900; cursor: pointer;">
              ${active ? '✓ ' : ''}${p.name}
            </button>
          `;
          })
          .join('')}
      </div>
    </div>

    <!-- Step B: 8 Giant Touch Bounty Cards -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(245px, 1fr)); gap: 12px; margin-bottom: 16px;">
      ${CLUB_BOUNTIES.map(
        (b) => `
        <div style="background: #ffffff; border: 2px solid ${b.color}; border-radius: 12px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; box-shadow: 0 3px 8px rgba(0,0,0,0.04);">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <span style="font-size: 1.9rem;">${b.icon}</span>
              <span style="background: ${b.color}; color: #ffffff; font-weight: 900; font-size: 0.82rem; padding: 3px 10px; border-radius: 20px;">
                +${b.pts} HOUSE PTS
              </span>
            </div>
            <div style="font-size: 1rem; font-weight: 900; color: #0f172a; margin-bottom: 4px;">${b.title}</div>
            <div style="font-size: 0.82rem; color: #475569; line-height: 1.35;">${b.desc}</div>
          </div>
          <button type="button" onclick="window.claimClubBounty('${b.id}')" style="background: ${b.color}; color: #ffffff; border: none; border-radius: 8px; padding: 11px; font-size: 0.88rem; font-weight: 900; cursor: pointer;">
            🎉 CLAIM +${b.pts} PTS!
          </button>
        </div>
      `,
      ).join('')}
    </div>

    ${
      log.length > 0
        ? `
      <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 12px 16px;">
        <div style="font-size: 0.78rem; font-weight: 900; color: #475569; text-transform: uppercase; margin-bottom: 6px;">
          🏅 Today’s Claimed Bounties (${log.length}):
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          ${log
            .slice(0, 12)
            .map(
              (item) => `
            <span style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 20px; padding: 4px 12px; font-size: 0.8rem; font-weight: 800; color: #0f172a;">
              ${item.icon} <strong>${item.playerName}</strong>: ${item.title} (+${item.pts} ${item.houseName || HOUSES[item.house]?.name || item.house || ''} · +${item.xpAwarded || item.pts * 15} XP)
            </span>
          `,
            )
            .join('')}
        </div>
      </div>
    `
        : ''
    }
  `;
}

// ============================================================================
// 8. MAIN EXPORTED RENDERER FOR CLUB GAME MODES TAB & FULL-SCREEN TV OVERLAY
// ============================================================================
export function renderClubGameModesView(chessState, helpers) {
  if (!chessState.clubModes) {
    chessState.clubModes = createDefaultClubModesState();
  }
  const cms = chessState.clubModes;
  const isPupilMode = chessState.userRole !== 'teacher' || Boolean(chessState.isPupilPreview);
  const teacherOnlyModes = new Set(['civilwar', 'storm', 'bounties', 'chaos', 'throne', 'bughouse', 'relay']);
  if (isPupilMode && teacherOnlyModes.has(cms.activeMode)) {
    cms.activeMode = 'hub';
  }
  const getShortName = helpers.getPlayerButtonShortName;

  const titles = {
    hub: isPupilMode
      ? ['Solo Tactical Mini-Challenges', '🎯']
      : ['Club Game Modes & Mini-Challenges Arcade!', '🎮'],
    chaos: ['Chaos Wheel & Secret Chair-Swap Gong', '🎡'],
    bughouse: ['2v2 "Bughouse" Pass-the-Piece Arena', '🤝'],
    throne: ['Hold the Throne (Board 1 Boss Gauntlet)', '👑'],
    civilwar: ['Team Tug-of-War (Live Tug-of-War)', '⚔️'],
    relay: ['5-Second Touch-TV Relay Chess', '🏃‍♂️'],
    storm: ['Team Puzzle Storm (90 Puzzles · 2-Min Blitz)', '⚡'],
    bounties: ['Live Bounty Hunter Board', '🎯'],
    survival: ['Puzzle Survival (No Clock · Tier 1 → Mate-in-2)', '💀'],
    sniper_sq: ['Square Sniper (60s Board-Vision Blitz)', '🎯'],
    knight_sprint: ["Knight's Tour Sprint (90s Shortest-Path Par)", '🐴'],
    blunder: ['Spot the Blunder (90s Tactical Punishment)', '🚨'],
    solo_chess: ['Solo Chess (Last Piece Standing)', '🧩'],
    dodge_snipers: ['Dodge the Snipers (60s Crossfire Escape)', '🛡️'],
    memory_board: ['5-Second Memory Board', '🧠'],
    pawn_breakout: ['Pawn Breakout vs. Defender Mini-Bot', '🏃'],
  };
  const [title, icon] = titles[cms.activeMode] || titles.hub;

  let bodyHtml = '';
  if (cms.activeMode === 'chaos') bodyHtml = renderChaosWheelMode(cms, chessState, getShortName);
  else if (cms.activeMode === 'bughouse') bodyHtml = renderBughouseMode(cms);
  else if (cms.activeMode === 'throne') bodyHtml = renderHoldTheThroneMode(cms, chessState);
  else if (cms.activeMode === 'civilwar') bodyHtml = renderCivilWarMode(cms, getShortName, chessState);
  else if (cms.activeMode === 'relay') bodyHtml = renderRelayChessMode(cms);
  else if (cms.activeMode === 'storm') bodyHtml = renderPuzzleStormMode(cms, chessState);
  else if (cms.activeMode === 'bounties') bodyHtml = renderBountyBoardMode(cms, chessState);
  else if (cms.activeMode === 'survival') bodyHtml = renderPuzzleSurvivalMode(cms);
  else if (cms.activeMode === 'sniper_sq') bodyHtml = renderSquareSniperMode(cms);
  else if (cms.activeMode === 'knight_sprint') bodyHtml = renderKnightSprintMode(cms);
  else if (cms.activeMode === 'blunder') bodyHtml = renderSpotBlunderMode(cms);
  else if (cms.activeMode === 'solo_chess') bodyHtml = renderSoloChessMode(cms);
  else if (cms.activeMode === 'dodge_snipers') bodyHtml = renderDodgeSnipersMode(cms);
  else if (cms.activeMode === 'memory_board') bodyHtml = renderMemoryBoardMode(cms);
  else if (cms.activeMode === 'pawn_breakout') bodyHtml = renderPawnBreakoutMode(cms);
  else bodyHtml = renderClubModesHub(cms, chessState);

  if (cms.tvFullscreen) {
    return `
      <div id="club-modes-tv-fullscreen" style="position: fixed; inset: 0; z-index: 99994; background: #f1f5f9; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-x pan-y; padding: 10px 20px 24px 20px; font-family: 'Outfit', sans-serif;">
        <div style="max-width: 1380px; margin: 0 auto;">
          ${renderModeTopBar(cms, chessState, title, icon, helpers.sortedHouses || [])}
          ${bodyHtml}
        </div>
      </div>
    `;
  }

  return `
    <div id="club-modes-tab-root">
      ${renderModeTopBar(cms, chessState, title, icon, helpers.sortedHouses || [])}
      ${bodyHtml}
    </div>
  `;
}

// ============================================================================
// 9. INTERACTIVE CONTROLLER WIRING (ATTACHED TO WINDOW)
// ============================================================================
export function registerClubGameModeHandlers(ctx) {
  if (typeof window === 'undefined') return;

  const getCms = () => {
    const st = ctx.getState();
    if (!st.clubModes) st.clubModes = createDefaultClubModesState();
    return st.clubModes;
  };

  const ensureClassroomTvUnlocked = () => {
    if (ctx.getState().userRole !== 'teacher') {
      ctx.showChessToast('🔒 Tap "Teacher" at top-right on the Classroom TV to unlock scoring!', 'warning');
      return false;
    }
    return true;
  };

  const broadcastHybridSession = (patch) => {
    const st = ctx.getState();
    if (st.userRole !== 'teacher' || typeof ctx.updateClubSessionToCloud !== 'function') return;
    ctx.updateClubSessionToCloud(patch).then((res) => {
      if (res?.ok && res.clubSession) {
        st.clubSession = res.clubSession;
      }
    });
  };

  const creditPlayersXpAndHouse = (credits = [], houseBonuses = [], civilWarPull = null) => {
    const st = ctx.getState();
    for (const c of credits) {
      if (!c || !c.player) continue;
      const canon = st.players.find((p) => p.id === c.player.id) || c.player;
      if (c.xp > 0) {
        canon.practiceXp = (Number(canon.practiceXp) || 0) + c.xp;
      }
    }
    ctx.autoSortPlayersByPoints();
    if (st.userRole === 'teacher' && typeof ctx.creditClubActivityToCloud === 'function') {
      ctx
        .creditClubActivityToCloud({
          credits: credits.map((c) => ({
            callsign: c.player?.name,
            house: c.player?.house,
            xp: c.xp || 0,
            housePts: c.housePts || 0,
          })),
          houseBonuses,
          civilWarPull,
        })
        .then((res) => {
          if (res?.ok && res.clubSession) {
            st.clubSession = res.clubSession;
          }
        });
    }
  };

  const awardHouseBonusMatch = (player, bonusPts, label) => {
    const st = ctx.getState();
    const canon = st.players.find((p) => p.id === player.id) || player;
    const xpEarned = bonusPts * 15;
    // Record bonus in matches array + bonusPoints; creditPlayersXpAndHouse adds xpEarned to practiceXp + syncs Rankings!
    canon.bonusPoints = (canon.bonusPoints || 0) + bonusPts;
    st.matches.unshift({
      id: 'xp_b_mode_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      date: 'Thursday Period 6 Club Mode',
      timestamp: Date.now(),
      round: label,
      white: canon.name,
      black: label,
      whiteId: canon.id,
      whiteHouse: canon.house,
      blackHouse: 'none',
      result: 'BONUS',
      bonusPoints: bonusPts,
      opening: label,
    });
    creditPlayersXpAndHouse([{ player: canon, xp: xpEarned, housePts: bonusPts }]);
    return xpEarned;
  };

  const getArrivedPool = () => {
    const st = ctx.getState();
    const checked = st.players.filter((p) => (st.checkedInPlayerIds || []).includes(p.id));
    if (checked.length >= 2) return [...checked];
    st.checkedInPlayerIds = st.players.map((p) => p.id);
    return [...st.players];
  };

  // Global 1-second ticker for Secret Chair-Swap Gong, Relay Shot Clock & Puzzle Storm!
  if (!window.__clubModesInterval) {
    window.__clubModesInterval = setInterval(() => {
      if (!ctx.isChessViewActive()) return;
      const st = ctx.getState();
      const cms = st.clubModes;
      if (!cms) return;

      // 1. Secret Chair-Swap Gong Check
      if (cms.gongArmed && cms.gongFireAt > 0 && Date.now() >= cms.gongFireAt) {
        cms.gongArmed = false;
        cms.gongFireAt = 0;
        cms.gongFiredBanner = true;
        playClubSound('gong');
        const twist =
          CHAOS_WHEEL_TWISTS.find((t) => t.id === cms.chaosSelectedId) || CHAOS_WHEEL_TWISTS[0];
        broadcastHybridSession({
          activeMode: 'chaos',
          chaos: {
            twistId: twist.id,
            title: twist.title,
            pupilRule: twist.pupilRule,
            icon: twist.icon,
            gongFiredAt: Date.now(),
          },
        });
        ctx.saveChessState();
        ctx.renderChessHubView();
        ctx.showChessToast('🚨 CHAIR-SWAP GONG!! Everyone swap chairs with your opponent!', 'warning');
      }

      // 2. Relay Chess Shot Clock
      if (
        cms.activeMode === 'relay' &&
        (st.activeTab === 'modes' || cms.tvFullscreen) &&
        cms.relayGame &&
        cms.relayGame.status === 'playing' &&
        cms.relayGame.shotLimit > 0
      ) {
        cms.relayGame.shotRemaining--;
        const el = document.getElementById('relay-shot-clock-readout');
        if (el) {
          el.textContent = `${Math.max(0, cms.relayGame.shotRemaining)}s`;
          el.style.color = cms.relayGame.shotRemaining <= 2 ? '#ef4444' : '#4ade80';
        }
        if (cms.relayGame.shotRemaining <= 2 && cms.relayGame.shotRemaining > 0) {
          playClubSound('tick');
        }
        if (cms.relayGame.shotRemaining <= 0) {
          const allMoves = getAllLegalMoves(cms.relayGame);
          if (allMoves.length > 0) {
            const rnd = allMoves[Math.floor(Math.random() * allMoves.length)];
            executeRelayMove(cms.relayGame, rnd, true);
            ctx.renderChessHubView();
          } else {
            cms.relayGame.status = 'paused';
            ctx.renderChessHubView();
          }
        }
      }

      // 3. Puzzle Storm Countdown
      if (
        cms.activeMode === 'storm' &&
        (st.activeTab === 'modes' || cms.tvFullscreen) &&
        cms.stormRunning
      ) {
        cms.stormTimeLeft = Math.max(0, (cms.stormTimeLeft || 0) - 1);
        const clk = document.getElementById('storm-clock-readout');
        if (clk) {
          const m = Math.floor(cms.stormTimeLeft / 60);
          const s = cms.stormTimeLeft % 60;
          clk.textContent = `${m}:${String(s).padStart(2, '0')}`;
          clk.style.color = cms.stormTimeLeft <= 15 ? '#ef4444' : '#4ade80';
        }
        if (cms.stormTimeLeft === 0) {
          window.finishPuzzleStormRun('⏰ TIME UP!');
        }
      }

      // 4. Tick All 8 Mini-Challenges Clocks
      tickMiniChallengesClock(cms, st, ctx, playClubSound);
    }, 1000);
  }

  const TEACHER_ONLY_CLUB_MODES = new Set([
    'civilwar',
    'storm',
    'bounties',
    'chaos',
    'throne',
    'bughouse',
    'relay',
  ]);

  window.selectClubGameMode = function (modeId) {
    const cms = getCms();
    const st = ctx.getState();
    const isPupilMode = st.userRole !== 'teacher' || Boolean(st.isPupilPreview);
    if (isPupilMode && TEACHER_ONLY_CLUB_MODES.has(modeId)) {
      cms.activeMode = 'hub';
      ctx.renderChessHubView();
      return;
    }
    cms.activeMode = modeId || 'hub';
    st.activeTab = 'modes';
    if (st.userRole === 'teacher') {
      if (modeId === 'chaos') {
        const twist =
          CHAOS_WHEEL_TWISTS.find((t) => t.id === cms.chaosSelectedId) || CHAOS_WHEEL_TWISTS[0];
        broadcastHybridSession({
          activeMode: 'chaos',
          chaos: {
            twistId: twist.id,
            title: twist.title,
            pupilRule: twist.pupilRule,
            icon: twist.icon,
            gongFiredAt: 0,
          },
        });
      } else if (modeId === 'civilwar') {
        broadcastHybridSession({
          activeMode: 'civilwar',
          civilWar: {
            teamA: cms.civilWarTeamA || ['victory', 'dreadnought'],
            teamB: cms.civilWarTeamB || ['warrior', 'invincible'],
            scoreA: cms.civilWarScoreA || 0,
            scoreB: cms.civilWarScoreB || 0,
            recentEvents: st.clubSession?.civilWar?.recentEvents || [],
          },
        });
      } else if (modeId === 'bounties') {
        broadcastHybridSession({
          activeMode: 'bounties',
          bounties: {
            recentClaims: st.clubSession?.bounties?.recentClaims || [],
          },
        });
      }
    }
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  window.stopLiveClubSession = function () {
    if (!ensureClassroomTvUnlocked()) return;
    const st = ctx.getState();
    st.clubSession = { activeMode: 'none', updatedAt: Date.now() };
    broadcastHybridSession({ activeMode: 'none' });
    ctx.renderChessHubView();
    ctx.showChessToast('⏹ Stopped live laptop broadcast for this mode.', 'info');
  };

  window.toggleClubModesFullscreen = function (force) {
    const cms = getCms();
    cms.tvFullscreen = typeof force === 'boolean' ? force : !cms.tvFullscreen;
    if (cms.tvFullscreen) {
      ctx.getState().activeTab = 'modes';
      if (document.documentElement?.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    ctx.renderChessHubView();
  };

  // --- MODE 1: CHAOS WHEEL ---
  window.spinChaosWheel = function () {
    const cms = getCms();
    if (cms.chaosSpinning) return;
    cms.chaosSpinning = true;
    cms.gongFiredBanner = false;
    ctx.renderChessHubView();

    let steps = 10 + Math.floor(Math.random() * 8);
    let idx = CHAOS_WHEEL_TWISTS.findIndex((t) => t.id === cms.chaosSelectedId);
    const spinStep = () => {
      idx = (idx + 1) % CHAOS_WHEEL_TWISTS.length;
      cms.chaosSelectedId = CHAOS_WHEEL_TWISTS[idx].id;
      playClubSound('tick');
      steps--;
      if (steps > 0) {
        setTimeout(spinStep, 95);
      } else {
        cms.chaosSpinning = false;
        playClubSound('win');
        const chosen = CHAOS_WHEEL_TWISTS[idx];
        broadcastHybridSession({
          activeMode: 'chaos',
          chaos: {
            twistId: chosen.id,
            title: chosen.title,
            pupilRule: chosen.pupilRule,
            icon: chosen.icon,
            gongFiredAt: 0,
          },
        });
        ctx.saveChessState();
        ctx.renderChessHubView();
        ctx.showChessToast(`🎡 Chaos Rule: ${chosen.title} (Sent to Pupil Laptops!)`, 'success');
      }
    };
    spinStep();
  };

  window.pickChaosTwist = function (id) {
    const cms = getCms();
    cms.chaosSelectedId = id;
    cms.gongFiredBanner = false;
    const chosen = CHAOS_WHEEL_TWISTS.find((t) => t.id === id) || CHAOS_WHEEL_TWISTS[0];
    broadcastHybridSession({
      activeMode: 'chaos',
      chaos: {
        twistId: chosen.id,
        title: chosen.title,
        pupilRule: chosen.pupilRule,
        icon: chosen.icon,
        gongFiredAt: 0,
      },
    });
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  window.toggleSecretChairSwapGong = function () {
    const cms = getCms();
    if (cms.gongArmed) {
      cms.gongArmed = false;
      cms.gongFireAt = 0;
      ctx.renderChessHubView();
      ctx.showChessToast('🔕 Secret Chair-Swap Gong cancelled.', 'info');
      return;
    }
    // Random hidden delay between 120s (2 mins) and 240s (4 mins)
    const delayMs = (120 + Math.floor(Math.random() * 120)) * 1000;
    cms.gongArmed = true;
    cms.gongFiredBanner = false;
    cms.gongFireAt = Date.now() + delayMs;
    ctx.renderChessHubView();
    ctx.showChessToast('🔔 Secret Chair-Swap Gong ARMED! Nobody knows when it will ring!', 'success');
  };

  window.triggerChaosGongNow = function () {
    const cms = getCms();
    cms.gongArmed = false;
    cms.gongFireAt = 0;
    cms.gongFiredBanner = true;
    playClubSound('gong');
    const twist =
      CHAOS_WHEEL_TWISTS.find((t) => t.id === cms.chaosSelectedId) || CHAOS_WHEEL_TWISTS[0];
    broadcastHybridSession({
      activeMode: 'chaos',
      chaos: {
        twistId: twist.id,
        title: twist.title,
        pupilRule: twist.pupilRule,
        icon: twist.icon,
        gongFiredAt: Date.now(),
      },
    });
    ctx.renderChessHubView();
  };

  window.dismissChaosGongBanner = function () {
    const cms = getCms();
    cms.gongFiredBanner = false;
    ctx.renderChessHubView();
  };

  window.pairChaosRoundBoards = function () {
    if (typeof window.generateThursdayPairings === 'function') {
      window.generateThursdayPairings(true);
      ctx.getState().activeTab = 'modes';
      ctx.renderChessHubView();
    }
  };

  // --- MODE 2: 2v2 BUGHOUSE ---
  window.generateBughouseTeams = function () {
    const pool = getArrivedPool().sort((a, b) => (b.rating || 1000) - (a.rating || 1000));
    if (pool.length < 4) {
      ctx.showChessToast('Need at least 4 pupils checked in for a 2v2 Bughouse table!', 'warning');
      return;
    }
    ctx.pushChessUndoSnapshot('Build 2v2 Bughouse Teams');
    const cms = getCms();

    // Balance: Pair highest with lowest!
    const numTeams = Math.floor(pool.length / 2);
    const usableCount = Math.floor(numTeams / 2) * 4;
    const extras = pool.slice(usableCount);
    const main = pool.slice(0, usableCount);

    const teams = [];
    let left = 0;
    let right = main.length - 1;
    while (left < right) {
      teams.push([main[left], main[right]]);
      left++;
      right--;
    }

    // Shuffle teams slightly so Table 1 isn't always the exact same 4 pupils
    for (let i = teams.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [teams[i], teams[j]] = [teams[j], teams[i]];
    }

    const matches = [];
    for (let t = 0; t + 1 < teams.length; t += 2) {
      matches.push({
        id: `bug_${Date.now()}_${t}`,
        teamA: teams[t],
        teamB: teams[t + 1],
        winner: null,
      });
    }

    cms.bughouseMatches = matches;
    cms.bughouseExtraSingles = extras;
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(`🤝 Created ${matches.length} balanced 2v2 Bughouse table(s)!`, 'success');
  };

  window.scoreBughouseMatch = function (matchId, winnerTeam) {
    if (!ensureClassroomTvUnlocked()) return;
    const cms = getCms();
    const m = (cms.bughouseMatches || []).find((x) => x.id === matchId);
    if (!m || m.winner) return;

    ctx.pushChessUndoSnapshot('2v2 Bughouse Result');
    m.winner = winnerTeam;

    if (winnerTeam === 'draw') {
      ctx.applyCanonicalPlayerMatchStats(m.teamA[0], m.teamB[0], 'draw', 0, 0);
      ctx.applyCanonicalPlayerMatchStats(m.teamA[1], m.teamB[1], 'draw', 0, 0);
      ctx.getState().matches.unshift(
        {
          id: 'bug_m1_' + Date.now(),
          date: 'Thursday Period 6 Bughouse',
          timestamp: Date.now(),
          round: '2v2 Bughouse Table',
          white: m.teamA[0].name,
          black: m.teamB[0].name,
          whiteId: m.teamA[0].id,
          blackId: m.teamB[0].id,
          whiteHouse: m.teamA[0].house,
          blackHouse: m.teamB[0].house,
          result: '½-½',
          opening: '2v2 Bughouse',
        },
        {
          id: 'bug_m2_' + Date.now(),
          date: 'Thursday Period 6 Bughouse',
          timestamp: Date.now(),
          round: '2v2 Bughouse Table',
          white: m.teamB[1].name,
          black: m.teamA[1].name,
          whiteId: m.teamB[1].id,
          blackId: m.teamA[1].id,
          whiteHouse: m.teamB[1].house,
          blackHouse: m.teamA[1].house,
          result: '½-½',
          opening: '2v2 Bughouse',
        },
      );
      creditPlayersXpAndHouse([
        { player: m.teamA[0], xp: 20, housePts: 2 },
        { player: m.teamA[1], xp: 20, housePts: 2 },
        { player: m.teamB[0], xp: 20, housePts: 2 },
        { player: m.teamB[1], xp: 20, housePts: 2 },
      ]);
    } else {
      const winPair = winnerTeam === 'A' ? m.teamA : m.teamB;
      const losePair = winnerTeam === 'A' ? m.teamB : m.teamA;
      ctx.applyCanonicalPlayerMatchStats(winPair[0], losePair[0], 'p1', 10, 8);
      ctx.applyCanonicalPlayerMatchStats(winPair[1], losePair[1], 'p1', 10, 8);
      ctx.getState().matches.unshift(
        {
          id: 'bug_m1_' + Date.now(),
          date: 'Thursday Period 6 Bughouse',
          timestamp: Date.now(),
          round: '2v2 Bughouse Table',
          white: winPair[0].name,
          black: losePair[0].name,
          whiteId: winPair[0].id,
          blackId: losePair[0].id,
          whiteHouse: winPair[0].house,
          blackHouse: losePair[0].house,
          result: '1-0',
          opening: '2v2 Bughouse',
        },
        {
          id: 'bug_m2_' + Date.now(),
          date: 'Thursday Period 6 Bughouse',
          timestamp: Date.now(),
          round: '2v2 Bughouse Table',
          white: winPair[1].name,
          black: losePair[1].name,
          whiteId: winPair[1].id,
          blackId: losePair[1].id,
          whiteHouse: winPair[1].house,
          blackHouse: losePair[1].house,
          result: '1-0',
          opening: '2v2 Bughouse',
        },
      );
      creditPlayersXpAndHouse([
        { player: winPair[0], xp: 30, housePts: 3 },
        { player: winPair[1], xp: 30, housePts: 3 },
        { player: losePair[0], xp: 15, housePts: 1 },
        { player: losePair[1], xp: 15, housePts: 1 },
      ]);
    }

    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast('🏆 2v2 Bughouse Team Points + XP awarded to all 4 players!', 'success');
  };

  // --- MODE 3: HOLD THE THRONE ---
  window.startHoldTheThrone = function (shuffleQueue = false) {
    const pool = getArrivedPool().sort((a, b) => (a.rank || 99) - (b.rank || 99));
    if (pool.length < 2) {
      ctx.showChessToast('Need at least 2 pupils for Hold the Throne!', 'warning');
      return;
    }
    ctx.pushChessUndoSnapshot('Start / Shuffle Hold the Throne');
    const cms = getCms();
    if (!cms.throneMonarchId || !pool.some((p) => p.id === cms.throneMonarchId)) {
      cms.throneMonarchId = pool[0].id;
      cms.throneStreak = 0;
    }
    let rest = pool.filter((p) => p.id !== cms.throneMonarchId).map((p) => p.id);
    if (shuffleQueue) {
      rest = rest.sort(() => 0.5 - Math.random());
    }
    cms.throneQueueIds = rest;
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  window.bumpChallengerToFront = function (playerId) {
    const cms = getCms();
    cms.throneQueueIds = [
      playerId,
      ...(cms.throneQueueIds || []).filter((id) => id !== playerId),
    ];
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  window.resolveThroneMatch = function (winnerRole) {
    if (!ensureClassroomTvUnlocked()) return;
    const st = ctx.getState();
    const cms = getCms();
    const monarch = st.players.find((p) => p.id === cms.throneMonarchId);
    const challengerId = cms.throneQueueIds?.[0];
    const challenger = st.players.find((p) => p.id === challengerId);
    if (!monarch || !challenger) return;

    ctx.pushChessUndoSnapshot(`Throne: ${monarch.name} vs ${challenger.name}`);

    const streakBefore = cms.throneStreak || 0;
    const extraBounty = streakBefore >= 4 ? 3 : streakBefore === 3 ? 2 : streakBefore === 2 ? 1 : 0;

    if (winnerRole === 'monarch') {
      ctx.applyCanonicalPlayerMatchStats(monarch, challenger, 'p1', 10, 6);
      st.matches.unshift({
        id: 'throne_' + Date.now(),
        date: 'Thursday Period 6 Throne',
        timestamp: Date.now(),
        round: 'Hold the Throne',
        white: monarch.name,
        black: challenger.name,
        whiteId: monarch.id,
        blackId: challenger.id,
        whiteHouse: monarch.house,
        blackHouse: challenger.house,
        result: '1-0',
        opening: 'Hold the Throne',
      });
      creditPlayersXpAndHouse([
        { player: monarch, xp: 30, housePts: 3 },
        { player: challenger, xp: 15, housePts: 1 },
      ]);
      cms.throneStreak = streakBefore + 1;
      cms.throneQueueIds = [...cms.throneQueueIds.slice(1), challenger.id];
      playClubSound('win');
      ctx.showChessToast(
        `👑 ${monarch.name} holds The Throne! (+3 Team Pts · +30 XP, Streak: ${cms.throneStreak})`,
        'success',
      );
    } else {
      ctx.applyCanonicalPlayerMatchStats(challenger, monarch, 'p1', 15, 8);
      st.matches.unshift({
        id: 'throne_' + Date.now(),
        date: 'Thursday Period 6 Throne',
        timestamp: Date.now(),
        round: 'Dethroned Boss!',
        white: challenger.name,
        black: monarch.name,
        whiteId: challenger.id,
        blackId: monarch.id,
        whiteHouse: challenger.house,
        blackHouse: monarch.house,
        result: '1-0',
        opening: 'Hold the Throne',
      });
      creditPlayersXpAndHouse([
        { player: challenger, xp: 30, housePts: 3 },
        { player: monarch, xp: 15, housePts: 1 },
      ]);
      if (extraBounty > 0) {
        awardHouseBonusMatch(challenger, extraBounty, 'Giant-Slayer Throne Bounty');
      }
      cms.throneMonarchId = challenger.id;
      cms.throneStreak = 1;
      cms.throneQueueIds = [...cms.throneQueueIds.slice(1), monarch.id];
      playClubSound('bounty');
      ctx.showChessToast(
        `⚔️ NEW MONARCH! ${challenger.name} claims The Throne (+${3 + extraBounty} House pts · +${30 + extraBounty * 15} XP)!`,
        'success',
      );
    }

    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  // --- MODE 4: TEAM TUG-OF-WAR ---
  window.rotateCivilWarAlliances = function () {
    const cms = getCms();
    const curA = JSON.stringify(cms.civilWarTeamA);
    if (curA.includes('dreadnought')) {
      cms.civilWarTeamA = ['victory', 'invincible'];
      cms.civilWarTeamB = ['warrior', 'dreadnought'];
    } else if (curA.includes('invincible')) {
      cms.civilWarTeamA = ['victory', 'warrior'];
      cms.civilWarTeamB = ['dreadnought', 'invincible'];
    } else {
      cms.civilWarTeamA = ['victory', 'dreadnought'];
      cms.civilWarTeamB = ['warrior', 'invincible'];
    }
    cms.civilWarBoards = [];
    broadcastHybridSession({
      activeMode: 'civilwar',
      civilWar: {
        teamA: cms.civilWarTeamA,
        teamB: cms.civilWarTeamB,
        scoreA: cms.civilWarScoreA || 0,
        scoreB: cms.civilWarScoreB || 0,
        recentEvents: ctx.getState().clubSession?.civilWar?.recentEvents || [],
      },
    });
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  window.recordCivilWarTouchWin = function (outcome) {
    if (!ensureClassroomTvUnlocked()) return;
    const st = ctx.getState();
    const cms = getCms();
    ctx.pushChessUndoSnapshot(`Civil War Touch Pull (${outcome})`);
    const teamA = cms.civilWarTeamA || ['victory', 'dreadnought'];
    const teamB = cms.civilWarTeamB || ['warrior', 'invincible'];

    let label = '';
    let houseBonuses = [];
    if (outcome === 'A') {
      cms.civilWarScoreA = (cms.civilWarScoreA || 0) + 3;
      label = '⚓ Fleet Physical Board Win';
      houseBonuses = [{ house: teamA[0], housePts: 3 }];
      st.matches.unshift({
        id: 'cw_touch_' + Date.now(),
        date: 'Thursday Period 6 Civil War',
        timestamp: Date.now(),
        round: 'Team Tug-of-War',
        white: `${HOUSES[teamA[0]]?.name || teamA[0]} Alliance Board`,
        black: 'Physical Board Clash',
        whiteHouse: teamA[0],
        blackHouse: 'none',
        result: 'BONUS',
        bonusPoints: 3,
        opening: 'Civil War Tug-of-War',
      });
    } else if (outcome === 'B') {
      cms.civilWarScoreB = (cms.civilWarScoreB || 0) + 3;
      label = '🔥 Iron Physical Board Win';
      houseBonuses = [{ house: teamB[0], housePts: 3 }];
      st.matches.unshift({
        id: 'cw_touch_' + Date.now(),
        date: 'Thursday Period 6 Civil War',
        timestamp: Date.now(),
        round: 'Team Tug-of-War',
        white: `${HOUSES[teamB[0]]?.name || teamB[0]} Alliance Board`,
        black: 'Physical Board Clash',
        whiteHouse: teamB[0],
        blackHouse: 'none',
        result: 'BONUS',
        bonusPoints: 3,
        opening: 'Civil War Tug-of-War',
      });
    } else {
      cms.civilWarScoreA = (cms.civilWarScoreA || 0) + 1;
      cms.civilWarScoreB = (cms.civilWarScoreB || 0) + 1;
      label = '🤝 Physical Board Draw';
      houseBonuses = [
        { house: teamA[0], housePts: 1 },
        { house: teamB[0], housePts: 1 },
      ];
    }

    creditPlayersXpAndHouse([], houseBonuses, {
      house: outcome === 'B' ? teamB[0] : teamA[0],
      pts: outcome === 'draw' ? 1 : 3,
      allianceOverride: outcome === 'draw' ? 'draw' : outcome,
      label,
    });
    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(
      outcome === 'draw'
        ? '🤝 +1 Tug-of-War & Team Pt for both Alliances!'
        : `⚔️ ${label} (+3 Tug-of-War & Team Pts)!`,
      'success',
    );
  };

  window.pairCivilWarBoards = function () {
    const cms = getCms();
    const pool = getArrivedPool();
    const sideA = pool
      .filter((p) => cms.civilWarTeamA.includes(p.house))
      .sort(() => 0.5 - Math.random());
    const sideB = pool
      .filter((p) => cms.civilWarTeamB.includes(p.house))
      .sort(() => 0.5 - Math.random());

    ctx.pushChessUndoSnapshot('Pair Civil War Clashes');
    const boards = [];
    while (sideA.length > 0 && sideB.length > 0) {
      boards.push({
        id: `cw_${Date.now()}_${boards.length}`,
        pA: sideA.shift(),
        pB: sideB.shift(),
        winner: null,
      });
    }
    // Pair any remaining players from the larger alliance so nobody sits out!
    const leftovers = [...sideA, ...sideB];
    while (leftovers.length >= 2) {
      boards.push({
        id: `cw_extra_${Date.now()}_${boards.length}`,
        pA: leftovers.shift(),
        pB: leftovers.shift(),
        winner: null,
      });
    }
    cms.civilWarBoards = boards;
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(`⚔️ Paired ${boards.length} Civil War Clash board(s)!`, 'success');
  };

  window.scoreCivilWarBoard = function (boardId, outcome) {
    if (!ensureClassroomTvUnlocked()) return;
    const st = ctx.getState();
    const cms = getCms();
    const b = (cms.civilWarBoards || []).find((x) => x.id === boardId);
    if (!b || b.winner) return;

    ctx.pushChessUndoSnapshot(`Civil War: ${b.pA.name} vs ${b.pB.name}`);
    b.winner = outcome;

    if (outcome === 'A') {
      cms.civilWarScoreA = (cms.civilWarScoreA || 0) + 3;
      ctx.applyCanonicalPlayerMatchStats(b.pA, b.pB, 'p1', 12, 10);
      st.matches.unshift({
        id: 'cw_m_' + Date.now(),
        date: 'Thursday Period 6 Civil War',
        timestamp: Date.now(),
        round: 'Team Tug-of-War',
        white: b.pA.name,
        black: b.pB.name,
        whiteId: b.pA.id,
        blackId: b.pB.id,
        whiteHouse: b.pA.house,
        blackHouse: b.pB.house,
        result: '1-0',
        opening: 'Civil War Clash',
      });
      creditPlayersXpAndHouse(
        [
          { player: b.pA, xp: 30, housePts: 3 },
          { player: b.pB, xp: 15, housePts: 1 },
        ],
        [],
        { house: b.pA.house, pts: 3, allianceOverride: 'A', label: `${b.pA.name} Clash Win` },
      );
    } else if (outcome === 'B') {
      cms.civilWarScoreB = (cms.civilWarScoreB || 0) + 3;
      ctx.applyCanonicalPlayerMatchStats(b.pA, b.pB, 'p2', 12, 10);
      st.matches.unshift({
        id: 'cw_m_' + Date.now(),
        date: 'Thursday Period 6 Civil War',
        timestamp: Date.now(),
        round: 'Team Tug-of-War',
        white: b.pA.name,
        black: b.pB.name,
        whiteId: b.pA.id,
        blackId: b.pB.id,
        whiteHouse: b.pA.house,
        blackHouse: b.pB.house,
        result: '0-1',
        opening: 'Civil War Clash',
      });
      creditPlayersXpAndHouse(
        [
          { player: b.pB, xp: 30, housePts: 3 },
          { player: b.pA, xp: 15, housePts: 1 },
        ],
        [],
        { house: b.pB.house, pts: 3, allianceOverride: 'B', label: `${b.pB.name} Clash Win` },
      );
    } else {
      cms.civilWarScoreA = (cms.civilWarScoreA || 0) + 1;
      cms.civilWarScoreB = (cms.civilWarScoreB || 0) + 1;
      ctx.applyCanonicalPlayerMatchStats(b.pA, b.pB, 'draw', 0, 0);
      st.matches.unshift({
        id: 'cw_m_' + Date.now(),
        date: 'Thursday Period 6 Civil War',
        timestamp: Date.now(),
        round: 'Team Tug-of-War',
        white: b.pA.name,
        black: b.pB.name,
        whiteId: b.pA.id,
        blackId: b.pB.id,
        whiteHouse: b.pA.house,
        blackHouse: b.pB.house,
        result: '½-½',
        opening: 'Civil War Clash',
      });
      creditPlayersXpAndHouse(
        [
          { player: b.pA, xp: 20, housePts: 2 },
          { player: b.pB, xp: 20, housePts: 2 },
        ],
        [],
        { house: b.pA.house, pts: 1, allianceOverride: 'draw', label: `${b.pA.name} vs ${b.pB.name} Draw` },
      );
    }

    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  // --- MODE 5: 5-SECOND TOUCH-TV RELAY CHESS ---
  window.setRelayHouse = function (side, houseId) {
    const g = getCms().relayGame;
    if (side === 'w') g.whiteHouse = houseId;
    else g.blackHouse = houseId;
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  window.setRelayShotLimit = function (secs) {
    const g = getCms().relayGame;
    g.shotLimit = secs;
    g.shotRemaining = secs;
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  window.toggleRelayRunning = function () {
    const g = getCms().relayGame;
    if (g.status === 'playing') {
      g.status = 'paused';
      g.bannerMsg = '⏸ Relay Paused — Tap ▶ START RELAY CLOCK to continue!';
    } else if (g.status === 'ready' || g.status === 'paused') {
      g.status = 'playing';
      g.shotRemaining = g.shotLimit || 0;
      g.bannerMsg = `🔥 RELAY LIVE! ${g.turn === 'w' ? 'WHITE ♔' : 'BLACK ♚'} — Tap your move!`;
    }
    ctx.renderChessHubView();
  };

  window.handleRelaySquareTap = function (r, c) {
    const g = getCms().relayGame;
    if (g.status === 'checkmate' || g.status === 'stalemate' || g.status === 'awarded') return;

    const tappedPiece = g.board[r][c];
    const tappedSide = sideOfPiece(tappedPiece);

    if (g.selected) {
      const [sr, sc] = g.selected;
      if (sr === r && sc === c) {
        g.selected = null;
        ctx.renderChessHubView();
        return;
      }
      const legal = getLegalMovesForSquare(g, sr, sc);
      const chosen = legal.find((m) => m.toR === r && m.toC === c);
      if (chosen) {
        if (g.status === 'ready') g.status = 'playing';
        executeRelayMove(g, chosen, false);
        ctx.saveChessState();
        ctx.renderChessHubView();
        return;
      }
    }

    if (tappedSide === g.turn) {
      g.selected = [r, c];
      ctx.renderChessHubView();
    }
  };

  window.undoRelayMove = function () {
    const g = getCms().relayGame;
    if (!g.history || g.history.length === 0) return;
    const prev = g.history.pop();
    g.board = prev.board;
    g.turn = prev.turn;
    g.castling = prev.castling;
    g.enPassant = prev.enPassant;
    g.lastMove = prev.lastMove;
    g.moveCount = prev.moveCount;
    g.status = 'paused';
    g.winnerSide = null;
    g.selected = null;
    g.shotRemaining = g.shotLimit || 0;
    g.bannerMsg = '↩️ Move taken back! Tap ▶ START RELAY CLOCK when ready.';
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  window.resetRelayGame = function () {
    const cms = getCms();
    const prev = cms.relayGame || {};
    cms.relayGame = createInitialRelayGame(
      prev.whiteHouse || 'victory',
      prev.blackHouse || 'warrior',
      typeof prev.shotLimit === 'number' ? prev.shotLimit : 8,
    );
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  window.adjudicateRelayByMaterial = function () {
    const g = getCms().relayGame;
    const mat = computeMaterialScore(g.board);
    if (mat.w > mat.b) {
      g.status = 'checkmate';
      g.winnerSide = 'w';
      g.bannerMsg = `⚖️ White leads Material (${mat.w} to ${mat.b})! Tap "Award Team Points" below!`;
    } else if (mat.b > mat.w) {
      g.status = 'checkmate';
      g.winnerSide = 'b';
      g.bannerMsg = `⚖️ Black leads Material (${mat.b} to ${mat.w})! Tap "Award Team Points" below!`;
    } else {
      g.status = 'stalemate';
      g.winnerSide = 'draw';
      g.bannerMsg = `⚖️ Dead Even Material (${mat.w} each) — Relay Draw! Tap "Award Team Points"!`;
    }
    playClubSound('win');
    ctx.renderChessHubView();
  };

  window.awardRelayWinnerPoints = function () {
    if (!ensureClassroomTvUnlocked()) return;
    const st = ctx.getState();
    const g = getCms().relayGame;
    if (g.status === 'awarded') return;

    ctx.pushChessUndoSnapshot('Award Relay Chess Team Points');
    if (g.winnerSide === 'w' || g.winnerSide === 'b') {
      const winHouse = g.winnerSide === 'w' ? g.whiteHouse : g.blackHouse;
      st.matches.unshift({
        id: 'relay_win_' + Date.now(),
        date: 'Thursday Period 6 TV Relay',
        timestamp: Date.now(),
        round: '5-Second TV Relay',
        white: `${HOUSES[winHouse]?.name || winHouse} Relay Squad`,
        black: 'TV Relay Victory',
        whiteHouse: winHouse,
        blackHouse: 'none',
        result: 'BONUS',
        bonusPoints: 5,
        opening: '5-Second Relay Chess',
      });
      creditPlayersXpAndHouse([], [{ house: winHouse, housePts: 5 }]);
      ctx.showChessToast(`🏆 +5 Team Points awarded to ${HOUSES[winHouse]?.name || winHouse}!`, 'success');
    } else {
      [g.whiteHouse, g.blackHouse].forEach((hId) => {
        st.matches.unshift({
          id: 'relay_draw_' + Date.now() + '_' + hId,
          date: 'Thursday Period 6 TV Relay',
          timestamp: Date.now(),
          round: '5-Second TV Relay',
          white: `${HOUSES[hId]?.name || hId} Relay Squad`,
          black: 'TV Relay Draw',
          whiteHouse: hId,
          blackHouse: 'none',
          result: 'BONUS',
          bonusPoints: 2,
          opening: '5-Second Relay Chess',
        });
      });
      creditPlayersXpAndHouse([], [
        { house: g.whiteHouse, housePts: 2 },
        { house: g.blackHouse, housePts: 2 },
      ]);
      ctx.showChessToast('🤝 +2 Team Points awarded to both Relay Teams!', 'info');
    }

    g.status = 'awarded';
    g.bannerMsg = '🎉 Team Points Banked! Tap "🔄 New Game" for a rematch!';
    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
  };

  // --- MODE 6: TEAM PUZZLE STORM ---
  window.startLiveClubPuzzleStorm = function () {
    if (!ensureClassroomTvUnlocked()) return;
    const st = ctx.getState();
    const runId = `storm_${Date.now()}`;
    const startedAt = Date.now();
    const endsAt = startedAt + 120 * 1000;
    const stormPayload = {
      runId,
      startedAt,
      endsAt,
      houseTotals: { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 },
      pupilScores: {},
    };
    st.clubSession = {
      ...(st.clubSession || {}),
      activeMode: 'storm',
      storm: stormPayload,
      updatedAt: startedAt,
    };
    broadcastHybridSession({ activeMode: 'storm', storm: stormPayload });
    playClubSound('win');
    ctx.renderChessHubView();
    ctx.showChessToast('🚀 LIVE 2-MIN PUZZLE STORM STARTED! Pupils can tap Play on their laptops now!', 'success');
  };

  // --- MODE 6: TEAM PUZZLE STORM (90 PUZZLES, TIERS, STREAK COMBOS & RECORD BANNER) ---
  function buildStormDeckOrder(tierMode = 'standard') {
    const idMap = new Map();
    PUZZLE_STORM_DECK.forEach((p, idx) => idMap.set(p.id, idx));
    const shuffleIndices = (arr) =>
      arr
        .map((p) => idMap.get(p.id))
        .filter((idx) => typeof idx === 'number')
        .sort(() => 0.5 - Math.random());

    const t1 = shuffleIndices(STORM_TIER1_MATES);
    const t2 = shuffleIndices(STORM_TIER2_TACTICS);
    const t3 = shuffleIndices(BLUNDER_PUZZLES);
    const t4 = shuffleIndices(MATE_IN_2_PUZZLES);

    if (tierMode === 'grandmaster') {
      return [...t4, ...t3.slice(0, 10), ...t2.slice(0, 12), ...t3.slice(10), ...t2.slice(12), ...t1];
    }
    return [
      ...t1.slice(0, 8),
      ...t2.slice(0, 12),
      ...t3.slice(0, 12),
      ...t4,
      ...t1.slice(8),
      ...t2.slice(12),
      ...t3.slice(12),
    ];
  }

  window.setStormHouse = function (houseId) {
    const cms = getCms();
    if (cms.stormRunning) return;
    cms.stormHouse = houseId;
    ctx.renderChessHubView();
  };

  window.setStormTier = function (tierMode) {
    const cms = getCms();
    if (cms.stormRunning) return;
    cms.stormTier = tierMode === 'grandmaster' ? 'grandmaster' : 'standard';
    ctx.renderChessHubView();
  };

  window.dismissStormRecordBanner = function () {
    const cms = getCms();
    cms.stormRecordBanner = null;
    ctx.renderChessHubView();
  };

  window.startPuzzleStormRun = function () {
    const cms = getCms();
    const tierMode = cms.stormTier === 'grandmaster' ? 'grandmaster' : 'standard';
    const order = buildStormDeckOrder(tierMode);
    cms.stormDeckOrder = order;
    cms.stormDeckPos = 0;
    cms.stormBoard = cloneBoard(PUZZLE_STORM_DECK[order[0]].board);
    cms.stormSelected = null;
    cms.stormLives = 3;
    cms.stormScore = 0;
    cms.stormStreak = 0;
    cms.stormSubStep = 0;
    cms.stormLastOppMove = null;
    cms.stormTimeLeft = 120;
    cms.stormRunning = true;
    cms.stormFeedback = '';
    cms.stormRecordBanner = null;
    playClubSound('move');
    ctx.renderChessHubView();
  };

  window.finishPuzzleStormRun = function (reason = 'Run Complete!') {
    const st = ctx.getState();
    const cms = getCms();
    if (!cms.stormRunning) return;
    cms.stormRunning = false;

    const hId = cms.stormHouse || 'victory';
    const hName = HOUSES[hId]?.name || hId;
    const tierMode = cms.stormTier === 'grandmaster' ? 'grandmaster' : 'standard';
    if (!cms.stormHighScores) cms.stormHighScores = { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 };
    if (!cms.stormGrandmasterHighScores) {
      cms.stormGrandmasterHighScores = { victory: 0, warrior: 0, dreadnought: 0, invincible: 0 };
    }
    const targetScoreMap =
      tierMode === 'grandmaster' ? cms.stormGrandmasterHighScores : cms.stormHighScores;
    const rec = evaluateHighScoreRecord(
      targetScoreMap,
      hId,
      cms.stormScore,
      tierMode === 'grandmaster' ? 'GM Puzzle Storm' : 'Puzzle Storm',
      'puzzles',
    );
    if (rec) cms.stormRecordBanner = rec;

    const housePtsEarned = Math.floor(cms.stormScore / 3);
    if (housePtsEarned > 0) {
      ctx.pushChessUndoSnapshot(`Puzzle Storm (+${housePtsEarned} ${hName})`);
      st.matches.unshift({
        id: 'storm_' + Date.now(),
        date: 'Thursday Period 6 Puzzle Storm',
        timestamp: Date.now(),
        round: 'Team Puzzle Storm',
        white: `${hName} Storm Squad (${cms.stormScore} solved)`,
        black: 'Puzzle Storm',
        whiteHouse: hId,
        blackHouse: 'none',
        result: 'BONUS',
        bonusPoints: housePtsEarned,
        opening: 'Puzzle Storm',
      });
      creditPlayersXpAndHouse([], [{ house: hId, housePts: housePtsEarned }]);
    }

    cms.stormFeedback = `${reason} ${hName} solved ${cms.stormScore} puzzles${housePtsEarned > 0 ? ` → +${housePtsEarned} Team Points Banked!` : '!'}`;
    playClubSound('win');
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(cms.stormFeedback, 'success');
  };

  function advancePuzzleStorm(cms) {
    cms.stormScore++;
    cms.stormStreak = (cms.stormStreak || 0) + 1;
    if (cms.stormStreak > (cms.stormBestStreak || 0)) cms.stormBestStreak = cms.stormStreak;
    cms.stormSubStep = 0;
    cms.stormLastOppMove = null;
    cms.stormSelected = null;

    if (cms.stormStreak > 0 && cms.stormStreak % 10 === 0) {
      cms.stormTimeLeft = (cms.stormTimeLeft || 0) + 5;
      playClubSound('bounty');
      ctx.showChessToast(`🔥 ${cms.stormStreak}x STREAK COMBO! +5 Bonus Seconds!`, 'success');
    } else {
      playClubSound('win');
    }

    const nextPos = (cms.stormDeckPos + 1) % cms.stormDeckOrder.length;
    if (nextPos === 0) {
      cms.stormDeckOrder = buildStormDeckOrder(cms.stormTier);
    }
    cms.stormDeckPos = nextPos;
    cms.stormBoard = cloneBoard(PUZZLE_STORM_DECK[cms.stormDeckOrder[cms.stormDeckPos]].board);
    ctx.renderChessHubView();
  }

  window.handleStormSquareTap = function (r, c) {
    const cms = getCms();
    if (!cms.stormRunning) return;
    const puz = PUZZLE_STORM_DECK[cms.stormDeckOrder[cms.stormDeckPos]];
    if (!puz) return;

    const ch = cms.stormBoard[r][c];
    const side = sideOfPiece(ch);

    if (!cms.stormSelected) {
      if (side === puz.side) {
        cms.stormSelected = [r, c];
        ctx.renderChessHubView();
      }
      return;
    }

    const [sr, sc] = cms.stormSelected;
    if (sr === r && sc === c) {
      cms.stormSelected = null;
      ctx.renderChessHubView();
      return;
    }
    if (side === puz.side) {
      cms.stormSelected = [r, c];
      ctx.renderChessHubView();
      return;
    }

    const opp = puz.side === 'w' ? 'b' : 'w';
    const legalMoves = getLegalMovesSimple(cms.stormBoard, puz.side);
    const chosen = legalMoves.find((m) => m.fromR === sr && m.fromC === sc && m.toR === r && m.toC === c);

    // Move 2 of Mate-in-2: accept any legal checkmate
    if (puz.movesRequired === 2 && cms.stormSubStep === 1) {
      const after2 = chosen ? applySimpleMove(cms.stormBoard, sr, sc, r, c) : null;
      if (chosen && isCheckmatePosition(after2, opp)) {
        advancePuzzleStorm(cms);
      } else {
        cms.stormLives--;
        cms.stormStreak = 0;
        cms.stormSelected = null;
        playClubSound('wrong');
        if (cms.stormLives <= 0) {
          window.finishPuzzleStormRun('💥 3 STRIKES!');
        } else {
          ctx.showChessToast(`❌ Deliver Checkmate! ${cms.stormLives} ❤️ left!`, 'warning');
          ctx.renderChessHubView();
        }
      }
      return;
    }

    const matchFrom = puz.from[0] === sr && puz.from[1] === sc;
    const matchTo = puz.to.some(([tr, tc]) => tr === r && tc === c);
    let isAltMate = false;
    if (puz.isMate && puz.movesRequired === 1 && chosen) {
      if (isCheckmatePosition(applySimpleMove(cms.stormBoard, sr, sc, r, c), opp)) {
        isAltMate = true;
      }
    }

    if ((matchFrom && matchTo) || isAltMate) {
      if (puz.movesRequired === 2) {
        const after1 = applySimpleMove(cms.stormBoard, sr, sc, r, c);
        cms.stormBoard = after1;
        cms.stormSelected = null;
        const oppReplies = getLegalMovesSimple(after1, opp);
        if (oppReplies.length === 0) {
          advancePuzzleStorm(cms);
          return;
        }
        const rep = oppReplies[0];
        const snapPos = cms.stormDeckPos;
        playClubSound('move');
        ctx.renderChessHubView();
        setTimeout(() => {
          if (!cms.stormRunning || cms.stormDeckPos !== snapPos) return;
          cms.stormBoard = applySimpleMove(cms.stormBoard, rep.fromR, rep.fromC, rep.toR, rep.toC);
          cms.stormLastOppMove = { from: [rep.fromR, rep.fromC], to: [rep.toR, rep.toC] };
          cms.stormSubStep = 1;
          playClubSound('tick');
          ctx.renderChessHubView();
        }, 300);
      } else {
        advancePuzzleStorm(cms);
      }
    } else {
      cms.stormLives--;
      cms.stormStreak = 0;
      cms.stormSelected = null;
      playClubSound('wrong');
      if (cms.stormLives <= 0) {
        window.finishPuzzleStormRun('💥 3 STRIKES!');
      } else {
        ctx.showChessToast(`❌ Not quite! ${cms.stormLives} ❤️ left — look closely!`, 'warning');
        ctx.renderChessHubView();
      }
    }
  };

  // --- MODE 7: LIVE BOUNTY BOARD ---
  window.selectBountyPlayer = function (playerId) {
    const cms = getCms();
    cms.bountySelectedPlayerId = playerId;
    ctx.renderChessHubView();
  };

  window.claimClubBounty = function (bountyId) {
    if (!ensureClassroomTvUnlocked()) return;
    const st = ctx.getState();
    const cms = getCms();
    const pId = cms.bountySelectedPlayerId || st.players[0]?.id;
    const player = st.players.find((p) => p.id === pId);
    const bounty = CLUB_BOUNTIES.find((b) => b.id === bountyId);
    if (!player || !bounty) {
      ctx.showChessToast('Tap your name in Step A first!', 'warning');
      return;
    }

    ctx.pushChessUndoSnapshot(`Bounty: ${player.name} (${bounty.title})`);
    const xpEarned = awardHouseBonusMatch(player, bounty.pts, `Bounty: ${bounty.title}`);

    const hName = HOUSES[player.house]?.name || player.house;
    if (!Array.isArray(cms.bountyClaimsLog)) cms.bountyClaimsLog = [];
    cms.bountyClaimsLog.unshift({
      id: 'bc_' + Date.now(),
      playerName: player.name,
      houseName: hName,
      title: bounty.title,
      icon: bounty.icon,
      pts: bounty.pts,
      xpAwarded: xpEarned,
    });

    playClubSound('bounty');
    ctx.saveChessState();
    ctx.renderChessHubView();
    ctx.showChessToast(
      `🎉 BOUNTY CLAIMED! ${player.name} earned +${bounty.pts} Team Pts & +${xpEarned} XP for ${hName}!`,
      'success',
    );
  };

  // --- 8 QUICK-FIRE MINI-CHALLENGES ARCADE ---
  registerMiniChallengeHandlers(ctx, {
    playClubSound,
    ensureClassroomTvUnlocked,
    creditPlayersXpAndHouse,
  });
}
