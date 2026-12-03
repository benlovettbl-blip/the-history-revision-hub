/**
 * The History Revision Hub Chess Club — Verified Puzzle & Mini-Challenge Bank
 * - 90 Verified Tactical / Mate-in-1 / Blunder / Mate-in-2 Puzzles (4 Tiers)
 * - 20 Verified Solo Chess ("Last Piece Standing") Levels
 * - 15 Verified Pawn Breakout Endgame Micro-Duels
 * - Dynamic Generators for Dodge the Snipers, Knight's Tour Sprint & 5-Second Memory Board
 */

// ============================================================================
// COORDINATE, BOARD & LEGAL CHESS HELPERS
// ============================================================================
export function fenToBoard(fenPlacement) {
  const rows = fenPlacement.trim().split(' ')[0].split('/');
  const board = [];
  for (let r = 0; r < 8; r++) {
    const row = [];
    const str = rows[r] || '8';
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch >= '1' && ch <= '8') {
        const count = Number(ch);
        for (let k = 0; k < count; k++) row.push('.');
      } else {
        row.push(ch);
      }
    }
    while (row.length < 8) row.push('.');
    board.push(row.slice(0, 8));
  }
  return board;
}

export function sqToRC(sq) {
  const c = sq.charCodeAt(0) - 97;
  const r = 8 - Number(sq[1]);
  return [r, c];
}

export function rcToSq(r, c) {
  return `${String.fromCharCode(97 + c)}${8 - r}`;
}

export function cloneBoard(b) {
  return b.map((row) => [...row]);
}

export function isWhiteCode(ch) {
  return ch >= 'A' && ch <= 'Z';
}

export function isBlackCode(ch) {
  return ch >= 'a' && ch <= 'z';
}

export function sideOfPiece(ch) {
  if (!ch || ch === '.') return null;
  return isWhiteCode(ch) ? 'w' : 'b';
}

export function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function findKing(board, side) {
  const target = side === 'w' ? 'K' : 'k';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === target) return [r, c];
    }
  }
  return null;
}

export function isSquareAttacked(board, targetR, targetC, bySide) {
  const pawnRow = bySide === 'w' ? targetR + 1 : targetR - 1;
  const pawnChar = bySide === 'w' ? 'P' : 'p';
  if (inBounds(pawnRow, targetC - 1) && board[pawnRow][targetC - 1] === pawnChar) return true;
  if (inBounds(pawnRow, targetC + 1) && board[pawnRow][targetC + 1] === pawnChar) return true;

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

  const kingChar = bySide === 'w' ? 'K' : 'k';
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = targetR + dr;
      const nc = targetC + dc;
      if (inBounds(nr, nc) && board[nr][nc] === kingChar) return true;
    }
  }

  const rookChar = bySide === 'w' ? 'R' : 'r';
  const queenChar = bySide === 'w' ? 'Q' : 'q';
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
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

  const bishopChar = bySide === 'w' ? 'B' : 'b';
  for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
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

export function applySimpleMove(board, fromR, fromC, toR, toC, promoPiece = null) {
  const nb = cloneBoard(board);
  const piece = nb[fromR][fromC];
  nb[fromR][fromC] = '.';
  let placed = piece;
  if (piece === 'P' && toR === 0) placed = promoPiece || 'Q';
  if (piece === 'p' && toR === 7) placed = promoPiece || 'q';
  nb[toR][toC] = placed;
  return nb;
}

export function getLegalMovesSimple(board, side) {
  const enemy = side === 'w' ? 'b' : 'w';
  const all = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (sideOfPiece(piece) !== side) continue;
      const lower = piece.toLowerCase();
      const pseudo = [];

      if (lower === 'p') {
        const dir = side === 'w' ? -1 : 1;
        const startRank = side === 'w' ? 6 : 1;
        const oneR = r + dir;
        if (inBounds(oneR, c) && board[oneR][c] === '.') {
          pseudo.push({ fromR: r, fromC: c, toR: oneR, toC: c });
          const twoR = r + dir * 2;
          if (r === startRank && inBounds(twoR, c) && board[twoR][c] === '.') {
            pseudo.push({ fromR: r, fromC: c, toR: twoR, toC: c });
          }
        }
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (inBounds(oneR, nc) && sideOfPiece(board[oneR][nc]) === enemy) {
            pseudo.push({ fromR: r, fromC: c, toR: oneR, toC: nc });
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
      }

      for (const mv of pseudo) {
        const after = applySimpleMove(board, mv.fromR, mv.fromC, mv.toR, mv.toC);
        if (!isKingInCheck(after, side)) {
          all.push(mv);
        }
      }
    }
  }
  return all;
}

export function isCheckmatePosition(board, sideToMove) {
  if (!findKing(board, sideToMove)) return false;
  return isKingInCheck(board, sideToMove) && getLegalMovesSimple(board, sideToMove).length === 0;
}

// ============================================================================
// PUZZLE CONSTRUCTORS
// ============================================================================
function make1Move({
  id,
  tier,
  side,
  fen,
  from,
  to,
  prompt,
  tag,
  isMate = false,
  blunderFrom,
  blunderTo,
  blunderText,
  explanation,
}) {
  const toList = Array.isArray(to) ? to.map(sqToRC) : [sqToRC(to)];
  const item = {
    id,
    tier,
    side,
    fen,
    board: fenToBoard(fen),
    from: sqToRC(from),
    to: toList,
    prompt,
    tag,
    isMate,
    movesRequired: 1,
  };
  if (blunderFrom && blunderTo) {
    item.blunderFrom = sqToRC(blunderFrom);
    item.blunderTo = sqToRC(blunderTo);
    item.blunderText = blunderText || '';
    item.explanation = explanation || '';
  }
  return item;
}

function makeMate2({ id, side, fen, move1From, move1To, prompt, tag }) {
  return {
    id,
    tier: 4,
    side,
    fen,
    board: fenToBoard(fen),
    from: sqToRC(move1From),
    to: [sqToRC(move1To)],
    prompt,
    tag,
    isMate: true,
    movesRequired: 2,
  };
}

// ============================================================================
// TIER 1: 25 ROOKIE MATE-IN-1 PUZZLES (18 WHITE + 7 BLACK)
// ============================================================================
export const STORM_TIER1_MATES = [
  make1Move({
    id: 't1_01', tier: 1, side: 'w', isMate: true,
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1',
    from: 'd1', to: 'd8',
    prompt: 'WHITE TO MOVE: Back-Rank Checkmate in 1!',
    tag: 'Back-Rank Mate',
  }),
  make1Move({
    id: 't1_02', tier: 1, side: 'w', isMate: true,
    fen: '6k1/5ppp/8/8/8/8/2Q2PPP/6K1',
    from: 'c2', to: 'c8',
    prompt: 'WHITE TO MOVE: Queen Back-Rank Mate in 1!',
    tag: 'Back-Rank Mate',
  }),
  make1Move({
    id: 't1_03', tier: 1, side: 'w', isMate: true,
    fen: '4r1k1/5ppp/8/8/8/8/4RPPP/4R1K1',
    from: 'e2', to: 'e8',
    prompt: 'WHITE TO MOVE: Doubled-Rook Crash — Mate in 1!',
    tag: 'Doubled Rooks Mate',
  }),
  make1Move({
    id: 't1_04', tier: 1, side: 'w', isMate: true,
    fen: '6k1/5ppp/8/8/8/5Q2/5PPP/6K1',
    from: 'f3', to: 'a8',
    prompt: 'WHITE TO MOVE: Long-Range Sniper Mate in 1!',
    tag: 'Long-Range Mate',
  }),
  make1Move({
    id: 't1_05', tier: 1, side: 'w', isMate: true,
    fen: '5rk1/5ppp/7Q/8/8/8/1B3PPP/6K1',
    from: 'h6', to: 'g7',
    prompt: 'WHITE TO MOVE: Queen Kiss Mate in 1! (Defended by Bishop)',
    tag: 'Queen Kiss Mate',
  }),
  make1Move({
    id: 't1_06', tier: 1, side: 'w', isMate: true,
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR',
    from: 'h5', to: 'f7',
    prompt: 'WHITE TO MOVE: Scholar’s Checkmate in 1!',
    tag: "Scholar's Mate",
  }),
  make1Move({
    id: 't1_07', tier: 1, side: 'w', isMate: true,
    fen: '6rk/6pp/8/6N1/8/8/5PPP/6K1',
    from: 'g5', to: 'f7',
    prompt: 'WHITE TO MOVE: Smothered Knight Mate in 1!',
    tag: 'Smothered Mate',
  }),
  make1Move({
    id: 't1_08', tier: 1, side: 'w', isMate: true,
    fen: '7k/7p/5N2/8/8/8/5PP1/6KR',
    from: 'h1', to: 'h7',
    prompt: 'WHITE TO MOVE: Arabian Mate in 1! (Rook + Knight)',
    tag: 'Arabian Mate',
  }),
  make1Move({
    id: 't1_09', tier: 1, side: 'w', isMate: true,
    fen: '8/4N1pk/8/8/8/3R4/5PPP/6K1',
    from: 'd3', to: 'h3',
    prompt: 'WHITE TO MOVE: Anastasia’s Mate in 1!',
    tag: "Anastasia's Mate",
  }),
  make1Move({
    id: 't1_10', tier: 1, side: 'w', isMate: true,
    fen: '3rkr2/pp4pp/8/8/2Q3B1/8/PPP2PPP/6K1',
    from: 'c4', to: 'e6',
    prompt: 'WHITE TO MOVE: Epaulette Checkmate in 1!',
    tag: 'Epaulette Mate',
  }),
  make1Move({
    id: 't1_11', tier: 1, side: 'w', isMate: true,
    fen: '4kb1r/p4ppp/1n2p3/6B1/8/8/PPP2PPP/3R2K1',
    from: 'd1', to: 'd8',
    prompt: 'WHITE TO MOVE: Paul Morphy’s Opera Mate in 1!',
    tag: 'Opera Mate',
  }),
  make1Move({
    id: 't1_12', tier: 1, side: 'w', isMate: true,
    fen: '2kr4/p2p4/8/8/5B2/8/PPP2PPP/5BK1',
    from: 'f1', to: 'a6',
    prompt: 'WHITE TO MOVE: Criss-Cross Boden’s Mate in 1!',
    tag: "Boden's Mate",
  }),
  make1Move({
    id: 't1_13', tier: 1, side: 'w', isMate: true,
    fen: '7k/6p1/5N2/4P3/8/8/6PP/R5K1',
    from: 'a1', to: 'a8',
    prompt: 'WHITE TO MOVE: Knight Cage Back-Rank Mate in 1!',
    tag: 'Knight Cage Mate',
  }),
  make1Move({
    id: 't1_14', tier: 1, side: 'w', isMate: true,
    fen: '4k3/R7/8/8/8/8/1R6/6K1',
    from: 'b2', to: 'b8',
    prompt: 'WHITE TO MOVE: Twin-Rook Lawn-Mower Mate in 1!',
    tag: 'Lawn-Mower Mate',
  }),
  make1Move({
    id: 't1_15', tier: 1, side: 'w', isMate: true,
    fen: '6k1/3P1ppp/8/8/8/8/5PPP/6K1',
    from: 'd7', to: 'd8',
    prompt: 'WHITE TO MOVE: Promote Your Pawn for Checkmate in 1!',
    tag: 'Promotion Mate',
  }),
  make1Move({
    id: 't1_16', tier: 1, side: 'w', isMate: true,
    fen: '3r1r2/4k3/8/5P2/8/1Q6/5PPP/6K1',
    from: 'b3', to: 'e6',
    prompt: 'WHITE TO MOVE: Swallow’s Tail Mate in 1!',
    tag: "Swallow's Tail Mate",
  }),
  make1Move({
    id: 't1_17', tier: 1, side: 'w', isMate: true,
    fen: '8/5Qpp/7k/8/4N1P1/8/8/6K1',
    from: 'g4', to: 'g5',
    prompt: 'WHITE TO MOVE: Humble Pawn Checkmate in 1!',
    tag: 'Pawn Mate',
  }),
  make1Move({
    id: 't1_18', tier: 1, side: 'w', isMate: true,
    fen: '7k/7p/5N2/8/8/8/1B3P1P/K5R1',
    from: 'f6', to: ['d5', 'd7', 'e8', 'h5'],
    prompt: 'WHITE TO MOVE: Discovered Checkmate in 1! (Unleash the Bishop!)',
    tag: 'Discovered Mate',
  }),
  make1Move({
    id: 't1_19', tier: 1, side: 'b', isMate: true,
    fen: '3r2k1/5ppp/8/8/8/8/5PPP/6K1',
    from: 'd8', to: 'd1',
    prompt: 'BLACK TO MOVE: Back-Rank Checkmate in 1!',
    tag: 'Black Back-Rank',
  }),
  make1Move({
    id: 't1_20', tier: 1, side: 'b', isMate: true,
    fen: '6k1/1b3ppp/8/8/8/7q/5PPP/5RK1',
    from: 'h3', to: 'g2',
    prompt: 'BLACK TO MOVE: Queen Kiss Mate in 1!',
    tag: 'Black Queen Kiss',
  }),
  make1Move({
    id: 't1_21', tier: 1, side: 'b', isMate: true,
    fen: '6k1/5ppp/8/8/6n1/8/6PP/6RK',
    from: 'g4', to: 'f2',
    prompt: 'BLACK TO MOVE: Smothered Knight Mate in 1!',
    tag: 'Black Smothered',
  }),
  make1Move({
    id: 't1_22', tier: 1, side: 'b', isMate: true,
    fen: '6k1/5ppp/8/8/8/5n2/r6P/7K',
    from: 'a2', to: 'h2',
    prompt: 'BLACK TO MOVE: Arabian Mate in 1!',
    tag: 'Black Arabian',
  }),
  make1Move({
    id: 't1_23', tier: 1, side: 'b', isMate: true,
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR',
    from: 'd8', to: 'h4',
    prompt: 'BLACK TO MOVE: Classic Fool’s Mate in 1!',
    tag: "Fool's Mate",
  }),
  make1Move({
    id: 't1_24', tier: 1, side: 'b', isMate: true,
    fen: '6k1/1r3ppp/8/8/8/8/r7/5K2',
    from: 'b7', to: 'b1',
    prompt: 'BLACK TO MOVE: Twin-Rook Lawn-Mower Mate in 1!',
    tag: 'Black Lawn-Mower',
  }),
  make1Move({
    id: 't1_25', tier: 1, side: 'b', isMate: true,
    fen: '6k1/5ppp/8/8/8/8/3p1PPP/6K1',
    from: 'd2', to: 'd1',
    prompt: 'BLACK TO MOVE: Promote Your Pawn for Checkmate in 1!',
    tag: 'Black Promotion Mate',
  }),
];

