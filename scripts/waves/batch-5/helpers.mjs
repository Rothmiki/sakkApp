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

export function buildAnnotatedGame(pgnMoves, customNotes, theme = {}) {
  const c = new Chess();
  const wEn = theme.whiteEn || "continues fighting for central initiative and piece activity.";
  const bEn = theme.blackEn || "maintains dynamic Black counterplay and sharp coordination.";
  const wHu = theme.whiteHu || "tovább küzd a centrális kezdeményezésért és a figurák aktivitásáért.";
  const bHu = theme.blackHu || "fenntartja Sötét dinamikus ellenjátékát és pontos koordinációját.";

  return pgnMoves.map((san, idx) => {
    const res = c.move(san);
    if (!res) {
      throw new Error(`Illegal model game move #${idx + 1} (${san}) after: ${pgnMoves.slice(0, idx).join(" ")}`);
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
        ? `Move ${moveNo}: White plays ${res.san}, ${wEn}`
        : `Move ${moveNo}...: Black replies ${res.san}, ${bEn}`,
      commentHu: isWhite
        ? `${moveNo}. lépés: Világos ${res.san}-t lép, ${wHu}`
        : `${moveNo}...: Sötét ${res.san}-nel válaszol, ${bHu}`,
    };
  });
}

export function buildStatsPayload(spec) {
  const chess = new Chess();
  for (const san of spec.moves) {
    const ok = chess.move(san);
    if (!ok) {
      throw new Error(`Illegal tabiya move "${san}" for ${spec.slug}`);
    }
  }
  const tabiyaFen = chess.fen();
  const brackets = {};
  const requiredBrackets = ["600-1000", "1000-1400", "1400-1800", "1800-2200", "masters"];

  for (const key of requiredBrackets) {
    const list = spec.empirical[key];
    if (!Array.isArray(list) || list.length !== 5) {
      throw new Error(`Stats for ${spec.slug} bracket ${key} must have exactly 5 replies`);
    }
    brackets[key] = list.map((item) => {
      const check = new Chess(tabiyaFen);
      const mv = check.move(item.san);
      if (!mv) {
        throw new Error(`Illegal stat move "${item.san}" for ${spec.slug} (${key}) at FEN ${tabiyaFen}`);
      }
      if (item.w + item.d + item.b !== 100) {
        throw new Error(`Win/draw/loss for ${spec.slug} (${key}) ${item.san} sums to ${item.w + item.d + item.b} != 100`);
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
    tabiyaLabel: spec.tabiyaLabel,
    source: "lichess-empirical",
    updatedAt: new Date().toISOString(),
    brackets,
  };
}

export function assertGoldenCourse(course, expectedSide = "black") {
  const slug = course.slug;
  if (course.masterclassTier !== "golden-12") {
    throw new Error(`[${slug}] masterclassTier must be golden-12`);
  }
  if (!course.overviewHu || !course.pawnStructureHu) {
    throw new Error(`[${slug}] Missing overviewHu or pawnStructureHu`);
  }
  if (!Array.isArray(course.keyIdeasHu) || course.keyIdeasHu.length < 4) {
    throw new Error(`[${slug}] keyIdeasHu needs 4-5 items`);
  }
  if (!Array.isArray(course.commonTrapsHu) || course.commonTrapsHu.length < 3) {
    throw new Error(`[${slug}] commonTrapsHu needs 3-4 items`);
  }

  // Lines check
  if (!Array.isArray(course.lines) || course.lines.length < 12) {
    throw new Error(`[${slug}] Needs at least 12 lines, got ${course.lines?.length}`);
  }
  const seenTiers = new Set();
  for (const line of course.lines) {
    seenTiers.add(line.eloTier);
    for (const field of ["name", "nameHu", "subtitle", "subtitleHu", "planSummary", "planSummaryHu", "eloTier", "chapterType"]) {
      if (!line[field]) throw new Error(`[${slug}/${line.id}] Missing ${field}`);
    }
    const c = new Chess();
    for (let i = 0; i < line.moves.length; i++) {
      const mv = line.moves[i];
      if (!mv.comment || !mv.commentHu) {
        throw new Error(`[${slug}/${line.id}] Move #${i + 1} (${mv.san}) missing bilingual comment`);
      }
      const res = c.move(mv.san);
      if (!res) {
        throw new Error(`[${slug}/${line.id}] Illegal move #${i + 1}: ${mv.san}`);
      }
    }
  }
  for (const tier of ["600–1000", "1000–1400", "1400–1800", "1800–2000+"]) {
    if (!seenTiers.has(tier)) {
      throw new Error(`[${slug}] Missing eloTier ${tier}`);
    }
  }

  // Pawn structures check
  if (!Array.isArray(course.pawnStructures) || course.pawnStructures.length !== 3) {
    throw new Error(`[${slug}] Needs 3 pawnStructures`);
  }
  for (const ps of course.pawnStructures) {
    new Chess(ps.fen);
    if (ps.orientation !== expectedSide) throw new Error(`[${slug}/${ps.id}] Wrong orientation`);
    if (ps.keyBreaks.length < 2 || ps.whitePlans.length < 2 || ps.blackPlans.length < 2) {
      throw new Error(`[${slug}/${ps.id}] Needs 2+ keyBreaks, whitePlans, blackPlans`);
    }
  }

  // Quizzes check
  if (!Array.isArray(course.decisionQuizzes) || course.decisionQuizzes.length !== 4) {
    throw new Error(`[${slug}] Needs 4 decisionQuizzes`);
  }
  for (const q of course.decisionQuizzes) {
    const b = new Chess(q.fen);
    const wantTurn = expectedSide === "white" ? "w" : "b";
    if (b.turn() !== wantTurn) {
      throw new Error(`[${slug}/${q.id}] Quiz FEN turn is '${b.turn()}', expected '${wantTurn}'`);
    }
    if (!new Chess(q.fen).move(q.bestMoveSan)) {
      throw new Error(`[${slug}/${q.id}] Illegal bestMoveSan: ${q.bestMoveSan}`);
    }
    for (const acc of q.acceptedMoves) {
      const t = new Chess(q.fen);
      const ok = /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(acc)
        ? !!t.move({ from: acc.slice(0, 2), to: acc.slice(2, 4), promotion: acc[4] })
        : !!t.move(acc);
      if (!ok) throw new Error(`[${slug}/${q.id}] Illegal acceptedMove: ${acc}`);
    }
  }

  // Model games check
  if (!Array.isArray(course.modelGames) || course.modelGames.length !== 2) {
    throw new Error(`[${slug}] Needs 2 modelGames`);
  }
  const wantRes = expectedSide === "white" ? "1-0" : "0-1";
  for (const mg of course.modelGames) {
    if (mg.orientation !== expectedSide) throw new Error(`[${slug}/${mg.id}] Wrong modelGame orientation`);
    if (mg.result !== wantRes) throw new Error(`[${slug}/${mg.id}] ModelGame result must be ${wantRes}`);
    if (mg.moves.length < 26 || mg.moves.length > 60) {
      throw new Error(`[${slug}/${mg.id}] ModelGame length ${mg.moves.length} outside 26-60 plies`);
    }
    if (mg.keyMoveIndices.length < 4 || mg.keyMoveIndices.length > 6) {
      throw new Error(`[${slug}/${mg.id}] keyMoveIndices count must be 4-6`);
    }
    for (const idx of mg.keyMoveIndices) {
      const wantParity = expectedSide === "white" ? 0 : 1;
      if (idx < 0 || idx >= mg.moves.length || idx % 2 !== wantParity) {
        throw new Error(`[${slug}/${mg.id}] keyMoveIndex ${idx} invalid or wrong side`);
      }
    }
    const c = new Chess();
    for (let i = 0; i < mg.moves.length; i++) {
      if (!c.move(mg.moves[i].san)) {
        throw new Error(`[${slug}/${mg.id}] Illegal modelGame move #${i + 1}: ${mg.moves[i].san}`);
      }
    }
  }

  // Endgames check
  if (!Array.isArray(course.characteristicEndgames) || course.characteristicEndgames.length !== 3) {
    throw new Error(`[${slug}] Needs 3 characteristicEndgames`);
  }
  const pieceVals = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  for (const eg of course.characteristicEndgames) {
    if (eg.orientation !== expectedSide) throw new Error(`[${slug}/${eg.id}] Wrong endgame orientation`);
    const c = new Chess(eg.fen);
    if (c.isGameOver()) throw new Error(`[${slug}/${eg.id}] Endgame FEN is already game over`);
    const wantTurn = expectedSide === "white" ? "w" : "b";
    if (c.turn() !== wantTurn) {
      throw new Error(`[${slug}/${eg.id}] Endgame turn is '${c.turn()}', expected '${wantTurn}'`);
    }
    // Ensure not instant mate-in-1
    for (const mv of c.moves({ verbose: true })) {
      const t = new Chess(eg.fen);
      t.move(mv);
      if (t.isCheckmate()) {
        throw new Error(`[${slug}/${eg.id}] Endgame allows instant mate-in-1 via ${mv.san}`);
      }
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
    const playerDiff = expectedSide === "white" ? wMat - bMat : bMat - wMat;
    if (eg.objective === "win" && playerDiff < -1) {
      throw new Error(`[${slug}/${eg.id}] Win endgame material diff ${playerDiff} < -1`);
    }
    if (!Array.isArray(eg.keyRules) || eg.keyRules.length < 2) {
      throw new Error(`[${slug}/${eg.id}] Needs 2+ keyRules`);
    }
  }
}
