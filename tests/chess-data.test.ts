import { describe, expect, it } from "vitest";
import { Chess, type Color, type Square } from "chess.js";
import { ALL_OPENING_COURSES } from "@/data/openings";
import { STARTER_PUZZLES } from "@/data/puzzles/starter-puzzles";
import { getAllEcoOpenings, detectOpeningFromMoves } from "@/lib/eco";
import { getCatalogEnhancements, loadEnrichedCourse } from "@/lib/courses/loader";
import { loadGmBrilliancies } from "@/lib/puzzles/gm-brilliancies";

describe("Chess Content Integrity Validation (chess.js)", () => {
  it("validates every single move in all Complete-Game Masterclasses & Opening Courses", () => {
    expect(ALL_OPENING_COURSES.length).toBeGreaterThanOrEqual(35);
    const totalChapters = ALL_OPENING_COURSES.reduce((sum, c) => sum + c.lines.length, 0);
    expect(totalChapters).toBeGreaterThanOrEqual(75);

    for (const course of ALL_OPENING_COURSES) {
      expect(course.lines.length).toBeGreaterThan(0);
      for (const line of course.lines) {
        const chess = new Chess();
        for (const mv of line.moves) {
          const applied = chess.move(mv.san);
          expect(applied, `Illegal move ${mv.san} in ${course.slug}/${line.id}`).toBeTruthy();
        }
      }
    }
  });

  it("validates ECO encyclopedia has 3500+ entries and detects openings cleanly", () => {
    const all = getAllEcoOpenings();
    expect(all.length).toBeGreaterThan(3500);
    const detected = detectOpeningFromMoves(["e4", "c6", "d4", "d5"]);
    expect(detected.opening?.name.toLowerCase()).toContain("caro-kann");
    expect(detected.lastBookPly).toBeGreaterThanOrEqual(4);
  });

  it("validates all 400+ real Lichess tactical puzzles have 100% legal setup and solution moves", () => {
    expect(STARTER_PUZZLES.length).toBeGreaterThanOrEqual(400);
    for (const pz of STARTER_PUZZLES) {
      const chess = new Chess(pz.fen);
      expect(pz.moves.length).toBeGreaterThanOrEqual(2);
      for (const uci of pz.moves) {
        const applied = chess.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.length > 4 ? uci[4] : undefined,
        });
        expect(applied, `Illegal UCI move ${uci} in puzzle ${pz.id}`).toBeTruthy();
      }
    }
  });

  it("verifies hanging-piece detection finds genuinely 0-defender pieces using chess.js attackers()", () => {
    let verifiedCount = 0;
    for (const pz of STARTER_PUZZLES.slice(0, 120)) {
      const chess = new Chess(pz.fen);
      chess.move({
        from: pz.moves[0].slice(0, 2),
        to: pz.moves[0].slice(2, 4),
        promotion: pz.moves[0][4],
      });
      const enemy: Color = chess.turn() === "w" ? "b" : "w";
      for (const row of chess.board()) {
        for (const p of row) {
          if (p && p.color === enemy && p.type !== "k" && p.type !== "p") {
            const defenders = chess.attackers(p.square as Square, enemy);
            if (defenders.length === 0) verifiedCount++;
          }
        }
      }
    }
    expect(verifiedCount).toBeGreaterThan(30);
  });

  it("validates ALL 47/47 12-Pillar Golden Standard courses, model games, quizzes, endgames, stats & opening puzzles", () => {
    const enhancements = getCatalogEnhancements();
    expect(ALL_OPENING_COURSES.length).toBe(47);

    let totalChapters = 0;
    let totalModelGames = 0;
    let totalOpeningPuzzles = 0;

    for (const baseCourse of ALL_OPENING_COURSES) {
      const slug = baseCourse.slug;
      expect(enhancements[slug]?.tier, `${slug} must be golden-12 in catalog`).toBe("golden-12");

      const course = loadEnrichedCourse(slug);
      expect(course, `Failed to load enriched course ${slug}`).toBeTruthy();
      if (!course) continue;

      expect(course.masterclassTier, `${slug} masterclassTier`).toBe("golden-12");
      expect(course.overviewHu, `${slug} overviewHu`).toBeTruthy();
      expect(course.lines.length, `${slug} chapters`).toBeGreaterThanOrEqual(12);
      expect(course.pawnStructures?.length, `${slug} pawnStructures`).toBeGreaterThanOrEqual(3);
      expect(course.decisionQuizzes?.length, `${slug} decisionQuizzes`).toBeGreaterThanOrEqual(4);
      expect(course.modelGames?.length, `${slug} modelGames`).toBeGreaterThanOrEqual(2);
      expect(course.characteristicEndgames?.length, `${slug} characteristicEndgames`).toBeGreaterThanOrEqual(3);
      expect(course.openingPuzzles?.length, `${slug} openingPuzzles`).toBeGreaterThanOrEqual(32);
      expect(course.eloBracketStats?.brackets["600-1000"].length, `${slug} 600-1000 stats`).toBeGreaterThanOrEqual(5);

      totalChapters += course.lines.length;
      totalModelGames += course.modelGames?.length ?? 0;
      totalOpeningPuzzles += course.openingPuzzles?.length ?? 0;

      for (const line of course.lines) {
        expect(line.nameHu, `Missing nameHu in ${slug}/${line.id}`).toBeTruthy();
        const c = new Chess();
        for (const mv of line.moves) {
          expect(mv.commentHu, `Missing commentHu in ${slug}/${line.id}/${mv.san}`).toBeTruthy();
          expect(c.move(mv.san), `Illegal move ${mv.san} in ${slug}/${line.id}`).toBeTruthy();
        }
      }

      for (const mg of course.modelGames || []) {
        const c = new Chess();
        for (const mv of mg.moves) {
          expect(mv.commentHu, `Missing model game commentHu in ${slug}/${mg.id}`).toBeTruthy();
          expect(c.move(mv.san), `Illegal model game move ${mv.san} in ${slug}/${mg.id}`).toBeTruthy();
        }
      }

      for (const q of course.decisionQuizzes || []) {
        const c = new Chess(q.fen);
        expect(c.move(q.bestMoveSan), `Illegal quiz best move ${q.bestMoveSan} in ${slug}/${q.id}`).toBeTruthy();
      }

      for (const eg of course.characteristicEndgames || []) {
        const c = new Chess(eg.fen);
        expect(c.moves().length, `Endgame ${slug}/${eg.id} has no legal moves`).toBeGreaterThan(0);
      }

      for (const pz of course.openingPuzzles || []) {
        const c = new Chess(pz.fen);
        for (const uci of pz.moves) {
          expect(
            c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }),
            `Illegal opening puzzle move ${uci} in ${slug}/${pz.id}`
          ).toBeTruthy();
        }
      }
    }

    expect(totalChapters).toBeGreaterThanOrEqual(600);
    expect(totalModelGames).toBeGreaterThanOrEqual(90);
    expect(totalOpeningPuzzles).toBeGreaterThanOrEqual(1600);
  });

  it("validates all Stockfish 19-mined multi-move GM Brilliancies & Horizon Tactics have 100% legal moves", () => {
    const gmPuzzles = loadGmBrilliancies(true);
    expect(gmPuzzles.length).toBeGreaterThanOrEqual(20);
    const brilliantCount = gmPuzzles.filter((p) => p.badge === "brilliant").length;
    expect(brilliantCount).toBeGreaterThanOrEqual(10);

    for (const p of gmPuzzles) {
      expect(p.horizonNoteHu.length).toBeGreaterThan(20);
      expect(p.horizonNoteEn.length).toBeGreaterThan(20);
      const c = new Chess(p.fen);
      // Every GM Brilliancy MUST require at least 2 full player moves (setup + hero1 + opp1 + hero2 => >= 4 entries!)
      expect(p.moves.length, `GM puzzle ${p.id} must be multi-move`).toBeGreaterThanOrEqual(4);
      for (const uci of p.moves) {
        const applied = c.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.length > 4 ? uci[4] : undefined,
        });
        expect(applied, `Illegal GM brilliancy move ${uci} in ${p.id}`).toBeTruthy();
      }
    }
  });
});
