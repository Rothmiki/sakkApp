/**
 * Stockfish 19 STRICT Multi-Move GM Brilliancy & Knockout Miner (v2)
 *
 * Enforces:
 *   - ZERO 1-move puzzles: EVERY puzzle requires 2 to 4 full user moves (4, 6, or 8 UCI entries incl. setup)!
 *   - User plays EVERY SINGLE MOVE of the combination all the way through (no random unplayed PV tail).
 *   - Real tactical payoff ONLY: forced checkmate (M2-M4), genuine sacrifice (Queen/Rook/Exchange/Piece),
 *     horizon-effect quiet killer, or decisive material/tactical knockout (>= +3 net material or >= +420 cp!).
 *   - Strict MultiPV=2 uniqueness on EVERY required user move so there are no frustrating ambiguities.
 */

import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { Chess } = require("chess.js");

const ROOT = process.cwd();
const SF_PATH = path.join(ROOT, "public", "stockfish", "stockfish-19-lite-single.js");
const OUT_PATH = path.join(ROOT, "src", "data", "puzzles", "gm-brilliancies.json");

const TOP_GMS = [
  { handle: "MagnusCarlsen", display: "Magnus Carlsen" },
  { handle: "Hikaru", display: "Hikaru Nakamura" },
  { handle: "Firouzja2003", display: "Alireza Firouzja" },
  { handle: "Duhless", display: "Daniil Dubov" },
  { handle: "FabianoCaruana", display: "Fabiano Caruana" },
  { handle: "DanielNaroditsky", display: "Daniel Naroditsky" },
  { handle: "Jospem", display: "José Martínez (Jospem)" },
  { handle: "Oleksandr_Bortnyk", display: "Oleksandr Bortnyk" },
  { handle: "LyonBeast", display: "Maxime Vachier-Lagrave" },
  { handle: "AnishGiri", display: "Anish Giri" },
  { handle: "HansOnTwitch", display: "Hans Niemann" },
  { handle: "GMWSO", display: "Wesley So" },
  { handle: "NihalSarin", display: "Nihal Sarin" },
  { handle: "lachesisQ", display: "Ian Nepomniachtchi" },
];

const PIECE_VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function materialDiffFor(chess, color) {
  let score = 0;
  for (const row of chess.board()) {
    for (const sq of row) {
      if (!sq) continue;
      const v = PIECE_VAL[sq.type] || 0;
      score += sq.color === color ? v : -v;
    }
  }
  return score;
}

function matchCourseSlug(openingName, side) {
  const lower = (openingName || "").toLowerCase();
  const pairs = [
    [["italian", "giuoco", "two knights"], side === "black" ? "two-knights-e5-defense" : "italian-game"],
    [["vienna"], side === "black" ? "two-knights-e5-defense" : "vienna-game"],
    [["ruy lopez", "spanish"], side === "black" ? "two-knights-e5-defense" : "ruy-lopez"],
    [["scotch"], side === "black" ? "two-knights-e5-defense" : "scotch-game"],
    [["four knights", "three knights"], side === "black" ? "two-knights-e5-defense" : "four-knights"],
    [["london"], side === "black" ? "anti-flank-irregular" : "london-system"],
    [["jobava"], side === "black" ? "anti-flank-irregular" : "jobava-london"],
    [["queen's gambit", "queens gambit", "qgd"], side === "black" ? "queens-gambit-declined" : "queens-gambit"],
    [["catalan"], side === "black" ? "queens-gambit-declined" : "catalan-opening"],
    [["caro-kann", "caro kann"], side === "white" ? "anti-caro-kann" : "caro-kann-defense"],
    [["french"], side === "white" ? "anti-french-advance" : "french-defense"],
    [["scandinavian"], side === "white" ? "italian-game" : "scandinavian-defense"],
    [["sicilian"], side === "white" ? "sicilian-alapin" : "sicilian-najdorf"],
    [["king's indian", "kings indian"], side === "white" ? "london-system" : "kings-indian-defense"],
    [["slav"], side === "white" ? "queens-gambit" : "slav-defense"],
    [["nimzo-indian"], side === "white" ? "queens-gambit" : "nimzo-indian-defense"],
    [["grunfeld", "grünfeld"], side === "white" ? "queens-gambit" : "grunfeld-defense"],
    [["english"], side === "black" ? "anti-flank-irregular" : "english-opening"],
    [["reti", "réti"], side === "black" ? "anti-flank-irregular" : "reti-opening"],
    [["petrov", "russian"], side === "white" ? "italian-game" : "petrovs-defense"],
    [["pirc", "modern"], side === "white" ? "italian-game" : "pirc-modern-defense"],
  ];
  for (const [terms, slug] of pairs) {
    if (terms.some((t) => lower.includes(t))) return slug;
  }
  return null;
}

