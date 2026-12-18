import { Chess, type Square } from "chess.js";
import type { ColorSide, EvaluatedMove, GameReviewResult, MoveClassification } from "@/types/chess";
import { detectOpeningFromMoves } from "@/lib/eco";

const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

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
 * Converts a single move's effective loss into a [0, 100] accuracy score (CAPS2-inspired).
 * Uses both Win% loss AND centipawn loss so blundering a queen in an already-lopsided game
 * still heavily penalizes accuracy instead of producing fake 95%+ scores.
 */
export function winLossToMoveAccuracy(winPctLoss: number, cpLoss?: number, evalBeforeForSide?: number): number {
  let effectiveLoss = Math.max(0, winPctLoss);
  if (typeof cpLoss === "number" && cpLoss > 0) {
    const absBefore = Math.abs(evalBeforeForSide ?? 0);
    // In balanced/sharp games (|eval| <= 750), every 16 cp ≈ 1% effective accuracy loss.
    // Even in already decided positions (|eval| > 750), hanging a piece/queen (cpLoss >= 250) still hurts sharply!
    const cpEquivalent =
      absBefore <= 750
        ? Math.min(55, cpLoss / 15)
        : cpLoss >= 250
        ? Math.min(48, cpLoss / 22)
        : Math.min(18, cpLoss / 45);
    effectiveLoss = Math.max(effectiveLoss, cpEquivalent);
  }
  const acc = 103.1668 * Math.exp(-0.04354 * effectiveLoss) - 3.1669;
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

function detectTacticalSacrifice(fenBefore: string, uci: string): boolean {
  try {
    const c = new Chess(fenBefore);
    const moverColor = c.turn();
    const oppColor = moverColor === "w" ? "b" : "w";
    const mv = c.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length > 4 ? uci[4] : undefined,
    });
    if (!mv) return false;
    const movedVal = PIECE_VALUES[mv.piece] ?? 0;
    const capturedVal = mv.captured ? PIECE_VALUES[mv.captured] ?? 0 : 0;
    if (movedVal < 3) return false;
    const attackers = c.attackers(mv.to as Square, oppColor).length;
    return attackers > 0 && movedVal - capturedVal >= 2;
  } catch {
    return false;
  }
}

