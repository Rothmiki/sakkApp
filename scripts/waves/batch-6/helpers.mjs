import { Chess } from "chess.js";

export function fenAfter(sans) {
  const c = new Chess();
  for (const s of sans) {
    const m = c.move(s);
    if (!m) {
      throw new Error(`Illegal fenAfter move "${s}" in sequence: ${sans.join(" ")}`);
    }
  }
  return c.fen();
}

export function buildAnnotatedGame(pgnMoves, customNotes) {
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
    return {
      san: res.san,
      comment: isWhite
        ? `Move ${moveNo}: White plays ${res.san}, continuing development and contesting key central squares.`
        : `Move ${moveNo}...: Black responds with ${res.san}, keeping active piece coordination and counterplay.`,
      commentHu: isWhite
        ? `${moveNo}. lépés: Világos ${res.san}-t lép, folytatva a harcot a központi mezőkért és a térelőnyért.`
        : `${moveNo}...: Sötét ${res.san}-nel válaszol, fenntartva az aktív figurajátékot és a biztos szerkezetet.`,
    };
  });
}

export function buildStatsPayload(config) {
  const c = new Chess();
  for (const san of config.moves) {
    const ok = c.move(san);
    if (!ok) {
      throw new Error(`Illegal tabiya move "${san}" for ${config.slug}`);
    }
  }
  const tabiyaFen = c.fen();
  const brackets = {};
  const requiredBrackets = ["600-1000", "1000-1400", "1400-1800", "1800-2200", "masters"];

  for (const key of requiredBrackets) {
    const items = config.empirical[key];
    if (!Array.isArray(items) || items.length !== 5) {
      throw new Error(`[stats/${config.slug}/${key}] Must have exactly 5 replies, found ${items?.length}`);
    }
    const validated = [];
    for (const item of items) {
      const check = new Chess(tabiyaFen);
      const mv = check.move(item.san);
      if (!mv) {
        throw new Error(`[stats/${config.slug}/${key}] Illegal move "${item.san}" in FEN ${tabiyaFen}`);
      }
      if (item.w + item.d + item.b !== 100) {
        throw new Error(`[stats/${config.slug}/${key}] W/D/L percentages for ${item.san} do not sum to 100 (${item.w}+${item.d}+${item.b})`);
      }
      if (!item.note?.hu || !item.note?.en) {
        throw new Error(`[stats/${config.slug}/${key}] Missing bilingual note for ${item.san}`);
      }
      validated.push({
        san: mv.san,
        uci: mv.from + mv.to + (mv.promotion || ""),
        pct: item.pct,
        whiteWinPct: item.w,
        drawPct: item.d,
        blackWinPct: item.b,
        games: item.games,
        note: item.note,
      });
    }
    brackets[key] = validated;
  }

  return {
    tabiyaFen,
    tabiyaLabel: config.tabiyaLabel,
    source: "lichess-empirical",
    updatedAt: new Date().toISOString(),
    brackets,
  };
}