class LocalStockfish {
  constructor() {
    this.child = spawn(process.execPath, [SF_PATH], { stdio: ["pipe", "pipe", "pipe"] });
    this.buf = [];
    this.child.stdout.on("data", (chunk) => {
      for (const l of chunk.toString().split(/\r?\n/)) {
        const s = l.trim();
        if (s) this.buf.push(s);
      }
    });
  }

  send(cmd) {
    this.child.stdin.write(cmd + "\n");
  }

  waitFor(prefix, timeoutMs = 8000) {
    return new Promise((resolve) => {
      const start = Date.now();
      const iv = setInterval(() => {
        const idx = this.buf.findIndex((l) => l.startsWith(prefix));
        if (idx >= 0 || Date.now() - start > timeoutMs) {
          clearInterval(iv);
          resolve(this.buf.splice(0, this.buf.length));
        }
      }, 15);
    });
  }

  async init() {
    this.send("uci");
    await this.waitFor("uciok");
    this.send("setoption name Hash value 64");
    this.send("isready");
    await this.waitFor("readyok");
  }

  async evalMultiPv(fen, depth, multiPv = 2) {
    this.send(`setoption name MultiPV value ${multiPv}`);
    this.send("isready");
    await this.waitFor("readyok");
    this.send(`position fen ${fen}`);
    this.send(`go depth ${depth}`);
    const out = await this.waitFor("bestmove", 10000);
    const lines = new Map();
    for (const l of out) {
      if (l.startsWith("info ") && l.includes(" score ") && l.includes(" pv ")) {
        const mpv = parseInt(l.match(/\bmultipv (\d+)/)?.[1] || "1", 10);
        const cpM = l.match(/\bscore cp (-?\d+)/);
        const mateM = l.match(/\bscore mate (-?\d+)/);
        const pvM = l.match(/\bpv (.+)$/);
        if (!pvM) continue;
        let cp = 0;
        let mate = null;
        if (mateM) {
          mate = parseInt(mateM[1], 10);
          cp = mate > 0 ? 15000 - mate * 100 : -15000 - mate * 100;
        } else if (cpM) {
          cp = parseInt(cpM[1], 10);
        }
        lines.set(mpv, {
          multipv: mpv,
          cp,
          mate,
          pv: pvM[1].trim().split(/\s+/),
        });
      }
    }
    return Array.from(lines.values()).sort((a, b) => a.multipv - b.multipv);
  }

  close() {
    try {
      this.send("quit");
      this.child.kill();
    } catch {
      // ignore
    }
  }
}

