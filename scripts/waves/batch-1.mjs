import fs from "node:fs";
import path from "node:path";
import { Chess } from "chess.js";
import { assertCourseGoldenQuality } from "./batch-1/helpers.mjs";
import { buildItalianGame } from "./batch-1/italian-game.mjs";
import { buildViennaGame } from "./batch-1/vienna-game.mjs";
import { buildRuyLopez } from "./batch-1/ruy-lopez.mjs";
import { buildScotchGame } from "./batch-1/scotch-game.mjs";
import { buildKingsGambit } from "./batch-1/kings-gambit.mjs";
import { buildEvansGambit } from "./batch-1/evans-gambit.mjs";
import { buildDanishGambit } from "./batch-1/danish-gambit.mjs";

const COURSES_DIR = path.join(process.cwd(), "src", "data", "courses");
const STATS_DIR = path.join(process.cwd(), "src", "data", "opening-stats");

fs.mkdirSync(COURSES_DIR, { recursive: true });
fs.mkdirSync(STATS_DIR, { recursive: true });

const builders = [
  buildItalianGame,
  buildViennaGame,
  buildRuyLopez,
  buildScotchGame,
  buildKingsGambit,
  buildEvansGambit,
  buildDanishGambit,
];

const report = [];

for (const build of builders) {
  const { course, stats } = build();
  assertCourseGoldenQuality(course, "white");

  // Extra check: verify stats tabiya & every reply move
  for (const [bracket, moves] of Object.entries(stats.brackets)) {
    for (const m of moves) {
      const ch = new Chess(stats.tabiyaFen);
      const res = ch.move(m.san);
      if (!res) throw new Error(`Illegal stat move ${m.san} in ${course.slug}/${bracket}`);
    }
  }

  const coursePath = path.join(COURSES_DIR, `${course.slug}.json`);
  const statsPath = path.join(STATS_DIR, `${course.slug}.json`);

  fs.writeFileSync(coursePath, JSON.stringify(course, null, 2), "utf-8");
  fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2), "utf-8");

  const chapterPlies = course.lines.reduce((acc, l) => acc + l.moves.length, 0);
  const mgPlies = course.modelGames.map((m) => m.moves.length);
  const statReplies = Object.values(stats.brackets).reduce((acc, arr) => acc + arr.length, 0);

  report.push({
    slug: course.slug,
    chapters: course.lines.length,
    chapterPlies,
    pawnStructures: course.pawnStructures.length,
    quizzes: course.decisionQuizzes.length,
    modelGames: course.modelGames.length,
    modelGamePlies: mgPlies.join("+"),
    endgames: course.characteristicEndgames.length,
    statBrackets: Object.keys(stats.brackets).length,
    statReplies,
  });

  console.log(
    `[OK] ${course.slug}: ${course.lines.length} chapters (${chapterPlies} plies), ${course.pawnStructures.length} structures, ${course.decisionQuizzes.length} quizzes, ${course.modelGames.length} model games (${mgPlies.join("+")} plies), ${course.characteristicEndgames.length} endgames, ${Object.keys(stats.brackets).length} stat brackets (${statReplies} replies)`
  );
}

console.log(`\nBatch 1 complete: ${report.length}/7 courses and ${report.length}/7 stats JSONs generated & deep-verified!`);
