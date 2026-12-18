"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { ChevronRight, Crown, Eye, HelpCircle, RotateCcw } from "lucide-react";
import type { BoardArrow, ChessPuzzle, ColorSide } from "@/types/chess";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { CoachBubble, type CoachMood } from "@/components/chess/CoachBubble";
import { SequencePlayer } from "@/components/chess/SequencePlayer";
import { translateMotif, type Locale } from "@/lib/i18n/dictionary";
import { playErrorSound, playSuccessSound } from "@/lib/sound";
import { formatFigurine, type SequenceStep } from "@/lib/notation";

type RatingBand = "all" | "600-1050" | "1050-1450" | "1450-1850" | "1850+";

export function OpeningTacticsWorkbench({
  puzzles,
  boardTheme,
  locale,
  courseName,
  courseSlug,
  emptyLabel,
}: {
  puzzles: ChessPuzzle[];
  boardTheme: "blue" | "emerald" | "brown" | "slate";
  locale: Locale;
  courseName: string;
  courseSlug?: string;
  emptyLabel: string;
}) {
  const [band, setBand] = useState<RatingBand>("all");
  const [idx, setIdx] = useState(0);
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => new Set());

  const filtered = useMemo(() => {
    return puzzles.filter((p) => {
      if (band === "all") return true;
      if (band === "600-1050") return p.rating < 1050;
      if (band === "1050-1450") return p.rating >= 1050 && p.rating < 1450;
      if (band === "1450-1850") return p.rating >= 1450 && p.rating < 1850;
      return p.rating >= 1850;
    });
  }, [puzzles, band]);

  const puzzle = filtered[idx] ?? filtered[0] ?? null;

  const [chess, setChess] = useState(() => new Chess());
  const [fen, setFen] = useState(() => new Chess().fen());
  const [moveIdx, setMoveIdx] = useState(1);
  const [orientation, setOrientation] = useState<ColorSide>("white");
  const [lastMove, setLastMove] = useState<[string, string] | null>(null);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [hintHighlight, setHintHighlight] = useState<Array<{ square: string; brush: "yellow" | "green" | "red" | "blue" }>>([]);
  const [hintArrow, setHintArrow] = useState<BoardArrow[]>([]);
  const [flash, setFlash] = useState<"correct" | "wrong" | null>(null);
  const [status, setStatus] = useState<"playing" | "solved" | "failed">("playing");
  const [coachMsg, setCoachMsg] = useState<{ mood: CoachMood; movePill?: string; text: string } | null>(null);
  const [startFenAfterSetup, setStartFenAfterSetup] = useState("");
  const [seqStep, setSeqStep] = useState<SequenceStep | null>(null);
  const [seqIdx, setSeqIdx] = useState(-1);

  const loadPuzzle = (p: ChessPuzzle | null) => {
    setSeqStep(null);
    setSeqIdx(-1);
    setHintLevel(0);
    setHintHighlight([]);
    setHintArrow([]);
    setFlash(null);
    if (!p) return;

    const c = new Chess(p.fen);
    const setupUci = p.moves[0];
    let lm: [string, string] | null = null;
    if (setupUci && setupUci.length >= 4) {
      const m = c.move({
        from: setupUci.slice(0, 2),
        to: setupUci.slice(2, 4),
        promotion: setupUci[4],
      });
      if (m) lm = [m.from, m.to];
    }
    const side: ColorSide = c.turn() === "w" ? "white" : "black";
    setOrientation(side);
    setChess(c);
    setFen(c.fen());
    setStartFenAfterSetup(c.fen());
    setLastMove(lm);
    setMoveIdx(1);
    setStatus("playing");
    setCoachMsg({
      mood: "coach",
      text:
        locale === "hu"
          ? `${side === "white" ? "Világos" : "Sötét"} lép! Találd meg a nyerő taktikai folytatást ebből a ${courseName} állásból.`
          : `${side === "white" ? "White" : "Black"} to move! Find the winning tactic arising from ${courseName}.`,
    });
  };

  useEffect(() => {
    setIdx(0);
  }, [band]);

  useEffect(() => {
    loadPuzzle(puzzle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle?.id, locale]);

  if (!puzzles.length || !puzzle) {
    return (
      <div className="panel p-8 text-center">
        <p className="text-sm text-[var(--ink-muted)]">{emptyLabel}</p>
      </div>
    );
  }

  const handleMove = (move: { from: string; to: string; promotion?: string; uci: string; san: string }) => {
    if (status !== "playing" || seqStep) return;
    const expectedUci = puzzle.moves[moveIdx];
    if (!expectedUci) return;

    const playedFig = formatFigurine(move.san, orientation);

    // Also allow any immediate checkmate!
    const testMate = new Chess(fen);
    testMate.move({ from: move.from, to: move.to, promotion: move.promotion });
    const isMatch = move.uci === expectedUci || testMate.isCheckmate();

    if (isMatch) {
      playSuccessSound();
      setFlash("correct");
      setTimeout(() => setFlash(null), 260);
      setHintArrow([]);

      const next = new Chess(fen);
      const m = next.move({ from: move.from, to: move.to, promotion: move.promotion });
      if (!m) return;
      setChess(next);
      setFen(next.fen());
      setLastMove([m.from, m.to]);

      const nextIdx = moveIdx + 1;
      if (nextIdx >= puzzle.moves.length || next.isCheckmate()) {
        setStatus("solved");
        setSolvedIds((prev) => new Set(prev).add(puzzle.id));
        setCoachMsg({
          mood: "brilliant",
          movePill: `${playedFig} ★`,
          text:
            locale === "hu"
              ? `Taktika megoldva! (${puzzle.rating} Elo Lichess nyitás-feladvány)`
              : `Tactic solved! (${puzzle.rating} Elo Lichess opening puzzle)`,
        });
      } else {
        setCoachMsg({
          mood: "success",
          movePill: `${playedFig} ✓`,
          text: locale === "hu" ? "Pontos! Folytasd a kombinációt..." : "Exact! Keep calculating...",
        });
        setTimeout(() => {
          const oppUci = puzzle.moves[nextIdx];
          if (!oppUci) return;
          const afterOpp = new Chess(next.fen());
          const om = afterOpp.move({
            from: oppUci.slice(0, 2),
            to: oppUci.slice(2, 4),
            promotion: oppUci[4],
          });
          if (om) {
            setChess(afterOpp);
            setFen(afterOpp.fen());
            setLastMove([om.from, om.to]);
            setMoveIdx(nextIdx + 1);
          }
        }, 380);
      }
    } else {
      playErrorSound();
      setFlash("wrong");
      setTimeout(() => setFlash(null), 260);
      setCoachMsg({
        mood: "error",
        movePill: `${playedFig} ✗`,
        text:
          locale === "hu"
            ? `A ${playedFig} nem a legerősebb lépés. Keress kényszerítő sakkot, ütést vagy fenyegetést!`
            : `${playedFig} is not the best move. Look for checks, captures, and forcing threats!`,
      });
    }
  };

  const handleHint = () => {
    const exp = puzzle.moves[moveIdx];
    if (!exp || exp.length < 4) return;
    const fromSq = exp.slice(0, 2);
    const toSq = exp.slice(2, 4);
    if (hintLevel === 0) {
      setHintLevel(1);
      setHintHighlight([{ square: fromSq, brush: "yellow" }]);
      setHintArrow([]);
      setCoachMsg({
        mood: "warning",
        text:
          locale === "hu"
            ? `1. tipp: A(z) ${fromSq.toUpperCase()} mezőn álló bábuval lépj! (Kattints még egyszer a pontos lépéshez.)`
            : `Hint 1: Move the piece on ${fromSq.toUpperCase()}! (Click again to reveal the move.)`,
      });
    } else {
      setHintLevel(2);
      setHintHighlight([{ square: fromSq, brush: "yellow" }]);
      setHintArrow([{ orig: fromSq, dest: toSq, brush: "yellow" }]);
    }
  };

  const handleReveal = () => {
    setStatus("failed");
    setCoachMsg({
      mood: "warning",
      text:
        locale === "hu"
          ? "Megoldás felfedve — játszd le lent lépésről lépésre a nyerő sorozatot!"
          : "Solution revealed — step through the winning sequence below!",
    });
  };

  const nextPuzzle = () => {
    setIdx((i) => (i + 1) % filtered.length);
  };

  const subTag = (puzzle.openingTags || [])
    .find((tag) => tag.includes("_") && tag.split("_").length > 2)
    ?.replace(/_/g, " ");

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className="mx-auto w-full max-w-[780px] lg:col-span-6">
        <InteractiveBoard
          fen={seqStep ? seqStep.fenAfter : fen}
          orientation={orientation}
          interactive={status === "playing" && !seqStep}
          allowedColor={orientation}
          lastMove={seqStep ? [seqStep.from, seqStep.to] : lastMove}
          arrows={seqStep ? [] : hintArrow}
          highlights={seqStep ? [] : hintHighlight}
          flashState={flash}
          boardTheme={boardTheme}
          onMove={(mv) => {
            setHintLevel(0);
            setHintHighlight([]);
            handleMove(mv);
          }}
        />
      </div>

      <div className="panel flex flex-col overflow-hidden lg:col-span-6 lg:h-[780px]">
        <CoachBubble
          fixedHeight="standard"
          mood={coachMsg?.mood ?? "coach"}
          eyebrow={`Lichess • ${puzzle.rating} Elo • #${idx + 1}/${filtered.length}`}
          headline={subTag}
          movePill={coachMsg?.movePill}
          message={coachMsg?.text ?? ""}
          actions={
            status !== "playing" ? (
              <button
                type="button"
                onClick={nextPuzzle}
                className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)]"
              >
                {locale === "hu" ? "Következő taktika" : "Next Tactic"}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : undefined
          }
        />

        {/* Scrollable Middle */}
        <div className="min-h-0 flex-1 overflow-y-auto">
        {/* Solution Sequence Player once solved or revealed */}
        {status !== "playing" && startFenAfterSetup && (
          <div className="border-b border-[var(--line)] p-3.5">
            <SequencePlayer
              startFen={startFenAfterSetup}
              pvUci={puzzle.moves.slice(1)}
              label={locale === "hu" ? "Nyerő lépéssorozat" : "Winning Sequence"}
              isActive={seqStep !== null}
              activeStepIdx={seqIdx}
              onPreviewStep={(step, i) => {
                setSeqStep(step);
                setSeqIdx(i);
              }}
            />
          </div>
        )}

        {/* Elo Band Filter & Progress */}
        <div className="border-b border-[var(--line)] p-3.5">
          <div className="mb-2 flex items-center justify-between font-mono text-xs">
            <span className="font-bold text-[var(--ink-muted)] uppercase">
              {locale === "hu" ? "Elo-sáv szűrő" : "Rating Filter"}
            </span>
            <span className="font-bold text-[var(--accent)]">
              {solvedIds.size} / {puzzles.length} {locale === "hu" ? "megoldva" : "solved"}
            </span>
          </div>
          <div className="flex flex-wrap gap-1 font-mono text-[11px]">
            {(
              [
                { id: "all", label: `${locale === "hu" ? "Mind" : "All"} (${puzzles.length})` },
                { id: "600-1050", label: "600–1050" },
                { id: "1050-1450", label: "1050–1450" },
                { id: "1450-1850", label: "1450–1850" },
                { id: "1850+", label: "1850+" },
              ] as const
            ).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBand(b.id)}
                className={`rounded-[3px] px-2 py-1 font-bold ${
                  band === b.id
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* Motifs (hidden until solved/revealed) */}
        <div className="border-b border-[var(--line)] p-3.5">
          <div className="mb-1.5 font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
            {status === "playing"
              ? locale === "hu"
                ? "Motívumok (megoldás után jelennek meg)"
                : "Motifs (hidden until solved)"
              : locale === "hu"
              ? "Taktikai motívumok"
              : "Tactical Motifs"}
          </div>
          {status === "playing" ? (
            <p className="text-xs text-[var(--ink-faint)]">
              {locale === "hu"
                ? "Oldd meg a feladványt, hogy kiderüljön a taktikai motívum — pont mint éles meccsen."
                : "Solve the tactic first to reveal its motifs — just like a real game."}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {puzzle.themes.map((th) => (
                <span
                  key={th}
                  className="rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink)]"
                >
                  {translateMotif(th, locale)}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Link to GM Brilliancies */}
        <div className="border-t border-[var(--line)] bg-[var(--surface-2)]/60 px-4 py-2.5">
          <Link
            href={courseSlug ? `/tactics?mode=masters&course=${encodeURIComponent(courseSlug)}` : "/tactics?mode=masters"}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--brass)] hover:underline"
          >
            <Crown className="h-3.5 w-3.5" />
            {locale === "hu"
              ? "Nagymesteri Briliánsok (!!) & Horizont-taktikák →"
              : "GM Brilliancies (!!) & Horizon Tactics →"}
          </Link>
        </div>

        {/* Docked Controls */}
        </div>
        <div className="mt-auto flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] bg-[var(--surface-2)] px-4 py-3">
          <div className="flex gap-2">
            {status === "playing" && (
              <>
                <button
                  type="button"
                  onClick={handleHint}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-3 py-1.5 text-xs font-bold text-[var(--brass)]"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {hintLevel === 0
                    ? locale === "hu"
                      ? "Tipp"
                      : "Hint"
                    : locale === "hu"
                    ? "Lépés mutatása"
                    : "Show Move"}
                </button>
                <button
                  type="button"
                  onClick={handleReveal}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {locale === "hu" ? "Megoldás" : "Solution"}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => loadPuzzle(puzzle)}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {locale === "hu" ? "Újra" : "Retry"}
            </button>
          </div>
          <button
            type="button"
            onClick={nextPuzzle}
            className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-ink)]"
          >
            {locale === "hu" ? "Következő" : "Next"}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
