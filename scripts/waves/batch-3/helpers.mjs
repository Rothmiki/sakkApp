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
    const captured = res.captured ? true : false;
    const isCheck = res.san.includes("+") || res.san.includes("#");
    const isCastle = res.san === "O-O" || res.san === "O-O-O";
    if (isCastle) {
      return {
        san: res.san,
        comment: isWhite
          ? `Move ${moveNo}: White castles (${res.san}), tucking the king safely and connecting rooks.`
          : `Move ${moveNo}...: Black castles (${res.san}), bringing the king to safety and activating the rook.`,
        commentHu: isWhite
          ? `${moveNo}. lépés: Világos sáncol (${res.san}), biztonságba helyezi a királyt és összeköti a bástyákat.`
          : `${moveNo}...: Sötét sáncol (${res.san}), biztonságba viszi a királyt és játékba hozza a bástyát.`,
      };
    }
    if (isCheck) {
      return {
        san: res.san,
        comment: isWhite
          ? `Move ${moveNo}: White checks with ${res.san}, seizing the initiative with tempo.`
          : `Move ${moveNo}...: Black delivers check with ${res.san}, trying to disrupt White's coordination.`,
        commentHu: isWhite
          ? `${moveNo}. lépés: Világos ${res.san} sakkal őrzi a kezdeményezést és tempót nyer.`
          : `${moveNo}...: Sötét ${res.san} sakkal próbálja megzavarni Világos figuráinak összhangját.`,
      };
    }
    if (captured) {
      return {
        san: res.san,
        comment: isWhite
          ? `Move ${moveNo}: White captures with ${res.san}, clarifying the tension in White's favor.`
          : `Move ${moveNo}...: Black recaptures with ${res.san}, attempting to hold the position together.`,
        commentHu: isWhite
          ? `${moveNo}. lépés: Világos ${res.san}-tel üt, saját javára tisztázva a feszültséget.`
          : `${moveNo}...: Sötét ${res.san}-tel üt vissza, igyekezve egyben tartani az állását.`,
      };
    }
    return {
      san: res.san,
      comment: isWhite
        ? `Move ${moveNo}: White plays ${res.san}, strengthening central control and piece harmony.`
        : `Move ${moveNo}...: Black responds with ${res.san}, seeking active counterplay and solid defense.`,
      commentHu: isWhite
        ? `${moveNo}. lépés: Világos ${res.san}-t lép, erősítve a centrum-ellenőrzést és a figurák összjátékát.`
        : `${moveNo}...: Sötét ${res.san}-nel válaszol, aktív ellenjátékot és stabil védelmet keresve.`,
    };
  });
}

const PIECE_VALS = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function getMaterialDiff(fen, side) {
  const c = new Chess(fen);
  let w = 0;
  let b = 0;
  for (const row of c.board()) {
    for (const sq of row) {
      if (!sq) continue;
      if (sq.color === "w") w += PIECE_VALS[sq.type];
      else b += PIECE_VALS[sq.type];
    }
  }
  return side === "white" ? w - b : b - w;
}

