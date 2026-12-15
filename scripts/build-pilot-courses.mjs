import fs from "node:fs";
import path from "node:path";
import { buildCaroKannGolden } from "./pilot/caro-kann.mjs";
import { buildFrenchGolden } from "./pilot/french.mjs";

const OUT_DIR = path.join(process.cwd(), "src", "data", "courses");
fs.mkdirSync(OUT_DIR, { recursive: true });

const courses = [buildCaroKannGolden(), buildFrenchGolden()];

for (const c of courses) {
  const outPath = path.join(OUT_DIR, `${c.slug}.json`);
  fs.writeFileSync(outPath, JSON.stringify(c, null, 2), "utf-8");
  const totalMoves = c.lines.reduce((s, l) => s + l.moves.length, 0);
  const mgMoves = c.modelGames.reduce((s, m) => s + m.moves.length, 0);
  console.log(
    `Built ${c.slug}.json -> ${c.lines.length} bilingual chapters (${totalMoves} plies), ${c.pawnStructures.length} pawn structures, ${c.decisionQuizzes.length} quizzes, ${c.modelGames.length} model games (${mgMoves} plies), ${c.characteristicEndgames.length} endgames.`
  );
}
