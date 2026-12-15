import fs from "node:fs";
import path from "node:path";
import { validateCourseStrict } from "./batch-2/helpers.mjs";
import { buildFourKnights } from "./batch-2/four-knights.mjs";
import { buildPonzianiOpening } from "./batch-2/ponziani-opening.mjs";
import { buildBishopsOpening } from "./batch-2/bishops-opening.mjs";
import { buildSicilianAlapin } from "./batch-2/sicilian-alapin.mjs";
import { buildSmithMorraGambit } from "./batch-2/smith-morra-gambit.mjs";
import { buildGrandPrixAttack } from "./batch-2/grand-prix-attack.mjs";
import { buildClosedSicilian } from "./batch-2/closed-sicilian.mjs";

const COURSES_DIR = path.join(process.cwd(), "src", "data", "courses");
const STATS_DIR = path.join(process.cwd(), "src", "data", "opening-stats");
fs.mkdirSync(COURSES_DIR, { recursive: true });
fs.mkdirSync(STATS_DIR, { recursive: true });

const builders = [
  buildFourKnights,
  buildPonzianiOpening,
  buildBishopsOpening,
  buildSicilianAlapin,
  buildSmithMorraGambit,
  buildGrandPrixAttack,
  buildClosedSicilian,
];

let grandChapters = 0;
let grandChapterMoves = 0;
let grandModelGameMoves = 0;

for (const build of builders) {
  const { course, stats } = build();
  validateCourseStrict(course, stats, "white");

  const coursePath = path.join(COURSES_DIR, `${course.slug}.json`);
  const statsPath = path.join(STATS_DIR, `${course.slug}.json`);
  fs.writeFileSync(coursePath, JSON.stringify(course, null, 2), "utf-8");
  fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2), "utf-8");

  const linePlies = course.lines.reduce((s, l) => s + l.moves.length, 0);
  const mgLengths = course.modelGames.map((m) => m.moves.length);
  const mgPlies = mgLengths.reduce((s, n) => s + n, 0);
  const statCount = Object.values(stats.brackets).reduce((s, arr) => s + arr.length, 0);

  grandChapters += course.lines.length;
  grandChapterMoves += linePlies;
  grandModelGameMoves += mgPlies;

  console.log(
    `[OK] ${course.slug}: ${course.lines.length} chapters (${linePlies} plies), ${course.pawnStructures.length} structures, ${course.decisionQuizzes.length} quizzes, ${course.modelGames.length} model games (${mgLengths.join("+")}=${mgPlies} plies), ${course.characteristicEndgames.length} endgames, stats=${statCount} bracket moves`
  );
}

console.log(
  `\nBatch 2 COMPLETE: 7 courses + 7 stats JSONs verified! Total: ${grandChapters} chapters (${grandChapterMoves} plies), ${grandModelGameMoves} model game plies.`
);
