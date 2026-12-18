"use client";

import React, { useState } from "react";
import { Chess } from "chess.js";
import { CheckCircle2, ChevronRight, HelpCircle, RotateCcw } from "lucide-react";
import type { BoardArrow, PawnStructureGuide, PositionalQuiz } from "@/types/chess";
import type { Locale } from "@/lib/i18n/dictionary";
import { pickText } from "@/lib/i18n/localized";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { CoachBubble, type CoachMood } from "@/components/chess/CoachBubble";
import { playChapterCompleteSound, playErrorSound, playSuccessSound } from "@/lib/sound";
import { formatFigurine } from "@/lib/notation";

export function StructuresQuizWorkbench({
  structures,
  quizzes,
  boardTheme,
  locale,
  labels,
}: {
  structures: PawnStructureGuide[];
  quizzes: PositionalQuiz[];
  boardTheme: "blue" | "emerald" | "brown" | "slate";
  locale: Locale;
  labels: {
    structuresTitle: string;
    quizzesTitle: string;
    whitePlans: string;
    blackPlans: string;
    keyBreaks: string;
  };
}) {
  const [subTab, setSubTab] = useState<"structures" | "quizzes">(
    structures.length > 0 ? "structures" : "quizzes"
  );
  const [structIdx, setStructIdx] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);

  const activeStruct = structures[structIdx] ?? null;
  const activeQuiz = quizzes[quizIdx] ?? null;

  const [quizFen, setQuizFen] = useState<string | null>(null);
  const [quizSolved, setQuizSolved] = useState(false);
  const [solvedQuizIds, setSolvedQuizIds] = useState<Set<string>>(() => new Set());
  const [quizHint, setQuizHint] = useState<BoardArrow[]>([]);
  const [quizFlash, setQuizFlash] = useState<"correct" | "wrong" | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ mood: CoachMood; movePill?: string; text: string } | null>(null);

  const selectQuiz = (i: number) => {
    setQuizIdx(i);
    setQuizFen(null);
    setQuizSolved(false);
    setQuizHint([]);
    setQuizFlash(null);
    setQuizFeedback(null);
  };

  const handleQuizMove = (move: { from: string; to: string; promotion?: string; uci: string; san: string }) => {
    if (!activeQuiz || quizSolved) return;
    const fig = formatFigurine(move.san, activeQuiz.orientation);
    const accepted = activeQuiz.acceptedMoves.some(
      (a) => a.toLowerCase() === move.uci.toLowerCase() || a === move.san
    );

    if (accepted) {
      const nextSolved = new Set(solvedQuizIds);
      nextSolved.add(activeQuiz.id);
      setSolvedQuizIds(nextSolved);
      if (nextSolved.size === quizzes.length) playChapterCompleteSound();
      else playSuccessSound();
      const next = new Chess(activeQuiz.fen);
      next.move({ from: move.from, to: move.to, promotion: move.promotion });
      setQuizFen(next.fen());
      setQuizSolved(true);
      setQuizFlash("correct");
      setTimeout(() => setQuizFlash(null), 260);
      setQuizHint([]);
      setQuizFeedback({
        mood: "brilliant",
        movePill: `${fig} ★`,
        text: pickText(activeQuiz.explanation, locale),
      });
    } else {
      playErrorSound();
      setQuizFlash("wrong");
      setTimeout(() => setQuizFlash(null), 260);
      setQuizFeedback({
        mood: "error",
        movePill: `${fig} ✗`,
        text: `${locale === "hu" ? "Nem ez a fő terv." : "Not the thematic plan."} ${pickText(activeQuiz.hint, locale)}`,
      });
    }
  };

  const showQuizHint = () => {
    if (!activeQuiz) return;
    const c = new Chess(activeQuiz.fen);
    const m = c.move(activeQuiz.bestMoveSan);
    if (m) {
      setQuizHint([{ orig: m.from, dest: m.to, brush: "yellow" }]);
    }
    setQuizFeedback({
      mood: "warning",
      text: pickText(activeQuiz.hint, locale),
    });
  };

  if (!structures.length && !quizzes.length) {
    return (
      <div className="panel p-8 text-center text-sm text-[var(--ink-muted)]">
        {locale === "hu"
          ? "Ehhez a nyitáshoz a következő bővítési hullámban érkezik a Gyalogstruktúra-atlasz és középjáték-kvíz."
          : "Pawn Structure Atlas and Middlegame Decision Quizzes arriving in the next wave for this opening."}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className="mx-auto w-full max-w-[780px] lg:col-span-6">
        {subTab === "structures" && activeStruct && (
          <InteractiveBoard
            fen={activeStruct.fen}
            orientation={activeStruct.orientation}
            interactive={false}
            arrows={activeStruct.arrows ?? []}
            highlights={activeStruct.highlights ?? []}
            boardTheme={boardTheme}
          />
        )}
        {subTab === "quizzes" && activeQuiz && (
          <InteractiveBoard
            fen={quizFen ?? activeQuiz.fen}
            orientation={activeQuiz.orientation}
            interactive={!quizSolved}
            allowedColor={activeQuiz.orientation}
            arrows={quizSolved ? activeQuiz.arrows ?? [] : quizHint}
            highlights={activeQuiz.highlights ?? []}
            flashState={quizFlash}
            boardTheme={boardTheme}
            onMove={handleQuizMove}
          />
        )}
      </div>

      <div className="panel flex flex-col overflow-hidden lg:col-span-6 lg:h-[780px]">
        {/* Sub-tab switch */}
        <div className="grid shrink-0 grid-cols-2 border-b border-[var(--line)] bg-[var(--surface-2)] text-xs font-bold">
          <button
            type="button"
            onClick={() => setSubTab("structures")}
            className={`px-3 py-2.5 transition ${
              subTab === "structures"
                ? "border-b-2 border-[var(--accent)] bg-[var(--surface)] text-[var(--ink)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            {labels.structuresTitle} ({structures.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("quizzes")}
            className={`px-3 py-2.5 transition ${
              subTab === "quizzes"
                ? "border-b-2 border-[var(--accent)] bg-[var(--surface)] text-[var(--ink)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            {labels.quizzesTitle} ({quizzes.length})
          </button>
        </div>

        {subTab === "structures" && activeStruct && (
          <>
            <CoachBubble
              mood="coach"
              eyebrow={`Flores Rios • ${structIdx + 1}/${structures.length}`}
              headline={pickText(activeStruct.name, locale)}
              message={pickText(activeStruct.summary, locale)}
            />

            <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="space-y-3 border-b border-[var(--line)] p-4 text-sm">
              <div>
                <div className="mb-1 font-mono text-[11px] font-bold text-[var(--brass)] uppercase">
                  {labels.keyBreaks}
                </div>
                <ul className="space-y-1 text-[var(--ink)]">
                  {activeStruct.keyBreaks.map((b, i) => (
                    <li key={i}>→ {pickText(b, locale)}</li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-1 gap-3 border-t border-[var(--line)] pt-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                    {labels.whitePlans}
                  </div>
                  <ul className="space-y-1 text-xs text-[var(--ink-muted)]">
                    {activeStruct.whitePlans.map((p, i) => (
                      <li key={i}>— {pickText(p, locale)}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="mb-1 font-mono text-[11px] font-bold text-[var(--accent)] uppercase">
                    {labels.blackPlans}
                  </div>
                  <ul className="space-y-1 text-xs text-[var(--ink)]">
                    {activeStruct.blackPlans.map((p, i) => (
                      <li key={i}>— {pickText(p, locale)}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[var(--line)] bg-[var(--bg)]">
              {structures.map((ps, i) => (
                <button
                  key={ps.id}
                  type="button"
                  onClick={() => setStructIdx(i)}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-xs transition ${
                    i === structIdx
                      ? "bg-[var(--accent-soft)] font-bold text-[var(--ink)]"
                      : "text-[var(--ink-muted)] hover:bg-[var(--surface-2)]"
                  }`}
                >
                  <span>{pickText(ps.name, locale)}</span>
                  <span className="font-mono text-[10px] text-[var(--brass)]">#{i + 1}</span>
                </button>
              ))}
            </div>
            </div>
          </>
        )}

        {subTab === "quizzes" && activeQuiz && (
          <>
            <CoachBubble
              mood={quizFeedback?.mood ?? "coach"}
              eyebrow={`${activeQuiz.eloTier} • ${quizIdx + 1}/${quizzes.length}`}
              headline={pickText(activeQuiz.title, locale)}
              movePill={quizFeedback?.movePill}
              message={quizFeedback?.text ?? pickText(activeQuiz.prompt, locale)}
              actions={
                quizSolved && quizIdx < quizzes.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => selectQuiz(quizIdx + 1)}
                    className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--accent-ink)]"
                  >
                    {locale === "hu" ? "Következő kvíz" : "Next Quiz"}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                ) : undefined
              }
            />

            {solvedQuizIds.size > 0 && (
              <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--accent-soft)] px-4 py-2 font-mono text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[var(--accent)]">
                  <CheckCircle2 className="h-4 w-4" />
                  {solvedQuizIds.size === quizzes.length
                    ? locale === "hu"
                      ? "Minden kvíz sikeresen teljesítve!"
                      : "All quizzes completed!"
                    : locale === "hu"
                    ? "Kvízek megoldva"
                    : "Quizzes solved"}
                </span>
                <span className="font-bold text-[var(--ink)]">
                  {solvedQuizIds.size} / {quizzes.length}
                </span>
              </div>
            )}

            <div className="min-h-0 flex-1 divide-y divide-[var(--line)] overflow-y-auto border-b border-[var(--line)] bg-[var(--bg)]">
              {quizzes.map((q, i) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => selectQuiz(i)}
                  className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-xs transition ${
                    i === quizIdx
                      ? "bg-[var(--accent-soft)] font-bold text-[var(--ink)]"
                      : "text-[var(--ink-muted)] hover:bg-[var(--surface-2)]"
                  }`}
                >
                  <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                    {solvedQuizIds.has(q.id) && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                    )}
                    <span className="truncate">{pickText(q.title, locale)}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-[var(--brass)]">
                    [{q.eloTier}]
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-auto flex shrink-0 items-center justify-between border-t border-[var(--line)] bg-[var(--surface-2)] px-4 py-3">
              <div className="flex gap-2">
                {!quizSolved && (
                  <button
                    type="button"
                    onClick={showQuizHint}
                    className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-3 py-1.5 text-xs font-bold text-[var(--brass)]"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    {locale === "hu" ? "Tipp" : "Hint"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => selectQuiz(quizIdx)}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {locale === "hu" ? "Újra" : "Reset"}
                </button>
              </div>
              <button
                type="button"
                onClick={() => selectQuiz((quizIdx + 1) % quizzes.length)}
                className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-ink)]"
              >
                {locale === "hu" ? "Következő" : "Next"}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