function classifyCombination(fenBeforeMove, solutionMovesWithoutSetup, shallowTop, deepTop, deepSecond) {
  const c = new Chess(fenBeforeMove);
  const heroColor = c.turn();
  const matStart = materialDiffFor(c, heroColor);
  const firstUci = solutionMovesWithoutSetup[0];
  const m1 = c.move({
    from: firstUci.slice(0, 2),
    to: firstUci.slice(2, 4),
    promotion: firstUci.length > 4 ? firstUci[4] : undefined,
  });
  if (!m1) return null;

  const isCapture = Boolean(m1.captured);
  const isCheck = c.inCheck();

  // Replay the full user combination to measure sacrifice dip AND net material gained at the climax!
  const sim = new Chess(fenBeforeMove);
  let maxMaterialDip = 0;
  let endsInCheckmate = false;
  let hasQueenSac = false;
  let hasRookSac = false;
  let hasMinorSac = false;

  for (let i = 0; i < solutionMovesWithoutSetup.length; i++) {
    const u = solutionMovesWithoutSetup[i];
    const oppColor = sim.turn() === "w" ? "b" : "w";
    const mv = sim.move({
      from: u.slice(0, 2),
      to: u.slice(2, 4),
      promotion: u.length > 4 ? u[4] : undefined,
    });
    if (!mv) break;

    if (i % 2 === 0) {
      // Hero's move: check if piece offered en prise
      const pVal = PIECE_VAL[mv.piece] || 0;
      const cVal = mv.captured ? PIECE_VAL[mv.captured] || 0 : 0;
      const attackers = sim.attackers(mv.to, oppColor).length;
      if (attackers > 0 && pVal - cVal >= 2) {
        if (mv.piece === "q") hasQueenSac = true;
        else if (mv.piece === "r") hasRookSac = true;
        else if (mv.piece === "b" || mv.piece === "n") hasMinorSac = true;
      }
    } else {
      const dip = matStart - materialDiffFor(sim, heroColor);
      if (dip > maxMaterialDip) maxMaterialDip = dip;
    }
    if (sim.isCheckmate()) endsInCheckmate = true;
  }

  const netMaterialGain = materialDiffFor(sim, heroColor) - matStart;
  const shallowMissedBest = !shallowTop || shallowTop.pv[0] !== firstUci;
  const shallowUndervaluedCp = shallowTop ? deepTop.cp - shallowTop.cp : 0;
  const isHorizonEffect = shallowMissedBest || shallowUndervaluedCp >= 110;
  const isForcedMate = endsInCheckmate || (deepTop.mate !== null && deepTop.mate > 0 && deepTop.mate <= 5);

  // STRICT QUALITY BAR: Must have genuine knockout payoff (Mate, >= +3 material won, OR >= +420 cp sacrifice/horizon!)
  const hasRealPayoff =
    isForcedMate ||
    netMaterialGain >= 3 ||
    (deepTop.cp >= 420 && (hasQueenSac || hasRookSac || hasMinorSac || maxMaterialDip >= 2 || isHorizonEffect || (!isCapture && !isCheck)));

  if (!hasRealPayoff) return null;

  let brilliancyType = "deep_tactic";
  let badge = "great";
  const themes = [];

  if (hasQueenSac || (m1.piece === "q" && maxMaterialDip >= 5)) {
    brilliancyType = "queen_sac";
    badge = "brilliant";
    themes.push("sacrifice", "queenSacrifice");
  } else if (hasRookSac || (m1.piece === "r" && maxMaterialDip >= 2)) {
    brilliancyType = maxMaterialDip >= 4 ? "rook_sac" : "exchange_sac";
    badge = "brilliant";
    themes.push("sacrifice", "exchangeSacrifice");
  } else if (hasMinorSac || ((m1.piece === "b" || m1.piece === "n") && maxMaterialDip >= 2)) {
    brilliancyType = "piece_sac";
    badge = "brilliant";
    themes.push("sacrifice");
  } else if (isForcedMate) {
    brilliancyType = "mating_net";
    badge = isHorizonEffect || maxMaterialDip >= 2 || (!isCapture && !isCheck) ? "brilliant" : "great";
    themes.push(deepTop.mate === 2 ? "mateIn2" : "mateIn3");
  } else if (!isCapture && !isCheck) {
    brilliancyType = "quiet_killer";
    badge = "brilliant";
    themes.push("quietMove");
  } else {
    brilliancyType = "deep_tactic";
    badge = isHorizonEffect ? "brilliant" : "great";
  }

  if (isHorizonEffect) themes.push("horizonEffect");
  if (isForcedMate) themes.push("mate");
  if (netMaterialGain >= 3) themes.push("tactics");

  return {
    brilliancyType,
    badge,
    isHorizonEffect,
    shallowMissedBest,
    shallowEvalCp: shallowTop?.cp ?? 0,
    deepEvalCp: deepTop.cp,
    deepMate: deepTop.mate,
    gapCp: deepSecond ? deepTop.cp - deepSecond.cp : 500,
    netMaterialGain,
    endsInCheckmate,
    san: m1.san,
    isQuiet: !isCapture && !isCheck,
    themes: Array.from(new Set(themes)),
  };
}