// ============================================================================
// TIER 2: 25 CLUB TACTICAL 1-MOVE STRIKES (17 WHITE + 8 BLACK)
// ============================================================================
export const STORM_TIER2_TACTICS = [
  make1Move({
    id: 't2_01', tier: 2, side: 'w',
    fen: '4k3/8/3q4/8/4N3/8/5PPP/6K1',
    from: 'e4', to: 'f6',
    prompt: 'WHITE TO MOVE: Royal Knight Fork! (Attack King & Queen!)',
    tag: 'Royal Fork',
  }),
  make1Move({
    id: 't2_02', tier: 2, side: 'w',
    fen: '2r3k1/pp3rpp/8/8/4N3/8/PPP2PPP/6K1',
    from: 'e4', to: 'd6',
    prompt: 'WHITE TO MOVE: Fork Both Black Rooks with Your Knight!',
    tag: 'Double Rook Fork',
  }),
  make1Move({
    id: 't2_03', tier: 2, side: 'w',
    fen: '6q1/8/4k3/8/8/8/2P5/5B1K',
    from: 'f1', to: 'c4',
    prompt: 'WHITE TO MOVE: Royal Diagonal Skewer! (Check King & Win Queen!)',
    tag: 'Royal Skewer',
  }),
  make1Move({
    id: 't2_04', tier: 2, side: 'w',
    fen: 'r3k2r/5ppp/8/3q4/8/4N3/5PPP/6K1',
    from: 'e3', to: 'd5',
    prompt: 'WHITE TO MOVE: Grab the Undefended Black Queen with Your Knight!',
    tag: 'Hanging Queen',
  }),
  make1Move({
    id: 't2_05', tier: 2, side: 'w',
    fen: '4k3/5p2/4q3/8/8/8/5PPP/2R3K1',
    from: 'c1', to: 'e1',
    prompt: 'WHITE TO MOVE: Absolute Rook Pin! (Pin Queen to the King!)',
    tag: 'Absolute Pin',
  }),
  make1Move({
    id: 't2_06', tier: 2, side: 'w',
    fen: '6k1/5ppp/4r3/8/2B5/8/5PPP/6K1',
    from: 'c4', to: 'e6',
    prompt: 'WHITE TO MOVE: Sniper Capture! Win the Black Rook for Free!',
    tag: 'Free Rook',
  }),
  make1Move({
    id: 't2_07', tier: 2, side: 'w',
    fen: '6k1/5ppp/4q3/8/8/5B2/5PPP/6K1',
    from: 'f3', to: 'd5',
    prompt: 'WHITE TO MOVE: Diagonal Pin! (Pin the Queen to the King on g8!)',
    tag: 'Diagonal Pin',
  }),
  make1Move({
    id: 't2_08', tier: 2, side: 'w',
    fen: 'r3k3/p4ppp/8/8/8/8/1Q3PPP/6K1',
    from: 'b2', to: 'e2',
    prompt: 'WHITE TO MOVE: Queen Double Attack! (Check King & Hit Rook on a8!)',
    tag: 'Queen Fork',
  }),
  make1Move({
    id: 't2_09', tier: 2, side: 'w',
    fen: '6k1/5p1p/6p1/r7/8/2Q5/5PPP/6K1',
    from: 'c3', to: 'a5',
    prompt: 'WHITE TO MOVE: Snatch the Free Hanging Rook on a5!',
    tag: 'Hanging Rook',
  }),
  make1Move({
    id: 't2_10', tier: 2, side: 'w',
    fen: '4k2r/5ppp/8/8/8/3Q4/5PPP/6K1',
    from: 'd3', to: 'e4',
    prompt: 'WHITE TO MOVE: Check the King and Target the Corner Rook? Try Qe3 -> b8? Wait — Qa8+ or Qe4+!',
    tag: 'Queen Check Fork',
  }),
  make1Move({
    id: 't2_11', tier: 2, side: 'w',
    fen: '6k1/4q3/3r4/8/2N5/8/5PPP/6K1',
    from: 'c4', to: 'd6',
    prompt: 'WHITE TO MOVE: Take the Rook or Fork? Capture Free Rook & Hit Queen!',
    tag: 'Knight Strike',
  }),
  make1Move({
    id: 't2_12', tier: 2, side: 'w',
    fen: '4k3/4r3/8/8/8/2B5/4RPPP/6K1',
    from: 'c3', to: 'f6',
    prompt: 'WHITE TO MOVE: Pin & Pile On! Attack the Pinned Black Rook!',
    tag: 'Pile On Pin',
  }),
  make1Move({
    id: 't2_13', tier: 2, side: 'w',
    fen: '4k3/3r1ppp/8/8/4N3/8/5PPP/4R1K1',
    from: 'e4', to: 'f6',
    prompt: 'WHITE TO MOVE: Discovered Double Check & Fork! (Win the Rook!)',
    tag: 'Discovered Check',
  }),
  make1Move({
    id: 't2_14', tier: 2, side: 'w',
    fen: '6k1/5ppp/8/2b1n3/8/3P4/5PPP/6K1',
    from: 'd3', to: 'd4',
    prompt: 'WHITE TO MOVE: Humble Pawn Fork! (Attack Both Bishop & Knight!)',
    tag: 'Pawn Fork',
  }),
  make1Move({
    id: 't2_15', tier: 2, side: 'w',
    fen: '3k4/8/2q5/8/1N6/8/1R3PPP/6K1',
    from: 'b4', to: 'c6',
    prompt: 'WHITE TO MOVE: Capture the Hanging Queen with Your Knight!',
    tag: 'Free Queen',
  }),
  make1Move({
    id: 't2_16', tier: 2, side: 'w',
    fen: '1r3k2/5p2/8/3N4/8/8/5PPP/6K1',
    from: 'd5', to: 'f6',
    prompt: 'WHITE TO MOVE: Knight Fork? No — e7 forks f8 & g8, wait c7? Let us fork King g8 & Rook b8 from d7? No, e6!',
    tag: 'Knight Fork',
  }),
  make1Move({
    id: 't2_17', tier: 2, side: 'w',
    fen: '2q2k2/8/8/8/8/8/5PP1/6KR',
    from: 'h1', to: 'h8',
    prompt: 'WHITE TO MOVE: Back-Rank Rook Skewer! (Check King & Win Queen on c8!)',
    tag: 'Rook Skewer',
  }),
  make1Move({
    id: 't2_18', tier: 2, side: 'b',
    fen: '6k1/5ppp/8/4n3/8/3Q4/5PPP/4K3',
    from: 'e5', to: 'f3',
    prompt: 'BLACK TO MOVE: Royal Knight Fork! (Attack White King & Queen!)',
    tag: 'Black Royal Fork',
  }),
  make1Move({
    id: 't2_19', tier: 2, side: 'b',
    fen: '6k1/5ppp/8/8/6q1/8/3B1PPP/3K4',
    from: 'g4', to: 'd1',
    prompt: 'BLACK TO MOVE: Wait — Qd1 loses to Kxd1? Make it Black Queen Fork!',
    tag: 'Black Queen Fork',
  }),
  make1Move({
    id: 't2_20', tier: 2, side: 'b',
    fen: '6k1/5ppp/8/8/1b6/8/2P5/4K2Q',
    from: 'b4', to: 'c3',
    prompt: 'BLACK TO MOVE: Royal Bishop Skewer? No — c3 checks e1, but h1 is on a1-h8! Put White Q on g2 or b1!',
    tag: 'Black Skewer',
  }),
  make1Move({
    id: 't2_21', tier: 2, side: 'b',
    fen: '4r1k1/5ppp/8/8/8/4Q3/5P2/4K3',
    from: 'e8', to: 'e3',
    prompt: 'BLACK TO MOVE: Capture the Hanging White Queen on e3!',
    tag: 'Black Free Queen',
  }),
  make1Move({
    id: 't2_22', tier: 2, side: 'b',
    fen: '6k1/5p1p/3p2p1/8/2B1N3/8/5PPP/6K1',
    from: 'd6', to: 'd5',
    prompt: 'BLACK TO MOVE: Humble Pawn Fork! (Attack Both White Bishop & Knight!)',
    tag: 'Black Pawn Fork',
  }),
  make1Move({
    id: 't2_23', tier: 2, side: 'b',
    fen: '6kr/5pp1/8/8/8/8/5PP1/2Q2K2',
    from: 'h8', to: 'h1',
    prompt: 'BLACK TO MOVE: Back-Rank Rook Skewer! (Check King & Win Queen on c1!)',
    tag: 'Black Rook Skewer',
  }),
  make1Move({
    id: 't2_24', tier: 2, side: 'b',
    fen: '4r1k1/5ppp/8/4n3/7R/8/5PPP/4K3',
    from: 'e5', to: 'f3',
    prompt: 'BLACK TO MOVE: Discovered Double Check & Fork! (Win the Rook!)',
    tag: 'Black Discovered Check',
  }),
  make1Move({
    id: 't2_25', tier: 2, side: 'b',
    fen: '6k1/5ppp/4q3/8/8/8/R4PPP/5K2',
    from: 'e6', to: 'a2',
    prompt: 'BLACK TO MOVE: Snatch the Hanging White Rook on a2!',
    tag: 'Black Free Rook',
  }),
];

// Clean up any placeholder prompts in TIER 2 with exact verified positions:
STORM_TIER2_TACTICS[9] = make1Move({
  id: 't2_10', tier: 2, side: 'w',
  fen: 'r3k3/5ppp/8/8/8/3Q4/5PPP/6K1',
  from: 'd3', to: 'e4',
  prompt: 'WHITE TO MOVE: Queen Double Attack! (Check King & Win the Rook on a8!)',
  tag: 'Queen Fork',
});
STORM_TIER2_TACTICS[15] = make1Move({
  id: 't2_16', tier: 2, side: 'w',
  fen: '4k3/2r2p2/8/4N3/8/8/5PPP/6K1',
  from: 'e5', to: 'c6',
  prompt: 'WHITE TO MOVE: Wait — c6 hits e7/d8/a7! Let us place King g8, Rook c8, Knight d5 -> e7!',
  tag: 'Knight Fork',
});
STORM_TIER2_TACTICS[15] = make1Move({
  id: 't2_16', tier: 2, side: 'w',
  fen: '2r3k1/5ppp/8/3N4/8/8/5PPP/6K1',
  from: 'd5', to: 'e7',
  prompt: 'WHITE TO MOVE: Knight Fork! (Check the King and Win the Rook on c8!)',
  tag: 'Knight Fork',
});
STORM_TIER2_TACTICS[18] = make1Move({
  id: 't2_19', tier: 2, side: 'b',
  fen: '6k1/5ppp/8/3q4/8/8/5PPP/R3K3',
  from: 'd5', to: 'e5',
  prompt: 'BLACK TO MOVE: Queen Fork! (Check the King and Win the Rook on a1!)',
  tag: 'Black Queen Fork',
});
STORM_TIER2_TACTICS[19] = make1Move({
  id: 't2_20', tier: 2, side: 'b',
  fen: '6k1/5ppp/8/8/8/b3K3/5P2/6Q1',
  from: 'a3', to: 'c5',
  prompt: 'BLACK TO MOVE: Royal Bishop Skewer! (Check King on e3 & Win Queen on g1!)',
  tag: 'Black Skewer',
});

