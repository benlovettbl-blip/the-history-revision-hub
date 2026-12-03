import {
  STORM_TIER1_MATES,
  STORM_TIER2_TACTICS,
  BLUNDER_PUZZLES,
  MATE_IN_2_PUZZLES,
  ALL_STORM_PUZZLES,
  SOLO_CHESS_LEVELS,
  PAWN_BREAKOUT_LEVELS,
  fenToBoard,
  findKing,
  isKingInCheck,
  applySimpleMove,
  getLegalMovesSimple,
  isCheckmatePosition,
  sideOfPiece,
  solveSoloChess,
  pickBreakoutBotMove,
  generateSniperPuzzle,
  generateKnightTourWave,
  generateMemoryBoard,
} from '../src/chess_puzzle_bank.js';

const errors = [];

function countKings(board) {
  let wk = 0;
  let bk = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === 'K') wk++;
      if (board[r][c] === 'k') bk++;
    }
  }
  return { wk, bk };
}

function check1MoveDeck(deck, label) {
  for (const p of deck) {
    const opp = p.side === 'w' ? 'b' : 'w';
    const { wk, bk } = countKings(p.board);
    if (wk !== 1 || bk !== 1) {
      errors.push(`[${label}] ${p.id}: Expected 1 K and 1 k, got K=${wk}, k=${bk}`);
      continue;
    }
    if (isKingInCheck(p.board, opp)) {
      errors.push(`[${label}] ${p.id}: Opponent king is ALREADY in check before ${p.side} moves!`);
      continue;
    }
    const piece = p.board[p.from[0]][p.from[1]];
    if (sideOfPiece(piece) !== p.side) {
      errors.push(`[${label}] ${p.id}: from square has "${piece}", expected side "${p.side}"`);
      continue;
    }
    const legal = getLegalMovesSimple(p.board, p.side);
    for (const [tr, tc] of p.to) {
      const ok = legal.some((m) => m.fromR === p.from[0] && m.fromC === p.from[1] && m.toR === tr && m.toC === tc);
      if (!ok) {
        errors.push(`[${label}] ${p.id}: Target [${tr},${tc}] is NOT a legal move from [${p.from[0]},${p.from[1]}]`);
      } else if (p.isMate) {
        const after = applySimpleMove(p.board, p.from[0], p.from[1], tr, tc);
        if (!isCheckmatePosition(after, opp)) {
          errors.push(`[${label}] ${p.id}: Marked isMate=true but move to [${tr},${tc}] is NOT checkmate!`);
        }
      }
    }
  }
}

console.log('1) Verifying Tier 1 Mates (25)...');
if (STORM_TIER1_MATES.length !== 25) errors.push(`Expected 25 Tier 1 mates, got ${STORM_TIER1_MATES.length}`);
check1MoveDeck(STORM_TIER1_MATES, 'Tier1');

console.log('2) Verifying Tier 2 Tactics (25)...');
if (STORM_TIER2_TACTICS.length !== 25) errors.push(`Expected 25 Tier 2 tactics, got ${STORM_TIER2_TACTICS.length}`);
check1MoveDeck(STORM_TIER2_TACTICS, 'Tier2');

console.log('3) Verifying Tier 3 Blunders (20)...');
if (BLUNDER_PUZZLES.length !== 20) errors.push(`Expected 20 Blunder puzzles, got ${BLUNDER_PUZZLES.length}`);
check1MoveDeck(BLUNDER_PUZZLES, 'Blunder');

console.log('4) Verifying Tier 4 Forced Mate-in-2s (20)...');
if (MATE_IN_2_PUZZLES.length !== 20) errors.push(`Expected 20 Mate-in-2 puzzles, got ${MATE_IN_2_PUZZLES.length}`);
for (const p of MATE_IN_2_PUZZLES) {
  const opp = p.side === 'w' ? 'b' : 'w';
  const { wk, bk } = countKings(p.board);
  if (wk !== 1 || bk !== 1) {
    errors.push(`[Mate2] ${p.id}: Expected 1 K and 1 k, got K=${wk}, k=${bk}`);
    continue;
  }
  if (isKingInCheck(p.board, opp)) {
    errors.push(`[Mate2] ${p.id}: Opponent king is already in check before Move 1`);
    continue;
  }
  const legal1 = getLegalMovesSimple(p.board, p.side);
  const [tr, tc] = p.to[0];
  const m1 = legal1.find((m) => m.fromR === p.from[0] && m.fromC === p.from[1] && m.toR === tr && m.toC === tc);
  if (!m1) {
    errors.push(`[Mate2] ${p.id}: Move 1 [${p.from}]->[${tr},${tc}] is ILLEGAL`);
    continue;
  }
  const after1 = applySimpleMove(p.board, m1.fromR, m1.fromC, m1.toR, m1.toC);
  if (isCheckmatePosition(after1, opp)) {
    errors.push(`[Mate2] ${p.id}: Move 1 already delivers Mate in 1!`);
    continue;
  }
  const oppReplies = getLegalMovesSimple(after1, opp);
  if (oppReplies.length === 0) {
    errors.push(`[Mate2] ${p.id}: Move 1 causes stalemate!`);
    continue;
  }
  for (const rep of oppReplies) {
    const afterOpp = applySimpleMove(after1, rep.fromR, rep.fromC, rep.toR, rep.toC);
    const legal2 = getLegalMovesSimple(afterOpp, p.side);
    const hasMate2 = legal2.some((m2) => {
      const after2 = applySimpleMove(afterOpp, m2.fromR, m2.fromC, m2.toR, m2.toC);
      return isCheckmatePosition(after2, opp);
    });
    if (!hasMate2) {
      errors.push(
        `[Mate2] ${p.id}: After opp reply [${rep.fromR},${rep.fromC}]->[${rep.toR},${rep.toC}], NO Mate in 1 exists!`,
      );
      break;
    }
  }
}