function buildComboNotes(meta, heroName, heroSan, pvSan, playerMovesCount) {
  const seq = pvSan.join(" ");
  const payoffHu = meta.endsInCheckmate || (meta.deepMate && meta.deepMate > 0)
    ? "kényszerített sakk-mattal zárul"
    : meta.netMaterialGain >= 3
    ? `tiszta +${meta.netMaterialGain} gyalognyi anyagi előnyt nyer`
    : `döntő (+${(Math.min(1500, meta.deepEvalCp) / 100).toFixed(1)}) pozíciós/taktikai csapást mér`;

  const payoffEn = meta.endsInCheckmate || (meta.deepMate && meta.deepMate > 0)
    ? "culminates in forced checkmate"
    : meta.netMaterialGain >= 3
    ? `wins a decisive +${meta.netMaterialGain} points of material`
    : `creates a crushing (+${(Math.min(1500, meta.deepEvalCp) / 100).toFixed(1)}) tactical knockout`;

  const horizonHu = meta.shallowMissedBest
    ? " A felszínes (depth 5) motor elsőre észre sem vette ezt az ötletet!"
    : meta.deepEvalCp - meta.shallowEvalCp >= 110
    ? ` A sekély keresés elsőre alulértékelte (${(meta.shallowEvalCp / 100).toFixed(1)} → +${(Math.min(1500, meta.deepEvalCp) / 100).toFixed(1)}).`
    : "";

  const horizonEn = meta.shallowMissedBest
    ? " Shallow (depth 5) search missed this idea completely on first glance!"
    : meta.deepEvalCp - meta.shallowEvalCp >= 110
    ? ` Shallow search initially undervalued it (${(meta.shallowEvalCp / 100).toFixed(1)} → +${(Math.min(1500, meta.deepEvalCp) / 100).toFixed(1)}).`
    : "";

  const prefixMap = {
    queen_sac: { hu: "VEZÉRÁLDOZAT (!!)", en: "QUEEN SACRIFICE (!!)" },
    rook_sac: { hu: "BÁSTYAÁLDOZAT (!!)", en: "ROOK SACRIFICE (!!)" },
    exchange_sac: { hu: "MINŐSÉGÁLDOZAT (!!)", en: "EXCHANGE SACRIFICE (!!)" },
    piece_sac: { hu: "TISZTÁLDOZAT (!!)", en: "PIECE SACRIFICE (!!)" },
    quiet_killer: { hu: "CSENDES GYILKOS (!!)", en: "QUIET KILLER (!!)" },
    mating_net: { hu: "MATTKOMBINÁCIÓ", en: "MATING COMBINATION" },
    deep_tactic: { hu: "MÉLY KOMBINÁCIÓ", en: "DEEP COMBINATION" },
  };
  const pr = prefixMap[meta.brilliancyType] || prefixMap.deep_tactic;

  return {
    hu: `${pr.hu}: ${heroName} ${playerMovesCount}-lépéses kombinációja (${seq}) a(z) ${heroSan} lépéssel indul és ${payoffHu}.${horizonHu}`,
    en: `${pr.en}: ${heroName}'s ${playerMovesCount}-move combination (${seq}) starts with ${heroSan} and ${payoffEn}.${horizonEn}`,
  };
}

function estimateRating(meta, playerMovesCount) {
  let r = 1250 + Math.max(0, playerMovesCount - 2) * 240;
  if (meta.isHorizonEffect) r += 200;
  if (meta.isQuiet) r += 220;
  if (["queen_sac", "rook_sac", "exchange_sac", "piece_sac"].includes(meta.brilliancyType)) r += 160;
  return Math.max(1200, Math.min(2450, Math.round(r / 10) * 10));
}