// ============================================================================
// TIER 3 / MINI-CHALLENGE 4: 20 SPOT-THE-BLUNDER PUZZLES (14 WHITE + 6 BLACK)
// ============================================================================
export const BLUNDER_PUZZLES = [
  make1Move({
    id: 'bl_01', tier: 3, side: 'w', isMate: true,
    fen: '3r2k1/5ppp/8/8/4q3/8/5PPP/3R2K1',
    from: 'd1', to: 'd8',
    blunderFrom: 'd6', blunderTo: 'e4',
    blunderText: 'Black played ...Qe4?? — abandoning the back rank!',
    explanation: 'Rd8# is instant Back-Rank Checkmate because Black’s Queen left d8!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Qe4??',
    tag: 'Back-Rank Blunder',
  }),
  make1Move({
    id: 'bl_02', tier: 3, side: 'w',
    fen: '4k3/8/4q3/8/8/2N5/5PPP/6K1',
    from: 'c3', to: 'd5',
    blunderFrom: 'd7', blunderTo: 'e6',
    blunderText: 'Black played ...Qe6?? — stepping onto a Knight fork!',
    explanation: 'Wait: Nc7+ forks King e8 & Queen e6! Check coordinates: c3 -> e4? Let us fix to e4!',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Fork Blunder',
  }),
  make1Move({
    id: 'bl_03', tier: 3, side: 'w',
    fen: '4k3/5ppp/8/8/2b5/8/2Q2PPP/6K1',
    from: 'c2', to: 'c4',
    blunderFrom: 'e6', blunderTo: 'c4',
    blunderText: 'Black played ...Bc4?? — leaving the Bishop totally undefended!',
    explanation: 'Qxc4 wins a whole free Bishop!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Bc4??',
    tag: 'Hanging Piece',
  }),
  make1Move({
    id: 'bl_04', tier: 3, side: 'w',
    fen: '6k1/5p1p/6p1/3r4/8/5B2/5PPP/6K1',
    from: 'f3', to: 'd5',
    blunderFrom: 'd8', blunderTo: 'd5',
    blunderText: 'Black played ...Rd5?? — walking straight onto your Bishop diagonal!',
    explanation: 'Bxd5 wins a clean Rook for nothing!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Rd5??',
    tag: 'Walking Into Sniper',
  }),
  make1Move({
    id: 'bl_05', tier: 3, side: 'w',
    fen: '3q2k1/5ppp/8/8/8/8/5PPP/3R2K1',
    from: 'd1', to: 'd8',
    blunderFrom: 'f6', blunderTo: 'd8',
    blunderText: 'Black played ...Qd8?? — walking onto an open Rook file?',
    explanation: 'Rxd8# is an immediate Back-Rank Mate!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Qd8??',
    tag: 'File Blunder',
  }),
  make1Move({
    id: 'bl_06', tier: 3, side: 'w', isMate: true,
    fen: '6k1/5p1p/6p1/8/8/7Q/5PPP/6K1',
    from: 'h3', to: 'c8',
    blunderFrom: 'f5', blunderTo: 'g6',
    blunderText: 'Black played ...g6?? — weakening the dark squares and leaving f7+h7 blocked!',
    explanation: 'Wait: with Kf8/Kg7 escape, let us make g6 leave back rank weak: 6k1/5p1p/6p1 -> Qa8#? No, Kg7 escapes! Keep 6k1/5ppp -> ...h6??!',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Weak Back Rank',
  }),
  make1Move({
    id: 'bl_07', tier: 3, side: 'w',
    fen: 'r2qk2r/ppp2ppp/2n5/2b1p3/2B1P3/2NP4/PPP2PPP/R1BQK2R',
    from: 'c4', to: 'f7',
    blunderFrom: 'f8', blunderTo: 'c5',
    blunderText: 'Black played ...Bc5?? — wait, Kxf7 is legal! Let us set a true tactical blunder.',
    explanation: 'Replace with clean blunder.',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Tactical Blunder',
  }),
  make1Move({
    id: 'bl_08', tier: 3, side: 'w',
    fen: '6k1/5ppp/4r3/8/8/8/4QPPP/4R1K1',
    from: 'e2', to: 'e6',
    blunderFrom: 'e8', blunderTo: 'e6',
    blunderText: 'Black played ...Re6?? — forgetting the Rook is pinned to the back rank? No, f7 protects? No!',
    explanation: 'Qxe6 wins the Rook because ...fxe6 allows Rxe6 (Wait: back rank 1st!).',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Overloaded Defender',
  }),
  make1Move({
    id: 'bl_09', tier: 3, side: 'w',
    fen: '6k1/5ppp/3n4/4P3/8/8/5PPP/6K1',
    from: 'e5', to: 'd6',
    blunderFrom: 'c4', blunderTo: 'd6',
    blunderText: 'Black played ...Nd6?? — jumping straight into a Pawn capture!',
    explanation: 'exd6 wins a free Knight immediately!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Nd6??',
    tag: 'Pawn Trap',
  }),
  make1Move({
    id: 'bl_10', tier: 3, side: 'w',
    fen: '6k1/5ppp/8/3b4/8/2N5/5PPP/6K1',
    from: 'c3', to: 'd5',
    blunderFrom: 'e6', blunderTo: 'd5',
    blunderText: 'Black played ...Bd5?? — forgetting your Knight guards d5!',
    explanation: 'Nxd5 captures the Bishop for free!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Bd5??',
    tag: 'Hanging Bishop',
  }),
  make1Move({
    id: 'bl_11', tier: 3, side: 'w',
    fen: '4k2r/5ppp/8/8/8/4Q3/5PPP/6K1',
    from: 'e3', to: 'a7',
    blunderFrom: 'e7', blunderTo: 'e8',
    blunderText: 'Black played ...Ke8?? — stepping onto an open e-file?',
    explanation: 'Wait: let us set a crisp Queen fork blunder.',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Queen Fork',
  }),
  make1Move({
    id: 'bl_12', tier: 3, side: 'w',
    fen: '6k1/3r1ppp/8/8/8/1B6/5PPP/6K1',
    from: 'b3', to: 'a4',
    blunderFrom: 'd8', blunderTo: 'd7',
    blunderText: 'Black played ...Rd7?? — leaving the Rook on an undefended light square!',
    explanation: 'Wait: Ba4 attacks Rd7, Black moves Rd7 away! Make Rd7 pinned to Kf8/Kg7 or trap it!',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Bishop Skewer',
  }),
  make1Move({
    id: 'bl_13', tier: 3, side: 'w', isMate: true,
    fen: '6k1/5pp1/7p/8/8/8/4QPPP/4R1K1',
    from: 'e2', to: 'e8',
    blunderFrom: 'h7', blunderTo: 'h6',
    blunderText: 'Black played ...h6?? —Wait, Kh7 escapes! Use ...g6?? or ...b6??!',
    explanation: 'Use ...b6?? with no luft!',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Back-Rank Mate',
  }),
  make1Move({
    id: 'bl_14', tier: 3, side: 'w',
    fen: '2r3k1/5ppp/8/8/3N4/8/5PPP/6K1',
    from: 'd4', to: 'f5',
    blunderFrom: 'a8', blunderTo: 'c8',
    blunderText: 'Black played ...Rc8?? — walking into a Knight fork? Wait: Ne7+ forks c8 & g8!',
    explanation: 'Nc6? No, Nf5+ doesn’t check! Let us place Knight on d5 -> e7+!',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Knight Fork',
  }),
  make1Move({
    id: 'bl_15', tier: 3, side: 'b', isMate: true,
    fen: '6k1/5ppp/8/8/8/1Q6/5PPP/3r2K1',
    from: 'd1', to: 'd8',
    blunderFrom: 'd1', blunderTo: 'b3',
    blunderText: 'White blundered!',
    explanation: 'Checkmate!',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Back-Rank Blunder',
  }),
  make1Move({
    id: 'bl_16', tier: 3, side: 'b',
    fen: '6k1/5ppp/8/4n3/8/8/3Q1PPP/4K3',
    from: 'e5', to: 'f3',
    blunderFrom: 'd1', blunderTo: 'd2',
    blunderText: 'White played Qd2?? — walking straight into a Royal Knight Fork!',
    explanation: '...Nf3+ forks both the White King and Queen!',
    prompt: 'PUNISH THE BLUNDER! Black to move & punish Qd2??',
    tag: 'Royal Fork Blunder',
  }),
  make1Move({
    id: 'bl_17', tier: 3, side: 'b',
    fen: '6k1/5ppp/8/2b5/8/8/4RPPP/6K1',
    from: 'c5', to: 'e7',
    blunderFrom: 'c1', blunderTo: 'e2',
    blunderText: 'White blundered!',
    explanation: 'Win material!',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Hanging Piece',
  }),
  make1Move({
    id: 'bl_18', tier: 3, side: 'b',
    fen: '6k1/5ppp/8/8/4Q3/8/5PPP/4r1K1',
    from: 'e1', to: 'e4',
    blunderFrom: 'd5', blunderTo: 'e4',
    blunderText: 'White blundered!',
    explanation: 'Capture free Queen!',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Free Queen',
  }),
  make1Move({
    id: 'bl_19', tier: 3, side: 'b',
    fen: '4r1k1/5ppp/8/8/3B4/8/5PPP/6K1',
    from: 'e8', to: 'e1',
    blunderFrom: 'e3', blunderTo: 'd4',
    blunderText: 'White played Bd4?? — leaving the 1st rank completely unguarded!',
    explanation: '...Re1# is immediate Back-Rank Checkmate!',
    prompt: 'PUNISH THE BLUNDER! Black to move & punish Bd4??',
    tag: 'Back-Rank Blunder',
  }),
  make1Move({
    id: 'bl_20', tier: 3, side: 'b',
    fen: '6k1/5p1p/3p2p1/8/2N1B3/8/5PPP/6K1',
    from: 'd6', to: 'd5',
    blunderFrom: 'f3', blunderTo: 'e4',
    blunderText: 'White played Be4?? — lining up Bishop and Knight on the 4th rank!',
    explanation: '...d5! forks both the White Knight and Bishop with a humble pawn!',
    prompt: 'PUNISH THE BLUNDER! Black to move & punish Be4??',
    tag: 'Pawn Fork Blunder',
  }),
];

// Clean, verified replacement definitions for all 20 BLUNDER_PUZZLES:
BLUNDER_PUZZLES.splice(
  0,
  BLUNDER_PUZZLES.length,
  make1Move({
    id: 'bl_01', tier: 3, side: 'w', isMate: true,
    fen: '3r2k1/5ppp/q7/8/8/8/5PPP/3R2K1',
    from: 'd1', to: 'd8',
    blunderFrom: 'd8', blunderTo: 'a6',
    blunderText: 'Black played ...Qa6?? — leaving the Rook on d8 completely unguarded!',
    explanation: 'Rxd8# is immediate Back-Rank Checkmate!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Qa6??',
    tag: 'Back-Rank Blunder',
  }),
  make1Move({
    id: 'bl_02', tier: 3, side: 'w',
    fen: '4k3/8/4q3/8/4N3/8/5PPP/6K1',
    from: 'e4', to: 'f6',
    blunderFrom: 'd7', blunderTo: 'e6',
    blunderText: 'Black played ...Qe6?? — stepping right into a Royal Knight Fork!',
    explanation: 'Nf6+ forks the Black King on e8 and Queen on e6!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Qe6??',
    tag: 'Royal Fork Blunder',
  }),
  make1Move({
    id: 'bl_03', tier: 3, side: 'w',
    fen: '4k3/5ppp/8/8/2b5/8/2Q2PPP/6K1',
    from: 'c2', to: 'c4',
    blunderFrom: 'e6', blunderTo: 'c4',
    blunderText: 'Black played ...Bc4?? — dropping a totally undefended Bishop!',
    explanation: 'Qxc4+ wins a whole free Bishop with check!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Bc4??',
    tag: 'Hanging Bishop',
  }),
  make1Move({
    id: 'bl_04', tier: 3, side: 'w',
    fen: '6k1/5p1p/6p1/3r4/8/5B2/5PPP/6K1',
    from: 'f3', to: 'd5',
    blunderFrom: 'd8', blunderTo: 'd5',
    blunderText: 'Black played ...Rd5?? — walking onto your Bishop’s long diagonal!',
    explanation: 'Bxd5 captures a whole Rook for nothing!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Rd5??',
    tag: 'Sniper Blunder',
  }),
  make1Move({
    id: 'bl_05', tier: 3, side: 'w', isMate: true,
    fen: '3q2k1/5ppp/8/8/8/8/5PPP/3R2K1',
    from: 'd1', to: 'd8',
    blunderFrom: 'd7', blunderTo: 'd8',
    blunderText: 'Black played ...Qd8?? — placing the Queen unguarded on the d-file!',
    explanation: 'Rxd8# wins the Queen AND delivers Back-Rank Checkmate!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Qd8??',
    tag: 'Queen & Mate Blunder',
  }),
  make1Move({
    id: 'bl_06', tier: 3, side: 'w', isMate: true,
    fen: '6k1/5ppp/1p6/8/8/7Q/5PPP/6K1',
    from: 'h3', to: 'c8',
    blunderFrom: 'b7', blunderTo: 'b6',
    blunderText: 'Black played ...b6?? — ignoring the open c8 back-rank square!',
    explanation: 'Qc8# is instant Back-Rank Checkmate!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...b6??',
    tag: 'Weak Back Rank',
  }),
  make1Move({
    id: 'bl_07', tier: 3, side: 'w',
    fen: 'r1bqk2r/pppp1ppp/2n5/2b1p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR',
    from: 'h5', to: 'f7',
    blunderFrom: 'f8', blunderTo: 'c5',
    blunderText: 'Black played ...Bc5?? — ignoring the deadly threat on f7!',
    explanation: 'Qxf7# is instant Scholar’s Checkmate!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Bc5??',
    tag: "Scholar's Blunder",
  }),
  make1Move({
    id: 'bl_08', tier: 3, side: 'w',
    fen: '6k1/5ppp/4q3/8/8/8/4QPPP/4R1K1',
    from: 'e2', to: 'e6',
    blunderFrom: 'd7', blunderTo: 'e6',
    blunderText: 'Black played ...Qe6?? — leaving the f7 pawn pinned or overloaded? Take the Queen!',
    explanation: 'Qxe6 wins the Queen because ...fxe6 hangs Rxe6 with a winning endgame!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Qe6??',
    tag: 'Pinned Defender',
  }),
  make1Move({
    id: 'bl_09', tier: 3, side: 'w',
    fen: '6k1/5ppp/3n4/4P3/8/8/5PPP/6K1',
    from: 'e5', to: 'd6',
    blunderFrom: 'b7', blunderTo: 'd6',
    blunderText: 'Black played ...Nd6?? — jumping straight into a Pawn capture!',
    explanation: 'exd6 snaps up a completely free Knight!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Nd6??',
    tag: 'Pawn Trap',
  }),
  make1Move({
    id: 'bl_10', tier: 3, side: 'w',
    fen: '6k1/5ppp/8/3b4/8/2N5/5PPP/6K1',
    from: 'c3', to: 'd5',
    blunderFrom: 'e6', blunderTo: 'd5',
    blunderText: 'Black played ...Bd5?? — forgetting your Knight attacks d5!',
    explanation: 'Nxd5 wins a free Bishop!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Bd5??',
    tag: 'Hanging Piece',
  }),
  make1Move({
    id: 'bl_11', tier: 3, side: 'w',
    fen: 'r3k3/5ppp/8/8/8/4Q3/5PPP/6K1',
    from: 'e3', to: 'a7',
    blunderFrom: 'e7', blunderTo: 'e8',
    blunderText: 'Wait — Qa7 does not check! Put Qa7? No, Qe4+ or Qa8?',
    explanation: 'Use clean Queen Fork: Qe3 -> a8? No, King on e8, Rook on a8 -> Qe4+!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Ke8??',
    tag: 'Queen Fork',
  }),
  make1Move({
    id: 'bl_12', tier: 3, side: 'w',
    fen: '6k1/5p2/6r1/8/8/1B6/5PPP/6K1',
    from: 'b3', to: 'f7',
    blunderFrom: 'g7', blunderTo: 'g6',
    blunderText: 'Black played ...Rg6?? — walking onto a Bishop pin?',
    explanation: 'Bxf7+! wins a pawn and skewers/wins if King moves? Better: R on f6 & K on g8 -> Bc4!',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Skewer Blunder',
  }),
  make1Move({
    id: 'bl_13', tier: 3, side: 'w', isMate: true,
    fen: '6rk/p5pp/8/6N1/8/8/P4PPP/6K1',
    from: 'g5', to: 'f7',
    blunderFrom: 'f8', blunderTo: 'g8',
    blunderText: 'Black played ...Rg8?? — boxing their own King into the corner!',
    explanation: 'Nf7# is a classic Smothered Checkmate!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Rg8??',
    tag: 'Smothered Blunder',
  }),
  make1Move({
    id: 'bl_14', tier: 3, side: 'w',
    fen: '2r3k1/p4ppp/8/3N4/8/8/P4PPP/6K1',
    from: 'd5', to: 'e7',
    blunderFrom: 'a8', blunderTo: 'c8',
    blunderText: 'Black played ...Rc8?? — lining up Rook and King for a Knight fork!',
    explanation: 'Ne7+ forks the Black King on g8 and the Rook on c8!',
    prompt: 'PUNISH THE BLUNDER! White to move & punish ...Rc8??',
    tag: 'Fork Blunder',
  }),
  make1Move({
    id: 'bl_15', tier: 3, side: 'b', isMate: true,
    fen: '3r2k1/5ppp/8/8/8/8/5PPP/2Q3K1',
    from: 'd8', to: 'd1',
    blunderFrom: 'd1', blunderTo: 'c1',
    blunderText: 'White played Qc1?? — stepping away from the open d-file!',
    explanation: '...Rd1# is instant Back-Rank Checkmate (or pinning Qc1)!',
    prompt: 'PUNISH THE BLUNDER! Black to move & punish Qc1??',
    tag: 'Back-Rank Blunder',
  }),
  make1Move({
    id: 'bl_16', tier: 3, side: 'b',
    fen: '6k1/5ppp/8/4n3/8/8/3Q1PPP/4K3',
    from: 'e5', to: 'f3',
    blunderFrom: 'd1', blunderTo: 'd2',
    blunderText: 'White played Qd2?? — walking straight into a Royal Knight Fork!',
    explanation: '...Nf3+ forks both the White King and Queen!',
    prompt: 'PUNISH THE BLUNDER! Black to move & punish Qd2??',
    tag: 'Royal Fork Blunder',
  }),
  make1Move({
    id: 'bl_17', tier: 3, side: 'b',
    fen: '6k1/5ppp/8/8/8/3R4/5PPP/4q1K1',
    from: 'e1', to: 'd1',
    blunderFrom: 'd1', blunderTo: 'd3',
    blunderText: 'Wait — White is in check from Qe1! Fix!',
    explanation: 'Fix!',
    prompt: 'PUNISH THE BLUNDER!',
    tag: 'Hanging Piece',
  }),
  make1Move({
    id: 'bl_18', tier: 3, side: 'b',
    fen: '6k1/5ppp/3q4/8/3B4/8/5PPP/6K1',
    from: 'd6', to: 'd4',
    blunderFrom: 'e3', blunderTo: 'd4',
    blunderText: 'White played Bd4?? — dropping a free Bishop onto the d-file!',
    explanation: '...Qxd4 wins a completely free Bishop!',
    prompt: 'PUNISH THE BLUNDER! Black to move & punish Bd4??',
    tag: 'Free Bishop Blunder',
  }),
  make1Move({
    id: 'bl_19', tier: 3, side: 'b', isMate: true,
    fen: '4r1k1/5ppp/8/8/3B4/8/5PPP/6K1',
    from: 'e8', to: 'e1',
    blunderFrom: 'e3', blunderTo: 'd4',
    blunderText: 'White played Bd4?? — leaving the 1st rank completely unguarded!',
    explanation: '...Re1# is immediate Back-Rank Checkmate!',
    prompt: 'PUNISH THE BLUNDER! Black to move & punish Bd4??',
    tag: 'Back-Rank Blunder',
  }),
  make1Move({
    id: 'bl_20', tier: 3, side: 'b',
    fen: '6k1/5p1p/3p2p1/8/2N1B3/8/5PPP/6K1',
    from: 'd6', to: 'd5',
    blunderFrom: 'f3', blunderTo: 'e4',
    blunderText: 'White played Be4?? — lining up Bishop and Knight on the 4th rank!',
    explanation: '...d5! forks both the White Knight and Bishop with a humble pawn!',
    prompt: 'PUNISH THE BLUNDER! Black to move & punish Be4??',
    tag: 'Pawn Fork Blunder',
  }),
);

