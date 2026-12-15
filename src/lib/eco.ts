import ecoData from "@/data/eco-openings.json";
import type { EcoOpening } from "@/types/chess";
import { Chess } from "chess.js";

const openings: EcoOpening[] = ecoData as EcoOpening[];

let epdMap: Map<string, EcoOpening> | null = null;

function getEpdMap(): Map<string, EcoOpening> {
  if (epdMap) return epdMap;
  epdMap = new Map<string, EcoOpening>();
  for (const op of openings) {
    if (op.epd) {
      const existing = epdMap.get(op.epd);
      if (!existing || op.ply > existing.ply) {
        epdMap.set(op.epd, op);
      }
    }
  }
  return epdMap;
}

export function normalizeFenToEpd(fen: string): string {
  return fen.split(" ").slice(0, 4).join(" ");
}

export function getAllEcoOpenings(): EcoOpening[] {
  return openings;
}

export function lookupOpeningByFen(fen: string): EcoOpening | null {
  const map = getEpdMap();
  return map.get(normalizeFenToEpd(fen)) ?? null;
}

/**
 * Given a full PGN or list of SAN moves, walks from start to find the deepest matching ECO opening
 * and the ply index up to which the game remained in known opening book.
 */
export function detectOpeningFromMoves(sans: string[]): {
  opening: EcoOpening | null;
  lastBookPly: number;
} {
  const chess = new Chess();
  const map = getEpdMap();
  let best: EcoOpening | null = null;
  let lastBookPly = 0;

  for (let i = 0; i < Math.min(sans.length, 30); i++) {
    try {
      chess.move(sans[i]);
    } catch {
      break;
    }
    const epd = normalizeFenToEpd(chess.fen());
    const found = map.get(epd);
    if (found) {
      best = found;
      lastBookPly = i + 1;
    }
  }

  return { opening: best, lastBookPly };
}

export function searchEcoOpenings(
  query: string,
  ecoVolume?: string,
  limit = 60
): EcoOpening[] {
  const q = query.trim().toLowerCase();
  const vol = ecoVolume?.trim().toUpperCase();
  const results: EcoOpening[] = [];

  for (const op of openings) {
    if (vol && vol !== "ALL" && !op.eco.startsWith(vol)) continue;
    if (
      q &&
      !op.name.toLowerCase().includes(q) &&
      !op.eco.toLowerCase().includes(q) &&
      !op.pgn.toLowerCase().includes(q)
    ) {
      continue;
    }
    results.push(op);
    if (results.length >= limit) break;
  }

  return results;
}

export function findEcoContinuations(uciPrefix: string, limit = 25): EcoOpening[] {
  const prefix = uciPrefix.trim();
  const results: EcoOpening[] = [];
  for (const op of openings) {
    if (!prefix) {
      if (op.ply <= 3) results.push(op);
    } else if (op.uci === prefix || op.uci.startsWith(prefix + " ")) {
      results.push(op);
    }
    if (results.length >= limit) break;
  }
  return results;
}
