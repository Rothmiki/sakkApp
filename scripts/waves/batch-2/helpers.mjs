import { Chess } from "chess.js";

export function fenAfter(sans) {
  const c = new Chess();
  for (let i = 0; i < sans.length; i++) {
    const s = sans[i];
    const m = c.move(s);
    if (!m) {
      throw new Error(`Illegal fenAfter move #${i + 1} "${s}" in sequence: ${sans.join(" ")}`);
    }
  }
  return c.fen();
}

/**
 * Programmatically constructs and validates an endgame FEN via chess.js (zero hand-typed FEN typos).
 * pieces: Array<[square, color('w'|'b'), type('k'|'q'|'r'|'b'|'n'|'p')]>
 */
export function buildEndgameFen(pieces, turn = "w", fullmove = 32) {
  const c = new Chess();
  c.clear();
  for (const [sq, color, type] of pieces) {
    const ok = c.put({ type, color }, sq);
    if (!ok) throw new Error(`Invalid piece placement: ${color}${type} on ${sq}`);
  }
  const baseParts = c.fen().split(" ");
  baseParts[1] = turn;
  baseParts[2] = "-";
  baseParts[3] = "-";
  baseParts[4] = "0";
  baseParts[5] = String(fullmove);
  const fen = baseParts.join(" ");

  const verified = new Chess(fen);
  if (verified.isGameOver()) {
    throw new Error(`Endgame FEN is already game over: ${fen}`);
  }
  const instantMate = verified.moves().find((m) => m.endsWith("#"));
  if (instantMate) {
    throw new Error(`Endgame FEN allows instant mate-in-1 (${instantMate}): ${fen}`);
  }
  return verified.fen();
}

const PIECE_NAME_EN = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};

const PIECE_NAME_HU = {
  p: "gyalog",
  n: "huszár",
  b: "futó",
  r: "bástya",
  q: "vezér",
  k: "király",
};

export function buildAnnotatedGame(pgnMoves, customNotes = {}) {
  const c = new Chess();
  return pgnMoves.map((san, idx) => {
    const res = c.move(san);
    if (!res) {
      throw new Error(`Illegal model game move #${idx + 1} (ply ${idx}): "${san}" after ${pgnMoves.slice(0, idx).join(" ")}`);
    }
    const note = customNotes[idx];
    if (note) {
      const out = {
        san: res.san,
        comment: note.en,
        commentHu: note.hu,
      };
      if (note.badge) out.badge = note.badge;
      if (note.arrows) out.arrows = note.arrows;
      if (note.highlights) out.highlights = note.highlights;
      return out;
    }

    const moveNo = Math.floor(idx / 2) + 1;
    const isWhite = idx % 2 === 0;
    const sideEn = isWhite ? "White" : "Black";
    const sideHu = isWhite ? "Világos" : "Sötét";

    let en;
    let hu;
    if (res.san === "O-O" || res.san === "O-O-O") {
      const castleEn = res.san === "O-O" ? "castles kingside" : "castles queenside";
      const castleHu = res.san === "O-O" ? "röviden sáncol" : "hosszan sáncol";
      en = `Move ${moveNo}${isWhite ? "" : "..."}: ${sideEn} ${castleEn}, securing king safety and connecting the rooks.`;
      hu = `${moveNo}${isWhite ? "." : "..."} lépés: ${sideHu} ${castleHu}, biztonságba helyezi a királyt és összeköti a bástyákat.`;
    } else if (res.captured) {
      const capEn = PIECE_NAME_EN[res.captured];
      const capHu = PIECE_NAME_HU[res.captured];
      en = `Move ${moveNo}${isWhite ? "" : "..."}: ${sideEn} captures the ${capEn} with ${res.san}, clarifying the tension on ${res.to}.`;
      hu = `${moveNo}${isWhite ? "." : "..."} lépés: ${sideHu} leüti a ${capHu}t (${res.san}), tisztázva a feszültséget a ${res.to} mezőn.`;
    } else if (res.san.includes("+")) {
      en = `Move ${moveNo}${isWhite ? "" : "..."}: ${sideEn} gives check with ${res.san}, seizing the initiative.`;
      hu = `${moveNo}${isWhite ? "." : "..."} lépés: ${sideHu} sakkot ad (${res.san}), magához ragadva a kezdeményezést.`;
    } else {
      const pieceEn = PIECE_NAME_EN[res.piece];
      const pieceHu = PIECE_NAME_HU[res.piece];
      en = `Move ${moveNo}${isWhite ? "" : "..."}: ${sideEn} plays ${res.san}, improving the ${pieceEn} and fighting for key squares.`;
      hu = `${moveNo}${isWhite ? "." : "..."} lépés: ${sideHu} ${res.san}-t lép, javítva a ${pieceHu} helyzetét és harcolva a kulcsmezőkért.`;
    }

    return { san: res.san, comment: en, commentHu: hu };
  });
}

const BRACKETS = ["600-1000", "1000-1400", "1400-1800", "1800-2200", "masters"];

