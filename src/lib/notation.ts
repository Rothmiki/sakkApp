import { Chess } from "chess.js";
import type { ColorSide } from "@/types/chess";

const WHITE_FIGURINES: Record<string, string> = {
  K: "♔",
  Q: "♕",
  R: "♖",
  B: "♗",
  N: "♘",
};

const BLACK_FIGURINES: Record<string, string> = {
  K: "♚",
  Q: "♛",
  R: "♜",
  B: "♝",
  N: "♞",
};

/**
 * Converts standard SAN like "Nf3", "Bxf7+", "Qxd8#" into crisp figurine notation: "♘f3", "♗xf7+", "♕xd8#".
 */
export function formatFigurine(san: string, color: ColorSide = "white"): string {
  if (!san) return "";
  const map = color === "white" ? WHITE_FIGURINES : BLACK_FIGURINES;
  // Leading piece letter (ignore castling O-O / O-O-O)
  if (san.startsWith("O-O")) return san;
  let out = san;
  const first = out[0];
  if (map[first]) {
    out = `${map[first]}${out.slice(1)}`;
  }
  // Promotion piece e.g. e8=Q -> e8=♕
  out = out.replace(/=([QRBN])/, (_, p) => `=${map[p] ?? p}`);
  return out;
}

export function uciToSan(fen: string, uci: string): { san: string; color: ColorSide } | null {
  if (!uci || uci.length < 4) return null;
  try {
    const chess = new Chess(fen);
    const color: ColorSide = chess.turn() === "w" ? "white" : "black";
    const m = chess.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length > 4 ? uci[4] : undefined,
    });
    if (!m) return null;
    return { san: m.san, color };
  } catch {
    return null;
  }
}

export function uciToFigurine(fen: string, uci: string): string {
  const res = uciToSan(fen, uci);
  if (!res) return uci;
  return formatFigurine(res.san, res.color);
}

export interface SequenceStep {
  plyIndex: number;
  moveNumber: number;
  color: ColorSide;
  san: string;
  figurine: string;
  uci: string;
  from: string;
  to: string;
  fenAfter: string;
}

/**
 * Expands a UCI Principal Variation (PV) from a starting FEN into playable board frames
 * so users can animate and step through Stockfish's full recommended continuation!
 */
export function buildSequenceSteps(startFen: string, pvUci: string[], maxPlies = 8): SequenceStep[] {
  const steps: SequenceStep[] = [];
  try {
    const chess = new Chess(startFen);
    const startMoveNum = parseInt(startFen.split(" ")[5] || "1", 10) || 1;
    let moveNum = startMoveNum;

    for (let i = 0; i < Math.min(pvUci.length, maxPlies); i++) {
      const uci = pvUci[i];
      if (!uci || uci.length < 4) break;
      const color: ColorSide = chess.turn() === "w" ? "white" : "black";
      const m = chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.length > 4 ? uci[4] : undefined,
      });
      if (!m) break;
      steps.push({
        plyIndex: i,
        moveNumber: moveNum,
        color,
        san: m.san,
        figurine: formatFigurine(m.san, color),
        uci,
        from: m.from,
        to: m.to,
        fenAfter: chess.fen(),
      });
      if (color === "black") moveNum += 1;
    }
  } catch {
    // ignore invalid fen
  }
  return steps;
}

/**
 * Formats an opening motif slug like "removingDefender" -> "Removing Defender".
 */
export function formatMotifLabel(motif: string): string {
  return motif
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}
