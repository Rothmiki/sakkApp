"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Chess } from "chess.js";
import { ChevronLeft, ChevronRight, HelpCircle } from "lucide-react";
import type { AnnotatedModelGame, BoardArrow, ColorSide } from "@/types/chess";
import type { Locale } from "@/lib/i18n/dictionary";
import { pickBilingual, pickText } from "@/lib/i18n/localized";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { CoachBubble, type CoachMood } from "@/components/chess/CoachBubble";
import { formatFigurine } from "@/lib/notation";
import { playErrorSound, playSuccessSound } from "@/lib/sound";

export function ModelGamesWorkbench({
  games,
  boardTheme,
  locale,
  labels,
}: {
  games: AnnotatedModelGame[];
  boardTheme: "blue" | "emerald" | "brown" | "slate";
  locale: Locale;
  labels: {
    guessMoveOn: string;
    guessMoveOff: string;
    guessPrompt: string;
    guessCorrect: string;
    guessWrong: string;
  };
}) {
  const [gameIdx, setGameIdx] = useState(0);
  const [ply, setPly] = useState(0);
  const [guessMode, setGuessMode] = useState(true);
  const [solvedPlies, setSolvedPlies] = useState<Set<number>>(() => new Set());
  const [hintArrow, setHintArrow] = useState<BoardArrow[]>([]);
  const [flash, setFlash] = useState<"correct" | "wrong" | null>(null);
  const [guessFeedback, setGuessFeedback] = useState<{ mood: CoachMood; movePill?: string; text: string } | null>(null);

  const game = games[gameIdx] ?? null;

  const steps = useMemo(() => {
    if (!game) return [];
    const c = new Chess();
    return game.moves
      .map((mv) => {
        const fenBefore = c.fen();
        const res = c.move(mv.san);
        if (!res) return null;
        const color: ColorSide = res.color === "w" ? "white" : "black";
        return {
          fenBefore,
          fenAfter: c.fen(),
          san: res.san,
          figurine: formatFigurine(res.san, color),
          uci: res.from + res.to + (res.promotion || ""),
          from: res.from,
          to: res.to,
          color,
          comment: mv.comment,
          commentHu: mv.commentHu,
          arrows: mv.arrows,
          highlights: mv.highlights,
          badge: mv.badge,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [game]);

  const movePairs = useMemo(() => {
    const pairs: Array<{
      num: number;
      white?: (typeof steps)[number] & { idx: number; isKey: boolean };
      black?: (typeof steps)[number] & { idx: number; isKey: boolean };
    }> = [];
    const keySet = new Set(game?.keyMoveIndices ?? []);
    for (let i = 0; i < steps.length; i += 2) {
      pairs.push({
        num: i / 2 + 1,
        white: { ...steps[i], idx: i + 1, isKey: keySet.has(i) },
        black: steps[i + 1] ? { ...steps[i + 1], idx: i + 2, isKey: keySet.has(i + 1) } : undefined,
      });
    }
    return pairs;
  }, [steps, game?.keyMoveIndices]);

  const selectGame = (i: number) => {
    setGameIdx(i);
    setPly(0);
    setSolvedPlies(new Set());
    setHintArrow([]);
    setGuessFeedback(null);
  };

  // Next ply index is 0-based `ply`
  const isWaitingGuess = Boolean(
    game &&
      guessMode &&
      ply < steps.length &&
      game.keyMoveIndices.includes(ply) &&
      !solvedPlies.has(ply)
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" && !isWaitingGuess) {
        setPly((p) => Math.min(steps.length, p + 1));
        setGuessFeedback(null);
        setHintArrow([]);
      } else if (e.key === "ArrowLeft") {
        setPly((p) => Math.max(0, p - 1));
        setGuessFeedback(null);
        setHintArrow([]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steps.length, isWaitingGuess]);

  if (!games.length || !game) {
    return (
      <div className="panel p-8 text-center text-sm text-[var(--ink-muted)]">
        {locale === "hu"
          ? "Ehhez a kurzushoz a következő bővítési hullámban érkeznek a klasszikus mester-mintajátszmák."
          : "Annotated classical Master Model Games arriving in the next wave for this course."}
      </div>
    );
  }

  const currentStep = ply > 0 ? steps[ply - 1] : null;
  const boardFen = currentStep ? currentStep.fenAfter : new Chess().fen();
  const lastMove: [string, string] | null = currentStep ? [currentStep.from, currentStep.to] : null;
  const targetStep = isWaitingGuess ? steps[ply] : null;

  const handleGuessMove = (move: { from: string; to: string; uci: string; san: string }) => {
    if (!targetStep) return;
    const playedFig = formatFigurine(move.san, targetStep.color);
    if (move.uci === targetStep.uci) {
      playSuccessSound();
      setFlash("correct");
      setTimeout(() => setFlash(null), 260);
      setHintArrow([]);
      setSolvedPlies((prev) => new Set(prev).add(ply));
      setPly(ply + 1);
      setGuessFeedback({
        mood: "brilliant",
        movePill: `${targetStep.figurine} ★`,
        text: `${labels.guessCorrect} ${pickBilingual(targetStep.comment, targetStep.commentHu, locale)}`,
      });
    } else {
      playErrorSound();
      setFlash("wrong");
      setTimeout(() => setFlash(null), 260);
      setGuessFeedback({
        mood: "error",
        movePill: `${playedFig} ✗`,
        text: labels.guessWrong,
      });
    }
  };

  const jumpToNextKey = () => {
    const nextKey = game.keyMoveIndices.find((k) => k > ply);
    if (nextKey !== undefined) {
      setPly(nextKey);
      setGuessFeedback(null);
      setHintArrow([]);
    }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className="mx-auto w-full max-w-[680px] lg:col-span-7">
        <InteractiveBoard
          fen={boardFen}
          orientation={game.orientation}
          interactive={isWaitingGuess}
          allowedColor={targetStep?.color ?? game.orientation}
          lastMove={lastMove}
          arrows={isWaitingGuess ? hintArrow : currentStep?.arrows ?? []}
          highlights={isWaitingGuess ? [] : currentStep?.highlights ?? []}
          flashState={flash}
          boardTheme={boardTheme}
          onMove={handleGuessMove}
        />
      </div>

      <div className="panel flex flex-col overflow-hidden lg:col-span-5 lg:h-[680px]">
        {/* Game Meta Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5">
          <div className="min-w-0">
            <div className="font-mono text-[11px] font-bold text-[var(--brass)]">
              {game.eco} • {game.event} ({game.year}) • {game.result}
            </div>
            <div className="truncate text-xs font-bold text-[var(--ink)]">
              {game.white} — {game.black}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setGuessMode((g) => !g);
              setGuessFeedback(null);
              setHintArrow([]);
            }}
            className={`rounded-[3px] px-2.5 py-1 font-mono text-[11px] font-bold ${
              guessMode
                ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                : "border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-muted)]"
            }`}
          >
            {guessMode ? labels.guessMoveOn : labels.guessMoveOff}
          </button>
        </div>

        {/* Coach Commentary / Guess Prompt */}
        <CoachBubble
          mood={
            guessFeedback?.mood ??
            (isWaitingGuess
              ? "warning"
              : currentStep?.badge === "brilliant"
              ? "brilliant"
              : "coach")
          }
          eyebrow={
            isWaitingGuess
              ? `${locale === "hu" ? "Mester-kvíz" : "Master Quiz"} (${solvedPlies.size}/${game.keyMoveIndices.length})`
              : currentStep
              ? `${locale === "hu" ? "Lépés" : "Move"} ${Math.ceil(ply / 2)}`
              : pickText(game.title, locale)
          }
          movePill={guessFeedback?.movePill ?? (isWaitingGuess ? "?" : currentStep?.figurine)}
          message={
            guessFeedback?.text ??
            (isWaitingGuess
              ? labels.guessPrompt
              : currentStep
              ? pickBilingual(currentStep.comment, currentStep.commentHu, locale)
              : pickText(game.summary, locale))
          }
          actions={
            isWaitingGuess && targetStep ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setHintArrow([{ orig: targetStep.from, dest: targetStep.to, brush: "yellow" }])
                  }
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-3 py-1.5 text-xs font-bold text-[var(--brass)]"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {locale === "hu" ? "Tipp" : "Hint"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSolvedPlies((prev) => new Set(prev).add(ply));
                    setPly(ply + 1);
                    setHintArrow([]);
                    setGuessFeedback(null);
                  }}
                  className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]"
                >
                  {locale === "hu" ? "Lépés mutatása" : "Reveal Move"} →
                </button>
              </>
            ) : undefined
          }
        />

        {/* Scrollable Middle: Master Scoresheet + Game Selector */}
        <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="h-56 overflow-y-auto border-b border-[var(--line)] bg-[var(--bg)] font-mono text-sm">
          {movePairs.map((pair) => (
            <div key={pair.num} className="grid grid-cols-12 border-b border-[var(--line)]/50">
              <span className="col-span-2 bg-[var(--surface-2)] px-2 py-1 text-right text-xs text-[var(--ink-faint)]">
                {pair.num}.
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!pair.white) return;
                  setPly(pair.white.idx);
                  setGuessFeedback(null);
                }}
                className={`col-span-5 px-2.5 py-1 text-left text-xs font-medium transition ${
                  ply === pair.white?.idx
                    ? "bg-[var(--accent)] font-bold text-[var(--accent-ink)]"
                    : "text-[var(--ink)] hover:bg-[var(--surface-2)]"
                }`}
              >
                {pair.white?.figurine}
                {pair.white?.isKey ? " ★" : ""}
              </button>
              <button
                type="button"
                disabled={!pair.black}
                onClick={() => {
                  if (!pair.black) return;
                  setPly(pair.black.idx);
                  setGuessFeedback(null);
                }}
                className={`col-span-5 px-2.5 py-1 text-left text-xs font-medium transition ${
                  ply === pair.black?.idx
                    ? "bg-[var(--accent)] font-bold text-[var(--accent-ink)]"
                    : "text-[var(--ink)] hover:bg-[var(--surface-2)]"
                }`}
              >
                {pair.black?.figurine ?? ""}
                {pair.black?.isKey ? " ★" : ""}
              </button>
            </div>
          ))}
        </div>

        {/* Game Selector */}
        <div className="divide-y divide-[var(--line)] border-b border-[var(--line)] bg-[var(--bg)]">
          {games.map((g, i) => (
            <button
              key={g.id}
              type="button"
              onClick={() => selectGame(i)}
              className={`flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-xs transition ${
                i === gameIdx
                  ? "bg-[var(--accent-soft)] font-bold text-[var(--ink)]"
                  : "text-[var(--ink-muted)] hover:bg-[var(--surface-2)]"
              }`}
            >
              <span className="truncate">{pickText(g.title, locale)}</span>
              <span className="shrink-0 font-mono text-[10px] text-[var(--brass)]">
                {Math.ceil(g.moves.length / 2)}m
              </span>
            </button>
          ))}
        </div>

        {/* Pinned Navigation Footer */}
        </div>
        <div className="mt-auto flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] bg-[var(--surface-2)] px-4 py-3">
          <button
            type="button"
            onClick={() => {
              setPly(0);
              setGuessFeedback(null);
              setHintArrow([]);
            }}
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs font-bold text-[var(--ink)]"
          >
            {locale === "hu" ? "Eleje" : "Start"}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPly((p) => Math.max(0, p - 1));
                setGuessFeedback(null);
              }}
              disabled={ply === 0}
              className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] p-1.5 text-[var(--ink)] disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[60px] text-center font-mono text-xs font-bold text-[var(--ink)]">
              {ply} / {steps.length}
            </span>
            <button
              type="button"
              onClick={() => {
                if (isWaitingGuess) return;
                setPly((p) => Math.min(steps.length, p + 1));
                setGuessFeedback(null);
              }}
              disabled={ply === steps.length || isWaitingGuess}
              className="rounded-[4px] bg-[var(--accent)] p-1.5 text-[var(--accent-ink)] disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={jumpToNextKey}
            className="rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[var(--brass)]"
          >
            ★ {locale === "hu" ? "Következő kulcs" : "Next Key"}
          </button>
        </div>
      </div>
    </div>
  );
}
