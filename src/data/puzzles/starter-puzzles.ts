import rawLichess from "@/data/puzzles/lichess-verified.json";
import type { ChessPuzzle } from "@/types/chess";
import { formatMotifLabel } from "@/lib/notation";

const PRIORITY_THEMES = [
  "mateIn1",
  "mateIn2",
  "mateIn3",
  "backRankMate",
  "smotheredMate",
  "arabianMate",
  "bodensMate",
  "hookMate",
  "fork",
  "pin",
  "skewer",
  "discoveredAttack",
  "doubleCheck",
  "deflection",
  "attraction",
  "overloading",
  "trappedPiece",
  "sacrifice",
  "promotion",
  "zwischenzug",
  "clearance",
  "interference",
  "hangingPiece",
  "zugzwang",
  "endgame",
];

function pickTitle(themes: string[]): string {
  for (const t of PRIORITY_THEMES) {
    if (themes.includes(t)) {
      return formatMotifLabel(t);
    }
  }
  return themes[0] ? formatMotifLabel(themes[0]) : "Tactical Combination";
}

export const STARTER_PUZZLES: ChessPuzzle[] = (
  rawLichess as Array<{
    id: string;
    fen: string;
    moves: string[];
    rating: number;
    themes: string[];
    source: "lichess";
  }>
).map((p) => ({
  ...p,
  title: pickTitle(p.themes),
}));