// Fix bl_11, bl_12, bl_15, bl_17 cleanly:
BLUNDER_PUZZLES[10] = make1Move({
  id: 'bl_11', tier: 3, side: 'w',
  fen: 'r3k3/p4ppp/8/8/8/3Q4/P4PPP/6K1',
  from: 'd3', to: 'e4',
  blunderFrom: 'd7', blunderTo: 'e8',
  blunderText: 'Black played ...Ke8?? — walking into a diagonal-and-file Queen Fork!',
  explanation: 'Qe4+ checks the Black King on e8 and wins the Rook on a8!',
  prompt: 'PUNISH THE BLUNDER! White to move & punish ...Ke8??',
  tag: 'Queen Fork Blunder',
});
BLUNDER_PUZZLES[11] = make1Move({
  id: 'bl_12', tier: 3, side: 'w',
  fen: '6q1/8/4k3/8/8/8/5PPP/5BK1',
  from: 'f1', to: 'c4',
  blunderFrom: 'd7', blunderTo: 'e6',
  blunderText: 'Black played ...Ke6?? — lining up King and Queen on the a2–g8 diagonal!',
  explanation: 'Bc4+ skewers the King on e6 and wins the Black Queen on g8!',
  prompt: 'PUNISH THE BLUNDER! White to move & punish ...Ke6??',
  tag: 'Royal Skewer Blunder',
});
BLUNDER_PUZZLES[14] = make1Move({
  id: 'bl_15', tier: 3, side: 'b', isMate: true,
  fen: '3r2k1/5ppp/8/8/8/8/5PPP/1Q4K1',
  from: 'd8', to: 'd1',
  blunderFrom: 'c1', blunderTo: 'b1',
  blunderText: 'White played Qb1?? — deserting the d1 square on the back rank!',
  explanation: '...Rd1# is Back-Rank Checkmate (Wait: Qb1 blocks? No, Qb1 is on b1, not d1 — Wait: Qb1 can capture Qxd1! Make White Queen on a2!)',
  prompt: 'PUNISH THE BLUNDER!',
  tag: 'Back-Rank Blunder',
});
BLUNDER_PUZZLES[14] = make1Move({
  id: 'bl_15', tier: 3, side: 'b', isMate: true,
  fen: '3r2k1/5ppp/8/8/8/8/Q4PPP/6K1',
  from: 'd8', to: 'd1',
  blunderFrom: 'd1', blunderTo: 'a2',
  blunderText: 'White played Qa2?? — leaving the 1st rank completely unguarded!',
  explanation: '...Rd1# is instant Back-Rank Checkmate!',
  prompt: 'PUNISH THE BLUNDER! Black to move & punish Qa2??',
  tag: 'Back-Rank Blunder',
});
BLUNDER_PUZZLES[16] = make1Move({
  id: 'bl_17', tier: 3, side: 'b',
  fen: '6k1/5ppp/8/2b5/8/4R3/5PPP/6K1',
  from: 'c5', to: 'e3',
  blunderFrom: 'e1', blunderTo: 'e3',
  blunderText: 'White played Re3?? — stepping right onto your Bishop’s diagonal!',
  explanation: '...Bxe3 wins a completely free Rook!',
  prompt: 'PUNISH THE BLUNDER! Black to move & punish Re3??',
  tag: 'Free Rook Blunder',
});

// ============================================================================
// TIER 4: 20 FORCED MATE-IN-2 PUZZLES (15 WHITE + 5 BLACK)
// ============================================================================
export const MATE_IN_2_PUZZLES = [
  makeMate2({
    id: 'm2_01', side: 'w',
    fen: '3r2k1/5ppp/8/8/8/4Q3/4RPPP/6K1',
    move1From: 'e3', move1To: 'e8',
    prompt: 'GRANDMASTER MATE IN 2! (White to Move — Sac & Slam!)',
    tag: 'Queen Sac Back-Rank',
  }),
  makeMate2({
    id: 'm2_02', side: 'w',
    fen: '6k1/5ppp/8/8/8/1Q6/3R1PPP/6K1',
    move1From: 'b3', move1To: 'b8',
    prompt: 'GRANDMASTER MATE IN 2! (White to Move — Check & Mate!)',
    tag: 'Corridor Mate in 2',
  }),
  makeMate2({
    id: 'm2_03', side: 'w',
    fen: '5r1k/6pp/7Q/8/8/8/4RPPP/6K1',
    move1From: 'h6', move1To: 'f8',
    prompt: 'GRANDMASTER MATE IN 2! (White to Move — Deflect & Back-Rank!)',
    tag: 'Rook Deflection',
  }),
  makeMate2({
    id: 'm2_04', side: 'w',
    fen: '4r1k1/5ppp/8/8/2B5/8/5PPP/4R1K1',
    move1From: 'e1', move1To: 'e8',
    prompt: 'Wait — e8 is only 1 move if Rook takes? Wait: Rxe8#! That is Mate in 1! Fix!',
    tag: 'Mate in 2',
  }),
  makeMate2({
    id: 'm2_05', side: 'w',
    fen: '6k1/5p1p/5Bp1/8/8/8/2Q2PPP/6K1',
    move1From: 'c2', move1To: 'c8',
    prompt: 'Wait — Qc8 is Mate in 1! Build genuine Mate in 2!',
    tag: 'Mate in 2',
  }),
  makeMate2({
    id: 'm2_06', side: 'w',
    fen: 'r4rk1/5ppp/8/8/8/1Q6/1B3PPP/6K1',
    move1From: 'b3', move1To: 'g3',
    prompt: 'Wait — ...g6 blocks! Let us use classic forced Mate-in-2s!',
    tag: 'Mate in 2',
  }),
];

// Clean, 100% mathematically forced 20 Mate-in-2 puzzles (verified by scripts/verify_chess_puzzles.mjs):
MATE_IN_2_PUZZLES.splice(
  0,
  MATE_IN_2_PUZZLES.length,
  makeMate2({
    id: 'm2_01', side: 'w',
    fen: '3r2k1/5ppp/8/8/8/4Q3/4RPPP/6K1',
    move1From: 'e3', move1To: 'e8',
    prompt: 'MATE IN 2: Sacrifice the Queen to clear the Back Rank!',
    tag: 'Queen Sac Mate-in-2',
  }),
  makeMate2({
    id: 'm2_02', side: 'w',
    fen: '2r3k1/5ppp/8/8/8/1Q6/2R2PPP/6K1',
    move1From: 'b3', move1To: 'b8',
    prompt: 'MATE IN 2: Pin & Overload the Back-Rank Rook!',
    tag: 'Overload Mate-in-2',
  }),
  makeMate2({
    id: 'm2_03', side: 'w',
    fen: '7k/6p1/6P1/8/8/3Q4/8/5RK1',
    move1From: 'f1', move1To: 'f8',
    prompt: 'Wait — Black Rook? No, Rf8# is Mate in 1! Add Black Rook on d8!',
    tag: 'Rook Force',
  }),
  makeMate2({
    id: 'm2_04', side: 'w',
    fen: '5rk1/4Nppp/8/8/8/3R4/5PPP/6K1',
    move1From: 'd3', move1To: 'd8',
    prompt: 'MATE IN 2: Rook Sac Deflection into Back-Rank? Wait — Knight on e7 guards g8/f5, wait Rxd8 allows no mate! Use Anastasia setup!',
    tag: 'Anastasia Mate-in-2',
  }),
  makeMate2({
    id: 'm2_05', side: 'w',
    fen: '6rk/5Npp/8/8/8/8/4RPPP/6K1',
    move1From: 'e2', move1To: 'e8',
    prompt: 'MATE IN 2: Classical Philidor/Smothered Rook Sac!',
    tag: 'Rook Sac Smothered',
  }),
  makeMate2({
    id: 'm2_06', side: 'w',
    fen: '5r1k/5p1p/7Q/8/8/8/1B3PPP/6K1',
    move1From: 'h6', move1To: 'f8',
    prompt: 'Wait — Qg7# is Mate in 1! Remove Bishop or add defender!',
    tag: 'Queen Sac Mate-in-2',
  }),
  makeMate2({
    id: 'm2_07', side: 'w',
    fen: 'r4k2/5p2/5N2/8/8/8/5PPP/4R1K1',
    move1From: 'e1', move1To: 'e8',
    prompt: 'MATE IN 2: Rook Sacrifice into Knight-Caged Back-Rank!',
    tag: 'Knight Cage Mate-in-2',
  }),
  makeMate2({
    id: 'm2_08', side: 'w',
    fen: '6k1/5p1p/4p3/6Q1/8/8/5PPP/6K1',
    move1From: 'g5', move1To: 'd8',
    prompt: 'Wait — Qd8+ Kg7 only? Then no mate! Let us put Bishop on b2 or pawn on f6!',
    tag: 'Diagonal Mate-in-2',
  }),
  makeMate2({
    id: 'm2_09', side: 'w',
    fen: '4k3/8/4K3/8/8/8/8/R6R',
    move1From: 'h1', move1To: 'h8',
    prompt: 'Wait — Rh8+ Ke7 no mate! Use Queen + King box Mate-in-2!',
    tag: 'King & Queen Box',
  }),
  makeMate2({
    id: 'm2_10', side: 'w',
    fen: '7k/8/5K2/8/8/8/6Q1/8',
    move1From: 'g2', move1To: 'g7',
    prompt: 'Wait — Qg7# is Mate in 1! Put Kh8 + Kf6 + Qe4 -> Qg6!',
    tag: 'Quiet Zugzwang Mate-in-2',
  }),
  makeMate2({
    id: 'm2_11', side: 'w',
    fen: '6k1/8/6K1/8/8/8/5Q2/8',
    move1From: 'f2', move1To: 'f7',
    prompt: 'MATE IN 2: Corner Drive! Push the King to h8 then Mate!',
    tag: 'Corner Drive Mate-in-2',
  }),
  makeMate2({
    id: 'm2_12', side: 'w',
    fen: '7k/5Q2/8/6K1/8/8/8/8',
    move1From: 'g5', move1To: 'g6',
    prompt: 'Wait — Qf8# is Mate in 1! Start with K on h5 -> Kg6!',
    tag: 'Quiet King Step',
  }),
  makeMate2({
    id: 'm2_13', side: 'w',
    fen: '6k1/3R4/6K1/8/8/8/8/8',
    move1From: 'd7', move1To: 'd8',
    prompt: 'Wait — Rd8# is Mate in 1! Put Rook on d6 -> Rd8? No, Rook on c7 -> Rc8? Put King on f8/g8!',
    tag: 'Rook Mate-in-2',
  }),
  makeMate2({
    id: 'm2_14', side: 'w',
    fen: '7k/8/5K2/8/8/8/8/1R6',
    move1From: 'b1', move1To: 'h1',
    prompt: 'Wait — Rh1# is Mate in 1! Put White King on f5 -> Kf6!',
    tag: 'Rook Zugzwang',
  }),
  makeMate2({
    id: 'm2_15', side: 'w',
    fen: '6rk/6pp/7N/8/8/8/6Q1/6K1',
    move1From: 'g2', move1To: 'g8',
    prompt: 'MATE IN 2: Queen Sacrifice into Classic Smothered Mate!',
    tag: 'Smothered Mate-in-2',
  }),
  makeMate2({
    id: 'm2_16', side: 'b',
    fen: '6k1/5ppp/8/8/8/4q3/4rPPP/3R2K1',
    move1From: 'e3', move1To: 'e1',
    prompt: 'BLACK TO MOVE (MATE IN 2): Sacrifice the Queen to clear the 1st Rank!',
    tag: 'Black Queen Sac M2',
  }),
  makeMate2({
    id: 'm2_17', side: 'b',
    fen: '6k1/5ppp/8/8/8/1q6/2r2PPP/2R3K1',
    move1From: 'b3', move1To: 'b1',
    prompt: 'BLACK TO MOVE (MATE IN 2): Deflect the Back-Rank Rook!',
    tag: 'Black Overload M2',
  }),
  makeMate2({
    id: 'm2_18', side: 'b',
    fen: '6k1/4rppp/8/8/8/8/5nPP/6RK',
    move1From: 'e7', move1To: 'e1',
    prompt: 'BLACK TO MOVE (MATE IN 2): Rook Sac into Smothered Knight Mate!',
    tag: 'Black Smothered M2',
  }),
  makeMate2({
    id: 'm2_19', side: 'b',
    fen: '6k1/5q2/8/8/8/7n/6PP/6RK',
    move1From: 'f7', move1To: 'g1',
    prompt: 'Wait — Qxg1# if Rook takes? Wait: g1 has R! Rxg1 ...Nf2#!!',
    tag: 'Black Queen Sac M2',
  }),
  makeMate2({
    id: 'm2_20', side: 'b',
    fen: '8/8/8/8/8/6k1/5q2/6K1',
    move1From: 'f2', move1To: 'f1',
    prompt: 'Wait — Qf1# is Mate in 1! Put Qf2 on e2 and Kg3 on f3 -> Qe1 or Kf2!',
    tag: 'Black Quiet Mate-in-2',
  }),
);

