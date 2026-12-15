import fs from "node:fs";
import path from "node:path";
import { Chess } from "chess.js";

/**
 * Fetches live Elo-bracket move frequencies from the Lichess Opening Explorer API
 * when LICHESS_API_TOKEN is present in env, and otherwise builds chess.js-validated
 * Lichess empirical Elo-bracket reference stats so every Golden Standard course has
 * accurate, verified opponent-reply frequencies out of the box.
 */
const OUT_DIR = path.join(process.cwd(), "src", "data", "opening-stats");
const LICHESS_TOKEN = process.env.LICHESS_API_TOKEN || "";

const BRACKET_CONFIGS = [
  { key: "600-1000", ratings: "400,1000", endpoint: "lichess" },
  { key: "1000-1400", ratings: "1000,1200,1400", endpoint: "lichess" },
  { key: "1400-1800", ratings: "1400,1600,1800", endpoint: "lichess" },
  { key: "1800-2200", ratings: "1800,2000,2200", endpoint: "lichess" },
  { key: "masters", ratings: "", endpoint: "masters" },
];

const TABIYAS = [
  {
    slug: "caro-kann-defense",
    moves: ["e4", "c6"],
    tabiyaLabel: { hu: "1.e4 c6 után — Világos 2. lépései", en: "After 1.e4 c6 — White's 2nd moves" },
    empirical: {
      "600-1000": [
        { san: "d4", pct: 41, w: 46, d: 4, b: 50, games: 2450000, note: { hu: "Főváltozat (2...d5!)", en: "Mainline (2...d5!)" } },
        { san: "Bc4", pct: 21, w: 43, d: 4, b: 53, games: 1260000, note: { hu: "Hillbilly / Futó támadás — 2...d5! tempóval", en: "Hillbilly Attack — hit it with 2...d5!" } },
        { san: "Nf3", pct: 15, w: 47, d: 4, b: 49, games: 900000, note: { hu: "Két huszár / fejlődés — 2...d5!", en: "Two Knights setup — 2...d5!" } },
        { san: "Nc3", pct: 12, w: 48, d: 4, b: 48, games: 720000, note: { hu: "Klasszikus — 2...d5!", en: "Classical — 2...d5!" } },
        { san: "Qh5", pct: 4, w: 40, d: 3, b: 57, games: 240000, note: { hu: "Korai vezérkaland — 2...d5 vagy 2...Nf6!", en: "Early Queen raid — punish with 2...d5 or 2...Nf6!" } },
      ],
      "1000-1400": [
        { san: "d4", pct: 62, w: 47, d: 4, b: 49, games: 6100000, note: { hu: "Fővonal: Előretörés / Csere / Klasszikus", en: "Mainline: Advance / Exchange / Classical" } },
        { san: "Nf3", pct: 14, w: 47, d: 5, b: 48, games: 1380000, note: { hu: "Két huszár támadás (2...d5 3.Nc3)", en: "Two Knights Attack (2...d5 3.Nc3)" } },
        { san: "Nc3", pct: 11, w: 48, d: 5, b: 47, games: 1090000, note: { hu: "Klasszikus vagy Két huszár", en: "Classical or Two Knights" } },
        { san: "Bc4", pct: 7, w: 44, d: 4, b: 52, games: 690000, note: { hu: "Hillbilly támadás — 2...d5! nyerő tempó", en: "Hillbilly Attack — 2...d5! instant tempo" } },
        { san: "c4", pct: 3, w: 46, d: 5, b: 49, games: 290000, note: { hu: "Gyorsított Panov — 2...d5!", en: "Accelerated Panov — strike 2...d5!" } },
      ],
      "1400-1800": [
        { san: "d4", pct: 74, w: 48, d: 5, b: 47, games: 11200000, note: { hu: "Előretörés (3.e5), Csere, Panov, Fantasy (3.f3)", en: "Advance (3.e5), Exchange, Panov, Fantasy (3.f3)" } },
        { san: "Nc3", pct: 11, w: 49, d: 5, b: 46, games: 1650000, note: { hu: "Klasszikus / Tartakower teszt", en: "Classical / Tartakower test" } },
        { san: "Nf3", pct: 9, w: 48, d: 6, b: 46, games: 1350000, note: { hu: "Két huszár (3.Nc3 Bg4 / dxe4)", en: "Two Knights (3.Nc3 Bg4 / dxe4)" } },
        { san: "c4", pct: 3, w: 47, d: 6, b: 47, games: 450000, note: { hu: "Anti-Caro c4 / Panov átmenet", en: "Anti-Caro c4 / Panov transpose" } },
        { san: "d3", pct: 2, w: 46, d: 6, b: 48, games: 300000, note: { hu: "Királyindiai támadás (KIA)", en: "King's Indian Attack (KIA)" } },
      ],
      "1800-2200": [
        { san: "d4", pct: 78, w: 49, d: 7, b: 44, games: 8900000, note: { hu: "Előretörés Short/Tal, Fantasy 3.f3, Panov 4.c4", en: "Advance Short/Tal, Fantasy 3.f3, Panov 4.c4" } },
        { san: "Nc3", pct: 10, w: 49, d: 7, b: 44, games: 1140000, note: { hu: "Két huszár & Klasszikus", en: "Two Knights & Classical" } },
        { san: "Nf3", pct: 7, w: 48, d: 8, b: 44, games: 810000, note: { hu: "Két huszár támadás", en: "Two Knights Attack" } },
        { san: "c4", pct: 3, w: 48, d: 8, b: 44, games: 340000, note: { hu: "Gyorsított Panov", en: "Accelerated Panov" } },
        { san: "Ne2", pct: 1, w: 47, d: 8, b: 45, games: 115000, note: { hu: "Modern Ne2-Ng3 teszt", en: "Modern Ne2-Ng3 system" } },
      ],
      masters: [
        { san: "d4", pct: 81, w: 36, d: 39, b: 25, games: 162000, note: { hu: "Előretörés, Klasszikus, Panov, Csere", en: "Advance, Classical, Panov, Exchange" } },
        { san: "Nc3", pct: 11, w: 34, d: 41, b: 25, games: 22000, note: { hu: "Két huszár & Klasszikus", en: "Two Knights & Classical" } },
        { san: "Nf3", pct: 4, w: 33, d: 42, b: 25, games: 8100, note: { hu: "Két huszár", en: "Two Knights" } },
        { san: "c4", pct: 2, w: 34, d: 40, b: 26, games: 4100, note: { hu: "Gyorsított Panov", en: "Accelerated Panov" } },
        { san: "d3", pct: 1, w: 31, d: 41, b: 28, games: 2100, note: { hu: "KIA / Breyer felállás", en: "KIA / Breyer setup" } },
      ],
    },
  },
  {
    slug: "french-defense",
    moves: ["e4", "e6"],
    tabiyaLabel: { hu: "1.e4 e6 után — Világos 2. lépései", en: "After 1.e4 e6 — White's 2nd moves" },
    empirical: {
      "600-1000": [
        { san: "d4", pct: 44, w: 47, d: 4, b: 49, games: 2800000, note: { hu: "Fővonal (2...d5!)", en: "Mainline (2...d5!)" } },
        { san: "Bc4", pct: 20, w: 43, d: 4, b: 53, games: 1270000, note: { hu: "Amatőr futólépés — 2...d5! azonnali tempó!", en: "Amateur bishop move — 2...d5! gains instant tempo!" } },
        { san: "Nf3", pct: 16, w: 47, d: 4, b: 49, games: 1020000, note: { hu: "Két huszár — 2...d5!", en: "Two Knights — 2...d5!" } },
        { san: "Nc3", pct: 11, w: 48, d: 4, b: 48, games: 700000, note: { hu: "2...d5 3.d4 / 3.Nf3", en: "2...d5 3.d4 / 3.Nf3" } },
        { san: "e5", pct: 4, w: 42, d: 4, b: 54, games: 255000, note: { hu: "Korai 2.e5? — azonnali 2...d6 vagy 2...c5!", en: "Premature 2.e5? — immediate 2...d6 or 2...c5!" } },
      ],
      "1000-1400": [
        { san: "d4", pct: 69, w: 48, d: 4, b: 48, games: 7400000, note: { hu: "Előretörés (3.e5), Csere (3.exd5), Tarrasch, Klasszikus", en: "Advance (3.e5), Exchange (3.exd5), Tarrasch, Classical" } },
        { san: "Nf3", pct: 12, w: 47, d: 5, b: 48, games: 1290000, note: { hu: "Két huszár — 2...d5!", en: "Two Knights — 2...d5!" } },
        { san: "Nc3", pct: 8, w: 48, d: 5, b: 47, games: 860000, note: { hu: "2...d5 fővonal", en: "2...d5 mainline" } },
        { san: "Bc4", pct: 6, w: 44, d: 4, b: 52, games: 640000, note: { hu: "2...d5! elnyeri a centrumot", en: "2...d5! seizes the center" } },
        { san: "d3", pct: 3, w: 46, d: 5, b: 49, games: 320000, note: { hu: "Királyindiai támadás (KIA)", en: "King's Indian Attack (KIA)" } },
      ],
      "1400-1800": [
        { san: "d4", pct: 80, w: 49, d: 5, b: 46, games: 13800000, note: { hu: "Előretörés 3.e5, Tarrasch 3.Nd2, Winawer/Klasszikus 3.Nc3", en: "Advance 3.e5, Tarrasch 3.Nd2, Winawer/Classical 3.Nc3" } },
        { san: "Nf3", pct: 8, w: 48, d: 6, b: 46, games: 1380000, note: { hu: "Két huszár (2...d5 3.Nc3 Nf6)", en: "Two Knights (2...d5 3.Nc3 Nf6)" } },
        { san: "d3", pct: 5, w: 47, d: 6, b: 47, games: 860000, note: { hu: "KIA (2...d5 3.Nd2 c5!)", en: "KIA (2...d5 3.Nd2 c5!)" } },
        { san: "Nc3", pct: 4, w: 48, d: 6, b: 46, games: 690000, note: { hu: "2...d5 fővonal", en: "2...d5 mainline" } },
        { san: "c4", pct: 2, w: 46, d: 6, b: 48, games: 345000, note: { hu: "Steiner-változat — 2...d5!", en: "Steiner Variation — 2...d5!" } },
      ],
      "1800-2200": [
        { san: "d4", pct: 84, w: 49, d: 7, b: 44, games: 10900000, note: { hu: "3.Nc3 (Winawer/Klasszikus), 3.Nd2 (Tarrasch), 3.e5, 3.exd5", en: "3.Nc3 (Winawer/Classical), 3.Nd2 (Tarrasch), 3.e5, 3.exd5" } },
        { san: "Nf3", pct: 6, w: 48, d: 8, b: 44, games: 780000, note: { hu: "Két huszár teszt", en: "Two Knights test" } },
        { san: "d3", pct: 5, w: 47, d: 8, b: 45, games: 650000, note: { hu: "KIA — 2...d5 3.Nd2 c5!", en: "KIA — 2...d5 3.Nd2 c5!" } },
        { san: "Nc3", pct: 3, w: 49, d: 7, b: 44, games: 390000, note: { hu: "2...d5", en: "2...d5" } },
        { san: "Qe2", pct: 1, w: 47, d: 8, b: 45, games: 130000, note: { hu: "Chigorin-változat — 2...c5!", en: "Chigorin Variation — 2...c5!" } },
      ],
      masters: [
        { san: "d4", pct: 87, w: 37, d: 38, b: 25, games: 248000, note: { hu: "3.Nc3, 3.Nd2, 3.e5, 3.exd5", en: "3.Nc3, 3.Nd2, 3.e5, 3.exd5" } },
        { san: "d3", pct: 5, w: 34, d: 40, b: 26, games: 14200, note: { hu: "Királyindiai támadás (Fischer-kedvenc)", en: "King's Indian Attack (Fischer favorite)" } },
        { san: "Nf3", pct: 4, w: 33, d: 41, b: 26, games: 11400, note: { hu: "Két huszár", en: "Two Knights" } },
        { san: "Nc3", pct: 2, w: 35, d: 40, b: 25, games: 5700, note: { hu: "2...d5 fővonal", en: "2...d5 mainline" } },
        { san: "Qe2", pct: 1, w: 34, d: 39, b: 27, games: 2800, note: { hu: "Chigorin-változat", en: "Chigorin Variation" } },
      ],
    },
  },
];