export function classifyMove(params: {
  isBook: boolean;
  playedUci: string;
  bestUci: string;
  winPctLoss: number;
  winPctBefore: number;
  winPctAfter: number;
  /** Mover's perspective centipawns before/after (optional for backward compatibility) */
  evalBeforeForSide?: number;
  evalAfterForSide?: number;
  /** Mover's perspective mate-in-N before/after (+ = mover mates, - = mover gets mated) */
  mateBeforeForSide?: number | null;
  mateAfterForSide?: number | null;
  /** Centipawn gap between 1st and 2nd best engine move (from MultiPV=2) */
  secondBestGapCp?: number | null;
  isSacrifice?: boolean;
  ply?: number;
}): MoveClassification {
  const {
    isBook,
    playedUci,
    bestUci,
    winPctLoss,
    winPctBefore,
    winPctAfter,
    evalBeforeForSide,
    evalAfterForSide,
    mateBeforeForSide,
    mateAfterForSide,
    secondBestGapCp,
    isSacrifice,
    ply = 20,
  } = params;

  const hasCp = typeof evalBeforeForSide === "number" && typeof evalAfterForSide === "number";
  const cpLoss = hasCp ? Math.max(0, evalBeforeForSide - evalAfterForSide) : 0;
  const isExactBest = Boolean(bestUci) && playedUci === bestUci;

  const allowedForcedMate =
    mateAfterForSide !== null &&
    mateAfterForSide !== undefined &&
    mateAfterForSide < 0 &&
    !(mateBeforeForSide !== null && mateBeforeForSide !== undefined && mateBeforeForSide < 0);

  const missedForcedMate =
    mateBeforeForSide !== null &&
    mateBeforeForSide !== undefined &&
    mateBeforeForSide > 0 &&
    (mateAfterForSide === null || mateAfterForSide === undefined || mateAfterForSide <= 0);

  if (isBook && cpLoss < 60 && winPctLoss < 5 && !allowedForcedMate) {
    return "book";
  }

  // 1. Check severe errors FIRST — never mask a queen blunder or forced mate as "best"!
  if (!isExactBest) {
    // Walked straight into a forced checkmate
    if (allowedForcedMate) return "blunder";

    // Missed a forced checkmate and threw away the win
    if (missedForcedMate && (hasCp ? evalAfterForSide < 350 : winPctAfter < 85)) {
      return "blunder";
    }

    // Large Win% collapse OR huge centipawn drop (e.g. hanging a Queen/Rook/minor piece even at -5.0!)
    // Exception: if mover is STILL completely crushing (+9.0+ after the move), don't call +14 -> +10 a blunder.
    const stillCrushing = hasCp && evalAfterForSide >= 900;
    if (winPctLoss >= 18 || (hasCp && cpLoss >= 280 && !stillCrushing)) {
      return "blunder";
    }

    if (
      winPctLoss >= 9 ||
      missedForcedMate ||
      (hasCp && cpLoss >= 140 && !stillCrushing && evalBeforeForSide > -1000)
    ) {
      return "mistake";
    }

    if (
      winPctLoss >= 4.5 ||
      (hasCp && cpLoss >= 70 && !stillCrushing && evalBeforeForSide > -900)
    ) {
      return "inaccuracy";
    }
  }

  // 2. Top-tier classifications (strictly earned, Chess.com-style — never spammed on routine development!)
  const effectivelyBest = isExactBest || (winPctLoss <= 0.6 && (!hasCp || cpLoss <= 18));

  if (effectivelyBest) {
    // Brilliant (!!): genuine tactical sacrifice that holds/wins a non-trivial position
    if (
      isSacrifice &&
      ply >= 8 &&
      winPctAfter >= 55 &&
      winPctBefore <= 85 &&
      (!hasCp || cpLoss <= 20)
    ) {
      return "brilliant";
    }

    // Great (!): ONLY when it's a unique "only move" (2nd best drops >= 150cp) in a critical position!
    if (
      isExactBest &&
      ply >= 10 &&
      typeof secondBestGapCp === "number" &&
      secondBestGapCp >= 150 &&
      winPctBefore <= 82 &&
      winPctAfter >= 40
    ) {
      return "great";
    }

    return "best";
  }

  // Otherwise solid/playable move — NEVER labeled "great" or "best"
  return "good";
}

export function generateMoveComment(
  classification: MoveClassification,
  san: string,
  bestSan: string | undefined,
  winPctLoss: number,
  extra?: {
    cpLoss?: number;
    mateAfterForSide?: number | null;
    mateBeforeForSide?: number | null;
    oppThreatSan?: string;
  }
): string {
  const cpDropText =
    extra?.cpLoss && extra.cpLoss >= 80
      ? ` (−${(extra.cpLoss / 100).toFixed(1)} eval)`
      : ` (−${winPctLoss.toFixed(1)}% win chance)`;

  const allowedMate =
    extra?.mateAfterForSide !== null &&
    extra?.mateAfterForSide !== undefined &&
    extra.mateAfterForSide < 0 &&
    !(extra.mateBeforeForSide !== null && extra.mateBeforeForSide !== undefined && extra.mateBeforeForSide < 0);

  const missedMate =
    extra?.mateBeforeForSide !== null &&
    extra?.mateBeforeForSide !== undefined &&
    extra.mateBeforeForSide > 0 &&
    (extra.mateAfterForSide === null || extra.mateAfterForSide === undefined || extra.mateAfterForSide <= 0);

  const threatHint = extra?.oppThreatSan ? ` Allows ${extra.oppThreatSan}!` : "";

  switch (classification) {
    case "book":
      return `${san} is established opening theory.`;
    case "brilliant":
      return `${san}!! A brilliant tactical sacrifice that seizes the initiative.`;
    case "great":
      return `${san}! The only winning move in a critical position.`;
    case "best":
      return `${san} is the top Stockfish 19 choice here.`;
    case "good":
      return `${san} is solid and playable${bestSan && bestSan !== san ? ` (Stockfish slightly preferred ${bestSan})` : ""}.`;
    case "inaccuracy":
      return `${san} is an inaccuracy${cpDropText}.${threatHint}${bestSan ? ` ${bestSan} was more accurate.` : ""}`;
    case "mistake":
      if (missedMate) {
        return `${san} misses a forced checkmate!${bestSan ? ` ${bestSan} led straight to mate.` : ""}`;
      }
      return `${san} is a mistake${cpDropText}.${threatHint}${bestSan ? ` Play ${bestSan} instead.` : ""}`;
    case "blunder":
      if (allowedMate) {
        return `${san} walks straight into forced checkmate (M${Math.abs(extra!.mateAfterForSide!)})!${bestSan ? ` ${bestSan} was required to stay alive.` : ""}`;
      }
      if (missedMate) {
        return `${san} throws away a forced checkmate!${bestSan ? ` ${bestSan} delivered mate.` : ""}`;
      }
      return `${san} is a serious blunder${cpDropText}!${threatHint}${bestSan ? ` ${bestSan} was critical here.` : ""}`;
  }
}

