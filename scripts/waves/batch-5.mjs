import fs from "node:fs";
import path from "node:path";
import { validateBatchCourse } from "./batch-3/helpers.mjs";
import { buildSicilianAcceleratedDragon } from "./batch-5/sicilian-accelerated-dragon.mjs";
import { buildSicilianDragon } from "./batch-5/sicilian-dragon.mjs";
import { buildSicilianNajdorf } from "./batch-5/sicilian-najdorf.mjs";
import { buildSicilianKan } from "./batch-5/sicilian-kan.mjs";
import { buildPetrovsDefense } from "./batch-5/petrovs-defense.mjs";
import { buildPircModernDefense } from "./batch-5/pirc-modern-defense.mjs";
import { buildAlekhinesDefense } from "./batch-5/alekhines-defense.mjs";
import { buildStaffordGambit } from "./batch-5/stafford-gambit.mjs";

const COURSES_DIR = path.join(process.cwd(), "src", "data", "courses");
const STATS_DIR = path.join(process.cwd(), "src", "data", "opening-stats");
fs.mkdirSync(COURSES_DIR, { recursive: true });
fs.mkdirSync(STATS_DIR, { recursive: true });

const BUILDERS = [
  buildSicilianAcceleratedDragon,
  buildSicilianDragon,
  buildSicilianNajdorf,
  buildSicilianKan,
  buildPetrovsDefense,
  buildPircModernDefense,
  buildAlekhinesDefense,
  buildStaffordGambit,
];

const rows = [];
for (const fn of BUILDERS) {
  const { course, stats } = fn();
  validateBatchCourse(course, "black");
  if (!stats || !stats.brackets) throw new Error(`Missing stats for ${course.slug}`);

  fs.writeFileSync(path.join(COURSES_DIR, `${course.slug}.json`), JSON.stringify(course, null, 2), "utf-8");
  fs.writeFileSync(path.join(STATS_DIR, `${course.slug}.json`), JSON.stringify(stats, null, 2), "utf-8");

  rows.push({
    slug: course.slug,
    chapters: course.lines.length,
    plies: course.lines.reduce((a, l) => a + l.moves.length, 0),
    mg: course.modelGames.map((m) => m.moves.length).join("+"),
    eg: course.characteristicEndgames.length,
  });
}

console.log("=== BATCH 5 COMPLETE (8/8) ===");
console.table(rows);