export function buildOpeningStats({ slug, moves, tabiyaLabel, empirical }) {
  const chess = new Chess();
  for (const san of moves) {
    const ok = chess.move(san);
    if (!ok) throw new Error(`[${slug}] Illegal tabiya move: ${san}`);
  }
  const tabiyaFen = chess.fen();
  const brackets = {};

  for (const key of BRACKETS) {
    const items = empirical[key];
    if (!Array.isArray(items) || items.length !== 5) {
      throw new Error(`[${slug}] Bracket ${key} must have exactly 5 moves`);
    }
    const seen = new Set();
    brackets[key] = items.map((item) => {
      const check = new Chess(tabiyaFen);
      const mv = check.move(item.san);
      if (!mv) {
        throw new Error(`[${slug}] Illegal stat move "${item.san}" in bracket ${key} (FEN: ${tabiyaFen})`);
      }
      if (seen.has(mv.san)) {
        throw new Error(`[${slug}] Duplicate stat move "${mv.san}" in bracket ${key}`);
      }
      seen.add(mv.san);
      if (item.w + item.d + item.b !== 100) {
        throw new Error(`[${slug}] Win/draw/loss percentages must sum to 100 for ${mv.san} in ${key}`);
      }
      return {
        san: mv.san,
        uci: mv.from + mv.to + (mv.promotion || ""),
        pct: item.pct,
        whiteWinPct: item.w,
        drawPct: item.d,
        blackWinPct: item.b,
        games: item.games,
        note: item.note,
      };
    });
  }

  return {
    tabiyaFen,
    tabiyaLabel,
    source: "lichess-empirical",
    updatedAt: new Date().toISOString(),
    brackets,
  };
}