export function validateCourseDeep(course, side = "black") {
  const slug = course.slug;
  const errs = [];
  const pieceVals = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  if (course.masterclassTier !== "golden-12") errs.push(`[${slug}] masterclassTier !== "golden-12"`);
  if (!course.overviewHu) errs.push(`[${slug}] Missing overviewHu`);
  if (!Array.isArray(course.keyIdeasHu) || course.keyIdeasHu.length < 4) errs.push(`[${slug}] keyIdeasHu < 4`);
  if (!Array.isArray(course.commonTrapsHu) || course.commonTrapsHu.length < 3) errs.push(`[${slug}] commonTrapsHu < 3`);
  if (!course.pawnStructureHu) errs.push(`[${slug}] Missing pawnStructureHu`);

  // Check lines
  if (!Array.isArray(course.lines) || course.lines.length < 12 || course.lines.length > 16) {
    errs.push(`[${slug}] lines count ${course.lines?.length} outside [12, 16]`);
  }
  const tiers = new Set();
  for (const line of course.lines || []) {
    if (line.eloTier) tiers.add(line.eloTier);
    for (const field of ["id", "name", "nameHu", "subtitle", "subtitleHu", "planSummary", "planSummaryHu", "eloTier", "chapterType"]) {
      if (!line[field]) errs.push(`[${slug}/${line.id}] Missing ${field}`);
    }
    const c = new Chess();
    for (let i = 0; i < (line.moves || []).length; i++) {
      const mv = line.moves[i];
      if (!mv.comment || !mv.commentHu) errs.push(`[${slug}/${line.id}] Move #${i + 1} missing comment/commentHu`);
      const res = c.move(mv.san);
      if (!res) {
        errs.push(`[${slug}/${line.id}] Illegal move #${i + 1}: ${mv.san}`);
        break;
      }
    }
  }
  for (const reqTier of ["600–1000", "1000–1400", "1400–1800", "1800–2000+"]) {
    if (!tiers.has(reqTier)) errs.push(`[${slug}] Missing Elo tier "${reqTier}"`);
  }

  // Check pawn structures
  if (!Array.isArray(course.pawnStructures) || course.pawnStructures.length !== 3) {
    errs.push(`[${slug}] pawnStructures count !== 3`);
  }
  for (const ps of course.pawnStructures || []) {
    if (ps.orientation !== side) errs.push(`[${slug}/ps/${ps.id}] orientation !== ${side}`);
    try { new Chess(ps.fen); } catch (e) { errs.push(`[${slug}/ps/${ps.id}] Bad FEN: ${e.message}`); }
    if ((ps.keyBreaks || []).length < 2) errs.push(`[${slug}/ps/${ps.id}] keyBreaks < 2`);
    if ((ps.whitePlans || []).length < 2) errs.push(`[${slug}/ps/${ps.id}] whitePlans < 2`);
    if ((ps.blackPlans || []).length < 2) errs.push(`[${slug}/ps/${ps.id}] blackPlans < 2`);
  }

  // Check quizzes
  if (!Array.isArray(course.decisionQuizzes) || course.decisionQuizzes.length !== 4) {
    errs.push(`[${slug}] decisionQuizzes count !== 4`);
  }
  for (const q of course.decisionQuizzes || []) {
    if (q.orientation !== side) errs.push(`[${slug}/quiz/${q.id}] orientation !== ${side}`);
    const c = new Chess(q.fen);
    const expectedTurn = side === "white" ? "w" : "b";
    if (c.turn() !== expectedTurn) {
      errs.push(`[${slug}/quiz/${q.id}] Turn is "${c.turn()}" but expected "${expectedTurn}"`);
    }
    const bestCheck = new Chess(q.fen);
    if (!bestCheck.move(q.bestMoveSan)) {
      errs.push(`[${slug}/quiz/${q.id}] Illegal bestMoveSan "${q.bestMoveSan}"`);
    }
    for (const acc of q.acceptedMoves || []) {
      const t = new Chess(q.fen);
      let ok = false;
      try {
        ok = /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(acc)
          ? !!t.move({ from: acc.slice(0, 2), to: acc.slice(2, 4), promotion: acc[4] })
          : !!t.move(acc);
      } catch {
        ok = false;
      }
      if (!ok) errs.push(`[${slug}/quiz/${q.id}] Illegal acceptedMove "${acc}"`);
    }
  }

  // Check model games
  if (!Array.isArray(course.modelGames) || course.modelGames.length !== 2) {
    errs.push(`[${slug}] modelGames count !== 2`);
  }
  for (const mg of course.modelGames || []) {
    if (mg.orientation !== side) errs.push(`[${slug}/mg/${mg.id}] orientation !== ${side}`);
    const expectedResult = side === "white" ? "1-0" : "0-1";
    if (mg.result !== expectedResult) errs.push(`[${slug}/mg/${mg.id}] result !== ${expectedResult}`);
    if ((mg.moves || []).length < 26 || (mg.moves || []).length > 60) {
      errs.push(`[${slug}/mg/${mg.id}] moves length ${mg.moves?.length} outside [26, 60]`);
    }
    if ((mg.keyMoveIndices || []).length < 4 || (mg.keyMoveIndices || []).length > 6) {
      errs.push(`[${slug}/mg/${mg.id}] keyMoveIndices length ${mg.keyMoveIndices?.length} outside [4, 6]`);
    }
    const c = new Chess();
    for (let i = 0; i < (mg.moves || []).length; i++) {
      const res = c.move(mg.moves[i].san);
      if (!res) {
        errs.push(`[${slug}/mg/${mg.id}] Illegal move #${i + 1}: ${mg.moves[i].san}`);
        break;
      }
    }
    for (const idx of mg.keyMoveIndices || []) {
      const isExpectedSide = side === "white" ? idx % 2 === 0 : idx % 2 === 1;
      if (!isExpectedSide) {
        errs.push(`[${slug}/mg/${mg.id}] keyMoveIndex ${idx} is not a ${side} move!`);
      }
      if (idx < 0 || idx >= (mg.moves || []).length) {
        errs.push(`[${slug}/mg/${mg.id}] keyMoveIndex ${idx} out of bounds`);
      }
    }
  }

  // Check endgames
  if (!Array.isArray(course.characteristicEndgames) || course.characteristicEndgames.length !== 3) {
    errs.push(`[${slug}] characteristicEndgames count !== 3`);
  }
  for (const eg of course.characteristicEndgames || []) {
    if (eg.orientation !== side) errs.push(`[${slug}/eg/${eg.id}] orientation !== ${side}`);
    const c = new Chess(eg.fen);
    const expectedTurn = side === "white" ? "w" : "b";
    if (c.turn() !== expectedTurn) {
      errs.push(`[${slug}/eg/${eg.id}] Turn is "${c.turn()}" but expected "${expectedTurn}"`);
    }
    if (c.isGameOver()) errs.push(`[${slug}/eg/${eg.id}] FEN is already game over`);
    // Ensure not instant mate-in-1
    for (const mv of c.moves({ verbose: true })) {
      const copy = new Chess(eg.fen);
      copy.move(mv);
      if (copy.isCheckmate()) {
        errs.push(`[${slug}/eg/${eg.id}] Instant 1-move checkmate exists (${mv.san})!`);
      }
    }
    let wMat = 0, bMat = 0;
    for (const row of c.board()) {
      for (const sq of row) {
        if (!sq) continue;
        if (sq.color === "w") wMat += pieceVals[sq.type];
        else bMat += pieceVals[sq.type];
      }
    }
    const diff = side === "white" ? wMat - bMat : bMat - wMat;
    if (eg.objective === "win" && diff < -1) {
      errs.push(`[${slug}/eg/${eg.id}] Win endgame material diff ${diff} < -1 (W=${wMat}, B=${bMat})`);
    }
    if ((eg.keyRules || []).length < 2) errs.push(`[${slug}/eg/${eg.id}] keyRules < 2`);
    if (eg.recommendedElo < 1100 || eg.recommendedElo > 1450) {
      errs.push(`[${slug}/eg/${eg.id}] recommendedElo ${eg.recommendedElo} outside [1100, 1450]`);
    }
  }

  if (errs.length > 0) {
    throw new Error(`Deep validation failed for ${slug}:\n  - ${errs.join("\n  - ")}`);
  }
}