export interface RawPlyEvaluation {
  fen: string;
  whiteCp: number;
  mateWhite: number | null;
  bestMoveUci: string;
  bestLineUci?: string[];
  secondBestWhiteCp?: number | null;
  secondBestMateWhite?: number | null;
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
    const sign = color === "white" ? 1 : -1;
    const before = evaluations[i];
    const after = evaluations[i + 1];
    if (!before || !after) break;

    const ply = i + 1;
    const uci = mv.from + mv.to + (mv.promotion || "");

    const evalBeforeForSide = before.whiteCp * sign;
    const evalAfterForSide = after.whiteCp * sign;
    const cpLoss = Math.max(0, evalBeforeForSide - evalAfterForSide);
    const mateBeforeForSide = before.mateWhite !== null ? before.mateWhite * sign : null;
    const mateAfterForSide = after.mateWhite !== null ? after.mateWhite * sign : null;

    const secondBestGapCp =
      typeof before.secondBestWhiteCp === "number"
        ? Math.max(0, evalBeforeForSide - before.secondBestWhiteCp * sign)
        : null;

    const winPctBefore = cpToWinPct(before.whiteCp, color);
    const winPctAfter = cpToWinPct(after.whiteCp, color);
    const winPctLoss = Math.max(0, winPctBefore - winPctAfter);

    const isBook = ply <= lastBookPly && cpLoss < 60 && winPctLoss < 6;

    // Resolve bestMoveSan & opponent's punishing reply SAN (for blunders/mistakes!)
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

    let oppThreatSan: string | undefined;
    if (after.bestMoveUci && after.bestMoveUci.length >= 4) {
      try {
        const tmpAfter = new Chess(after.fen);
        const oppObj = tmpAfter.move({
          from: after.bestMoveUci.slice(0, 2),
          to: after.bestMoveUci.slice(2, 4),
          promotion: after.bestMoveUci.length > 4 ? after.bestMoveUci[4] : undefined,
        });
        oppThreatSan = oppObj?.san;
      } catch {
        oppThreatSan = undefined;
      }
    }

    const isSacrifice = uci === before.bestMoveUci ? detectTacticalSacrifice(before.fen, uci) : false;

    const classification = classifyMove({
      isBook,
      playedUci: uci,
      bestUci: before.bestMoveUci,
      winPctLoss,
      winPctBefore,
      winPctAfter,
      evalBeforeForSide,
      evalAfterForSide,
      mateBeforeForSide,
      mateAfterForSide,
      secondBestGapCp,
      isSacrifice,
      ply,
    });

    const phase = detectPhase(before.fen, ply);
    const moveAcc = isBook
      ? 100
      : winLossToMoveAccuracy(winPctLoss, cpLoss, evalBeforeForSide);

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
      comment: generateMoveComment(classification, mv.san, bestMoveSan, winPctLoss, {
        cpLoss,
        mateBeforeForSide,
        mateAfterForSide,
        oppThreatSan:
          classification === "blunder" || classification === "mistake" ? oppThreatSan : undefined,
      }),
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
