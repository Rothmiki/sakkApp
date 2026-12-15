/**
 * Optional CLI tool to import thousands of real Lichess puzzles from a local CSV file
 * (downloaded from https://database.lichess.org/lichess_db_puzzle.csv.zst and decompressed).
 *
 * Usage:
 *   npm run import:puzzles -- path/to/lichess_db_puzzle.csv 5000
 */
import fs from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

async function main() {
  const csvPath = process.argv[2];
  const limit = parseInt(process.argv[3] || "5000", 10);

  if (!csvPath || !fs.existsSync(csvPath)) {
    console.log("Usage: npm run import:puzzles -- <path-to-lichess_db_puzzle.csv> [maxRows=5000]");
    console.log("Download from: https://database.lichess.org/lichess_db_puzzle.csv.zst");
    process.exit(1);
  }

  const dbPath = path.join(process.cwd(), "data", "chessforge.db");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS extra_puzzles (
      id TEXT PRIMARY KEY,
      fen TEXT NOT NULL,
      moves TEXT NOT NULL,
      rating INTEGER NOT NULL,
      themes TEXT NOT NULL
    );
  `);

  const insert = db.prepare(
    "INSERT OR REPLACE INTO extra_puzzles (id, fen, moves, rating, themes) VALUES (?, ?, ?, ?, ?)"
  );

  const rl = readline.createInterface({
    input: fs.createReadStream(csvPath),
    crlfDelay: Infinity,
  });

  let count = 0;
  let lineNum = 0;
  db.exec("BEGIN TRANSACTION");
  for await (const line of rl) {
    lineNum++;
    if (lineNum === 1 && line.startsWith("PuzzleId")) continue;
    const cols = line.split(",");
    if (cols.length < 8) continue;
    const [id, fen, moves, ratingStr, , , , themes] = cols;
    const rating = parseInt(ratingStr, 10) || 1200;
    insert.run(id, fen, moves, rating, themes);
    count++;
    if (count >= limit) break;
  }
  db.exec("COMMIT");

  console.log(`Imported ${count} Lichess puzzles into ${dbPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