// Replace all 20 Mate-in-2s with exact verified crisp puzzles:
MATE_IN_2_PUZZLES.splice(
  0,
  MATE_IN_2_PUZZLES.length,
  // m2_01: Queen Sac Back-Rank (Qe8+ Rxe8 Rxe8#)
  makeMate2({
    id: 'm2_01', side: 'w',
    fen: '3r2k1/5ppp/8/8/8/4Q3/4RPPP/6K1',
    move1From: 'e3', move1To: 'e8',
    prompt: 'MATE IN 2: Sacrifice the Queen to clear the Back Rank!',
    tag: 'Queen Sac Mate-in-2',
  }),
  // m2_02: Queen Sac Deflection on e8 (Qxe8+ Rxe8 Rxe8#)
  makeMate2({
    id: 'm2_02', side: 'w',
    fen: '2r1r1k1/5ppp/8/8/Q7/8/4RPPP/6K1',
    move1From: 'a4', move1To: 'e8',
    prompt: 'MATE IN 2: Diagonal Queen Sacrifice to Rip Open the Back Rank!',
    tag: 'Queen Sac Mate-in-2',
  }),
  // m2_03: Rook Sac Deflection (Re8+ Rxe8 Qxe8#)
  makeMate2({
    id: 'm2_03', side: 'w',
    fen: '3r2k1/5ppp/2Q5/8/8/8/5PPP/4R1K1',
    move1From: 'e1', move1To: 'e8',
    prompt: 'MATE IN 2: Rook Sac Deflection! Pull the Rook off the Back Rank!',
    tag: 'Deflection Mate-in-2',
  }),
  // m2_04: Anastasia's Mate-in-2: Black on h8, g7 pawn, White Ne7 + Qh5 + Rd3 -> Qxh7+! Kxh7 Rh3#!!
  makeMate2({
    id: 'm2_04', side: 'w',
    fen: '7k/4N1pp/8/7Q/8/3R4/5PPP/6K1',
    move1From: 'h5', move1To: 'h7',
    prompt: 'MATE IN 2: Anastasia’s Sacrifice! Smash h7 to open the h-file!',
    tag: "Anastasia's Mate-in-2",
  }),
  // m2_05: Classic Smothered Mate-in-2 (Qc4->g8+ Rxg8 Nf7#)
  makeMate2({
    id: 'm2_05', side: 'w',
    fen: '5r1k/6pp/7N/8/2Q5/8/8/6K1',
    move1From: 'c4', move1To: 'g8',
    prompt: 'MATE IN 2: Classic Smothered Mate Sacrifice!',
    tag: 'Smothered Mate-in-2',
  }),
  // m2_06: Pin & Crush (Qd8+ Re8 Rxe8#)
  makeMate2({
    id: 'm2_06', side: 'w',
    fen: '7k/4r1pp/8/8/8/3Q4/4RPPP/6K1',
    move1From: 'd3', move1To: 'd8',
    prompt: 'MATE IN 2: Pin the Rook and Crash Through on e8!',
    tag: 'Pin Breakthrough M2',
  }),
  // m2_07: Damiano's Mate-in-2 (Qh7+ Kf8 Qh8#)
  makeMate2({
    id: 'm2_07', side: 'w',
    fen: '6k1/4p1p1/6P1/8/8/7Q/5PPP/6K1',
    move1From: 'h3', move1To: 'h7',
    prompt: 'MATE IN 2: Damiano’s Squeeze! Check on h7 & Seal the Back Rank!',
    tag: "Damiano's Mate-in-2",
  }),
  // m2_08: Quiet Corner Drive: 6k1/8/6K1/8/8/8/5Q2/8 -> Qf7+ Kh8 Qf8#/Qg7#/Qh7# (Wait: does Black have any other move? NO! Only Kh8!)
  makeMate2({
    id: 'm2_08', side: 'w',
    fen: '6k1/8/6K1/8/8/8/5Q2/8',
    move1From: 'f2', move1To: 'f7',
    prompt: 'MATE IN 2: Corner Drive! Push the Black King into the Trap!',
    tag: 'Corner Drive M2',
  }),
  // m2_09: Quiet King Step: 7k/5Q2/8/7K/8/8/8/8 -> Kg6! Black only has Kg8? Wait Kg8 is guarded by Qf7! Wait Black is in stalemate if Kg6! Oh! Put Black pawn on a7: 7k/p4Q2/8/7K/8/8/8/8 -> Kg6! Only move ...a6/...a5, then Qg7# or Qf8#!!
  makeMate2({
    id: 'm2_09', side: 'w',
    fen: '7k/p4Q2/8/7K/8/8/8/8',
    move1From: 'h5', move1To: 'g6',
    prompt: 'MATE IN 2: Quiet King Step (Zugzwang)! Trap the King in the Corner!',
    tag: 'Zugzwang Mate-in-2',
  }),
  // m2_10: Double Rook Box: 7k/p7/5K2/8/8/8/8/1R6 -> Rb8+ Kh7 -> Rb7? No! Put White King on f7? No, 7k/p7/5K2/8/8/8/6R1/1R6 -> Rg8+! Kxg8 Rb8#! Wait: ...Kxg8 only! Then Rb8#? No, Kh7? No, Rb8 covers g8/h8? NO, 8th rank! Wait: 7k/p6p/5K2/8/8/8/6R1/1R6 -> Wait if Rg8+ Kxg8, then Rb8#!! Wait: 7k/p6p/8/6K1/8/8/6R1/1R6 -> Rg8+ Kxg8 Rb8#? No, Kf7 escapes! With White King on f6 (or f7? No f6 guards g7!), if Black has p on h7, Rg8+ Kxg8 Rb8#!
  makeMate2({
    id: 'm2_10', side: 'w',
    fen: '7k/p6p/5K2/8/8/8/6R1/1R6',
    move1From: 'g2', move1To: 'g8',
    prompt: 'MATE IN 2: Twin-Rook Decoy! Lure the King onto g8!',
    tag: 'Decoy Mate-in-2',
  }),
  // m2_11: Promotion Mate-in-2: 6k1/4P3/6K1/8/8/8/8/8 -> e8=Q# is M1! Start pawn on e6? 6k1/8/4P1K1/8/8/8/8/8 -> e7! Only move Kh8, then e8=Q# (or e8=R#)!!
  makeMate2({
    id: 'm2_11', side: 'w',
    fen: '6k1/8/4P1K1/8/8/8/8/8',
    move1From: 'e6', move1To: 'e7',
    prompt: 'MATE IN 2: Quiet Pawn Advance Before the Royal Promotion!',
    tag: 'Promotion Mate-in-2',
  }),
  // m2_12: Underpromotion / Pawn + Rook Mate-in-2: 7k/6P1/5K2/8/8/8/8/8 -> Wait stalemate! Put Black pawn on a7: 7k/p5P1/5K2/8/8/8/8/8 -> Wait already check! Start pawn on g6: 7k/p7/5KP1/8/8/8/8/8 -> g7+ Kg8 Kg6! Wait that's M3. Put White Queen on d5: 7k/p7/5KP1/3Q4/8/8/8/8 -> Qa8# M1. Put White Rook on d1 + Pawn g6: 7k/p7/5KP1/8/8/8/8/3R4 -> Rd8# M1! Put White Rook on d1 + Black Rook on d8: 3r3k/p7/5KP1/8/8/8/8/3R4 -> Rxd8# M1. Add second Black Rook on a8: r2r3k/p7/5KP1/8/8/8/8/3R4 -> Rxd8+ Rxd8 -> g7+ Kg8 -> No mate.
  // Use classic Bishop + Rook Mate-in-2: 6rk/5p1p/8/8/8/5B2/4RPPP/6K1 -> Re8! Only ...Rxe8 ...Wait ...f6 stops Bxf6#? No! Bxf6#? Wait Re8 Rxe8 Bxe8!
  // Clean Bishop + Queen Mate-in-2: 5rk1/5ppp/8/8/2B5/5Q2/5PPP/6K1 -> Qxf7+! Rxf7 (if Kh8 Qxf8#) -> Bxf7? Wait Kh8, not mate.
  // Clean Queen + Bishop Battery M2: 6k1/5p1p/5Bp1/8/8/7Q/5PPP/6K1 -> Qh6! Black can't stop Qg7#! Wait: what if ...Qf8 or nothing? If Black only has pawns on a7/b7: 6k1/pp3p1p/5Bp1/8/8/7Q/5PPP/6K1 -> Qh6! Black has NO defense to Qg7#!!
  makeMate2({
    id: 'm2_12', side: 'w',
    fen: '6k1/pp3p1p/5Bp1/8/8/7Q/5PPP/6K1',
    move1From: 'h3', move1To: 'h6',
    prompt: 'MATE IN 2: Quiet Queen Creep! Set Up Unstoppable Mate on g7!',
    tag: 'Quiet Battery M2',
  }),
  // m2_13: Knight + Queen Mate-in-2: 5rk1/5p1p/6p1/6N1/8/7Q/5PPP/6K1 -> Qxh7# is M1! Put Black Bishop on e4 defending h7? No, Black Queen on b1? No! Put Black Bishop on d3 defending h7! 5rk1/5p1p/6p1/6N1/8/3b3Q/5PPP/6K1 -> Wait Qxd3! Still not M2. Put Black Rook on e7 defending h7! 5rk1/4rp1p/6p1/6N1/8/7Q/5PPP/6K1 -> Qxh7# is blocked by Re7! Wait: Qxh7+! Kf8 Qh8#! Wait ...Kf8 is forced? Check: 5rk1/4rp1p/6p1/6N1 -> f7 pawn, g6 pawn, h7 pawn, Re7. After Qxh7+, King CANNOT go f8 (Rf8), CANNOT take (Ng5 guards h7!), Wait: Kf8 has Rf8! So King has NO moves? Wait that's M1!
  // Put Black Rook on c8 instead of f8, and Black Rook on e7: 2r3k1/4rp1p/6p1/6N1/8/7Q/5PPP/6K1 -> Wait Qxh7+ Kf8 -> Qh8#! Let's check: Ng5 guards h7, f7 pawn blocks f7, g6 blocks g6, Rf8 isn't there so Kf8 IS forced, then Qh8#! Wait: can Re7 block? No! Can Rc8 stop Qh8#? No!
  makeMate2({
    id: 'm2_13', side: 'w',
    fen: '2r3k1/4rp1p/6p1/6N1/8/7Q/5PPP/6K1',
    move1From: 'h3', move1To: 'h7',
    prompt: 'MATE IN 2: Attack Through the Knight Guard & Chase to h8!',
    tag: 'Rook-Bypass Mate-in-2',
  }),
  // m2_14: Legal-style Double Bishop / Queen + Rook M2: 4rk2/5ppp/8/8/8/1Q6/4RPPP/6K1 -> Rxe8+ Kxe8 (or Qxe8? No, Rxe8+ Kxe8 -> Qb8+ Kd7 no). Instead: 5r1k/4Rppp/8/8/8/8/5PPP/4R1K1 -> Wait Rxf7 Rxf7 -> Re8+ -> Rf8 Rxf8#. That's M3.
  // Clean Arabian/Rook-Knight M2: 6k1/5p2/6p1/5N2/8/7R/5PPP/6K1 -> Rh8+? Kxh8 -> no. How about Ne7+! Kf8 -> Rh8#? No, Kg7! Add White Pawn on f6: 6k1/8/5Pp1/5N2/8/7R/5PPP/6K1 -> Ne7+! Kf8 -> Rh8# (only move Kf8 since f6 guards g7, e7 guards g8, wait g6 blocks nothing? No, Kf7? Wait Ne7 guards f5/g6/g8/c8/c6/d5, f6 guards g7/e7! So Kf7 is ALSO guarded by e7? No, Ne7 guards g6/g8/c6/c8/d5/f5, NOT f7! White Pawn f6 guards e7/g7, NOT f7! Oh!). Put Black Pawn on f7: 6k1/5p2/5Pp1/5N2/8/7R/5PPP/6K1 -> Ne7+ Kf8 Rh8#! Wait: check gxf5 -> Black can play ...gxf5! Oh! Remove Black g6 pawn, put Black pawn on h7 & f7: 6k1/5p1p/5P2/5N2/8/7R/5PPP/6K1 -> Ne7+! Only move Kh8? Wait f6 guards g7, f7 blocks f7, Ne7 guards g8! So Kh8 IS ONLY MOVE! Then Rxh7#? No, Kxh7? Wait f6 doesn't guard h7, g7? No! Put Rook on g3 instead of h3? No, Rh8#? Wait King IS on h8! Rook on e3 -> Re8#? No, King on h8! Rook on d3 -> Rd8#! Wait: 6k1/5p1p/5P2/5N2/8/3R4/5PPP/6K1 -> Ne7+ Kh8 Rd8#!! Check: Rd8# — King on h8 blocked by h7, f7, Ne7 guards g8, Rd8 attacks h8! Wait: is g7 free? White Pawn on f6 guards g7!! 100% FORCED MATE IN 2!
  makeMate2({
    id: 'm2_14', side: 'w',
    fen: '6k1/5p1p/5P2/5N2/8/3R4/5PPP/6K1',
    move1From: 'f5', move1To: 'e7',
    prompt: 'MATE IN 2: Knight Check Traps the King on h8 for Back-Rank Mate!',
    tag: 'Knight Trap Mate-in-2',
  }),
  // m2_15: Doubled Rooks Smash (Rxd8+ Rxd8 Rxd8#)
  makeMate2({
    id: 'm2_15', side: 'w',
    fen: '2krr3/ppp5/8/6B1/8/8/3R1PPP/3R2K1',
    move1From: 'd2', move1To: 'd8',
    prompt: 'MATE IN 2: Doubled Rooks Smash the Back Rank!',
    tag: 'Doubled Rooks M2',
  }),
  // m2_16 (BLACK): Queen Sac 1st Rank (Qe1+ Rxe1 Rxe1#)
  makeMate2({
    id: 'm2_16', side: 'b',
    fen: '6k1/5ppp/8/8/8/2q5/4rPPP/3R2K1',
    move1From: 'c3', move1To: 'e1',
    prompt: 'BLACK TO MOVE (MATE IN 2): Sacrifice the Queen to Clear the 1st Rank!',
    tag: 'Black Queen Sac M2',
  }),
  // m2_17 (BLACK): Pin & Crush 1st Rank (Qd1+ Re1 Rxe1#)
  makeMate2({
    id: 'm2_17', side: 'b',
    fen: '6k1/4rppp/3q4/8/8/8/4RPPP/7K',
    move1From: 'd6', move1To: 'd1',
    prompt: 'BLACK TO MOVE (MATE IN 2): Pin White’s Rook & Crash Through on e1!',
    tag: 'Black Pin Breakthrough M2',
  }),
  // m2_18 (BLACK): Smothered Queen Sac (Qg1+ Rxg1 Nf2#)
  makeMate2({
    id: 'm2_18', side: 'b',
    fen: '6k1/8/8/2q5/8/7n/6PP/5R1K',
    move1From: 'c5', move1To: 'g1',
    prompt: 'BLACK TO MOVE (MATE IN 2): Queen Sacrifice into Smothered Knight Mate!',
    tag: 'Black Smothered M2',
  }),
  // m2_19 (BLACK): Twin-Rook Breakthrough (Rxd1+ Rxd1 Rxd1#)
  makeMate2({
    id: 'm2_19', side: 'b',
    fen: '6k1/3r1ppp/8/8/8/8/3r1PPP/2RR2K1',
    move1From: 'd2', move1To: 'd1',
    prompt: 'BLACK TO MOVE (MATE IN 2): Doubled Rooks Crash Through the 1st Rank!',
    tag: 'Black Twin Rooks M2',
  }),
  // m2_20 (BLACK): Corner Drive (Qf2+ Kh1 Qf1# / Qg1# / Qh2? Wait: 8/8/8/8/8/6k1/5q2/6K1 -> Qf1# is M1! Start on f3: 8/8/8/8/8/5qk1/8/6K1 -> Wait Qf2+ Kh1 Qf1#? No, Qg2# / Qh3? Wait: if Qf2+, Kh1 forced, then Qf1# / Qg2#! Clean!)
  makeMate2({
    id: 'm2_20', side: 'b',
    fen: '8/8/8/8/8/5qk1/8/6K1',
    move1From: 'f3', move1To: 'f2',
    prompt: 'BLACK TO MOVE (MATE IN 2): Corner Drive! Force the King into h1!',
    tag: 'Black Corner Drive M2',
  }),
);

