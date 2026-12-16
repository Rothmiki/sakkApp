import { Chess } from "chess.js";
import type { ColorSide, EvaluatedMove, GameReviewResult, MoveClassification } from "@/types/chess";
import { detectOpeningFromMoves } from "@/lib/eco";

/**
 * Lichess/Chess.com-style Win Probability % from White's centipawn evaluation.
 * Returns [0, 100] from the perspective of the given color.
 */
export function cpToWinPct(whiteCp: number, side: ColorSide = "white"): number {
  const clamped = Math.max(-2000, Math.min(2000, whiteCp));
  const whiteWin = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
  return side === "white" ? whiteWin : 100 - whiteWin;
}

/**
 * Converts a single move's Win% loss into a [0, 100] accuracy score (CAPS-inspired exponential decay).
 */
export function winLossToMoveAccuracy(winPctLoss: number): number {
  const loss = Math.max(0, winPctLoss);
  const acc = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669;
  return Math.max(0, Math.min(100, acc));
}

/**
 * Determine game phase from board material count (excluding kings & pawns).
 */
export function detectPhase(fen: string, ply: number): "opening" | "middlegame" | "endgame" {
  if (ply <= 16) return "opening";
  const board = fen.split(" ")[0];
  let nonPawnMaterial = 0;
  for (const ch of board) {
    const lower = ch.toLowerCase();
    if (lower === "q") nonPawnMaterial += 9;
    else if (lower === "r") nonPawnMaterial += 5;
    else if (lower === "b" || lower === "n") nonPawnMaterial += 3;
  }
  return nonPawnMaterial <= 24 ? "endgame" : "middlegame";
}

export function classifyMove(params: {
  isBook: boolean;
  playedUci: string;
  bestUci: string;
  winPctLoss: number;
  winPctBefore: number;
  winPctAfter: number;
  isSacrifice?: boolean;
}): MoveClassification {
  const { isBook, playedUci, bestUci, winPctLoss, winPctBefore, winPctAfter, isSacrifice } = params;

  if (isBook) return "book";

  if (playedUci === bestUci || winPctLoss <= 0.8) {
    if (isSacrifice && winPctAfter >= 55 && winPctBefore <= 85) {
      return "brilliant";
    }
    if (winPctLoss <= 0.2 && winPctBefore >= 25 && winPctBefore <= 75) {
      return "best";
    }
    return "best";
  }

  if (winPctLoss <= 2.5) return "great";
  if (winPctLoss <= 6.5) return "good";
  if (winPctLoss <= 13) return "inaccuracy";
  if (winPctLoss <= 23) return "mistake";
  return "blunder";
}

export function generateMoveComment(
  classification: MoveClassification,
  san: string,
  bestSan: string | undefined,
  winPctLoss: number
): string {
  switch (classification) {
    case "book":
      return `${san} is established opening theory.`;
    case "brilliant":
      return `${san}!! A brilliant tactical sacrifice that seizes the initiative.`;
    case "great":
      return `${san}! A strong, precise move keeping full control.`;
    case "best":
      return `${san} is the top engine choice in this position.`;
    case "good":
      return `${san} is solid and playable${bestSan && bestSan !== san ? ` (engine slightly preferred ${bestSan})` : ""}.`;
    case "inaccuracy":
      return `${san} is an inaccuracy (−${winPctLoss.toFixed(1)}% win chance). ${bestSan ? `${bestSan} was cleaner.` : ""}`;
    case "mistake":
      return `${san} is a mistake (−${winPctLoss.toFixed(1)}% win chance). ${bestSan ? `Play ${bestSan} instead to keep your position strong.` : ""}`;
    case "blunder":
      return `${san} is a major blunder (−${winPctLoss.toFixed(1)}% win chance)! ${bestSan ? `${bestSan} was critical here.` : ""}`;
  }
}

export interface RawPlyEvaluation {
  fen: string;
  whiteCp: number;
  mateWhite: number | null;
  bestMoveUci: string;
  bestLineUci?: string[];
}

/**
 * Given a PGN and per-position engine evaluations (length = plies + 1), builds the complete GameReviewResult.
 */
