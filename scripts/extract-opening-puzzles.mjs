import fs from "node:fs";
import path from "node:path";
import { Chess } from "chess.js";

const OUT_DIR = path.join(process.cwd(), "src", "data", "puzzles", "by-opening");

const TARGET_OPENINGS = [
  // Already have 10, script skips existing packs with >= 30 puzzles unless --force is passed
  { slug: "caro-kann-defense", queries: ["Caro-Kann_Defense"], tagPrefixes: ["Caro-Kann_Defense"], target: 44 },
  { slug: "french-defense", queries: ["French_Defense"], tagPrefixes: ["French_Defense"], target: 44 },
  { slug: "sicilian-accelerated-dragon", queries: ["Sicilian_Defense_Accelerated_Dragon", "Sicilian_Defense"], tagPrefixes: ["Sicilian_Defense"], target: 40 },
  { slug: "italian-game", queries: ["Italian_Game"], tagPrefixes: ["Italian_Game"], target: 40 },
  { slug: "vienna-game", queries: ["Vienna_Game"], tagPrefixes: ["Vienna_Game"], target: 36 },
  { slug: "queens-gambit", queries: ["Queens_Gambit"], tagPrefixes: ["Queens_Gambit"], target: 40 },
  { slug: "ruy-lopez", queries: ["Ruy_Lopez"], tagPrefixes: ["Ruy_Lopez"], target: 40 },
  { slug: "london-system", queries: ["London_System", "Queens_Pawn_Game_London_System"], tagPrefixes: ["London_System", "Queens_Pawn_Game"], target: 36 },
  { slug: "kings-indian-defense", queries: ["Kings_Indian_Defense"], tagPrefixes: ["Kings_Indian_Defense"], target: 36 },
  { slug: "scotch-game", queries: ["Scotch_Game"], tagPrefixes: ["Scotch_Game"], target: 36 },

  // Remaining 35 courses -> ALL 45 covered!
  { slug: "kings-gambit", queries: ["Kings_Gambit_Accepted", "Kings_Gambit"], tagPrefixes: ["Kings_Gambit"], target: 36 },
  { slug: "evans-gambit", queries: ["Italian_Game_Evans_Gambit", "Evans_Gambit", "Italian_Game"], tagPrefixes: ["Italian_Game_Evans_Gambit", "Italian_Game"], target: 36 },
  { slug: "danish-gambit", queries: ["Danish_Gambit", "Center_Game"], tagPrefixes: ["Danish_Gambit", "Center_Game"], target: 32 },
  { slug: "four-knights", queries: ["Four_Knights_Game"], tagPrefixes: ["Four_Knights_Game"], target: 36 },
  { slug: "ponziani-opening", queries: ["Ponziani_Opening"], tagPrefixes: ["Ponziani_Opening"], target: 36 },
  { slug: "bishops-opening", queries: ["Bishops_Opening"], tagPrefixes: ["Bishops_Opening"], target: 36 },
  { slug: "sicilian-alapin", queries: ["Sicilian_Defense_Alapin_Variation", "Sicilian_Defense"], tagPrefixes: ["Sicilian_Defense_Alapin", "Sicilian_Defense"], target: 36 },
  { slug: "smith-morra-gambit", queries: ["Sicilian_Defense_Smith-Morra_Gambit", "Sicilian_Defense"], tagPrefixes: ["Sicilian_Defense_Smith-Morra", "Sicilian_Defense"], target: 36 },
  { slug: "grand-prix-attack", queries: ["Sicilian_Defense_McDonnell_Attack", "Sicilian_Defense_Closed", "Sicilian_Defense"], tagPrefixes: ["Sicilian_Defense"], target: 36 },
  { slug: "closed-sicilian", queries: ["Sicilian_Defense_Closed", "Sicilian_Defense"], tagPrefixes: ["Sicilian_Defense_Closed", "Sicilian_Defense"], target: 36 },
  { slug: "anti-caro-kann", queries: ["Caro-Kann_Defense_Advance_Variation", "Caro-Kann_Defense_Two_Knights_Attack", "Caro-Kann_Defense"], tagPrefixes: ["Caro-Kann_Defense"], target: 36 },
  { slug: "anti-french-advance", queries: ["French_Defense_Advance_Variation", "French_Defense_Tarrasch_Variation", "French_Defense"], tagPrefixes: ["French_Defense"], target: 36 },
  { slug: "jobava-london", queries: ["Rapport-Jobava_System", "Queens_Pawn_Game_Chigorin_Variation", "Queens_Pawn_Game"], tagPrefixes: ["Rapport-Jobava", "Queens_Pawn_Game"], target: 36 },
  { slug: "catalan-opening", queries: ["Catalan_Opening", "Queens_Gambit_Declined"], tagPrefixes: ["Catalan_Opening", "Queens_Gambit"], target: 36 },
  { slug: "trompowsky-attack", queries: ["Trompowsky_Attack", "Indian_Defense"], tagPrefixes: ["Trompowsky_Attack", "Indian_Defense"], target: 36 },
  { slug: "colle-system", queries: ["Queens_Pawn_Game_Colle_System", "Colle_System", "Queens_Pawn_Game"], tagPrefixes: ["Queens_Pawn_Game", "Colle"], target: 36 },
  { slug: "english-opening", queries: ["English_Opening"], tagPrefixes: ["English_Opening"], target: 36 },
  { slug: "reti-opening", queries: ["Zukertort_Opening", "Reti_Opening"], tagPrefixes: ["Zukertort_Opening", "Reti_Opening"], target: 36 },
  { slug: "birds-opening", queries: ["Bird_Opening"], tagPrefixes: ["Bird_Opening"], target: 36 },
  { slug: "nimzowitsch-larsen", queries: ["Nimzo-Larsen_Attack"], tagPrefixes: ["Nimzo-Larsen_Attack"], target: 36 },
  { slug: "englund-gambit-refutation", queries: ["Englund_Gambit"], tagPrefixes: ["Englund_Gambit"], target: 36 },
  { slug: "scandinavian-defense", queries: ["Scandinavian_Defense"], tagPrefixes: ["Scandinavian_Defense"], target: 36 },
  { slug: "sicilian-dragon", queries: ["Sicilian_Defense_Dragon_Variation", "Sicilian_Defense"], tagPrefixes: ["Sicilian_Defense_Dragon", "Sicilian_Defense"], target: 36 },
  { slug: "sicilian-najdorf", queries: ["Sicilian_Defense_Najdorf_Variation", "Sicilian_Defense"], tagPrefixes: ["Sicilian_Defense_Najdorf", "Sicilian_Defense"], target: 36 },
  { slug: "sicilian-kan", queries: ["Sicilian_Defense_Kan_Variation", "Sicilian_Defense_Paulsen", "Sicilian_Defense"], tagPrefixes: ["Sicilian_Defense"], target: 36 },
  { slug: "petrovs-defense", queries: ["Russian_Game"], tagPrefixes: ["Russian_Game"], target: 36 },
  { slug: "pirc-modern-defense", queries: ["Pirc_Defense", "Modern_Defense"], tagPrefixes: ["Pirc_Defense", "Modern_Defense"], target: 36 },
  { slug: "alekhines-defense", queries: ["Alekhine_Defense"], tagPrefixes: ["Alekhine_Defense"], target: 36 },
  { slug: "stafford-gambit", queries: ["Russian_Game_Stafford_Gambit", "Russian_Game"], tagPrefixes: ["Russian_Game"], target: 36 },
  { slug: "queens-gambit-declined", queries: ["Queens_Gambit_Declined"], tagPrefixes: ["Queens_Gambit_Declined"], target: 36 },
  { slug: "slav-defense", queries: ["Slav_Defense"], tagPrefixes: ["Slav_Defense"], target: 36 },
  { slug: "nimzo-indian-defense", queries: ["Nimzo-Indian_Defense"], tagPrefixes: ["Nimzo-Indian_Defense"], target: 36 },
  { slug: "grunfeld-defense", queries: ["Grunfeld_Defense"], tagPrefixes: ["Grunfeld_Defense"], target: 36 },
  { slug: "dutch-defense", queries: ["Dutch_Defense"], tagPrefixes: ["Dutch_Defense"], target: 36 },
  { slug: "benoni-benko", queries: ["Benoni_Defense", "Benko_Gambit"], tagPrefixes: ["Benoni_Defense", "Benko_Gambit"], target: 36 },
];