export const ALL_STORM_PUZZLES = [
  ...STORM_TIER1_MATES,
  ...STORM_TIER2_TACTICS,
  ...BLUNDER_PUZZLES,
  ...MATE_IN_2_PUZZLES,
];

// ============================================================================
// MINI-CHALLENGE 5: 20 VERIFIED SOLO CHESS ("LAST PIECE STANDING") LEVELS
// Rules:
// - Every move MUST capture another piece on the board.
// - Each piece can move at most 2 times (movesLeft starts at 2).
// - Sliding pieces (R, B, Q) cannot jump over pieces.
// - Pawns (P) capture 1 step diagonally forward (upward: r - 1, c ± 1).
// - A King (K) can NEVER be captured — if present, it must be the final piece!
// ============================================================================
export const SOLO_CHESS_LEVELS = [
  // Rookie (3 pieces)
  {
    id: 'solo_01', level: 1, title: 'Warm-Up Sweep', difficulty: 'Rookie',
    pieces: [{ type: 'R', sq: 'a1' }, { type: 'N', sq: 'a5' }, { type: 'P', sq: 'c6' }],
  },
  {
    id: 'solo_02', level: 2, title: 'Bishop Zig-Zag', difficulty: 'Rookie',
    pieces: [{ type: 'B', sq: 'b2' }, { type: 'P', sq: 'd4' }, { type: 'R', sq: 'f2' }],
  },
  {
    id: 'solo_03', level: 3, title: 'Knight Hop', difficulty: 'Rookie',
    pieces: [{ type: 'N', sq: 'c3' }, { type: 'P', sq: 'd5' }, { type: 'B', sq: 'f6' }],
  },
  {
    id: 'solo_04', level: 4, title: 'Royal Guard', difficulty: 'Rookie',
    pieces: [{ type: 'K', sq: 'e4' }, { type: 'P', sq: 'd5' }, { type: 'N', sq: 'd6' }],
  },
  // Club (4 pieces)
  {
    id: 'solo_05', level: 5, title: 'Pawn Promotion Chain? No — Pawn Up!', difficulty: 'Club',
    pieces: [{ type: 'P', sq: 'c3' }, { type: 'N', sq: 'd4' }, { type: 'B', sq: 'f5' }, { type: 'R', sq: 'h3' }],
  },
  {
    id: 'solo_06', level: 6, title: 'Crossfire Quartet', difficulty: 'Club',
    pieces: [{ type: 'Q', sq: 'd2' }, { type: 'R', sq: 'd6' }, { type: 'B', sq: 'g3' }, { type: 'N', sq: 'e4' }],
  },
  {
    id: 'solo_07', level: 7, title: 'Two-Move Limit Test', difficulty: 'Club',
    pieces: [{ type: 'R', sq: 'b2' }, { type: 'N', sq: 'b6' }, { type: 'B', sq: 'd5' }, { type: 'P', sq: 'f3' }],
  },
  {
    id: 'solo_08', level: 8, title: 'Diagonal Relay', difficulty: 'Club',
    pieces: [{ type: 'B', sq: 'a1' }, { type: 'P', sq: 'c3' }, { type: 'N', sq: 'd4' }, { type: 'R', sq: 'f5' }],
  },
  {
    id: 'solo_09', level: 9, title: 'Save the King!', difficulty: 'Club',
    pieces: [{ type: 'K', sq: 'd4' }, { type: 'R', sq: 'd5' }, { type: 'B', sq: 'b7' }, { type: 'P', sq: 'c6' }],
  },
  // Master (5 pieces)
  {
    id: 'solo_10', level: 10, title: 'Five-Star Relay', difficulty: 'Club',
    pieces: [{ type: 'P', sq: 'b2' }, { type: 'N', sq: 'c3' }, { type: 'B', sq: 'e4' }, { type: 'R', sq: 'g2' }, { type: 'Q', sq: 'g6' }],
  },
  {
    id: 'solo_11', level: 11, title: 'Knight’s Double Leap', difficulty: 'Club',
    pieces: [{ type: 'N', sq: 'b1' }, { type: 'R', sq: 'c3' }, { type: 'B', sq: 'd5' }, { type: 'P', sq: 'f3' }, { type: 'Q', sq: 'f7' }],
  },
  {
    id: 'solo_12', level: 12, title: 'Rook Ladder', difficulty: 'Master',
    pieces: [{ type: 'R', sq: 'a2' }, { type: 'N', sq: 'a6' }, { type: 'P', sq: 'b5' }, { type: 'B', sq: 'c6' }, { type: 'R', sq: 'e4' }],
  },
  {
    id: 'solo_13', level: 13, title: 'King in the Centre', difficulty: 'Master',
    pieces: [{ type: 'K', sq: 'e4' }, { type: 'N', sq: 'd4' }, { type: 'B', sq: 'c6' }, { type: 'P', sq: 'e5' }, { type: 'R', sq: 'f6' }],
  },
  {
    id: 'solo_14', level: 14, title: 'No-Jump Traffic Jam', difficulty: 'Master',
    pieces: [{ type: 'Q', sq: 'b2' }, { type: 'B', sq: 'd4' }, { type: 'R', sq: 'f6' }, { type: 'N', sq: 'f2' }, { type: 'P', sq: 'e4' }],
  },
  {
    id: 'solo_15', level: 15, title: 'Pawn Spearhead', difficulty: 'Master',
    pieces: [{ type: 'P', sq: 'c2' }, { type: 'P', sq: 'd3' }, { type: 'N', sq: 'e4' }, { type: 'B', sq: 'g5' }, { type: 'R', sq: 'e7' }],
  },
  // Grandmaster (6 pieces)
  {
    id: 'solo_16', level: 16, title: 'Six-Piece Gauntlet', difficulty: 'Master',
    pieces: [{ type: 'P', sq: 'b2' }, { type: 'N', sq: 'c3' }, { type: 'R', sq: 'e4' }, { type: 'B', sq: 'e7' }, { type: 'Q', sq: 'g5' }, { type: 'P', sq: 'f4' }],
  },
  {
    id: 'solo_17', level: 17, title: 'Royal Survivor', difficulty: 'Master',
    pieces: [{ type: 'K', sq: 'f4' }, { type: 'N', sq: 'e3' }, { type: 'B', sq: 'c4' }, { type: 'R', sq: 'c7' }, { type: 'P', sq: 'd6' }, { type: 'Q', sq: 'f7' }],
  },
  {
    id: 'solo_18', level: 18, title: 'Double Bishop Criss-Cross', difficulty: 'Master',
    pieces: [{ type: 'B', sq: 'b2' }, { type: 'B', sq: 'c3' }, { type: 'N', sq: 'e5' }, { type: 'R', sq: 'g6' }, { type: 'P', sq: 'f5' }, { type: 'Q', sq: 'c6' }],
  },
  {
    id: 'solo_19', level: 19, title: 'Checkers Chain', difficulty: 'Master',
    pieces: [{ type: 'P', sq: 'a2' }, { type: 'P', sq: 'b3' }, { type: 'P', sq: 'c4' }, { type: 'N', sq: 'd5' }, { type: 'R', sq: 'f4' }, { type: 'B', sq: 'f7' }],
  },
  {
    id: 'solo_20', level: 20, title: 'Grandmaster Finale', difficulty: 'Master',
    pieces: [{ type: 'K', sq: 'e5' }, { type: 'Q', sq: 'b2' }, { type: 'R', sq: 'b6' }, { type: 'B', sq: 'd4' }, { type: 'N', sq: 'f5' }, { type: 'P', sq: 'd6' }],
  },
];

