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

function pieceNameEn(type) {
  return { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" }[type] || "piece";
}

function pieceNameHu(type) {
  return { p: "gyalog", n: "huszár", b: "futó", r: "bástya", q: "vezér", k: "király" }[type] || "figura";
}

function autoMoveComment(res, idx) {
  const moveNo = Math.floor(idx / 2) + 1;
  const isWhite = idx % 2 === 0;
  const sideEn = isWhite ? "White" : "Black";
  const sideHu = isWhite ? "Világos" : "Sötét";
  const prefixEn = isWhite ? `${moveNo}.` : `${moveNo}...`;
  const prefixHu = isWhite ? `${moveNo}.` : `${moveNo}...`;

  if (res.san === "O-O") {
    return {
      en: `${prefixEn} ${sideEn} castles kingside, securing the king and bringing the rook toward the center.`,
      hu: `${prefixHu} ${sideHu} rövidsáncol, biztonságba helyezi a királyt és játékba hozza a bástyát.`,
    };
  }
  if (res.san === "O-O-O") {
    return {
      en: `${prefixEn} ${sideEn} castles queenside, activating the rook on the d-file for sharp play.`,
      hu: `${prefixHu} ${sideHu} hosszúsáncol, azonnal aktivizálva a bástyát a d-vonalon.`,
    };
  }
  if (res.san.includes("#")) {
    return {
      en: `${prefixEn} ${res.san} — Checkmate! A decisive finish to the attack.`,
      hu: `${prefixHu} ${res.san} — Matt! A támadás látványos és megállíthatatlan befejezése.`,
    };
  }
  if (res.san.includes("+")) {
    return {
      en: `${prefixEn} ${sideEn} delivers check with ${res.san}, seizing the initiative and forcing the enemy king to react.`,
      hu: `${prefixHu} ${sideHu} sakkot ad ${res.san}-nel, elragadva a kezdeményezést és válaszra kényszerítve a királyt.`,
    };
  }
  if (res.captured) {
    return {
      en: `${prefixEn} ${sideEn} captures on ${res.to} (${res.san}), clarifying the central tension and opening lines.`,
      hu: `${prefixHu} ${sideHu} üt a(z) ${res.to} mezőn (${res.san}), tisztázva a feszültséget és vonalakat nyitva.`,
    };
  }
  const pEn = pieceNameEn(res.piece);
  const pHu = pieceNameHu(res.piece);
  if (idx < 14) {
    return {
      en: `${prefixEn} ${sideEn} plays ${res.san}, developing the ${pEn} actively and contesting key central squares.`,
      hu: `${prefixHu} ${sideHu} ${res.san}-t lép, aktívan mozgósítva a ${pHu}t és küzdve a centrummezőkért.`,
    };
  }
  return {
    en: `${prefixEn} ${sideEn} improves the ${pEn} to ${res.to} (${res.san}), coordinating pieces for the middlegame battle.`,
    hu: `${prefixHu} ${sideHu} a(z) ${res.to} mezőre javítja a ${pHu}t (${res.san}), összehangolva a figurákat a döntő akcióhoz.`,
  };
}

export function buildAnnotatedGame(pgnMoves, customNotes = {}) {
  const c = new Chess();
  return pgnMoves.map((san, idx) => {
    const res = c.move(san);
    if (!res) {
      throw new Error(`Illegal model game move #${idx + 1}: "${san}" after ${pgnMoves.slice(0, idx).join(" ")}`);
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
    const fallback = autoMoveComment(res, idx);
    return {
      san: res.san,
      comment: fallback.en,
      commentHu: fallback.hu,
    };
  });
}

export function buildEloStats({ slug, moves, tabiyaLabel, empirical }) {
  const chess = new Chess();
  for (const san of moves) {
    const ok = chess.move(san);
    if (!ok) throw new Error(`[stats/${slug}] Illegal tabiya move: ${san}`);
  }
  const tabiyaFen = chess.fen();
  const expectedBrackets = ["600-1000", "1000-1400", "1400-1800", "1800-2200", "masters"];
  const brackets = {};

  for (const key of expectedBrackets) {
    const list = empirical[key];
    if (!Array.isArray(list) || list.length !== 5) {
      throw new Error(`[stats/${slug}/${key}] Must have exactly 5 opponent replies`);
    }
    const seen = new Set();
    let pctSum = 0;
    brackets[key] = list.map((item) => {
      const check = new Chess(tabiyaFen);
      const mv = check.move(item.san);
      if (!mv) {
        throw new Error(`[stats/${slug}/${key}] Illegal reply move "${item.san}" in FEN ${tabiyaFen}`);
      }
      if (seen.has(mv.san)) {
        throw new Error(`[stats/${slug}/${key}] Duplicate move "${mv.san}"`);
      }
      seen.add(mv.san);
      if (item.w + item.d + item.b !== 100) {
        throw new Error(`[stats/${slug}/${key}/${mv.san}] w+d+b must equal 100 (got ${item.w + item.d + item.b})`);
      }
      pctSum += item.pct;
      if (!item.note?.hu || !item.note?.en) {
        throw new Error(`[stats/${slug}/${key}/${mv.san}] Missing bilingual note`);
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
    if (pctSum > 100 || pctSum < 70) {
      throw new Error(`[stats/${slug}/${key}] Unusual pct sum: ${pctSum}`);
    }
  }

  return {
    tabiyaFen,
    tabiyaLabel,
    source: "lichess-empirical",
    updatedAt: new Date().toISOString(),
    brackets,
  };
}

export function assertCourseGoldenQuality(course, expectedSide = "white") {
  const s = course.slug;
  if (course.masterclassTier !== "golden-12") throw new Error(`[${s}] masterclassTier must be golden-12`);
  if (!course.overviewHu?.trim()) throw new Error(`[${s}] Missing overviewHu`);
  if (!Array.isArray(course.keyIdeasHu) || course.keyIdeasHu.length < 4 || course.keyIdeasHu.length > 5) {
    throw new Error(`[${s}] keyIdeasHu must have 4-5 items`);
  }
  if (!Array.isArray(course.commonTrapsHu) || course.commonTrapsHu.length < 3 || course.commonTrapsHu.length > 4) {
    throw new Error(`[${s}] commonTrapsHu must have 3-4 items`);
  }
  if (!course.pawnStructureHu?.trim()) throw new Error(`[${s}] Missing pawnStructureHu`);

  // Lines check
  if (!Array.isArray(course.lines) || course.lines.length < 12 || course.lines.length > 16) {
    throw new Error(`[${s}] lines must have 12-16 chapters (got ${course.lines?.length})`);
  }
  const requiredTiers = new Set(["600–1000", "1000–1400", "1400–1800", "1800–2000+"]);
  const seenTiers = new Set();
  let trapCount = 0;
  let midEndCount = 0;
  const lineIds = new Set();

  for (const line of course.lines) {
    if (lineIds.has(line.id)) throw new Error(`[${s}] Duplicate line id: ${line.id}`);
    lineIds.add(line.id);
    for (const f of ["name", "nameHu", "subtitle", "subtitleHu", "planSummary", "planSummaryHu", "eloTier", "chapterType", "difficulty"]) {
      if (!line[f] || !String(line[f]).trim()) {
        throw new Error(`[${s}/${line.id}] Missing field ${f}`);
      }
    }
    seenTiers.add(line.eloTier);
    if (line.chapterType === "trap" || line.chapterType === "tactics") trapCount++;
    if (line.chapterType === "middlegame" || line.chapterType === "endgame") midEndCount++;
    if (!Array.isArray(line.moves) || line.moves.length < 8) {
      throw new Error(`[${s}/${line.id}] Line too short (${line.moves?.length} plies)`);
    }
    const c = new Chess();
    for (let i = 0; i < line.moves.length; i++) {
      const mv = line.moves[i];
      if (!mv.comment?.trim() || !mv.commentHu?.trim()) {
        throw new Error(`[${s}/${line.id}] Move #${i + 1} missing comment/commentHu`);
      }
      const res = c.move(mv.san);
      if (!res) throw new Error(`[${s}/${line.id}] Illegal move #${i + 1}: ${mv.san}`);
      mv.san = res.san; // normalize SAN
    }
  }
  for (const t of requiredTiers) {
    if (!seenTiers.has(t)) throw new Error(`[${s}] Missing Elo tier: ${t}`);
  }
  if (trapCount < 2) throw new Error(`[${s}] Need at least 2 trap/tactics chapters (got ${trapCount})`);
  if (midEndCount < 1) throw new Error(`[${s}] Need at least 1 middlegame/endgame chapter`);

  // Pawn structures
  if (!Array.isArray(course.pawnStructures) || course.pawnStructures.length !== 3) {
    throw new Error(`[${s}] Must have exactly 3 pawnStructures`);
  }
  for (const ps of course.pawnStructures) {
    new Chess(ps.fen);
    if (ps.orientation !== expectedSide) throw new Error(`[${s}/${ps.id}] orientation mismatch`);
    if (!ps.keyBreaks || ps.keyBreaks.length < 2) throw new Error(`[${s}/${ps.id}] need 2+ keyBreaks`);
    if (!ps.whitePlans || ps.whitePlans.length < 2) throw new Error(`[${s}/${ps.id}] need 2+ whitePlans`);
    if (!ps.blackPlans || ps.blackPlans.length < 2) throw new Error(`[${s}/${ps.id}] need 2+ blackPlans`);
  }

  // Decision quizzes
  if (!Array.isArray(course.decisionQuizzes) || course.decisionQuizzes.length !== 4) {
    throw new Error(`[${s}] Must have exactly 4 decisionQuizzes`);
  }
  for (const q of course.decisionQuizzes) {
    const c = new Chess(q.fen);
    if (q.orientation !== expectedSide) throw new Error(`[${s}/${q.id}] orientation mismatch`);
    const turnExpected = expectedSide === "white" ? "w" : "b";
    if (c.turn() !== turnExpected) {
      throw new Error(`[${s}/${q.id}] Quiz FEN turn is "${c.turn()}" but expected "${turnExpected}"`);
    }
    const best = new Chess(q.fen).move(q.bestMoveSan);
    if (!best) throw new Error(`[${s}/${q.id}] Illegal bestMoveSan: ${q.bestMoveSan}`);
    if (!Array.isArray(q.acceptedMoves) || q.acceptedMoves.length < 2) {
      throw new Error(`[${s}/${q.id}] acceptedMoves should include SAN + UCI`);
    }
    for (const acc of q.acceptedMoves) {
      const t = new Chess(q.fen);
      const ok = /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(acc)
        ? !!t.move({ from: acc.slice(0, 2), to: acc.slice(2, 4), promotion: acc[4] })
        : !!t.move(acc);
      if (!ok) throw new Error(`[${s}/${q.id}] Illegal acceptedMove "${acc}"`);
    }
  }

  // Model games
  if (!Array.isArray(course.modelGames) || course.modelGames.length !== 2) {
    throw new Error(`[${s}] Must have exactly 2 modelGames`);
  }
  for (const mg of course.modelGames) {
    if (mg.orientation !== expectedSide) throw new Error(`[${s}/${mg.id}] orientation mismatch`);
    const expectedResult = expectedSide === "white" ? "1-0" : "0-1";
    if (mg.result !== expectedResult) throw new Error(`[${s}/${mg.id}] result must be ${expectedResult}`);
    if (mg.moves.length < 24 || mg.moves.length > 60) {
      throw new Error(`[${s}/${mg.id}] modelGame plies (${mg.moves.length}) should be 24-60`);
    }
    if (!Array.isArray(mg.keyMoveIndices) || mg.keyMoveIndices.length < 4 || mg.keyMoveIndices.length > 6) {
      throw new Error(`[${s}/${mg.id}] keyMoveIndices must have 4-6 items`);
    }
    const c = new Chess();
    for (let i = 0; i < mg.moves.length; i++) {
      const res = c.move(mg.moves[i].san);
      if (!res) throw new Error(`[${s}/${mg.id}] Illegal move #${i + 1}: ${mg.moves[i].san}`);
    }
    for (const idx of mg.keyMoveIndices) {
      if (idx < 0 || idx >= mg.moves.length) throw new Error(`[${s}/${mg.id}] Out of bounds keyMoveIndex ${idx}`);
      const isPlayerMove = expectedSide === "white" ? idx % 2 === 0 : idx % 2 === 1;
      if (!isPlayerMove) {
        throw new Error(`[${s}/${mg.id}] keyMoveIndex ${idx} (${mg.moves[idx].san}) is NOT played by ${expectedSide}!`);
      }
    }
  }

  // Characteristic endgames
  const pieceVals = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  if (!Array.isArray(course.characteristicEndgames) || course.characteristicEndgames.length !== 3) {
    throw new Error(`[${s}] Must have exactly 3 characteristicEndgames`);
  }
  for (const eg of course.characteristicEndgames) {
    const c = new Chess(eg.fen);
    if (c.isGameOver()) throw new Error(`[${s}/${eg.id}] Endgame FEN is already game over`);
    if (c.moves().some((m) => m.endsWith("#"))) {
      throw new Error(`[${s}/${eg.id}] Endgame FEN has instant 1-move checkmate!`);
    }
    if (eg.orientation !== expectedSide) throw new Error(`[${s}/${eg.id}] orientation mismatch`);
    let wMat = 0;
    let bMat = 0;
    for (const row of c.board()) {
      for (const sq of row) {
        if (!sq) continue;
        if (sq.color === "w") wMat += pieceVals[sq.type];
        else bMat += pieceVals[sq.type];
      }
    }
    const diff = expectedSide === "white" ? wMat - bMat : bMat - wMat;
    if (eg.objective === "win" && diff < 0) {
      throw new Error(`[${s}/${eg.id}] Win endgame has player down material (${diff})`);
    }
    if (!eg.keyRules || eg.keyRules.length < 2) throw new Error(`[${s}/${eg.id}] Need 2+ keyRules`);
    if (eg.recommendedElo < 1100 || eg.recommendedElo > 1450) {
      throw new Error(`[${s}/${eg.id}] recommendedElo ${eg.recommendedElo} out of 1100-1450`);
    }
  }
}
