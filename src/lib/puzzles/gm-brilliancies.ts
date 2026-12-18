import fs from "node:fs";
import path from "node:path";
import type { ColorSide } from "@/types/chess";

export type BrilliancyType =
  | "queen_sac"
  | "rook_sac"
  | "exchange_sac"
  | "piece_sac"
  | "quiet_killer"
  | "mating_net"
  | "deep_tactic";

export interface GmBrilliancyPuzzle {
  id: string;
  heroPlayer: string;
  heroSide: ColorSide;
  white: string;
  black: string;
  whiteElo: number;
  blackElo: number;
  event: string;
  year: number;
  eco: string;
  openingName: string;
  courseSlug: string | null;
  sourceUrl: string;
  fen: string;
  moves: string[];
  fullPvUci: string[];
  rating: number;
  brilliancyType: BrilliancyType;
  badge: "brilliant" | "great";
  isHorizonEffect: boolean;
  shallowEvalCp: number;
  deepEvalCp: number;
  themes: string[];
  horizonNoteHu: string;
  horizonNoteEn: string;
}

const DATA_PATH = path.join(process.cwd(), "src", "data", "puzzles", "gm-brilliancies.json");

let cachedGmPuzzles: GmBrilliancyPuzzle[] | null = null;

export function loadGmBrilliancies(forceReload = false): GmBrilliancyPuzzle[] {
  if (cachedGmPuzzles && !forceReload) return cachedGmPuzzles;
  try {
    if (!fs.existsSync(DATA_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
    if (Array.isArray(parsed)) {
      cachedGmPuzzles = parsed as GmBrilliancyPuzzle[];
      return cachedGmPuzzles;
    }
  } catch {
    // ignore
  }
  return [];
}
