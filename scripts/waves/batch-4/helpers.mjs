import { Chess } from "chess.js";

const SQUARE_RE = /^[a-h][1-8]$/;

export function fenAfter(sans) {
  const c = new Chess();
  for (let i = 0; i < sans.length; i++) {
    const m = c.move(sans[i]);
    if (!m) {
      throw new Error(`Illegal fenAfter move #${i + 1} "${sans[i]}" in sequence: ${sans.join(" ")}`);
    }
  }
  return c.fen();
}

export function buildAnnotatedGame(pgnMoves, customNotes) {
  const c = new Chess();
  return pgnMoves.map((san, idx) => {
    let res;
    try {
      res = c.move(san);
    } catch (err) {
      throw new Error(`Illegal model game move #${idx + 1} (${san}) after: ${pgnMoves.slice(0, idx).join(" ")} -> ${err.message}`);
    }
    if (!res) {
      throw new Error(`Illegal model game move #${idx + 1} (${san}) after: ${pgnMoves.slice(0, idx).join(" ")}`);
    }
    const note = customNotes[idx];
    if (note) {
      const obj = {
        san: res.san,
        comment: note.en,
        commentHu: note.hu,
      };
      if (note.badge) obj.badge = note.badge;
      if (note.arrows) obj.arrows = note.arrows;
      if (note.highlights) obj.highlights = note.highlights;
      return obj;
    }
    const moveNo = Math.floor(idx / 2) + 1;
    const isWhite = idx % 2 === 0;
    const capture = res.captured ? true : false;
    const castle = res.san === "O-O" || res.san === "O-O-O";
    const check = res.san.endsWith("+") || res.san.endsWith("#");

    if (castle) {
      return {
        san: res.san,
        comment: isWhite
          ? `Move ${moveNo}: White castles (${res.san}), securing the king and activating the rook.`
          : `Move ${moveNo}...: Black castles (${res.san}), bringing the king to safety and connecting the rooks.`,
        commentHu: isWhite
          ? `${moveNo}. lépés: Világos sáncol (${res.san}), biztonságba helyezi a királyt és játékba hozza a bástyát.`
          : `${moveNo}...: Sötét sáncol (${res.san}), biztonságba vonja a királyt és összeköti a bástyákat.`,
      };
    }
    if (check) {
      return {
        san: res.san,
        comment: isWhite
          ? `Move ${moveNo}: White delivers check with ${res.san}, keeping the initiative alive.`
          : `Move ${moveNo}...: Black checks with ${res.san}, seizing a vital tempo.`,
        commentHu: isWhite
          ? `${moveNo}. lépés: Világos sakkot ad (${res.san}), fenntartva a kezdeményezést.`
          : `${moveNo}...: Sötét sakkot ad (${res.san}), fontos tempót nyerve.`,
      };
    }
    if (capture) {
      return {
        san: res.san,
        comment: isWhite
          ? `Move ${moveNo}: White captures with ${res.san}, clarifying the tension.`
          : `Move ${moveNo}...: Black captures with ${res.san}, keeping the position balanced and active.`,
        commentHu: isWhite
          ? `${moveNo}. lépés: Világos üt (${res.san}), tisztázva a feszültséget az állásban.`
          : `${moveNo}...: Sötét visszaüt (${res.san}), tartva a dinamikus egyensúlyt.`,
      };
    }
    return {
      san: res.san,
      comment: isWhite
        ? `Move ${moveNo}: White plays ${res.san}, improving piece coordination and central influence.`
        : `Move ${moveNo}...: Black replies ${res.san}, developing and contesting key squares.`,
      commentHu: isWhite
        ? `${moveNo}. lépés: Világos ${res.san}-t lép, javítva a figurák együttműködését és a centrumkontrollt.`
        : `${moveNo}...: Sötét ${res.san}-nel válaszol, fejlesztve és a kulcsmezőkért küzdve.`,
    };
  });
}

function validateVisuals(item, label) {
  for (const a of item.arrows || []) {
    if (!SQUARE_RE.test(a.orig) || !SQUARE_RE.test(a.dest)) {
      throw new Error(`Invalid arrow ${JSON.stringify(a)} in ${label}`);
    }
  }
  for (const h of item.highlights || []) {
    if (!SQUARE_RE.test(h.square)) {
      throw new Error(`Invalid highlight ${JSON.stringify(h)} in ${label}`);
    }
  }
}