// Check duplicate IDs / FENs in ALL_STORM_PUZZLES
const seenIds = new Set();
const seenFens = new Set();
for (const p of ALL_STORM_PUZZLES) {
  if (seenIds.has(p.id)) errors.push(`Duplicate puzzle ID: ${p.id}`);
  seenIds.add(p.id);
  const fenKey = `${p.side}:${p.fen}`;
  if (seenFens.has(fenKey)) errors.push(`Duplicate FEN ${fenKey} on ${p.id}`);
  seenFens.add(fenKey);
}

console.log('5) Verifying 20 Solo Chess levels...');
if (SOLO_CHESS_LEVELS.length !== 20) errors.push(`Expected 20 Solo Chess levels, got ${SOLO_CHESS_LEVELS.length}`);
for (const lvl of SOLO_CHESS_LEVELS) {
  const sol = solveSoloChess(lvl.pieces);
  if (!sol || sol.length !== lvl.pieces.length - 1) {
    errors.push(`[SoloChess] ${lvl.id} (${lvl.title}): UNSOLVABLE!`);
  }
}

console.log('6) Verifying 15 Pawn Breakout levels...');
if (PAWN_BREAKOUT_LEVELS.length !== 15) errors.push(`Expected 15 Pawn Breakout levels, got ${PAWN_BREAKOUT_LEVELS.length}`);
for (const pb of PAWN_BREAKOUT_LEVELS) {
  const board = fenToBoard(pb.fen);
  const { wk, bk } = countKings(board);
  if (wk !== 1 || bk !== 1) errors.push(`[PawnBreakout] ${pb.id}: invalid king count`);
  let wp = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (board[r][c] === 'P') wp++;
  if (wp < 1) errors.push(`[PawnBreakout] ${pb.id}: no white pawns!`);
  if (isKingInCheck(board, 'b')) errors.push(`[PawnBreakout] ${pb.id}: Black king starts in check!`);
  const wLegal = getLegalMovesSimple(board, 'w');
  if (wLegal.length === 0) errors.push(`[PawnBreakout] ${pb.id}: White has 0 legal moves!`);
  const afterW = applySimpleMove(board, wLegal[0].fromR, wLegal[0].fromC, wLegal[0].toR, wLegal[0].toC);
  const botReply = pickBreakoutBotMove(afterW);
  if (!botReply && !isCheckmatePosition(afterW, 'b')) {
    // stalemate on 1st move is fine if player chose a bad move, just ensure bot doesn't throw
  }
}

console.log('7) Stress-testing dynamic generators (50 Sniper + 30 Knight + 30 Memory)...');
for (let i = 1; i <= 50; i++) {
  const s = generateSniperPuzzle(i);
  const legal = getLegalMovesSimple(s.board, 'w');
  if (legal.length !== 1) {
    errors.push(`[DodgeSniper] Run ${i}: expected 1 legal move, got ${legal.length}`);
  }
}
for (let w = 1; w <= 30; w++) {
  const kt = generateKnightTourWave(w);
  if (!Number.isFinite(kt.parMoves) || kt.parMoves <= 0) {
    errors.push(`[KnightSprint] Wave ${w}: invalid parMoves ${kt.parMoves}`);
  }
}
for (let r = 1; r <= 30; r++) {
  const mb = generateMemoryBoard(r);
  const wk = findKing(mb.board, 'w');
  const bk = findKing(mb.board, 'b');
  if (!wk || !bk) errors.push(`[MemoryBoard] Round ${r}: missing kings`);
  if (Math.max(Math.abs(wk[0] - bk[0]), Math.abs(wk[1] - bk[1])) <= 1) {
    errors.push(`[MemoryBoard] Round ${r}: kings adjacent!`);
  }
}

if (errors.length > 0) {
  console.error(`\n❌ FAILED WITH ${errors.length} ERROR(S):`);
  for (const e of errors) console.error(' -', e);
  process.exit(1);
} else {
  console.log(`\n✅ ALL CHECKS PASSED! (${ALL_STORM_PUZZLES.length} Storm/Blunder/Mate-in-2 puzzles, ${SOLO_CHESS_LEVELS.length} Solo Chess levels, ${PAWN_BREAKOUT_LEVELS.length} Pawn Breakout levels, 110 generator runs)`);
}
