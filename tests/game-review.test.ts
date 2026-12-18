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

  it("never classifies hanging a queen in a losing position as best or inaccuracy", () => {
    // Regression test for Screenshot 1 (Qf4?? into Nh3+ royal fork when already -5.0)
    const forkBlunder = classifyMove({
      isBook: false,
      playedUci: "f3f4",
      bestUci: "f3e2",
      winPctLoss: 0.7, // tiny win% diff because already -5.0
      winPctBefore: 13.7,
      winPctAfter: 1.0,
      evalBeforeForSide: -500,
      evalAfterForSide: -1300,
    });
    expect(forkBlunder).toBe("blunder");

    // Regression test for Screenshot 2 (Qd3?? hanging Queen when already -5.5 -> -15.0)
    const queenHang = classifyMove({
      isBook: false,
      playedUci: "d1d3",
      bestUci: "e3d4",
      winPctLoss: 8.6,
      winPctBefore: 9.2,
      winPctAfter: 0.6,
      evalBeforeForSide: -550,
      evalAfterForSide: -1500,
    });
    expect(queenHang).toBe("blunder");

    // Accuracy must sharply penalize hanging a queen even at -5.5
    expect(winLossToMoveAccuracy(8.6, 950, -550)).toBeLessThan(35);

    // Routine development move (not unique best) must NOT be called "great"
    const normalDev = classifyMove({
      isBook: false,
      playedUci: "g1f3",
      bestUci: "b1c3",
      winPctLoss: 1.8,
      winPctBefore: 52,
      winPctAfter: 50.2,
      evalBeforeForSide: 25,
      evalAfterForSide: 5,
      secondBestGapCp: 20,
      ply: 6,
    });
    expect(normalDev).toBe("good");

    // Walking into forced mate must ALWAYS be a blunder
    const walkedIntoMate = classifyMove({
      isBook: false,
      playedUci: "g1h1",
      bestUci: "g1f1",
      winPctLoss: 3.0,
      winPctBefore: 10,
      winPctAfter: 7,
      evalBeforeForSide: -500,
      evalAfterForSide: -1500,
      mateBeforeForSide: null,
      mateAfterForSide: -2,
    });
    expect(walkedIntoMate).toBe("blunder");
  });

  it("maps win-chance loss to accuracy and move classifications", () => {
    expect(winLossToMoveAccuracy(0, 0, 0)).toBeGreaterThanOrEqual(99);
    expect(winLossToMoveAccuracy(30, 350, 50)).toBeLessThan(30);
    expect(
      classifyMove({
        isBook: false,
        playedUci: "e2e4",
        bestUci: "d2d4",
        winPctLoss: 28,
        winPctBefore: 60,
        winPctAfter: 32,
        evalBeforeForSide: 120,
        evalAfterForSide: -200,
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
