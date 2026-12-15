import fs from "node:fs";
import path from "node:path";
import { Chess } from "chess.js";

/**
 * Validates every Golden Standard course JSON (src/data/courses/*.json),
 * every Elo-bracket stats JSON (src/data/opening-stats/*.json),
 * and every opening-specific puzzle JSON (src/data/puzzles/by-opening/*.json)
 * using chess.js move-legality + bilingual completeness checks.
 *
 * Exits with code 1 on ANY illegal move, bad FEN, broken quiz move, or missing HU/EN text.
 */

const ROOT = process.cwd();
const COURSES_DIR = path.join(ROOT, "src", "data", "courses");
const STATS_DIR = path.join(ROOT, "src", "data", "opening-stats");
const PUZZLES_DIR = path.join(ROOT, "src", "data", "puzzles", "by-opening");

const errors = [];
const summary = {
  goldenCourses: 0,
  chapters: 0,
  chapterMoves: 0,
  pawnStructures: 0,
  decisionQuizzes: 0,
  modelGames: 0,
  modelGameMoves: 0,
  endgames: 0,
  statsFiles: 0,
  puzzlePacks: 0,
  openingPuzzles: 0,
};

function checkLocalized(val, label) {
  if (!val) {
    errors.push(`Missing localized text: ${label}`);
    return;
  }
  if (typeof val === "string") {
    if (!val.trim()) errors.push(`Empty string: ${label}`);
    return;
  }
  if (!val.hu || !val.hu.trim()) errors.push(`Missing HU translation: ${label}`);
  if (!val.en || !val.en.trim()) errors.push(`Missing EN translation: ${label}`);
}