export function validateCourseStrict(course, stats, side = "white") {
  const slug = course.slug;
  const expectedTurn = side === "white" ? "w" : "b";
  const oppTurn = side === "white" ? "b" : "w";

  if (course.masterclassTier !== "golden-12") {
    throw new Error(`[${slug}] masterclassTier must be "golden-12"`);
  }
  if (!course.overviewHu?.trim()) throw new Error(`[${slug}] Missing overviewHu`);
  if (!Array.isArray(course.keyIdeasHu) || course.keyIdeasHu.length < 4) {
    throw new Error(`[${slug}] keyIdeasHu must have 4-5 items`);
  }
  if (!Array.isArray(course.commonTrapsHu) || course.commonTrapsHu.length < 3) {
    throw new Error(`[${slug}] commonTrapsHu must have 3-4 items`);
  }
  if (!course.pawnStructureHu?.trim()) throw new Error(`[${slug}] Missing pawnStructureHu`);

  // Lines
  if (!Array.isArray(course.lines) || course.lines.length < 12 || course.lines.length > 16) {
    throw new Error(`[${slug}] Expected 12-16 lines, got ${course.lines?.length}`);
  }
  const requiredTiers = new Set(["600–1000", "1000–1400", "1400–1800", "1800–2000+"]);
  const seenTiers = new Set();
  const seenIds = new Set();
  let trapCount = 0;
  let midCount = 0;

  for (const line of course.lines) {
    if (seenIds.has(line.id)) throw new Error(`[${slug}] Duplicate line id: ${line.id}`);
    seenIds.add(line.id);
    if (!line.name || !line.nameHu || !line.subtitle || !line.subtitleHu || !line.planSummary || !line.planSummaryHu) {
      throw new Error(`[${slug}/${line.id}] Missing bilingual chapter metadata`);
    }
    if (!line.eloTier || !line.chapterType) {
      throw new Error(`[${slug}/${line.id}] Missing eloTier or chapterType`);
    }
    seenTiers.add(line.eloTier);
    if (line.chapterType === "trap") trapCount++;
    if (line.chapterType === "middlegame") midCount++;

    const c = new Chess();
    for (let i = 0; i < line.moves.length; i++) {
      const m = line.moves[i];
      if (!m.comment?.trim() || !m.commentHu?.trim()) {
        throw new Error(`[${slug}/${line.id}] Move #${i + 1} (${m.san}) missing comment/commentHu`);
      }
      const res = c.move(m.san);
      if (!res) throw new Error(`[${slug}/${line.id}] Illegal move #${i + 1}: ${m.san}`);
    }
  }

  for (const t of requiredTiers) {
    if (!seenTiers.has(t)) throw new Error(`[${slug}] Missing Elo tier "${t}" in lines`);
  }
  if (trapCount < 2) throw new Error(`[${slug}] Need at least 2 trap chapters, got ${trapCount}`);
  if (midCount < 1) throw new Error(`[${slug}] Need at least 1 middlegame chapter, got ${midCount}`);

  // Pawn structures
  if (!Array.isArray(course.pawnStructures) || course.pawnStructures.length !== 3) {
    throw new Error(`[${slug}] Need exactly 3 pawnStructures`);
  }
  for (const ps of course.pawnStructures) {
    new Chess(ps.fen);
    if (ps.orientation !== side) throw new Error(`[${slug}/${ps.id}] Wrong pawnStructure orientation`);
    if (ps.keyBreaks.length < 2 || ps.whitePlans.length < 2 || ps.blackPlans.length < 2) {
      throw new Error(`[${slug}/${ps.id}] Need 2+ keyBreaks, whitePlans, blackPlans`);
    }
  }

  // Decision quizzes
  if (!Array.isArray(course.decisionQuizzes) || course.decisionQuizzes.length !== 4) {
    throw new Error(`[${slug}] Need exactly 4 decisionQuizzes`);
  }
  for (const q of course.decisionQuizzes) {
    const board = new Chess(q.fen);
    if (q.orientation !== side) throw new Error(`[${slug}/${q.id}] Wrong quiz orientation`);
    if (board.turn() !== expectedTurn) {
      throw new Error(`[${slug}/${q.id}] Quiz FEN turn is ${board.turn()}, expected ${expectedTurn}`);
    }
    const bestBoard = new Chess(q.fen);
    const bestRes = bestBoard.move(q.bestMoveSan);
    if (!bestRes) throw new Error(`[${slug}/${q.id}] Illegal bestMoveSan: ${q.bestMoveSan}`);
    for (const acc of q.acceptedMoves) {
      const t = new Chess(q.fen);
      const ok = /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(acc)
        ? !!t.move({ from: acc.slice(0, 2), to: acc.slice(2, 4), promotion: acc[4] })
        : !!t.move(acc);
      if (!ok) throw new Error(`[${slug}/${q.id}] Illegal acceptedMove: ${acc}`);
    }
  }

  // Model games
  if (!Array.isArray(course.modelGames) || course.modelGames.length !== 2) {
    throw new Error(`[${slug}] Need exactly 2 modelGames`);
  }
  for (const mg of course.modelGames) {
    if (mg.orientation !== side) throw new Error(`[${slug}/${mg.id}] Wrong modelGame orientation`);
    if (mg.result !== (side === "white" ? "1-0" : "0-1")) {
      throw new Error(`[${slug}/${mg.id}] Model game result must favor ${side}`);
    }
    if (mg.moves.length < 26 || mg.moves.length > 72) {
      throw new Error(`[${slug}/${mg.id}] Model game must have 26-72 plies, got ${mg.moves.length}`);
    }
    if (mg.keyMoveIndices.length < 4 || mg.keyMoveIndices.length > 6) {
      throw new Error(`[${slug}/${mg.id}] Model game must have 4-6 keyMoveIndices`);
    }
    for (const idx of mg.keyMoveIndices) {
      if (idx < 0 || idx >= mg.moves.length) {
        throw new Error(`[${slug}/${mg.id}] Out-of-bounds keyMoveIndex ${idx}`);
      }
      const isPlayerMove = side === "white" ? idx % 2 === 0 : idx % 2 === 1;
      if (!isPlayerMove) {
        throw new Error(`[${slug}/${mg.id}] keyMoveIndex ${idx} (${mg.moves[idx].san}) is NOT a ${side} move!`);
      }
    }
    const c = new Chess();
    for (let i = 0; i < mg.moves.length; i++) {
      if (!c.move(mg.moves[i].san)) {
        throw new Error(`[${slug}/${mg.id}] Illegal model game move #${i + 1}: ${mg.moves[i].san}`);
      }
    }
  }

  // Characteristic endgames
  const pieceVals = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  if (!Array.isArray(course.characteristicEndgames) || course.characteristicEndgames.length !== 3) {
    throw new Error(`[${slug}] Need exactly 3 characteristicEndgames`);
  }
  for (const eg of course.characteristicEndgames) {
    if (eg.orientation !== side) throw new Error(`[${slug}/${eg.id}] Wrong endgame orientation`);
    const c = new Chess(eg.fen);
    if (c.turn() !== expectedTurn) {
      throw new Error(`[${slug}/${eg.id}] Endgame FEN turn is ${c.turn()}, expected ${expectedTurn}`);
    }
    if (c.isGameOver()) throw new Error(`[${slug}/${eg.id}] Endgame FEN is game over`);
    if (c.moves().some((m) => m.endsWith("#"))) {
      throw new Error(`[${slug}/${eg.id}] Endgame FEN has instant mate-in-1`);
    }
    let wMat = 0;
    let bMat = 0;
    for (const row of c.board()) {
      for (const sq of row) {
        if (!sq) continue;
        if (sq.color === "w") wMat += pieceVals[sq.type];
        else bMat += pieceVals[sq.type];
      }
    }
    const diff = side === "white" ? wMat - bMat : bMat - wMat;
    if (eg.objective === "win" && diff < -1) {
      throw new Error(`[${slug}/${eg.id}] Win endgame has player down material (${diff})`);
    }
    if (!eg.keyRules || eg.keyRules.length < 2) {
      throw new Error(`[${slug}/${eg.id}] Endgame needs 2+ keyRules`);
    }
    if (eg.recommendedElo < 1100 || eg.recommendedElo > 1450) {
      throw new Error(`[${slug}/${eg.id}] recommendedElo should be 1100-1450`);
    }
  }

  // Stats check
  const tabBoard = new Chess(stats.tabiyaFen);
  if (tabBoard.turn() !== oppTurn) {
    throw new Error(`[${slug}] Stats tabiyaFen turn should be opponent (${oppTurn}), got ${tabBoard.turn()}`);
  }
}
