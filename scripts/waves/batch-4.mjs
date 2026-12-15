import fs from "node:fs";
import path from "node:path";
import { validateCourseStrict, buildValidatedStats } from "./batch-4/helpers.mjs";
import { buildTrompowskyGolden } from "./batch-4/trompowsky.mjs";
import { buildColleGolden } from "./batch-4/colle.mjs";
import { buildEnglishGolden } from "./batch-4/english.mjs";
import { buildRetiGolden } from "./batch-4/reti.mjs";
import { buildBirdsGolden } from "./batch-4/birds.mjs";
import { buildNimzowitschLarsenGolden } from "./batch-4/nimzowitsch-larsen.mjs";
import { buildScandinavianGolden } from "./batch-4/scandinavian.mjs";
import { BATCH4_STATS_DEFS } from "./batch-4/stats.mjs";

const COURSES_DIR = path.join(process.cwd(), "src", "data", "courses");
const STATS_DIR = path.join(process.cwd(), "src", "data", "opening-stats");
fs.mkdirSync(COURSES_DIR, { recursive: true });
fs.mkdirSync(STATS_DIR, { recursive: true });

const SPECS = [
  { build: buildTrompowskyGolden, side: "white" },
  { build: buildColleGolden, side: "white" },
  { build: buildEnglishGolden, side: "white" },
  { build: buildRetiGolden, side: "white" },
  { build: buildBirdsGolden, side: "white" },
  { build: buildNimzowitschLarsenGolden, side: "white" },
  { build: buildScandinavianGolden, side: "black" },
];

console.log("=== Building & Validating Batch 4 (7 Golden 12-Pillar Courses + Stats) ===\n");

for (const spec of SPECS) {
  const course = spec.build();
  validateCourseStrict(course, spec.side);
  const outPath = path.join(COURSES_DIR, `${course.slug}.json`);
  fs.writeFileSync(outPath, JSON.stringify(course, null, 2), "utf-8");

  const chMoves = course.lines.reduce((s, l) => s + l.moves.length, 0);
  const mgPlies = course.modelGames.map((m) => m.moves.length);
  console.log(
    `[COURSE] ${course.slug} (${spec.side}) -> ${course.lines.length} chapters (${chMoves} plies), ${course.pawnStructures.length} pawnStructures, ${course.decisionQuizzes.length} quizzes, ${course.modelGames.length} modelGames (${mgPlies.join("+")} plies), ${course.characteristicEndgames.length} endgames`
  );
}

console.log("");

for (const def of BATCH4_STATS_DEFS) {
  const stats = buildValidatedStats(def);
  const outPath = path.join(STATS_DIR, `${def.slug}.json`);
  fs.writeFileSync(outPath, JSON.stringify(stats, null, 2), "utf-8");
  const totalBracketMoves = Object.values(stats.brackets).reduce((s, arr) => s + arr.length, 0);
  console.log(
    `[STATS]  ${def.slug} -> 5 brackets (${totalBracketMoves} legal moves), tabiyaFen="${stats.tabiyaFen}"`
  );
}

console.log("\nBatch 4 build + strict chess.js validation PASSED with 0 errors!");