async function fetchGmGames(handle, maxGames = 24) {
  const res = await fetch(`https://api.chess.com/pub/player/${handle.toLowerCase()}/games/archives`, {
    headers: { "User-Agent": "SakkMuhely/1.0" },
  });
  if (!res.ok) return [];
  const data = await res.json();
  const archives = (data.archives || []).slice(-4).reverse();
  const picked = [];
  for (const url of archives) {
    if (picked.length >= maxGames) break;
    const r = await fetch(url, { headers: { "User-Agent": "SakkMuhely/1.0" } });
    if (!r.ok) continue;
    const d = await r.json();
    for (const g of (d.games || []).reverse()) {
      if (g.rules !== "chess" || !g.pgn) continue;
      if (!["blitz", "rapid"].includes((g.time_class || "").toLowerCase())) continue;
      const isW = (g.white?.username || "").toLowerCase() === handle.toLowerCase();
      const gmWon = isW ? g.white?.result === "win" : g.black?.result === "win";
      if (!gmWon) continue;
      const oppElo = isW ? Number(g.black?.rating || 0) : Number(g.white?.rating || 0);
      if (oppElo < 2500) continue;
      picked.push({ game: g, isWhite: isW });
      if (picked.length >= maxGames) break;
    }
  }
  return picked;
}

