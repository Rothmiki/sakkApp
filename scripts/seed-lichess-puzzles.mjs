import fs from "node:fs";
import path from "node:path";
import { Chess } from "chess.js";

const OUT_FILE = path.join(process.cwd(), "src", "data", "puzzles", "lichess-verified.json");

function isValidPuzzle(fen, moves) {
  if (!fen || !Array.isArray(moves) || moves.length < 2) return false;
  try {
    const chess = new Chess(fen);
    for (const uci of moves) {
      if (!uci || uci.length < 4) return false;
      const m = chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.length > 4 ? uci[4] : undefined,
      });
      if (!m) return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function fetchBatch(offset, length = 100) {
  const url = `https://datasets-server.huggingface.co/rows?dataset=Lichess%2Fchess-puzzles&config=default&split=train&offset=${offset}&length=${length}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "ChessForgeLocal/2.0" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} at offset ${offset}`);
  const data = await res.json();
  return (data.rows || []).map((r) => r.row);
}

async function main() {
  const collected = [];
  const seen = new Set();

  // Fetch 6 batches (600 raw puzzles) and keep top high-quality verified puzzles balanced across ratings
  const offsets = [0, 100, 200, 500, 1000, 2000];
  for (const offset of offsets) {
    console.log(`Fetching Lichess verified puzzles batch offset=${offset}...`);
    const rows = await fetchBatch(offset, 100);
    for (const row of rows) {
      if (!row || seen.has(row.PuzzleId)) continue;
      if ((row.Popularity ?? 0) < 82) continue;
      if ((row.Rating ?? 0) < 550 || (row.Rating ?? 0) > 2350) continue;

      const moves = String(row.Moves || "").trim().split(/\s+/);
      if (!isValidPuzzle(row.FEN, moves)) continue;

      seen.add(row.PuzzleId);
      const themes = Array.isArray(row.Themes)
        ? row.Themes
        : String(row.Themes || "").trim().split(/\s+/).filter(Boolean);

      collected.push({
        id: `lichess-${row.PuzzleId}`,
        fen: row.FEN,
        moves,
        rating: Number(row.Rating),
        themes,
        source: "lichess",
      });
    }
  }

  // Sort by rating for tidy inspection
  collected.sort((a, b) => a.rating - b.rating);

  const buckets = {
    "550-900": collected.filter((p) => p.rating < 900).length,
    "900-1200": collected.filter((p) => p.rating >= 900 && p.rating < 1200).length,
    "1200-1500": collected.filter((p) => p.rating >= 1200 && p.rating < 1500).length,
    "1500-1800": collected.filter((p) => p.rating >= 1500 && p.rating < 1800).length,
    "1800+": collected.filter((p) => p.rating >= 1800).length,
  };
  console.log(`Collected ${collected.length} real verified Lichess puzzles:`, buckets);

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(collected), "utf-8");
  console.log(`Saved to ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
