import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import {
  buildGameReview,
  classifyMove,
  cpToWinPct,
  extractPersonalBlunders,
  winLossToMoveAccuracy,
} from "@/lib/stockfish/game-review";

describe("Game Review & Blunder Extraction", () => {
  it("converts centipawns to win probabilities symmetrically", () => {
    expect(cpToWinPct(0, "white")).toBeCloseTo(50, 1);
    expect(cpToWinPct(300, "white")).toBeGreaterThan(70);
    expect(cpToWinPct(300, "black")).toBeLessThan(30);
    expect(cpToWinPct(300, "white") + cpToWinPct(300, "black")).toBeCloseTo(100, 3);
  });

  it("maps win-chance loss to accuracy and move classifications", () => {
    expect(winLossToMoveAccuracy(0)).toBeGreaterThanOrEqual(99);
    expect(winLossToMoveAccuracy(30)).toBeLessThan(30);
    expect(
      classifyMove({
        isBook: false,
        playedUci: "e2e4",
        bestUci: "d2d4",
        winPctLoss: 28,
        winPctBefore: 60,
        winPctAfter: 32,
      })
    ).toBe("blunder");
  });

  it("builds a complete game review and extracts personal blunders", () => {
    const pgn = "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. Ng5 Qxg5";
    const chess = new Chess();
    chess.loadPgn(pgn);
    const hist = chess.history({ verbose: true });
    const replay = new Chess();
    const fens = [replay.fen()];
    for (const h of hist) {
      replay.move(h);
      fens.push(replay.fen());
    }

    // Simulate White blundering on ply 7 (4. Ng5?? drops eval from +20 to -450)
    const evals = fens.map((fen, idx) => ({
      fen,
      whiteCp: idx >= 7 ? -450 : 20,
      mateWhite: null,
      bestMoveUci: idx === 6 ? "c2c3" : "e2e4",
    }));

    const review = buildGameReview(pgn, evals);
    expect(review.openingName.toLowerCase()).toContain("italian");
    expect(review.moves.length).toBe(8);
    expect(review.moves[6].classification).toBe("blunder");

    const blunders = extractPersonalBlunders("https://chess.com/game/123", review, "white");
    expect(blunders.length).toBe(1);
    expect(blunders[0].bestMoveUci).toBe("c2c3");
    expect(blunders[0].userMoveUci).toBe("f3g5");
  });
});