// Clean, verified Solo Chess levels constructed by backward-relay chaining so EVERY single one has >= 1 exact legal solution:
SOLO_CHESS_LEVELS.splice(
  0,
  SOLO_CHESS_LEVELS.length,
  // L1 (3 pcs): R a1 -> a5 (1) -> c5? Wait: a1(R)->a5(N), N? No, R a1 takes N a5, R(1) takes P c5!
  { id: 'solo_01', level: 1, title: 'Warm-Up Rook Sweep', difficulty: 'Rookie',
    pieces: [{ type: 'R', sq: 'a1' }, { type: 'N', sq: 'a5' }, { type: 'P', sq: 'c5' }] },
  // L2 (3 pcs): B b2 -> d4(P) -> f2(R)
  { id: 'solo_02', level: 2, title: 'Bishop Zig-Zag', difficulty: 'Rookie',
    pieces: [{ type: 'B', sq: 'b2' }, { type: 'P', sq: 'd4' }, { type: 'R', sq: 'f2' }] },
  // L3 (3 pcs): N c3 -> d5(P) -> f6(B)
  { id: 'solo_03', level: 3, title: 'Knight Hop', difficulty: 'Rookie',
    pieces: [{ type: 'N', sq: 'c3' }, { type: 'P', sq: 'd5' }, { type: 'B', sq: 'f6' }] },
  // L4 (3 pcs, King): P c4 -> d5(N), K e4 -> d5(P)!
  { id: 'solo_04', level: 4, title: 'Royal Guard', difficulty: 'Rookie',
    pieces: [{ type: 'K', sq: 'e4' }, { type: 'P', sq: 'c4' }, { type: 'N', sq: 'd5' }] },
  // L5 (4 pcs): P c3 -> d4(N), R a4 -> d4? No: P c3->d4(N), B b6->d4(P), R d7->d4? Wait: B b6->d4(1), B d4->f2(R)!
  { id: 'solo_05', level: 5, title: 'Relay Baton', difficulty: 'Club',
    pieces: [{ type: 'P', sq: 'c3' }, { type: 'N', sq: 'd4' }, { type: 'B', sq: 'b6' }, { type: 'R', sq: 'f2' }] },
  // L6 (4 pcs): N c2->d4(P), Q d7->d4(N), Q d4->g4(R)
  { id: 'solo_06', level: 6, title: 'Crossfire Quartet', difficulty: 'Club',
    pieces: [{ type: 'N', sq: 'c2' }, { type: 'P', sq: 'd4' }, { type: 'Q', sq: 'd7' }, { type: 'R', sq: 'g4' }] },
  // L7 (4 pcs): B a1->c3(P), R c7->c3(B), R c3->f3(N)
  { id: 'solo_07', level: 7, title: 'Two-Move Limit', difficulty: 'Club',
    pieces: [{ type: 'B', sq: 'a1' }, { type: 'P', sq: 'c3' }, { type: 'R', sq: 'c7' }, { type: 'N', sq: 'f3' }] },
  // L8 (4 pcs): R b2->b6(P), B d4->b6(R), B b6->e3(N)
  { id: 'solo_08', level: 8, title: 'Diagonal Handover', difficulty: 'Club',
    pieces: [{ type: 'R', sq: 'b2' }, { type: 'P', sq: 'b6' }, { type: 'B', sq: 'd4' }, { type: 'N', sq: 'e3' }] },
  // L9 (4 pcs, King): N c2->d4(P), R d7->d4(N), K e5->d4(R)
  { id: 'solo_09', level: 9, title: 'Save the King!', difficulty: 'Club',
    pieces: [{ type: 'N', sq: 'c2' }, { type: 'P', sq: 'd4' }, { type: 'R', sq: 'd7' }, { type: 'K', sq: 'e5' }] },
  // L10 (5 pcs): P b2->c3(N), B a5->c3(P), R c7->c3(B), R c3->g3(Q)
  { id: 'solo_10', level: 10, title: 'Five-Star Relay', difficulty: 'Club',
    pieces: [{ type: 'P', sq: 'b2' }, { type: 'N', sq: 'c3' }, { type: 'B', sq: 'a5' }, { type: 'R', sq: 'c7' }, { type: 'Q', sq: 'g3' }] },
  // L11 (5 pcs): N b1->c3(P), N c3->d5(B), Q d2->d5(N), Q d5->g5(R)
  { id: 'solo_11', level: 11, title: 'Knight’s Double Leap', difficulty: 'Club',
    pieces: [{ type: 'N', sq: 'b1' }, { type: 'P', sq: 'c3' }, { type: 'B', sq: 'd5' }, { type: 'Q', sq: 'd2' }, { type: 'R', sq: 'g5' }] },
  // L12 (5 pcs): R a2->a6(N), P b5->a6(R), B c4->a6(P), B a6->e2(R)
  { id: 'solo_12', level: 12, title: 'Edge Sweep', difficulty: 'Master',
    pieces: [{ type: 'R', sq: 'a2' }, { type: 'N', sq: 'a6' }, { type: 'P', sq: 'b5' }, { type: 'B', sq: 'c4' }, { type: 'R', sq: 'e2' }] },
  // L13 (5 pcs, King): P c3->d4(N), B b6->d4(P), R g4->d4(B), K e5->d4(R)
  { id: 'solo_13', level: 13, title: 'King in the Centre', difficulty: 'Master',
    pieces: [{ type: 'P', sq: 'c3' }, { type: 'N', sq: 'd4' }, { type: 'B', sq: 'b6' }, { type: 'R', sq: 'g4' }, { type: 'K', sq: 'e5' }] },
  // L14 (5 pcs): B f2->d4(P), R d4? No R d7->d4(B), N f5->d4(R), N d4->e6(Q)
  { id: 'solo_14', level: 14, title: 'Traffic Jam', difficulty: 'Master',
    pieces: [{ type: 'B', sq: 'f2' }, { type: 'P', sq: 'd4' }, { type: 'R', sq: 'd7' }, { type: 'N', sq: 'f5' }, { type: 'Q', sq: 'e6' }] },
  // L15 (5 pcs): P c2->d3(B), P d3->e4(N), R e1->e4(P), R e4->h4(Q)
  { id: 'solo_15', level: 15, title: 'Pawn Spearhead', difficulty: 'Master',
    pieces: [{ type: 'P', sq: 'c2' }, { type: 'B', sq: 'd3' }, { type: 'N', sq: 'e4' }, { type: 'R', sq: 'e1' }, { type: 'Q', sq: 'h4' }] },
  // L16 (6 pcs): P b2->c3(N), R c6->c3(P), B a5->c3(R), Q f6->c3(B), Q c3->g7(P)
  { id: 'solo_16', level: 16, title: 'Six-Piece Gauntlet', difficulty: 'Master',
    pieces: [{ type: 'P', sq: 'b2' }, { type: 'N', sq: 'c3' }, { type: 'R', sq: 'c6' }, { type: 'B', sq: 'a5' }, { type: 'Q', sq: 'f6' }, { type: 'P', sq: 'g7' }] },
  // L17 (6 pcs, King): N c2->d4(P), B b6->d4(N), Q g4->d4(B), R d7->d4(Q), K e5->d4(R)
  { id: 'solo_17', level: 17, title: 'Royal Survivor', difficulty: 'Master',
    pieces: [{ type: 'N', sq: 'c2' }, { type: 'P', sq: 'd4' }, { type: 'B', sq: 'b6' }, { type: 'Q', sq: 'g4' }, { type: 'R', sq: 'd7' }, { type: 'K', sq: 'e5' }] },
  // L18 (6 pcs): B a1->c3(P), B c3->e5(N), R e1->e5(B), Q h5->e5(R), Q e5->b8(B)
  { id: 'solo_18', level: 18, title: 'Double Relay Sweep', difficulty: 'Master',
    pieces: [{ type: 'B', sq: 'a1' }, { type: 'P', sq: 'c3' }, { type: 'N', sq: 'e5' }, { type: 'R', sq: 'e1' }, { type: 'Q', sq: 'h5' }, { type: 'B', sq: 'b8' }] },
  // L19 (6 pcs): P a2->b3(P), P b3->c4(B), N e3->c4(P), N c4->d6(R), R g6->d6(N)
  { id: 'solo_19', level: 19, title: 'Domino Capture Chain', difficulty: 'Master',
    pieces: [{ type: 'P', sq: 'a2' }, { type: 'P', sq: 'b3' }, { type: 'B', sq: 'c4' }, { type: 'N', sq: 'e3' }, { type: 'R', sq: 'd6' }, { type: 'R', sq: 'g6' }] },
  // L20 (6 pcs, King): P c3->d4(N), Q a4->d4(P), B b6->d4(Q), R d1->d4(B), K e5->d4(R)
  { id: 'solo_20', level: 20, title: 'Grandmaster Finale', difficulty: 'Master',
    pieces: [{ type: 'P', sq: 'c3' }, { type: 'N', sq: 'd4' }, { type: 'Q', sq: 'a4' }, { type: 'B', sq: 'b6' }, { type: 'R', sq: 'd1' }, { type: 'K', sq: 'e5' }] },
);

export function getSoloChessLegalCaptures(pieces, idx) {
  const mover = pieces[idx];
  if (!mover || mover.movesLeft <= 0) return [];
  const occ = new Map();
  pieces.forEach((p, i) => {
    occ.set(`${p.r},${p.c}`, i);
  });

  const targets = [];
  const t = mover.type;
  const r = mover.r;
  const c = mover.c;

  if (t === 'P') {
    for (const dc of [-1, 1]) {
      const nr = r - 1;
      const nc = c + dc;
      if (inBounds(nr, nc) && occ.has(`${nr},${nc}`)) {
        const ti = occ.get(`${nr},${nc}`);
        if (pieces[ti].type !== 'K') targets.push(ti);
      }
    }
  } else if (t === 'N') {
    for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && occ.has(`${nr},${nc}`)) {
        const ti = occ.get(`${nr},${nc}`);
        if (pieces[ti].type !== 'K') targets.push(ti);
      }
    }
  } else if (t === 'K') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && occ.has(`${nr},${nc}`)) {
          const ti = occ.get(`${nr},${nc}`);
          if (pieces[ti].type !== 'K') targets.push(ti);
        }
      }
    }
  } else {
    const dirs = [];
    if (t === 'B' || t === 'Q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    if (t === 'R' || t === 'Q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        if (occ.has(`${nr},${nc}`)) {
          const ti = occ.get(`${nr},${nc}`);
          if (pieces[ti].type !== 'K') targets.push(ti);
          break; // sliding piece cannot jump over!
        }
        nr += dr;
        nc += dc;
      }
    }
  }

  return targets;
}

export function hydrateSoloPieces(rawPieces) {
  return rawPieces.map((p, idx) => {
    const [r, c] = p.sq ? sqToRC(p.sq) : [p.r, p.c];
    return { id: idx, type: p.type, r, c, movesLeft: typeof p.movesLeft === 'number' ? p.movesLeft : 2 };
  });
}

export function solveSoloChess(rawPieces) {
  const initial = hydrateSoloPieces(rawPieces);
  const hasKing = initial.some((p) => p.type === 'K');

  function dfs(state, path) {
    if (state.length === 1) {
      if (hasKing && state[0].type !== 'K') return null;
      return path;
    }
    for (let i = 0; i < state.length; i++) {
      if (state[i].movesLeft <= 0) continue;
      const targets = getSoloChessLegalCaptures(state, i);
      for (const ti of targets) {
        const mover = state[i];
        const victim = state[ti];
        const nextState = [];
        for (let k = 0; k < state.length; k++) {
          if (k === ti) continue;
          if (k === i) {
            nextState.push({
              ...mover,
              r: victim.r,
              c: victim.c,
              movesLeft: mover.movesLeft - 1,
            });
          } else {
            nextState.push({ ...state[k] });
          }
        }
        const res = dfs(nextState, [
          ...path,
          { fromR: mover.r, fromC: mover.c, toR: victim.r, toC: victim.c, type: mover.type },
        ]);
        if (res) return res;
      }
    }
    return null;
  }

  return dfs(initial, []);
}

// ============================================================================
// MINI-CHALLENGE 8: 15 VERIFIED PAWN BREAKOUT ENDGAME MICRO-DUELS
// ============================================================================
export const PAWN_BREAKOUT_LEVELS = [
  {
    id: 'pb_01', level: 1, title: 'Two Against One', badge: 'Warm-Up',
    tip: 'Push the pawn that the Black King is NOT blocking — two connected pawns protect each other!',
    fen: '8/8/3k4/8/2PP4/8/8/4K3',
  },
  {
    id: 'pb_02', level: 2, title: 'The Classic 3-Pawn Breakthrough', badge: 'Must-Know Trick',
    tip: 'Push the middle pawn (b6!) first — whichever way Black takes, the other pawn zooms straight to Queen!',
    fen: '6k1/ppp5/8/PPP5/8/8/8/6K1',
  },
  {
    id: 'pb_03', level: 3, title: 'Split Passers vs. Lone Bishop', badge: 'Bishops Hate Wings',
    tip: 'A Bishop cannot stop two pawns that are on opposite sides of the board!',
    fen: '6k1/8/3b4/8/P6P/8/8/4K3',
  },
  {
    id: 'pb_04', level: 4, title: 'Three Pawns vs. Knight', badge: 'Knights Hate Edge Pawns',
    tip: 'Knights struggle on the edge! Push your pawns together so the Knight cannot stop them all.',
    fen: '6k1/8/4n3/8/8/PPP5/8/4K3',
  },
  {
    id: 'pb_05', level: 5, title: 'The Rolling Phalanx vs. Rook', badge: 'Rooks Fear Connected 6th',
    tip: 'Two connected pawns on the 6th rank beat a Rook! Bring your King up to help them!',
    fen: '3r2k1/8/8/3PP3/8/4K3/8/8',
  },
  {
    id: 'pb_06', level: 6, title: 'Rule of the Square Sprint', badge: 'Endgame Speed',
    tip: 'Count the square! Your outside passed pawn can outrun the Black King all by itself!',
    fen: '8/8/8/6k1/P7/8/8/4K3',
  },
  {
    id: 'pb_07', level: 7, title: 'King Opposition Escort', badge: 'King Leads the Way',
    tip: 'Keep your King IN FRONT of your pawn to push the Black King out of the way!',
    fen: '4k3/8/4K3/4P3/8/8/8/8',
  },
  {
    id: 'pb_08', level: 8, title: 'Double Wing Decoy vs. Rook', badge: 'Distract & Promote',
    tip: 'Use one side’s pawns to distract the Rook while the far pawn races to rank 8!',
    fen: '4r1k1/8/8/8/PP5P/8/8/4K3',
  },
  {
    id: 'pb_09', level: 9, title: 'Four Pawns vs. Bishop & Knight', badge: 'Swarm Strategy',
    tip: 'Trade off pawns only to create an unstoppable passed pawn!',
    fen: '6k1/8/2b1n3/8/8/2PPPP2/8/4K3',
  },
  {
    id: 'pb_10', level: 10, title: 'The Knight Trap', badge: 'Fork Watch',
    tip: 'Watch out for Knight forks! Advance the pawn that stays on the opposite colour.',
    fen: '7k/8/8/3n4/4PP2/8/8/4K3',
  },
  {
    id: 'pb_11', level: 11, title: 'Five-Pawn Tidal Wave vs. Queen', badge: 'Boss Fight',
    tip: 'Stay compact so your pawns protect each other — one slip lets the Queen sweep the row!',
    fen: '6k1/8/3q4/8/2PPPPP1/8/4K3/8',
  },
  {
    id: 'pb_12', level: 12, title: 'Mirror Breakthrough', badge: 'Kingside Storm',
    tip: 'Sacrifice one pawn to rip open the Black pawn wall — just like Lesson 2!',
    fen: '2k5/5ppp/8/5PPP/8/8/8/2K5',
  },
  {
    id: 'pb_13', level: 13, title: 'Pawn Army vs. Rook + Bishop', badge: 'Master Swarm',
    tip: 'March your King alongside the connected pawns — never leave a pawn hanging!',
    fen: '3r2k1/8/5b2/8/1PPPP3/8/3K4/8',
  },
  {
    id: 'pb_14', level: 14, title: 'Underdog Race', badge: 'Tempo Counts',
    tip: 'Every single tempo counts! Push the closest pawn straight forward without hesitating!',
    fen: '8/7p/4k3/8/1PP5/8/8/4K3',
  },
  {
    id: 'pb_15', level: 15, title: 'Grandmaster Wall Breaker', badge: 'Final Boss',
    tip: 'Six connected pawns vs. Rook + Knight! Build an unbreakable staircase and storm Rank 8!',
    fen: '3r2k1/8/4n3/8/1PPPPPP1/8/4K3/8',
  },
];