export function validateCourseStrict(course, expectedSide) {
  const slug = course.slug;
  if (course.masterclassTier !== "golden-12") {
    throw new Error(`[${slug}] masterclassTier must be golden-12`);
  }
  if (!course.overviewHu || course.overviewHu.length < 40) {
    throw new Error(`[${slug}] overviewHu too short`);
  }
  if (!Array.isArray(course.keyIdeasHu) || course.keyIdeasHu.length < 4) {
    throw new Error(`[${slug}] need >=4 keyIdeasHu`);
  }
  if (!Array.isArray(course.commonTrapsHu) || course.commonTrapsHu.length < 3) {
    throw new Error(`[${slug}] need >=3 commonTrapsHu`);
  }
  if (!course.pawnStructureHu) {
    throw new Error(`[${slug}] missing pawnStructureHu`);
  }

  // Lines check
  if (!Array.isArray(course.lines) || course.lines.length < 12 || course.lines.length > 16) {
    throw new Error(`[${slug}] lines count must be 12-16, got ${course.lines?.length}`);
  }
  const seenTiers = new Set();
  let trapCount = 0;
  let midCount = 0;
  const lineIds = new Set();
  for (const line of course.lines) {
    if (lineIds.has(line.id)) throw new Error(`[${slug}] Duplicate line id ${line.id}`);
    lineIds.add(line.id);
    seenTiers.add(line.eloTier);
    if (line.chapterType === "trap") trapCount++;
    if (line.chapterType === "middlegame") midCount++;
    for (const k of ["name", "nameHu", "subtitle", "subtitleHu", "planSummary", "planSummaryHu", "eloTier", "chapterType"]) {
      if (!line[k]) throw new Error(`[${slug}/${line.id}] Missing ${k}`);
    }
    const c = new Chess();
    for (let i = 0; i < line.moves.length; i++) {
      const mv = line.moves[i];
      if (!mv.comment || !mv.commentHu) {
        throw new Error(`[${slug}/${line.id}] Move #${i + 1} missing comment/commentHu`);
      }
      validateVisuals(mv, `${slug}/${line.id}#${i + 1}`);
      const res = c.move(mv.san);
      if (!res) throw new Error(`[${slug}/${line.id}] Illegal move #${i + 1}: ${mv.san}`);
      mv.san = res.san; // normalize canonical SAN
    }
  }
  for (const t of ["600–1000", "1000–1400", "1400–1800", "1800–2000+"]) {
    if (!seenTiers.has(t)) throw new Error(`[${slug}] Missing Elo tier ${t}`);
  }
  if (trapCount < 2) throw new Error(`[${slug}] Need >=2 trap chapters, got ${trapCount}`);
  if (midCount < 1) throw new Error(`[${slug}] Need >=1 middlegame chapter, got ${midCount}`);

  // Pawn structures
  if (!Array.isArray(course.pawnStructures) || course.pawnStructures.length !== 3) {
    throw new Error(`[${slug}] Need 3 pawnStructures`);
  }
  for (const ps of course.pawnStructures) {
    new Chess(ps.fen);
    if (ps.orientation !== expectedSide) throw new Error(`[${slug}/${ps.id}] orientation mismatch`);
    if (ps.keyBreaks.length < 2 || ps.whitePlans.length < 2 || ps.blackPlans.length < 2) {
      throw new Error(`[${slug}/${ps.id}] insufficient plans/breaks`);
    }
    validateVisuals(ps, `${slug}/${ps.id}`);
  }

  // Decision quizzes
  if (!Array.isArray(course.decisionQuizzes) || course.decisionQuizzes.length !== 4) {
    throw new Error(`[${slug}] Need 4 decisionQuizzes`);
  }
  for (const q of course.decisionQuizzes) {
    const c = new Chess(q.fen);
    const turnSide = c.turn() === "w" ? "white" : "black";
    if (q.orientation !== expectedSide || turnSide !== expectedSide) {
      throw new Error(`[${slug}/${q.id}] quiz side/turn mismatch: orientation=${q.orientation}, turn=${turnSide}, expected=${expectedSide}`);
    }
    const bestTest = new Chess(q.fen);
    const bm = bestTest.move(q.bestMoveSan);
    if (!bm) throw new Error(`[${slug}/${q.id}] Illegal bestMoveSan: ${q.bestMoveSan}`);
    q.bestMoveSan = bm.san;
    if (!Array.isArray(q.acceptedMoves) || q.acceptedMoves.length < 2) {
      throw new Error(`[${slug}/${q.id}] acceptedMoves should include SAN + UCI`);
    }
    for (const acc of q.acceptedMoves) {
      const t = new Chess(q.fen);
      const ok = /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(acc)
        ? !!t.move({ from: acc.slice(0, 2), to: acc.slice(2, 4), promotion: acc[4] })
        : !!t.move(acc);
      if (!ok) throw new Error(`[${slug}/${q.id}] Illegal acceptedMove ${acc}`);
    }
    validateVisuals(q, `${slug}/${q.id}`);
  }

  // Model games
  if (!Array.isArray(course.modelGames) || course.modelGames.length !== 2) {
    throw new Error(`[${slug}] Need 2 modelGames`);
  }
  const expectedResult = expectedSide === "white" ? "1-0" : "0-1";
  for (const mg of course.modelGames) {
    if (mg.orientation !== expectedSide) throw new Error(`[${slug}/${mg.id}] modelGame orientation mismatch`);
    if (mg.result !== expectedResult) throw new Error(`[${slug}/${mg.id}] modelGame result should be ${expectedResult}`);
    if (mg.moves.length < 24 || mg.moves.length > 60) {
      throw new Error(`[${slug}/${mg.id}] modelGame ply count ${mg.moves.length} out of 24-60 range`);
    }
    if (!Array.isArray(mg.keyMoveIndices) || mg.keyMoveIndices.length < 4 || mg.keyMoveIndices.length > 6) {
      throw new Error(`[${slug}/${mg.id}] keyMoveIndices should have 4-6 items`);
    }
    const c = new Chess();
    for (let i = 0; i < mg.moves.length; i++) {
      const mv = mg.moves[i];
      if (!mv.comment || !mv.commentHu) throw new Error(`[${slug}/${mg.id}] move #${i + 1} missing comment`);
      validateVisuals(mv, `${slug}/${mg.id}#${i + 1}`);
      const res = c.move(mv.san);
      if (!res) throw new Error(`[${slug}/${mg.id}] Illegal move #${i + 1}: ${mv.san}`);
      mv.san = res.san;
    }
    for (const idx of mg.keyMoveIndices) {
      if (idx < 0 || idx >= mg.moves.length) throw new Error(`[${slug}/${mg.id}] out-of-bounds keyMoveIndex ${idx}`);
      const isWhiteMove = idx % 2 === 0;
      if ((expectedSide === "white" && !isWhiteMove) || (expectedSide === "black" && isWhiteMove)) {
        throw new Error(`[${slug}/${mg.id}] keyMoveIndex ${idx} (${mg.moves[idx].san}) is NOT a ${expectedSide} move!`);
      }
    }
  }

  // Endgames
  if (!Array.isArray(course.characteristicEndgames) || course.characteristicEndgames.length !== 3) {
    throw new Error(`[${slug}] Need 3 characteristicEndgames`);
  }
  const pieceVals = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  for (const eg of course.characteristicEndgames) {
    if (eg.orientation !== expectedSide) throw new Error(`[${slug}/${eg.id}] endgame orientation mismatch`);
    const c = new Chess(eg.fen);
    const turnSide = c.turn() === "w" ? "white" : "black";
    if (turnSide !== expectedSide) {
      throw new Error(`[${slug}/${eg.id}] endgame turn (${turnSide}) must match orientation (${expectedSide})`);
    }
    if (c.isGameOver()) throw new Error(`[${slug}/${eg.id}] endgame is already game over`);
    // Ensure not mate-in-1
    for (const m of c.moves()) {
      if (m.endsWith("#")) {
        throw new Error(`[${slug}/${eg.id}] endgame has instant mate-in-1 (${m})`);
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
    const diff = eg.orientation === "white" ? wMat - bMat : bMat - wMat;
    if (eg.objective === "win" && diff < -1) {
      throw new Error(`[${slug}/${eg.id}] win endgame player material diff ${diff} < -1`);
    }
    if (!eg.keyRules || eg.keyRules.length < 2) {
      throw new Error(`[${slug}/${eg.id}] need >=2 keyRules`);
    }
    if (eg.recommendedElo < 1100 || eg.recommendedElo > 1450) {
      throw new Error(`[${slug}/${eg.id}] recommendedElo ${eg.recommendedElo} out of 1100-1450`);
    }
    validateVisuals(eg, `${slug}/${eg.id}`);
  }
}

export function buildValidatedStats(def) {
  const tabiyaFen = fenAfter(def.moves);
  const brackets = {};
  const requiredBrackets = ["600-1000", "1000-1400", "1400-1800", "1800-2200", "masters"];
  for (const key of requiredBrackets) {
    const list = def.empirical[key];
    if (!Array.isArray(list) || list.length !== 5) {
      throw new Error(`[stats/${def.slug}/${key}] Must have exactly 5 moves`);
    }
    const validated = [];
    let pctSum = 0;
    for (const item of list) {
      const check = new Chess(tabiyaFen);
      const mv = check.move(item.san);
      if (!mv) {
        throw new Error(`[stats/${def.slug}/${key}] Illegal move ${item.san} in FEN ${tabiyaFen}`);
      }
      if (item.w + item.d + item.b !== 100) {
        throw new Error(`[stats/${def.slug}/${key}/${item.san}] w+d+b must equal 100`);
      }
      if (!item.note?.hu || !item.note?.en) {
        throw new Error(`[stats/${def.slug}/${key}/${item.san}] Missing bilingual note`);
      }
      pctSum += item.pct;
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
    if (pctSum > 100) {
      throw new Error(`[stats/${def.slug}/${key}] pctSum ${pctSum} > 100`);
    }
    brackets[key] = validated;
  }
  return {
    tabiyaFen,
    tabiyaLabel: def.tabiyaLabel,
    source: "lichess-empirical",
    updatedAt: new Date().toISOString(),
    brackets,
  };
}