export function buildGameReview(
  pgn: string,
  evaluations: RawPlyEvaluation[]
): GameReviewResult {
  const chess = new Chess();
  chess.loadPgn(pgn);
  const verboseMoves = chess.history({ verbose: true });
  const sans = verboseMoves.map((m) => m.san);

  const { opening, lastBookPly } = detectOpeningFromMoves(sans);

  const emptyCounts = (): Record<MoveClassification, number> => ({
    book: 0,
    brilliant: 0,
    great: 0,
    best: 0,
    good: 0,
    inaccuracy: 0,
    mistake: 0,
    blunder: 0,
  });

  const summary = { white: emptyCounts(), black: emptyCounts() };
  const accList: Record<ColorSide, number[]> = { white: [], black: [] };
  const phaseAcc: Record<ColorSide, Record<"opening" | "middlegame" | "endgame", number[]>> = {
    white: { opening: [], middlegame: [], endgame: [] },
    black: { opening: [], middlegame: [], endgame: [] },
  };

  const evaluatedMoves: EvaluatedMove[] = [];

  for (let i = 0; i < verboseMoves.length; i++) {
    const mv = verboseMoves[i];
    const color: ColorSide = mv.color === "w" ? "white" : "black";
    const before = evaluations[i];
    const after = evaluations[i + 1];
    if (!before || !after) break;

    const ply = i + 1;
    const uci = mv.from + mv.to + (mv.promotion || "");
    const winPctBefore = cpToWinPct(before.whiteCp, color);
    const winPctAfter = cpToWinPct(after.whiteCp, color);
    const winPctLoss = Math.max(0, winPctBefore - winPctAfter);

    const isBook = ply <= lastBookPly && winPctLoss < 8;

    // Resolve bestMoveSan cleanly
    let bestMoveSan: string | undefined;
    if (before.bestMoveUci && before.bestMoveUci.length >= 4) {
      try {
        const tmp = new Chess(before.fen);
        const mObj = tmp.move({
          from: before.bestMoveUci.slice(0, 2),
          to: before.bestMoveUci.slice(2, 4),
          promotion: before.bestMoveUci.length > 4 ? before.bestMoveUci[4] : undefined,
        });
        bestMoveSan = mObj?.san;
      } catch {
        bestMoveSan = before.bestMoveUci;
      }
    }

    const classification = classifyMove({
      isBook,
      playedUci: uci,
      bestUci: before.bestMoveUci,
      winPctLoss,
      winPctBefore,
      winPctAfter,
    });

    const phase = detectPhase(before.fen, ply);
    const moveAcc = isBook ? 100 : winLossToMoveAccuracy(winPctLoss);

    summary[color][classification] += 1;
    accList[color].push(moveAcc);
    phaseAcc[color][phase].push(moveAcc);

    evaluatedMoves.push({
      ply,
      moveNumber: Math.floor(i / 2) + 1,
      color,
      san: mv.san,
      uci,
      fenBefore: before.fen,
      fenAfter: after.fen,
      evalBeforeCp: before.whiteCp,
      evalAfterCp: after.whiteCp,
      mateBefore: before.mateWhite,
      mateAfter: after.mateWhite,
      bestMoveUci: before.bestMoveUci,
      bestMoveSan,
      bestLineUci: before.bestLineUci,
      winPctBefore: Number(winPctBefore.toFixed(1)),
      winPctAfter: Number(winPctAfter.toFixed(1)),
      winPctLoss: Number(winPctLoss.toFixed(1)),
      classification,
      comment: generateMoveComment(classification, mv.san, bestMoveSan, winPctLoss),
      phase,
    });
  }

  const avg = (arr: number[]) =>
    arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)) : null;

  return {
    whiteAccuracy: avg(accList.white) ?? 100,
    blackAccuracy: avg(accList.black) ?? 100,
    openingEco: opening?.eco ?? "A00",
    openingName: opening?.name ?? "Custom / Unclassified Opening",
    moves: evaluatedMoves,
    summary,
    phaseAccuracy: {
      white: {
        opening: avg(phaseAcc.white.opening),
        middlegame: avg(phaseAcc.white.middlegame),
        endgame: avg(phaseAcc.white.endgame),
      },
      black: {
        opening: avg(phaseAcc.black.opening),
        middlegame: avg(phaseAcc.black.middlegame),
        endgame: avg(phaseAcc.black.endgame),
      },
    },
  };
}

export interface ExtractedBlunderPuzzle {
  id: string;
  fen: string;
  userMoveUci: string;
  bestMoveUci: string;
  bestLineUci: string[];
  evalDropCp: number;
  phase: "opening" | "middlegame" | "endgame";
  classification: "mistake" | "blunder";
}

export function extractPersonalBlunders(
  gameUrl: string,
  review: GameReviewResult,
  userColor: ColorSide
): ExtractedBlunderPuzzle[] {
  const puzzles: ExtractedBlunderPuzzle[] = [];
  for (const m of review.moves) {
    if (m.color !== userColor) continue;
    if (m.classification !== "blunder" && m.classification !== "mistake") continue;
    if (!m.bestMoveUci || m.bestMoveUci === m.uci) continue;

    const dropCp =
      userColor === "white"
        ? Math.max(0, m.evalBeforeCp - m.evalAfterCp)
        : Math.max(0, m.evalAfterCp - m.evalBeforeCp);

    const pv =
      Array.isArray(m.bestLineUci) && m.bestLineUci.length > 0
        ? m.bestLineUci.slice(0, 6)
        : [m.bestMoveUci];

    puzzles.push({
      id: `${gameUrl}#ply-${m.ply}`,
      fen: m.fenBefore,
      userMoveUci: m.uci,
      bestMoveUci: m.bestMoveUci,
      bestLineUci: pv,
      evalDropCp: Math.round(dropCp),
      phase: m.phase,
      classification: m.classification,
    });
  }
  return puzzles;
}