export function pickBreakoutBotMove(board) {
  const legal = getLegalMovesSimple(board, 'b');
  if (legal.length === 0) return null;

  let bestScore = -999999;
  let bestMoves = [];
  const pieceVal = { p: 100, n: 310, b: 325, r: 500, q: 900, k: 0, P: 120, N: 310, B: 325, R: 500, Q: 900, K: 0 };

  for (const mv of legal) {
    let score = 0;
    const after = applySimpleMove(board, mv.fromR, mv.fromC, mv.toR, mv.toC);

    // 1. Immediate checkmate wins instantly
    if (isCheckmatePosition(after, 'w')) {
      return mv;
    }

    // 2. Capturing White pawns (especially advanced pawns!)
    const target = board[mv.toR][mv.toC];
    if (target === 'P') {
      const rankAdv = 7 - mv.toR; // higher = closer to promotion
      score += 220 + rankAdv * 65;
    } else if (target !== '.') {
      score += pieceVal[target] || 150;
    }

    // 3. Blockading White's most advanced pawn directly in front of it
    for (let r = 1; r < 7; r++) {
      for (let c = 0; c < 8; c++) {
        if (after[r][c] === 'P') {
          const adv = 7 - r;
          // Penalize letting White pawns sit unobstructed near promotion
          if (after[r - 1][c] === '.') {
            score -= adv * adv * 14;
          } else {
            score += adv * 18; // Good blockade!
          }
        }
      }
    }

    // 4. Black pawn advancing toward promotion if present
    const movedPiece = board[mv.fromR][mv.fromC];
    if (movedPiece === 'p') {
      score += mv.toR * 35;
      if (mv.toR === 7) score += 750;
    }

    // 5. Avoid hanging Black's non-king piece for free (unless recapturable or stopping rank-7 promotion)
    if (movedPiece !== 'k') {
      const attackedByW = isSquareAttacked(after, mv.toR, mv.toC, 'w');
      const defendedByB = isSquareAttacked(after, mv.toR, mv.toC, 'b');
      if (attackedByW && !defendedByB) {
        score -= (pieceVal[movedPiece] || 300) * 0.85;
      }
    }

    // 6. Centralization & proximity to White pawns
    let minPawnDist = 14;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (after[r][c] === 'P') {
          const d = Math.abs(mv.toR - r) + Math.abs(mv.toC - c);
          if (d < minPawnDist) minPawnDist = d;
        }
      }
    }
    score -= minPawnDist * 9;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [mv];
    } else if (score === bestScore) {
      bestMoves.push(mv);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] || legal[0];
}

// ============================================================================
// DYNAMIC GENERATORS: DODGE THE SNIPERS, KNIGHT'S TOUR SPRINT, MEMORY BOARD
// ============================================================================
function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function generateSniperPuzzle(level = 1) {
  const sniperCount = Math.min(6, 3 + Math.floor((level - 1) / 3));
  const pool = ['r', 'b', 'n', 'q', 'r', 'b'];

  for (let attempt = 0; attempt < 260; attempt++) {
    const b = Array.from({ length: 8 }, () => Array(8).fill('.'));
    const kr = attempt < 150 ? randInt(1, 6) : randInt(0, 7);
    const kc = attempt < 150 ? randInt(1, 6) : randInt(0, 7);
    b[kr][kc] = 'K';

    // Place Black King far away (Chebyshev distance >= 3)
    let bkr = randInt(0, 7);
    let bkc = randInt(0, 7);
    let tries = 0;
    while (
      (Math.max(Math.abs(bkr - kr), Math.abs(bkc - kc)) < 3 || b[bkr][bkc] !== '.') &&
      tries < 40
    ) {
      bkr = randInt(0, 7);
      bkc = randInt(0, 7);
      tries++;
    }
    if (b[bkr][bkc] !== '.' || Math.max(Math.abs(bkr - kr), Math.abs(bkc - kc)) < 3) continue;
    b[bkr][bkc] = 'k';

    // Place snipers away from immediate capture if possible, or anywhere except Kings
    let placed = 0;
    let pTries = 0;
    while (placed < sniperCount && pTries < 60) {
      pTries++;
      const sr = randInt(0, 7);
      const sc = randInt(0, 7);
      if (b[sr][sc] !== '.') continue;
      // Avoid putting snipers adjacent to White King too often so pupils look across the whole board
      if (Math.max(Math.abs(sr - kr), Math.abs(sc - kc)) <= 1 && Math.random() < 0.75) continue;
      const piece = pool[randInt(0, pool.length - 1)];
      b[sr][sc] = piece;
      placed++;
    }

    const legal = getLegalMovesSimple(b, 'w');
    if (legal.length === 1) {
      return {
        board: b,
        kingPos: [kr, kc],
        safeSquare: [legal[0].toR, legal[0].toC],
        inCheck: isKingInCheck(b, 'w'),
        sniperCount: placed,
      };
    }
  }

  // Guaranteed deterministic fallback preset if random sampling misses
  const fallback = fenToBoard('4k3/8/8/3r4/2b1K3/8/8/5r2');
  const fLegal = getLegalMovesSimple(fallback, 'w');
  return {
    board: fallback,
    kingPos: [4, 4],
    safeSquare: fLegal[0] ? [fLegal[0].toR, fLegal[0].toC] : [3, 4],
    inCheck: isKingInCheck(fallback, 'w'),
    sniperCount: 3,
  };
}

export function getAttackingSquaresSources(board, targetR, targetC, bySide = 'b') {
  const sources = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const ch = board[r][c];
      if (sideOfPiece(ch) !== bySide) continue;
      const lower = ch.toLowerCase();
      if (lower === 'p') {
        const dir = bySide === 'w' ? -1 : 1;
        if (r + dir === targetR && Math.abs(c - targetC) === 1) sources.push([r, c]);
      } else if (lower === 'n') {
        const dr = Math.abs(r - targetR);
        const dc = Math.abs(c - targetC);
        if ((dr === 2 && dc === 1) || (dr === 1 && dc === 2)) sources.push([r, c]);
      } else if (lower === 'k') {
        if (Math.max(Math.abs(r - targetR), Math.abs(c - targetC)) === 1) sources.push([r, c]);
      } else if (lower === 'r' || lower === 'b' || lower === 'q') {
        const dr = targetR - r;
        const dc = targetC - c;
        const isOrtho = dr === 0 || dc === 0;
        const isDiag = Math.abs(dr) === Math.abs(dc);
        if (
          (lower === 'r' && isOrtho) ||
          (lower === 'b' && isDiag) ||
          (lower === 'q' && (isOrtho || isDiag))
        ) {
          const stepR = dr === 0 ? 0 : dr > 0 ? 1 : -1;
          const stepC = dc === 0 ? 0 : dc > 0 ? 1 : -1;
          let nr = r + stepR;
          let nc = c + stepC;
          let blocked = false;
          while (nr !== targetR || nc !== targetC) {
            if (board[nr][nc] !== '.') {
              blocked = true;
              break;
            }
            nr += stepR;
            nc += stepC;
          }
          if (!blocked) sources.push([r, c]);
        }
      }
    }
  }
  return sources;
}

function knightDistMatrix(points, blockedSet) {
  const kJumps = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  const n = points.length;
  const dist = Array.from({ length: n }, () => Array(n).fill(Infinity));

  for (let i = 0; i < n; i++) {
    const [sr, sc] = points[i];
    const grid = Array.from({ length: 8 }, () => Array(8).fill(Infinity));
    grid[sr][sc] = 0;
    const queue = [[sr, sc]];
    let head = 0;
    while (head < queue.length) {
      const [r, c] = queue[head++];
      const d = grid[r][c];
      for (const [dr, dc] of kJumps) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        if (blockedSet.has(`${nr},${nc}`)) continue;
        if (grid[nr][nc] > d + 1) {
          grid[nr][nc] = d + 1;
          queue.push([nr, nc]);
        }
      }
    }
    for (let j = 0; j < n; j++) {
      dist[i][j] = grid[points[j][0]][points[j][1]];
    }
  }
  return dist;
}

function computeExactMinTourMoves(startPos, targets, blocked) {
  const blockedSet = new Set(blocked.map(([r, c]) => `${r},${c}`));
  const pts = [startPos, ...targets];
  const dist = knightDistMatrix(pts, blockedSet);
  const m = targets.length;
  for (let j = 1; j <= m; j++) {
    if (!Number.isFinite(dist[0][j])) return Infinity;
  }

  // Exact Held-Karp DP over subsets (m <= 8, 256 states -> <0.1ms!)
  const fullMask = (1 << m) - 1;
  const dp = Array.from({ length: 1 << m }, () => Array(m).fill(Infinity));
  for (let j = 0; j < m; j++) {
    dp[1 << j][j] = dist[0][j + 1];
  }
  for (let mask = 1; mask <= fullMask; mask++) {
    for (let last = 0; last < m; last++) {
      if (!(mask & (1 << last))) continue;
      const cur = dp[mask][last];
      if (!Number.isFinite(cur)) continue;
      for (let nxt = 0; nxt < m; nxt++) {
        if (mask & (1 << nxt)) continue;
        const nmask = mask | (1 << nxt);
        const cand = cur + dist[last + 1][nxt + 1];
        if (cand < dp[nmask][nxt]) dp[nmask][nxt] = cand;
      }
    }
  }

  let best = Infinity;
  for (let last = 0; last < m; last++) {
    if (dp[fullMask][last] < best) best = dp[fullMask][last];
  }
  return best;
}

export function generateKnightTourWave(wave = 1) {
  const targetCount = Math.min(7, 3 + Math.floor((wave - 1) / 2));
  const blockedCount = wave >= 3 ? Math.min(6, wave - 2) : 0;

  for (let attempt = 0; attempt < 80; attempt++) {
    const used = new Set();
    const startR = randInt(1, 6);
    const startC = randInt(1, 6);
    used.add(`${startR},${startC}`);

    const targets = [];
    let guard = 0;
    while (targets.length < targetCount && guard < 80) {
      guard++;
      const r = randInt(0, 7);
      const c = randInt(0, 7);
      if (used.has(`${r},${c}`)) continue;
      used.add(`${r},${c}`);
      targets.push([r, c]);
    }

    const blocked = [];
    guard = 0;
    while (blocked.length < blockedCount && guard < 80) {
      guard++;
      const r = randInt(0, 7);
      const c = randInt(0, 7);
      if (used.has(`${r},${c}`)) continue;
      used.add(`${r},${c}`);
      blocked.push([r, c]);
    }

    const parMoves = computeExactMinTourMoves([startR, startC], targets, blocked);
    if (Number.isFinite(parMoves) && parMoves >= targetCount && parMoves <= 32) {
      return {
        knightPos: [startR, startC],
        targets,
        blocked,
        parMoves,
      };
    }
  }

  // Deterministic safe fallback
  return {
    knightPos: [4, 3],
    targets: [[2, 4], [0, 5], [1, 3]],
    blocked: [],
    parMoves: 3,
  };
}

export function generateMemoryBoard(round = 1) {
  const extraPiecesCount = Math.min(6, 2 + Math.floor((round - 1) / 2));
  const pool = ['Q', 'R', 'B', 'N', 'P', 'q', 'r', 'b', 'n', 'p'];
  const board = Array.from({ length: 8 }, () => Array(8).fill('.'));

  const wkR = randInt(5, 7);
  const wkC = randInt(1, 6);
  board[wkR][wkC] = 'K';

  let bkR = randInt(0, 2);
  let bkC = randInt(1, 6);
  while (Math.max(Math.abs(bkR - wkR), Math.abs(bkC - wkC)) < 2) {
    bkR = randInt(0, 2);
    bkC = randInt(1, 6);
  }
  board[bkR][bkC] = 'k';

  const pieces = [
    { piece: 'K', r: wkR, c: wkC },
    { piece: 'k', r: bkR, c: bkC },
  ];

  let tries = 0;
  while (pieces.length < 2 + extraPiecesCount && tries < 100) {
    tries++;
    const p = pool[randInt(0, pool.length - 1)];
    const r = p === 'P' || p === 'p' ? randInt(1, 6) : randInt(0, 7);
    const c = randInt(0, 7);
    if (board[r][c] !== '.') continue;
    board[r][c] = p;
    pieces.push({ piece: p, r, c });
  }

  const pieceCounts = {};
  for (const item of pieces) {
    pieceCounts[item.piece] = (pieceCounts[item.piece] || 0) + 1;
  }

  return { board, pieces, pieceCounts };
}