function parseOpeningFromPgn(pgn) {
  const eco = pgn.match(/\[ECO\s+"([^"]+)"\]/)?.[1] || "A00";
  const ecoUrl = pgn.match(/\[ECOUrl\s+"([^"]+)"\]/)?.[1] || "";
  let name = "";
  if (ecoUrl) {
    const seg = decodeURIComponent(ecoUrl.split("/").pop() || "")
      .replace(/-\d+\..*$/, "")
      .replace(/-/g, " ")
      .trim();
    if (seg) name = seg;
  }
  const event = pgn.match(/\[Event\s+"([^"]+)"\]/)?.[1] || "Chess.com Titled";
  const dateStr = pgn.match(/\[Date\s+"(\d{4})/)?.[1] || String(new Date().getFullYear());
  return { eco, openingName: name || "Master Opening", event, year: parseInt(dateStr, 10) || 2025 };
}

async function mine() {
  const sf = new LocalStockfish();
  await sf.init();

  const results = [];
  const seenFens = new Set();
  const TARGET_TOTAL = 36;

  for (const gm of TOP_GMS) {
    if (results.length >= TARGET_TOTAL) break;
    console.log(`\nScanning 2500+ decisive games for ${gm.display} (${gm.handle})...`);
    let games = [];
    try {
      games = await fetchGmGames(gm.handle, 24);
    } catch (e) {
      console.warn(`Failed fetching ${gm.handle}:`, e.message);
      continue;
    }
    console.log(`  Fetched ${games.length} high-Elo games.`);

    let gmFound = 0;
    for (const { game, isWhite } of games) {
      if (gmFound >= 4 || results.length >= TARGET_TOTAL) break;
      const chess = new Chess();
      try {
        chess.loadPgn(game.pgn);
      } catch {
        continue;
      }
      const hist = chess.history({ verbose: true });
      if (hist.length < 24 || hist.length > 120) continue;

      const heroColor = isWhite ? "w" : "b";
      const replay = new Chess();
      const fens = [replay.fen()];
      for (const mv of hist) {
        replay.move(mv);
        fens.push(replay.fen());
      }

      for (let i = 16; i < hist.length - 3; i++) {
        if (gmFound >= 4) break;
        const heroMove = hist[i];
        if (heroMove.color !== heroColor) continue;
        const fenBeforeHero = fens[i];
        const fenBeforeSetup = fens[i - 1];
        const setupMove = hist[i - 1];
        if (!setupMove || seenFens.has(fenBeforeHero)) continue;

        const heroUci = heroMove.from + heroMove.to + (heroMove.promotion || "");

        // Fast shallow depth-5 pre-filter
        const shallowLines = await sf.evalMultiPv(fenBeforeHero, 5, 2);
        const sTop = shallowLines[0];
        if (!sTop) continue;
        // Skip already dead-won (+6.0) positions unless hero played a different horizon move
        if (sTop.cp > 580 && sTop.pv[0] === heroUci && !sTop.mate) continue;
        if (sTop.mate === 1) continue; // NEVER 1-move mates!

        const tmpAfter = new Chess(fenBeforeHero);
        const applied = tmpAfter.move({ from: heroMove.from, to: heroMove.to, promotion: heroMove.promotion });
        if (!applied || tmpAfter.isCheckmate()) continue; // NEVER 1-move mates!

        const oppColor = heroColor === "w" ? "b" : "w";
        const pieceVal = PIECE_VAL[applied.piece] || 0;
        const capVal = applied.captured ? PIECE_VAL[applied.captured] || 0 : 0;
        const enPriseSac = pieceVal >= 3 && tmpAfter.attackers(applied.to, oppColor).length > 0 && pieceVal - capVal >= 2;
        const interesting =
          sTop.pv[0] !== heroUci ||
          enPriseSac ||
          (sTop.cp >= 200 && sTop.cp <= 580 && shallowLines[1] && sTop.cp - shallowLines[1].cp >= 160) ||
          (sTop.mate !== null && sTop.mate >= 2 && sTop.mate <= 4);

        if (!interesting) continue;

        // Deep MultiPV=2 verification (depth 13)
        const deepLines = await sf.evalMultiPv(fenBeforeHero, 13, 2);
        const dTop = deepLines[0];
        const dSec = deepLines[1];
        if (!dTop || dTop.pv[0] !== heroUci) continue;
        if (dTop.mate === 1) continue; // Skip 1-move mates!

        const isDeepWin = (dTop.mate !== null && dTop.mate >= 2 && dTop.mate <= 5) || dTop.cp >= 300;
        if (!isDeepWin) continue;
        if (dSec) {
          if (dSec.mate !== null && dSec.mate > 0) continue;
          if (dSec.cp > 150) continue;
          if (dTop.cp - dSec.cp < 210) continue;
        }

        const posCheck = new Chess(fenBeforeHero);
        if (posCheck.moves().length < 5) continue;

        // Build STRICT MULTI-MOVE forcing sequence (MINIMUM 2 full user moves = 3 plies after setup, up to 4 user moves = 7 plies!)
        const setupUci = setupMove.from + setupMove.to + (setupMove.promotion || "");
        const solutionUci = [setupUci, heroUci];
        const sim = new Chess(fenBeforeHero);
        sim.move({ from: heroMove.from, to: heroMove.to, promotion: heroMove.promotion });

        for (let step = 1; step <= 5; step += 2) {
          if (sim.isGameOver()) break;
          // Ask Stockfish for opponent's best defense at depth 11 (ensures real best reply!)
          const oppEval = await sf.evalMultiPv(sim.fen(), 10, 1);
          const oppBest = oppEval[0]?.pv[0];
          if (!oppBest) break;
          const om = sim.move({
            from: oppBest.slice(0, 2),
            to: oppBest.slice(2, 4),
            promotion: oppBest.length > 4 ? oppBest[4] : undefined,
          });
          if (!om || sim.isGameOver()) break;

          // Verify user's follow-up move is strictly unique & winning at depth 12!
          const followLines = await sf.evalMultiPv(sim.fen(), 12, 2);
          const f1 = followLines[0];
          const f2 = followLines[1];
          if (!f1 || !f1.pv[0]) break;
          const nextHeroUci = f1.pv[0];

          const followIsMate = f1.mate !== null && f1.mate > 0;
          const followIsUnique =
            !f2 ||
            (followIsMate && !(f2.mate !== null && f2.mate > 0)) ||
            f1.cp - f2.cp >= 140;
          if (!followIsUnique) break;

          const hm = sim.move({
            from: nextHeroUci.slice(0, 2),
            to: nextHeroUci.slice(2, 4),
            promotion: nextHeroUci.length > 4 ? nextHeroUci[4] : undefined,
          });
          if (!hm) break;
          solutionUci.push(oppBest, nextHeroUci);
          if (sim.isCheckmate()) break;
        }

        // MANDATORY: At least 2 full user moves (setup + hero1 + opp1 + hero2 = length >= 4!)
        if (solutionUci.length < 4) continue;

        const comboOnly = solutionUci.slice(1);
        const meta = classifyCombination(fenBeforeHero, comboOnly, sTop, dTop, dSec);
        if (!meta) continue;

        // Convert exact played combination to SAN
        const pvSan = [];
        const sanSim = new Chess(fenBeforeHero);
        for (const u of comboOnly) {
          const sm = sanSim.move({
            from: u.slice(0, 2),
            to: u.slice(2, 4),
            promotion: u.length > 4 ? u[4] : undefined,
          });
          if (!sm) break;
          pvSan.push(sm.san);
        }

        const playerMovesCount = Math.ceil(comboOnly.length / 2);
        const pgnMeta = parseOpeningFromPgn(game.pgn);
        const notes = buildComboNotes(meta, gm.display, meta.san, pvSan, playerMovesCount);
        const rating = estimateRating(meta, playerMovesCount);
        const heroSide = isWhite ? "white" : "black";

        const puzzle = {
          id: `gm-${gm.handle.toLowerCase()}-${game.end_time || Date.now()}-${i}`,
          heroPlayer: gm.display,
          heroSide,
          white: game.white?.username || "White",
          black: game.black?.username || "Black",
          whiteElo: Number(game.white?.rating || 2700),
          blackElo: Number(game.black?.rating || 2700),
          event: pgnMeta.event,
          year: pgnMeta.year,
          eco: pgnMeta.eco,
          openingName: pgnMeta.openingName,
          courseSlug: matchCourseSlug(pgnMeta.openingName, heroSide),
          sourceUrl: game.url || "",
          fen: fenBeforeSetup,
          moves: solutionUci,
          fullPvUci: comboOnly, // Exact combination the user solves all the way through!
          rating,
          brilliancyType: meta.brilliancyType,
          badge: meta.badge,
          isHorizonEffect: meta.isHorizonEffect,
          shallowEvalCp: meta.shallowEvalCp,
          deepEvalCp: meta.deepEvalCp,
          themes: meta.themes,
          horizonNoteHu: notes.hu,
          horizonNoteEn: notes.en,
        };

        // Final chess.js legality check
        const verify = new Chess(puzzle.fen);
        let ok = true;
        for (const u of puzzle.moves) {
          if (!verify.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : undefined })) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;

        seenFens.add(fenBeforeHero);
        results.push(puzzle);
        gmFound++;
        console.log(
          `  ★ [${results.length}] ${gm.display} | ${puzzle.badge === "brilliant" ? "!!" : "!"} ${puzzle.brilliancyType} | ${pvSan.join(" ")} | +${meta.netMaterialGain}mat mate=${meta.endsInCheckmate} horizon=${meta.isHorizonEffect} | ${playerMovesCount} moves | Elo ${rating}`
        );
        break; // max 1 signature knockout per game
      }
    }
  }

  sf.close();

  // Sort: brilliancies, sacrifices, mates & multi-move combos first
  results.sort((a, b) => {
    const scoreA =
      (a.badge === "brilliant" ? 4 : 0) +
      (a.isHorizonEffect ? 2 : 0) +
      (a.moves.length >= 6 ? 2 : 0);
    const scoreB =
      (b.badge === "brilliant" ? 4 : 0) +
      (b.isHorizonEffect ? 2 : 0) +
      (b.moves.length >= 6 ? 2 : 0);
    return scoreB - scoreA || b.rating - a.rating;
  });

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(results, null, 2), "utf8");
  console.log(`\nDONE! Saved ${results.length} STRICT multi-move GM Brilliancies -> ${OUT_PATH}`);
}

mine().catch((err) => {
  console.error(err);
  process.exit(1);
});