function validateCourseFile(filePath) {
  const raw = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  const slug = raw.slug || path.basename(filePath, ".json");
  summary.goldenCourses += 1;

  if (!raw.overviewHu) errors.push(`[${slug}] Missing overviewHu`);
  if (!Array.isArray(raw.keyIdeasHu) || raw.keyIdeasHu.length === 0) {
    errors.push(`[${slug}] Missing keyIdeasHu`);
  }
  if (!Array.isArray(raw.commonTrapsHu) || raw.commonTrapsHu.length === 0) {
    errors.push(`[${slug}] Missing commonTrapsHu`);
  }
  if (!raw.pawnStructureHu) errors.push(`[${slug}] Missing pawnStructureHu`);

  // 1. Validate every chapter & every move + HU translations
  for (const line of raw.lines || []) {
    summary.chapters += 1;
    if (!line.nameHu) errors.push(`[${slug}/${line.id}] Missing nameHu`);
    if (!line.subtitleHu) errors.push(`[${slug}/${line.id}] Missing subtitleHu`);
    if (!line.planSummaryHu) errors.push(`[${slug}/${line.id}] Missing planSummaryHu`);

    const c = new Chess();
    for (let i = 0; i < (line.moves || []).length; i++) {
      const mv = line.moves[i];
      summary.chapterMoves += 1;
      if (!mv.comment || !mv.commentHu) {
        errors.push(`[${slug}/${line.id}] Move #${i + 1} (${mv.san}) missing EN or HU comment`);
      }
      try {
        const res = c.move(mv.san);
        if (!res) errors.push(`[${slug}/${line.id}] Illegal move #${i + 1}: ${mv.san}`);
      } catch (e) {
        errors.push(`[${slug}/${line.id}] Illegal move #${i + 1}: ${mv.san} (${e.message})`);
        break;
      }
    }
  }

  // 2. Validate Pawn Structure guides
  for (const ps of raw.pawnStructures || []) {
    summary.pawnStructures += 1;
    checkLocalized(ps.name, `${slug}/pawnStructure/${ps.id}.name`);
    checkLocalized(ps.summary, `${slug}/pawnStructure/${ps.id}.summary`);
    try {
      new Chess(ps.fen);
    } catch (e) {
      errors.push(`[${slug}/pawnStructure/${ps.id}] Invalid FEN: ${e.message}`);
    }
  }

  // 3. Validate Middlegame Decision Quizzes
  for (const q of raw.decisionQuizzes || []) {
    summary.decisionQuizzes += 1;
    checkLocalized(q.title, `${slug}/quiz/${q.id}.title`);
    checkLocalized(q.prompt, `${slug}/quiz/${q.id}.prompt`);
    checkLocalized(q.hint, `${slug}/quiz/${q.id}.hint`);
    checkLocalized(q.explanation, `${slug}/quiz/${q.id}.explanation`);

    let board;
    try {
      board = new Chess(q.fen);
    } catch (e) {
      errors.push(`[${slug}/quiz/${q.id}] Invalid FEN: ${e.message}`);
      continue;
    }

    const bestTest = new Chess(q.fen);
    try {
      if (!bestTest.move(q.bestMoveSan)) {
        errors.push(`[${slug}/quiz/${q.id}] Illegal bestMoveSan: ${q.bestMoveSan}`);
      }
    } catch {
      errors.push(`[${slug}/quiz/${q.id}] Illegal bestMoveSan: ${q.bestMoveSan}`);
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
      if (!ok) {
        errors.push(`[${slug}/quiz/${q.id}] Illegal acceptedMove "${acc}" in FEN ${board.fen()}`);
      }
    }
  }

  // 4. Validate Complete Annotated Model Games
  for (const mg of raw.modelGames || []) {
    summary.modelGames += 1;
    checkLocalized(mg.title, `${slug}/modelGame/${mg.id}.title`);
    checkLocalized(mg.summary, `${slug}/modelGame/${mg.id}.summary`);
    const c = new Chess();
    for (let i = 0; i < (mg.moves || []).length; i++) {
      const mv = mg.moves[i];
      summary.modelGameMoves += 1;
      if (!mv.comment || !mv.commentHu) {
        errors.push(`[${slug}/modelGame/${mg.id}] Move #${i + 1} (${mv.san}) missing EN or HU comment`);
      }
      try {
        const res = c.move(mv.san);
        if (!res) errors.push(`[${slug}/modelGame/${mg.id}] Illegal move #${i + 1}: ${mv.san}`);
      } catch (e) {
        errors.push(`[${slug}/modelGame/${mg.id}] Illegal move #${i + 1}: ${mv.san} (${e.message})`);
        break;
      }
    }
    for (const idx of mg.keyMoveIndices || []) {
      if (idx < 0 || idx >= (mg.moves || []).length) {
        errors.push(`[${slug}/modelGame/${mg.id}] Out-of-bounds keyMoveIndex: ${idx}`);
      }
    }
  }

  // 5. Validate Characteristic Endgames
  const pieceVals = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  for (const eg of raw.characteristicEndgames || []) {
    summary.endgames += 1;
    checkLocalized(eg.title, `${slug}/endgame/${eg.id}.title`);
    checkLocalized(eg.summary, `${slug}/endgame/${eg.id}.summary`);
    try {
      const c = new Chess(eg.fen);
      if (c.isGameOver()) {
        errors.push(`[${slug}/endgame/${eg.id}] Endgame FEN is already game over!`);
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
      const playerDiff = eg.orientation === "white" ? wMat - bMat : bMat - wMat;
      if (eg.objective === "win" && playerDiff < -1) {
        errors.push(
          `[${slug}/endgame/${eg.id}] Win endgame has player down material (${playerDiff})! W=${wMat}, B=${bMat}`
        );
      }
    } catch (e) {
      errors.push(`[${slug}/endgame/${eg.id}] Invalid FEN: ${e.message}`);
    }
  }
}

function validateStatsFile(filePath) {
  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  const name = path.basename(filePath);
  summary.statsFiles += 1;
  for (const [bracket, moves] of Object.entries(data.brackets || {})) {
    for (const m of moves) {
      const c = new Chess(data.tabiyaFen);
      try {
        const res = c.move(m.san);
        if (!res) errors.push(`[stats/${name}/${bracket}] Illegal move ${m.san}`);
      } catch (e) {
        errors.push(`[stats/${name}/${bracket}] Illegal move ${m.san}: ${e.message}`);
      }
    }
  }
}

function validatePuzzlePack(filePath) {
  const puzzles = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  if (!Array.isArray(puzzles)) return;
  const name = path.basename(filePath);
  summary.puzzlePacks += 1;
  for (const p of puzzles) {
    summary.openingPuzzles += 1;
    try {
      const c = new Chess(p.fen);
      for (const uci of p.moves || []) {
        const res = c.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.length > 4 ? uci[4] : undefined,
        });
        if (!res) {
          errors.push(`[puzzles/${name}/${p.id}] Illegal UCI move ${uci}`);
          break;
        }
      }
    } catch (e) {
      errors.push(`[puzzles/${name}/${p.id}] Invalid FEN/moves: ${e.message}`);
    }
  }
}

if (fs.existsSync(COURSES_DIR)) {
  for (const f of fs.readdirSync(COURSES_DIR).filter((x) => x.endsWith(".json"))) {
    validateCourseFile(path.join(COURSES_DIR, f));
  }
}
if (fs.existsSync(STATS_DIR)) {
  for (const f of fs.readdirSync(STATS_DIR).filter((x) => x.endsWith(".json"))) {
    validateStatsFile(path.join(STATS_DIR, f));
  }
}
if (fs.existsSync(PUZZLES_DIR)) {
  for (const f of fs.readdirSync(PUZZLES_DIR).filter((x) => x.endsWith(".json") && x !== "manifest.json")) {
    validatePuzzlePack(path.join(PUZZLES_DIR, f));
  }
}

console.log("Course Verification Summary:", summary);
if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const err of errors.slice(0, 40)) {
    console.error("  -", err);
  }
  process.exit(1);
} else {
  console.log("ALL COURSES, MODEL GAMES, QUIZZES, ENDGAMES, STATS & OPENING PUZZLES VERIFIED 100% LEGAL!");
}
