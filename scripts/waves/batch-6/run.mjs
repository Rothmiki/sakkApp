import fs from "node:fs";
import path from "node:path";
import { validateCourseDeep } from "./helpers.mjs";
import { buildKingsIndianCourse, buildKingsIndianStats } from "./kings-indian-defense.mjs";
import { buildQgdCourse, buildQgdStats } from "./queens-gambit-declined.mjs";
import { buildSlavCourse, buildSlavStats } from "./slav-defense.mjs";
import { buildNimzoIndianCourse, buildNimzoIndianStats } from "./nimzo-indian-defense.mjs";
import { buildGrunfeldCourse, buildGrunfeldStats } from "./grunfeld-defense.mjs";
import { buildDutchCourse, buildDutchStats } from "./dutch-defense.mjs";
import { buildBenoniBenkoCourse, buildBenoniBenkoStats } from "./benoni-benko.mjs";

const ROOT = process.cwd();
const COURSES_DIR = path.join(ROOT, "src", "data", "courses");
const STATS_DIR = path.join(ROOT, "src", "data", "opening-stats");

fs.mkdirSync(COURSES_DIR, { recursive: true });
fs.mkdirSync(STATS_DIR, { recursive: true });

const BATCH_6 = [
  { buildCourse: buildKingsIndianCourse, buildStats: buildKingsIndianStats },
  { buildCourse: buildQgdCourse, buildStats: buildQgdStats },
  { buildCourse: buildSlavCourse, buildStats: buildSlavStats },
  { buildCourse: buildNimzoIndianCourse, buildStats: buildNimzoIndianStats },
  { buildCourse: buildGrunfeldCourse, buildStats: buildGrunfeldStats },
  { buildCourse: buildDutchCourse, buildStats: buildDutchStats },
  { buildCourse: buildBenoniBenkoCourse, buildStats: buildBenoniBenkoStats },
];

const rows = [];

for (const entry of BATCH_6) {
  const course = entry.buildCourse();
  validateCourseDeep(course, "black");
  const stats = entry.buildStats();

  const courseOut = path.join(COURSES_DIR, `${course.slug}.json`);
  const statsOut = path.join(STATS_DIR, `${course.slug}.json`);

  fs.writeFileSync(courseOut, JSON.stringify(course, null, 2), "utf-8");
  fs.writeFileSync(statsOut, JSON.stringify(stats, null, 2), "utf-8");

  const chapterMoves = course.lines.reduce((acc, l) => acc + l.moves.length, 0);
  const mgPlies = course.modelGames.map((g) => g.moves.length);
  const statReplies = Object.values(stats.brackets).reduce((acc, b) => acc + b.length, 0);

  rows.push({
    slug: course.slug,
    chapters: course.lines.length,
    chapterMoves,
    pawnStructures: course.pawnStructures.length,
    quizzes: course.decisionQuizzes.length,
    modelGames: `${course.modelGames.length} (${mgPlies.join("+")} plies)`,
    endgames: course.characteristicEndgames.length,
    statReplies,
  });
}

console.log("\n=== BATCH 6 (7 Black vs 1.d4 Courses) GENERATED & VALIDATED ===");
console.table(rows);