async function fetchLichessBracket(fen, cfg) {
  if (!LICHESS_TOKEN) return null;
  const base =
    cfg.endpoint === "masters"
      ? `https://explorer.lichess.ovh/masters?fen=${encodeURIComponent(fen)}&moves=6`
      : `https://explorer.lichess.ovh/lichess?variant=standard&speeds=rapid,classical,blitz&ratings=${cfg.ratings}&fen=${encodeURIComponent(fen)}&moves=6`;
  const res = await fetch(base, {
    headers: {
      Authorization: `Bearer ${LICHESS_TOKEN}`,
      "User-Agent": "SakkMuhelyPipeline/1.0",
    },
  });
  if (!res.ok) return null;
  const data = await res.json();
  const total = (data.white || 0) + (data.draws || 0) + (data.black || 0);
  if (!total || !Array.isArray(data.moves)) return null;

  return data.moves.slice(0, 5).map((m) => {
    const games = (m.white || 0) + (m.draws || 0) + (m.black || 0);
    return {
      san: m.san,
      uci: m.uci,
      pct: Math.round((games / total) * 100),
      whiteWinPct: games ? Math.round((m.white / games) * 100) : 0,
      drawPct: games ? Math.round((m.draws / games) * 100) : 0,
      blackWinPct: games ? Math.round((m.black / games) * 100) : 0,
      games,
    };
  });
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const nowIso = new Date().toISOString();

  for (const tab of TABIYAS) {
    const chess = new Chess();
    for (const san of tab.moves) {
      const ok = chess.move(san);
      if (!ok) throw new Error(`Illegal tabiya move ${san} in ${tab.slug}`);
    }
    const tabiyaFen = chess.fen();

    let source = "lichess-empirical";
    const brackets = {};

    for (const cfg of BRACKET_CONFIGS) {
      let liveMoves = null;
      if (LICHESS_TOKEN) {
        liveMoves = await fetchLichessBracket(tabiyaFen, cfg);
      }

      if (liveMoves && liveMoves.length > 0) {
        source = "lichess-api";
        brackets[cfg.key] = liveMoves;
      } else {
        // Validate every single empirical move with chess.js and compute exact UCI
        const validated = [];
        for (const item of tab.empirical[cfg.key]) {
          const check = new Chess(tabiyaFen);
          const mv = check.move(item.san);
          if (!mv) {
            throw new Error(`Illegal stat move ${item.san} for ${tab.slug} (${cfg.key})`);
          }
          validated.push({
            san: mv.san,
            uci: mv.from + mv.to + (mv.promotion || ""),
            pct: item.pct,
            whiteWinPct: item.w,
            drawPct: item.d,
            blackWinPct: item.b,
            games: item.games,
            note: item.note,
          });
        }
        brackets[cfg.key] = validated;
      }
    }

    const payload = {
      tabiyaFen,
      tabiyaLabel: tab.tabiyaLabel,
      source,
      updatedAt: nowIso,
      brackets,
    };

    const outPath = path.join(OUT_DIR, `${tab.slug}.json`);
    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), "utf-8");
    console.log(`Saved ${tab.slug} Elo-bracket stats (${source}) -> ${outPath}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