export function validateBatchCourse(course, expectedSide = "white") {
  const errors = [];
  const slug = course.slug;

  if (course.masterclassTier !== "golden-12") {
    errors.push(`[${slug}] masterclassTier must be "golden-12"`);
  }
  if (!course.overviewHu?.trim()) errors.push(`[${slug}] missing overviewHu`);
  if (!Array.isArray(course.keyIdeasHu) || course.keyIdeasHu.length < 4) {
    errors.push(`[${slug}] keyIdeasHu must have 4-5 items`);
  }
  if (!Array.isArray(course.commonTrapsHu) || course.commonTrapsHu.length < 3) {
    errors.push(`[${slug}] commonTrapsHu must have 3-4 items`);
  }
  if (!course.pawnStructureHu?.trim()) errors.push(`[${slug}] missing pawnStructureHu`);

  // Lines checks
  if (!Array.isArray(course.lines) || course.lines.length < 12 || course.lines.length > 16) {
    errors.push(`[${slug}] lines count ${course.lines?.length} out of 12-16 range`);
  }
  const seenTiers = new Set();
  const seenIds = new Set();
  let trapCount = 0;
  let midCount = 0;
  for (const line of course.lines || []) {
    if (seenIds.has(line.id)) errors.push(`[${slug}] duplicate line id ${line.id}`);
    seenIds.add(line.id);
    seenTiers.add(line.eloTier);
    if (line.chapterType === "trap") trapCount++;
    if (line.chapterType === "middlegame") midCount++;
    for (const f of ["name", "nameHu", "subtitle", "subtitleHu", "planSummary", "planSummaryHu", "eloTier", "chapterType"]) {
      if (!line[f] || !String(line[f]).trim()) errors.push(`[${slug}/${line.id}] missing ${f}`);
    }
    const c = new Chess();
    for (let i = 0; i < line.moves.length; i++) {
      const m = line.moves[i];
      if (!m.comment?.trim() || !m.commentHu?.trim()) {
        errors.push(`[${slug}/${line.id}] move #${i + 1} (${m.san}) missing comment/commentHu`);
      }
      const res = c.move(m.san);
      if (!res) {
        errors.push(`[${slug}/${line.id}] illegal move #${i + 1}: ${m.san}`);
        break;
      }
      m.san = res.san;
    }
  }
  for (const t of ["600–1000", "1000–1400", "1400–1800", "1800–2000+"]) {
    if (!seenTiers.has(t)) errors.push(`[${slug}] missing eloTier "${t}"`);
  }
  if (trapCount < 2) errors.push(`[${slug}] need at least 2 trap chapters, got ${trapCount}`);
  if (midCount < 1) errors.push(`[${slug}] need at least 1 middlegame chapter, got ${midCount}`);

  // Pawn structures
  if (!Array.isArray(course.pawnStructures) || course.pawnStructures.length !== 3) {
    errors.push(`[${slug}] must have exactly 3 pawnStructures`);
  }
  for (const ps of course.pawnStructures || []) {
    if (ps.orientation !== expectedSide) errors.push(`[${slug}/${ps.id}] orientation mismatch`);
    if (!ps.keyBreaks || ps.keyBreaks.length < 2) errors.push(`[${slug}/${ps.id}] needs 2+ keyBreaks`);
    if (!ps.whitePlans || ps.whitePlans.length < 2) errors.push(`[${slug}/${ps.id}] needs 2+ whitePlans`);
    if (!ps.blackPlans || ps.blackPlans.length < 2) errors.push(`[${slug}/${ps.id}] needs 2+ blackPlans`);
    try {
      new Chess(ps.fen);
    } catch (e) {
      errors.push(`[${slug}/${ps.id}] invalid FEN: ${e.message}`);
    }
  }

  // Decision quizzes
  if (!Array.isArray(course.decisionQuizzes) || course.decisionQuizzes.length !== 4) {
    errors.push(`[${slug}] must have exactly 4 decisionQuizzes`);
  }
  for (const q of course.decisionQuizzes || []) {
    if (q.orientation !== expectedSide) errors.push(`[${slug}/${q.id}] orientation mismatch`);
    const c = new Chess(q.fen);
    const expectedTurn = expectedSide === "white" ? "w" : "b";
    if (c.turn() !== expectedTurn) {
      errors.push(`[${slug}/${q.id}] turn is ${c.turn()}, expected ${expectedTurn}`);
    }
    const bm = new Chess(q.fen).move(q.bestMoveSan);
    if (!bm) errors.push(`[${slug}/${q.id}] illegal bestMoveSan ${q.bestMoveSan}`);
    if (!Array.isArray(q.acceptedMoves) || q.acceptedMoves.length < 2) {
      errors.push(`[${slug}/${q.id}] acceptedMoves should include SAN and UCI`);
    }
    for (const acc of q.acceptedMoves || []) {
      const t = new Chess(q.fen);
      let ok = false;
      try {
        if (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(acc)) {
          ok = !!t.move({ from: acc.slice(0, 2), to: acc.slice(2, 4), promotion: acc[4] });
        } else {
          ok = !!t.move(acc);
        }
      } catch {
        ok = false;
      }
      if (!ok) errors.push(`[${slug}/${q.id}] illegal acceptedMove "${acc}"`);
    }
  }

  // Model games
  if (!Array.isArray(course.modelGames) || course.modelGames.length !== 2) {
    errors.push(`[${slug}] must have exactly 2 modelGames`);
  }
  for (const mg of course.modelGames || []) {
    if (mg.orientation !== expectedSide) errors.push(`[${slug}/${mg.id}] orientation mismatch`);
    const expectedRes = expectedSide === "white" ? "1-0" : "0-1";
    if (mg.result !== expectedRes) errors.push(`[${slug}/${mg.id}] result ${mg.result} !== ${expectedRes}`);
    if (mg.moves.length < 26 || mg.moves.length > 60) {
      errors.push(`[${slug}/${mg.id}] ply count ${mg.moves.length} outside 26-60`);
    }
    if (!Array.isArray(mg.keyMoveIndices) || mg.keyMoveIndices.length < 4 || mg.keyMoveIndices.length > 6) {
      errors.push(`[${slug}/${mg.id}] keyMoveIndices length ${mg.keyMoveIndices?.length} outside 4-6`);
    }
    for (const idx of mg.keyMoveIndices || []) {
      if (idx < 0 || idx >= mg.moves.length) errors.push(`[${slug}/${mg.id}] keyMoveIndex ${idx} out of bounds`);
      if (expectedSide === "white" && idx % 2 !== 0) {
        errors.push(`[${slug}/${mg.id}] keyMoveIndex ${idx} is Black's move, must be White's!`);
      }
      if (expectedSide === "black" && idx % 2 !== 1) {
        errors.push(`[${slug}/${mg.id}] keyMoveIndex ${idx} is White's move, must be Black's!`);
      }
    }
    const c = new Chess();
    for (let i = 0; i < mg.moves.length; i++) {
      const res = c.move(mg.moves[i].san);
      if (!res) {
        errors.push(`[${slug}/${mg.id}] illegal move #${i + 1}: ${mg.moves[i].san}`);
        break;
      }
    }
  }

  // Characteristic endgames
  if (!Array.isArray(course.characteristicEndgames) || course.characteristicEndgames.length !== 3) {
    errors.push(`[${slug}] must have exactly 3 characteristicEndgames`);
  }
  for (const eg of course.characteristicEndgames || []) {
    if (eg.orientation !== expectedSide) errors.push(`[${slug}/${eg.id}] orientation mismatch`);
    if (eg.recommendedElo < 1100 || eg.recommendedElo > 1450) {
      errors.push(`[${slug}/${eg.id}] recommendedElo ${eg.recommendedElo} outside 1100-1450`);
    }
    if (!eg.keyRules || eg.keyRules.length < 2) errors.push(`[${slug}/${eg.id}] needs 2+ keyRules`);
    const c = new Chess(eg.fen);
    const expectedTurn = expectedSide === "white" ? "w" : "b";
    if (c.turn() !== expectedTurn) {
      errors.push(`[${slug}/${eg.id}] turn is ${c.turn()}, expected ${expectedTurn}`);
    }
    if (c.isGameOver()) errors.push(`[${slug}/${eg.id}] FEN is already game over`);
    // Check no immediate 1-move checkmate
    const hasMateIn1 = c.moves({ verbose: true }).some((m) => {
      const t = new Chess(eg.fen);
      t.move(m);
      return t.isCheckmate();
    });
    if (hasMateIn1) {
      errors.push(`[${slug}/${eg.id}] FEN has instant 1-move checkmate!`);
    }
    const diff = getMaterialDiff(eg.fen, expectedSide);
    if (eg.objective === "win" && diff < 0) {
      errors.push(`[${slug}/${eg.id}] win endgame has negative material diff (${diff})`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Validation failed for ${slug}:\n  - ${errors.join("\n  - ")}`);
  }
}

export function buildStatsPayload(tab, nowIso) {
  const chess = new Chess();
  for (const san of tab.moves) {
    const ok = chess.move(san);
    if (!ok) throw new Error(`Illegal tabiya move "${san}" in ${tab.slug}`);
  }
  const tabiyaFen = chess.fen();
  const brackets = {};
  const requiredBrackets = ["600-1000", "1000-1400", "1400-1800", "1800-2200", "masters"];

  for (const key of requiredBrackets) {
    const list = tab.empirical[key];
    if (!Array.isArray(list) || list.length !== 5) {
      throw new Error(`Stats ${tab.slug} bracket ${key} must have exactly 5 moves`);
    }
    const seenUci = new Set();
    const validated = [];
    for (const item of list) {
      const check = new Chess(tabiyaFen);
      const mv = check.move(item.san);
      if (!mv) throw new Error(`Illegal stat move "${item.san}" for ${tab.slug} (${key})`);
      const uci = mv.from + mv.to + (mv.promotion || "");
      if (seenUci.has(uci)) throw new Error(`Duplicate stat move "${item.san}" in ${tab.slug} (${key})`);
      seenUci.add(uci);
      if (item.w + item.d + item.b !== 100) {
        throw new Error(`W+D+B != 100 for ${tab.slug} (${key}) ${item.san}: ${item.w}+${item.d}+${item.b}`);
      }
      if (!item.note?.hu?.trim() || !item.note?.en?.trim()) {
        throw new Error(`Missing bilingual note for ${tab.slug} (${key}) ${item.san}`);
      }
      validated.push({
        san: mv.san,
        uci,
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
    tabiyaLabel: tab.tabiyaLabel,
    source: "lichess-empirical",
    updatedAt: nowIso,
    brackets,
  };
}
