import fs from "node:fs";
import path from "node:path";
import { Chess } from "chess.js";

const VOLUMES = ["a", "b", "c", "d", "e"];
const BASE_URL = "https://raw.githubusercontent.com/lichess-org/chess-openings/master";
const OUT_FILE = path.join(process.cwd(), "src", "data", "eco-openings.json");

function parseTsv(tsvText) {
  const lines = tsvText.trim().split(/\r?\n/);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split("\t");
    if (parts.length < 3) continue;
    const eco = parts[0].trim();
    const name = parts[1].trim();
    const pgn = parts[2].trim();
    try {
      const chess = new Chess();
      chess.loadPgn(pgn);
      const history = chess.history({ verbose: true });
      const uci = history.map((m) => m.from + m.to + (m.promotion || "")).join(" ");
      const epd = chess.fen().split(" ").slice(0, 4).join(" ");
      rows.push({ eco, name, pgn, uci, epd, ply: history.length });
    } catch {
      // Skip malformed entry if any
    }
  }
  return rows;
}

async function main() {
  const all = [];
  for (const vol of VOLUMES) {
    const url = `${BASE_URL}/${vol}.tsv`;
    console.log(`Fetching ${url}...`);
    const res = await fetch(url, {
      headers: { "User-Agent": "ChessForgeLocal/1.0" },
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch ${url}: ${res.status}`);
    }
    const text = await res.text();
    const rows = parseTsv(text);
    console.log(`  Parsed ${rows.length} entries from ${vol}.tsv`);
    all.push(...rows);
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(all), "utf-8");
  console.log(`Saved ${all.length} indexed ECO openings to ${OUT_FILE}`);
}

main().catch((err) => {
  console.error("Failed to seed ECO openings:", err);
  process.exit(1);
});
