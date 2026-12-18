/**
 * Stockfish 19 GM Brilliancy & Horizon Tactic Miner
 *
 * Fetches recent public online games from top Chess.com Grandmasters,
 * scans decisive games with our local Stockfish 19 Lite WASM engine using
 * Two-Depth Horizon & Sacrifice Detection:
 *   1) Shallow search (depth 5) vs Deep search (depth 14, MultiPV=2)
 *   2) Detects genuine Sacrifices (material offered en prise / down in PV),
 *      Horizon Brilliancies (shallow depth missed or undervalued the GM's move),
 *      Quiet Killer moves (non-capture, non-check unique winners),
 *      and Mating Nets / Deep Forcing Tactics (uniqueness gap >= 180 cp).
 *   3) Verifies every setup move + multi-move forcing PV with chess.js.
 *
 * Outputs: src/data/puzzles/gm-brilliancies.json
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
  { handle: "DanielNaroditsky", display: "Daniel Naroditsky" },
  { handle: "FabianoCaruana", display: "Fabiano Caruana" },
  { handle: "Duhless", display: "Daniil Dubov" },
  { handle: "Jospem", display: "José Martínez (Jospem)" },
  { handle: "Oleksandr_Bortnyk", display: "Oleksandr Bortnyk" },
  { handle: "HansOnTwitch", display: "Hans Niemann" },
  { handle: "LyonBeast", display: "Maxime Vachier-Lagrave" },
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
    const out = await this.waitFor("bestmove", 12000);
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
          cp, // side-to-move perspective!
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

function classifyBrilliancy(fenBeforeMove, firstMoveUci, pvUci, shallowTop, deepTop, deepSecond) {
  const c = new Chess(fenBeforeMove);
  const heroColor = c.turn();
  const matStart = materialDiffFor(c, heroColor);
  const m1 = c.move({
    from: firstMoveUci.slice(0, 2),
    to: firstMoveUci.slice(2, 4),
    promotion: firstMoveUci.length > 4 ? firstMoveUci[4] : undefined,
  });
  if (!m1) return null;

  const isCapture = Boolean(m1.captured);
  const isCheck = c.inCheck();
  const matAfterMove1 = materialDiffFor(c, heroColor);

  // Check if the moved piece is left en prise / sacrificed on the next opponent capture!
  let maxMaterialDip = 0;
  const sim = new Chess(fenBeforeMove);
  for (let i = 0; i < Math.min(pvUci.length, 6); i++) {
    const u = pvUci[i];
    const mv = sim.move({
      from: u.slice(0, 2),
      to: u.slice(2, 4),
      promotion: u.length > 4 ? u[4] : undefined,
    });
    if (!mv) break;
    if (i === 1) {
      // Right after opponent's best reply (e.g. capturing our sacrificed piece!)
      const dip = matStart - materialDiffFor(sim, heroColor);
      if (dip > maxMaterialDip) maxMaterialDip = dip;
    }
  }

  // Also check if moving piece onto attacked square worth more than captured piece
  const oppColor = heroColor === "w" ? "b" : "w";
  const pieceMovedVal = PIECE_VAL[m1.piece] || 0;
  const capturedVal = m1.captured ? PIECE_VAL[m1.captured] || 0 : 0;
  const attackersToDest = c.attackers(m1.to, oppColor).length;
  const isPieceOffered = pieceMovedVal >= 3 && attackersToDest > 0 && pieceMovedVal - capturedVal >= 2;

  const shallowMissedBest = !shallowTop || shallowTop.pv[0] !== firstMoveUci;
  const shallowUndervaluedCp = shallowTop ? deepTop.cp - shallowTop.cp : 0;
  const isHorizonEffect = shallowMissedBest || shallowUndervaluedCp >= 110;
  const isMate = deepTop.mate !== null && deepTop.mate > 0 && deepTop.mate <= 6;

  let brilliancyType = "deep_tactic";
  let badge = "great";
  const themes = [];

  if (m1.piece === "q" && (maxMaterialDip >= 5 || isPieceOffered)) {
    brilliancyType = "queen_sac";
    badge = "brilliant";
    themes.push("sacrifice", "queenSacrifice");
  } else if (m1.piece === "r" && (maxMaterialDip >= 2 || isPieceOffered)) {
    brilliancyType = maxMaterialDip >= 4 ? "rook_sac" : "exchange_sac";
    badge = "brilliant";
    themes.push("sacrifice", "exchangeSacrifice");
  } else if ((m1.piece === "b" || m1.piece === "n") && (maxMaterialDip >= 2 || isPieceOffered)) {
    brilliancyType = "piece_sac";
    badge = "brilliant";
    themes.push("sacrifice");
  } else if (!isCapture && !isCheck && (isHorizonEffect || (deepSecond && deepTop.cp - deepSecond.cp >= 250))) {
    brilliancyType = "quiet_killer";
    badge = "brilliant";
    themes.push("quietMove");
  } else if (isMate) {
    brilliancyType = "mating_net";
    badge = isHorizonEffect || maxMaterialDip >= 2 ? "brilliant" : "great";
    themes.push(deepTop.mate === 1 ? "mateIn1" : deepTop.mate === 2 ? "mateIn2" : "mateIn3");
  } else {
    brilliancyType = "deep_tactic";
    badge = isHorizonEffect ? "brilliant" : "great";
  }

  if (isHorizonEffect) themes.push("horizonEffect");
  if (isCheck) themes.push("check");
  if (isCapture) themes.push("tactics");
  if (matAfterMove1 < matStart) themes.push("sacrifice");
  if (themes.length === 0) themes.push("middlegame");

  return {
    brilliancyType,
    badge,
    isHorizonEffect,
    shallowMissedBest,
    shallowEvalCp: shallowTop?.cp ?? 0,
    deepEvalCp: deepTop.cp,
    deepMate: deepTop.mate,
    gapCp: deepSecond ? deepTop.cp - deepSecond.cp : 500,
    maxMaterialDip,
    san: m1.san,
    isQuiet: !isCapture && !isCheck,
    themes: Array.from(new Set(themes)),
  };
}

function buildHorizonNotes(meta, heroName, heroSan, pvSan) {
  const seq = pvSan.slice(0, 5).join(" ");
  const shallowTextHu = meta.shallowMissedBest
    ? "Egy sekély (depth 5) számolás elsőre nem is ezt a lépést választotta volna"
    : meta.deepEvalCp - meta.shallowEvalCp >= 110
    ? `A felszínes számolás elsőre csak ${(meta.shallowEvalCp / 100).toFixed(1)}-re értékelte, mélyen viszont már +${(Math.min(1500, meta.deepEvalCp) / 100).toFixed(1)}`
    : "A kényszerítő több lépéses folytatás miatt csak ez az egyetlen nyerő út létezik";

  const shallowTextEn = meta.shallowMissedBest
    ? "A shallow (depth 5) search actually missed this move on first glance"
    : meta.deepEvalCp - meta.shallowEvalCp >= 110
    ? `Shallow search only scored this ${(meta.shallowEvalCp / 100).toFixed(1)}, while deeper calculation reveals +${(Math.min(1500, meta.deepEvalCp) / 100).toFixed(1)}`
    : "Only this single forcing sequence wins — every alternative lets the opponent escape";

  if (meta.brilliancyType === "queen_sac") {
    return {
      hu: `VEZÉRÁLDOZAT (!!): ${heroName} a(z) ${heroSan} lépéssel felkínálja a vezért! ${shallowTextHu} — a kényszerítő folytatás (${seq}) teljesen szétveri a védelmet.`,
      en: `QUEEN SACRIFICE (!!): ${heroName} offers the queen with ${heroSan}! ${shallowTextEn} — the forcing line (${seq}) shatters the defense.`,
    };
  }
  if (meta.brilliancyType === "rook_sac" || meta.brilliancyType === "exchange_sac") {
    return {
      hu: `BÁSTYA / MINŐSÉGÁLDOZAT (!!): ${heroName} a(z) ${heroSan} lépéssel áldoz anyagot a döntő áttörésért. ${shallowTextHu}. Fővonal: ${seq}.`,
      en: `ROOK / EXCHANGE SACRIFICE (!!): ${heroName} sacrifices material with ${heroSan} to break through. ${shallowTextEn}. Main line: ${seq}.`,
    };
  }
  if (meta.brilliancyType === "piece_sac") {
    return {
      hu: `TISZTÁLDOZAT (!!): ${heroName} a(z) ${heroSan} áldozattal tépi szét az ellenfél védelmét! ${shallowTextHu}. Folytatás: ${seq}.`,
      en: `PIECE SACRIFICE (!!): ${heroName} rips the defense apart with ${heroSan}! ${shallowTextEn}. Line: ${seq}.`,
    };
  }
  if (meta.brilliancyType === "quiet_killer") {
    return {
      hu: `CSENDES GYILKOS LÉPÉS (!!): Sem nem sakk, sem nem ütés — ${heroName} a(z) ${heroSan} csendes lépéssel megállíthatatlan kettős fenyegetést teremt. ${shallowTextHu}. Folytatás: ${seq}.`,
      en: `QUIET KILLER MOVE (!!): Neither check nor capture — ${heroName}'s quiet ${heroSan} creates an unstoppable threat. ${shallowTextEn}. Line: ${seq}.`,
    };
  }
  if (meta.brilliancyType === "mating_net") {
    return {
      hu: `MATTKOMBINÁCIÓ (${meta.badge === "brilliant" ? "!!" : "!"}): ${heroName} a(z) ${heroSan} lépéssel kényszerített matthálóba zárja a királyt (${seq}). ${shallowTextHu}.`,
      en: `MATING NET (${meta.badge === "brilliant" ? "!!" : "!"}): ${heroName} locks the king in a forced mating net with ${heroSan} (${seq}). ${shallowTextEn}.`,
    };
  }
  return {
    hu: `NAGYMESTERI MÉLY TAKTIKA (${meta.badge === "brilliant" ? "!!" : "!"}): ${heroName} pontos ${heroSan} lépése az egyetlen nyerő folytatás (${seq}). ${shallowTextHu}.`,
    en: `GRANDMASTER DEEP TACTIC (${meta.badge === "brilliant" ? "!!" : "!"}): ${heroName}'s precise ${heroSan} is the unique winning blow (${seq}). ${shallowTextEn}.`,
  };
}

function estimateRating(meta, playerMovesCount) {
  let r = 1150 + Math.max(0, playerMovesCount - 1) * 230;
  if (meta.isHorizonEffect) r += 220;
  if (meta.isQuiet) r += 240;
  if (meta.brilliancyType === "queen_sac" || meta.brilliancyType === "rook_sac" || meta.brilliancyType === "piece_sac") {
    r += 160;
  }
  if (meta.deepMate === 1) r -= 250;
  return Math.max(1050, Math.min(2450, Math.round(r / 10) * 10));
}

async function fetchGmGames(handle, maxGames = 14) {
  const res = await fetch(`https://api.chess.com/pub/player/${handle.toLowerCase()}/games/archives`, {
    headers: { "User-Agent": "SakkMuhely/1.0" },
  });
  if (!res.ok) return [];
  const data = await res.json();
  const archives = (data.archives || []).slice(-3).reverse();
  const picked = [];
  for (const url of archives) {
    if (picked.length >= maxGames) break;
    const r = await fetch(url, { headers: { "User-Agent": "SakkMuhely/1.0" } });
    if (!r.ok) continue;
    const d = await r.json();
    const games = (d.games || []).reverse();
    for (const g of games) {
      if (g.rules !== "chess" || !g.pgn) continue;
      if (!["blitz", "rapid"].includes((g.time_class || "").toLowerCase())) continue;
      // Only decisive games won by the GM with meaningful length
      const isW = (g.white?.username || "").toLowerCase() === handle.toLowerCase();
      const gmWon = isW ? g.white?.result === "win" : g.black?.result === "win";
      if (!gmWon) continue;
      const oppElo = isW ? Number(g.black?.rating || 0) : Number(g.white?.rating || 0);
      if (oppElo < 2500) continue; // Only GM-level opposition!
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

  for (const gm of TOP_GMS) {
    if (results.length >= 48) break;
    console.log(`\nFetching recent 2500+ decisive games for ${gm.display} (${gm.handle})...`);
    let games = [];
    try {
      games = await fetchGmGames(gm.handle, 12);
    } catch (e) {
      console.warn(`Failed fetching ${gm.handle}:`, e.message);
      continue;
    }
    console.log(`  Found ${games.length} high-Elo decisive games.`);

    let gmFound = 0;
    for (const { game, isWhite } of games) {
      if (gmFound >= 6 || results.length >= 48) break;
      const chess = new Chess();
      try {
        chess.loadPgn(game.pgn);
      } catch {
        continue;
      }
      const hist = chess.history({ verbose: true });
      if (hist.length < 24 || hist.length > 130) continue;

      const heroColor = isWhite ? "w" : "b";
      const replay = new Chess();
      const fens = [replay.fen()];
      for (const mv of hist) {
        replay.move(mv);
        fens.push(replay.fen());
      }

      // Scan candidate hero turns (ply 16 .. end-2)
      // Pre-filter: check tactical moves (captures, checks, promotions, or pieces moved into enemy half)
      for (let i = 16; i < hist.length - 1; i++) {
        if (gmFound >= 6) break;
        const heroMove = hist[i];
        if (heroMove.color !== heroColor) continue;
        const fenBeforeHero = fens[i];
        const fenBeforeSetup = fens[i - 1];
        const setupMove = hist[i - 1];
        if (!setupMove || seenFens.has(fenBeforeHero)) continue;

        const heroUci = heroMove.from + heroMove.to + (heroMove.promotion || "");

        // Quick depth-5 check first (fast!)
        const shallowLines = await sf.evalMultiPv(fenBeforeHero, 5, 2);
        const sTop = shallowLines[0];
        if (!sTop) continue;
        // Skip already trivially crushing positions at depth 5 unless hero played a different (horizon!) move
        if (sTop.cp > 550 && sTop.pv[0] === heroUci && !sTop.mate) continue;

        // Heuristic: inspect deeply if:
        //  (a) shallow top differs from GM's move (potential horizon brilliancy!!), OR
        //  (b) hero moves a major/minor piece into attack (potential sacrifice!!), OR
        //  (c) shallow shows sharp edge (150..550cp) or mate
        const tmpAfter = new Chess(fenBeforeHero);
        const applied = tmpAfter.move({ from: heroMove.from, to: heroMove.to, promotion: heroMove.promotion });
        if (!applied) continue;
        const oppColor = heroColor === "w" ? "b" : "w";
        const pieceVal = PIECE_VAL[applied.piece] || 0;
        const capVal = applied.captured ? PIECE_VAL[applied.captured] || 0 : 0;
        const enPriseSac = pieceVal >= 3 && tmpAfter.attackers(applied.to, oppColor).length > 0 && pieceVal - capVal >= 2;
        const interesting =
          sTop.pv[0] !== heroUci ||
          enPriseSac ||
          (sTop.cp >= 180 && sTop.cp <= 550 && shallowLines[1] && sTop.cp - shallowLines[1].cp >= 150) ||
          (sTop.mate !== null && sTop.mate > 0 && sTop.mate <= 4);

        if (!interesting) continue;

        // Deep MultiPV=2 verification (depth 13)!
        const deepLines = await sf.evalMultiPv(fenBeforeHero, 13, 2);
        const dTop = deepLines[0];
        const dSec = deepLines[1];
        if (!dTop || dTop.pv[0] !== heroUci) continue; // GM MUST have played the true #1 deep move!

        // Must be clearly winning (+220 cp or forced mate) AND unique (gap >= 190 cp, second move not already winning > +180 cp)
        const isDeepWin = (dTop.mate !== null && dTop.mate > 0 && dTop.mate <= 6) || dTop.cp >= 230;
        if (!isDeepWin) continue;
        if (dSec) {
          if (dSec.mate !== null && dSec.mate > 0) continue; // two different forced mates -> skip
          if (dSec.cp > 170) continue; // position was already winning many ways -> skip
          if (dTop.cp - dSec.cp < 190) continue; // not unique enough -> skip
        }

        // Verify legal moves count >= 5 (not a trivial forced recapture!)
        const posCheck = new Chess(fenBeforeHero);
        if (posCheck.moves().length < 5) continue;

        const meta = classifyBrilliancy(fenBeforeHero, heroUci, dTop.pv, sTop, dTop, dSec);
        if (!meta) continue;

        // Prioritize real Brilliancies (sacrifices, horizon-effect moves, quiet killers, mates)!
        // Keep at least 75% brilliant moves (badge === "brilliant")
        if (meta.badge !== "brilliant" && meta.gapCp < 300) continue;

        // Build forcing multi-move solution sequence (setupMove + 1..3 hero moves verified with uniqueness!)
        const setupUci = setupMove.from + setupMove.to + (setupMove.promotion || "");
        const solutionUci = [setupUci, heroUci];
        const sim = new Chess(fenBeforeHero);
        sim.move({ from: heroMove.from, to: heroMove.to, promotion: heroMove.promotion });

        // Extend PV up to 2 more hero moves if forced & unique
        for (let step = 1; step < Math.min(dTop.pv.length, 5); step += 2) {
          const oppUci = dTop.pv[step];
          const nextHeroUci = dTop.pv[step + 1];
          if (!oppUci || !nextHeroUci || sim.isGameOver()) break;
          const om = sim.move({
            from: oppUci.slice(0, 2),
            to: oppUci.slice(2, 4),
            promotion: oppUci.length > 4 ? oppUci[4] : undefined,
          });
          if (!om || sim.isGameOver()) break;

          // Verify nextHeroUci is unique at depth 11 before requiring the user to play it!
          const followLines = await sf.evalMultiPv(sim.fen(), 11, 2);
          const f1 = followLines[0];
          const f2 = followLines[1];
          if (!f1 || f1.pv[0] !== nextHeroUci) break;
          if (f2 && f1.cp - f2.cp < 160 && !(f1.mate && f1.mate > 0 && !f2.mate)) break;

          const hm = sim.move({
            from: nextHeroUci.slice(0, 2),
            to: nextHeroUci.slice(2, 4),
            promotion: nextHeroUci.length > 4 ? nextHeroUci[4] : undefined,
          });
          if (!hm) break;
          solutionUci.push(oppUci, nextHeroUci);
        }

        // Convert PV to SAN for explanation
        const pvSan = [];
        const sanSim = new Chess(fenBeforeHero);
        for (const u of dTop.pv.slice(0, 6)) {
          try {
            const sm = sanSim.move({
              from: u.slice(0, 2),
              to: u.slice(2, 4),
              promotion: u.length > 4 ? u[4] : undefined,
            });
            if (sm) pvSan.push(sm.san);
            else break;
          } catch {
            break;
          }
        }

        const pgnMeta = parseOpeningFromPgn(game.pgn);
        const notes = buildHorizonNotes(meta, gm.display, meta.san, pvSan);
        const playerMovesCount = Math.ceil((solutionUci.length - 1) / 2);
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
          fullPvUci: dTop.pv.slice(0, 6),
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

        // Final strict chess.js verification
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
          `  ★ [${results.length}] ${gm.display} | ${puzzle.badge === "brilliant" ? "!!" : "!"} ${puzzle.brilliancyType} | ${meta.san} | horizon=${meta.isHorizonEffect} | Elo ${rating} | plies=${puzzle.moves.length - 1}`
        );
        break; // At most 1 signature brilliancy per game!
      }
    }
  }

  sf.close();

  // Sort: brilliants & horizon effects first, then by rating variety
  results.sort((a, b) => {
    const scoreA = (a.badge === "brilliant" ? 2 : 0) + (a.isHorizonEffect ? 1 : 0);
    const scoreB = (b.badge === "brilliant" ? 2 : 0) + (b.isHorizonEffect ? 1 : 0);
    return scoreB - scoreA || a.rating - b.rating;
  });

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(results, null, 2), "utf8");
  console.log(`\nDONE! Saved ${results.length} Stockfish 19-verified GM Brilliancies -> ${OUT_PATH}`);
}

mine().catch((err) => {
  console.error(err);
  process.exit(1);
});