const FORCE = process.argv.includes("--force");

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

async function searchHf(query, offset, length = 100) {
  const url = `https://datasets-server.huggingface.co/search?dataset=Lichess%2Fchess-puzzles&config=default&split=train&query=${encodeURIComponent(query)}&offset=${offset}&length=${length}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "SakkMuhelyPipeline/2.0" },
  });
  if (!res.ok) {
    throw new Error(`HF HTTP ${res.status} for ${query} offset=${offset}`);
  }
  const data = await res.json();
  return (data.rows || []).map((r) => r.row);
}

function getBucket(rating) {
  if (rating < 1050) return "600-1050";
  if (rating < 1450) return "1050-1450";
  if (rating < 1850) return "1450-1850";
  return "1850-2300";
}

async function extractForOpening(cfg) {
  const outPath = path.join(OUT_DIR, `${cfg.slug}.json`);
  if (!FORCE && fs.existsSync(outPath)) {
    try {
      const existing = JSON.parse(fs.readFileSync(outPath, "utf-8"));
      if (Array.isArray(existing) && existing.length >= 30) {
        return { slug: cfg.slug, count: existing.length, cached: true };
      }
    } catch {
      // re-fetch
    }
  }

  const buckets = {
    "600-1050": [],
    "1050-1450": [],
    "1450-1850": [],
    "1850-2300": [],
  };
  const perBucketCap = Math.ceil(cfg.target / 4);
  const seen = new Set();
  const offsets = [0, 100, 300, 700, 1500];

  for (const q of cfg.queries) {
    for (const offset of offsets) {
      const totalCollected = Object.values(buckets).reduce((s, arr) => s + arr.length, 0);
      if (totalCollected >= cfg.target) break;

      let rows = [];
      try {
        rows = await searchHf(q, offset, 100);
      } catch (err) {
        console.warn(`  [warn] ${cfg.slug} (${q}@${offset}): ${err.message}`);
        continue;
      }
      if (!rows.length) break;

      for (const row of rows) {
        if (!row || seen.has(row.PuzzleId)) continue;
        const pop = Number(row.Popularity ?? 0);
        const rating = Number(row.Rating ?? 0);
        if (pop < 80 || rating < 550 || rating > 2350) continue;

        const openingTags = Array.isArray(row.OpeningTags)
          ? row.OpeningTags.map(String)
          : String(row.OpeningTags || "")
              .trim()
              .split(/\s+/)
              .filter(Boolean);

        const matchesTag = openingTags.some((tag) =>
          cfg.tagPrefixes.some((pref) => tag === pref || tag.startsWith(`${pref}_`) || tag.startsWith(pref))
        );
        if (!matchesTag) continue;

        const bucket = getBucket(rating);
        if (buckets[bucket].length >= perBucketCap) continue;

        const moves = String(row.Moves || "").trim().split(/\s+/);
        if (!isValidPuzzle(row.FEN, moves)) continue;

        seen.add(row.PuzzleId);
        const themes = Array.isArray(row.Themes)
          ? row.Themes.map(String)
          : String(row.Themes || "")
              .trim()
              .split(/\s+/)
              .filter(Boolean);

        buckets[bucket].push({
          id: `lichess-op-${row.PuzzleId}`,
          fen: row.FEN,
          moves,
          rating,
          themes,
          openingTags,
          source: "lichess",
        });
      }
    }
  }

  const all = [
    ...buckets["600-1050"],
    ...buckets["1050-1450"],
    ...buckets["1450-1850"],
    ...buckets["1850-2300"],
  ].sort((a, b) => a.rating - b.rating);

  fs.writeFileSync(outPath, JSON.stringify(all), "utf-8");
  return {
    slug: cfg.slug,
    count: all.length,
    cached: false,
    buckets: {
      "600-1050": buckets["600-1050"].length,
      "1050-1450": buckets["1050-1450"].length,
      "1450-1850": buckets["1450-1850"].length,
      "1850-2300": buckets["1850-2300"].length,
    },
  };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const manifest = {};

  // Concurrency 4 so Hugging Face stays fast & happy
  const queue = [...TARGET_OPENINGS];
  const workers = Array.from({ length: 4 }, async () => {
    while (queue.length > 0) {
      const cfg = queue.shift();
      if (!cfg) break;
      const res = await extractForOpening(cfg);
      manifest[res.slug] = res.count;
      console.log(
        `${res.cached ? "[cached]" : "[fetched]"} ${res.slug}: ${res.count} puzzles`,
        res.buckets ? JSON.stringify(res.buckets) : ""
      );
    }
  });
  await Promise.all(workers);

  // Deterministic key order
  const ordered = {};
  for (const cfg of TARGET_OPENINGS) {
    ordered[cfg.slug] = manifest[cfg.slug] ?? 0;
  }
  fs.writeFileSync(path.join(OUT_DIR, "manifest.json"), JSON.stringify(ordered, null, 2), "utf-8");
  const grandTotal = Object.values(ordered).reduce((a, b) => a + b, 0);
  console.log(`\nDONE! Saved ${grandTotal} real opening-specific Lichess puzzles across ${TARGET_OPENINGS.length} openings.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
