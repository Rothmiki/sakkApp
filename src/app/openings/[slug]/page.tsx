"use client";

import React, { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RotateCcw,
} from "lucide-react";
import { getOpeningCourseBySlug } from "@/data/openings";
import type {
  BoardArrow,
  ColorSide,
  OpeningCourse,
} from "@/types/chess";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { CoachBubble, type CoachMood } from "@/components/chess/CoachBubble";
import { EloBracketStatsBar } from "@/components/openings/EloBracketStatsBar";
import { OpeningTacticsWorkbench } from "@/components/openings/OpeningTacticsWorkbench";
import { StructuresQuizWorkbench } from "@/components/openings/StructuresQuizWorkbench";
import { ModelGamesWorkbench } from "@/components/openings/ModelGamesWorkbench";
import { SparringWorkbench } from "@/components/openings/SparringWorkbench";
import {
  RotationStatusSelector,
  type RotationStatus,
} from "@/components/openings/RotationStatusControl";
import { useAppContext } from "@/components/layout/AppShell";
import { playChapterCompleteSound, playErrorSound, playSuccessSound } from "@/lib/sound";
import { formatFigurine } from "@/lib/notation";
import { localizeCourseMeta } from "@/lib/i18n/openings-hu";
import { pickBilingual, pickList } from "@/lib/i18n/localized";

type StudioMode = "learn" | "drill" | "structures" | "tactics" | "models" | "spar" | "endgame";

function pgnToCourse(rep: {
  id: string;
  name: string;
  side: ColorSide;
  pgn: string;
  lines?: Array<{
    id: string;
    name: string;
    pgn: string;
    notes?: string;
    moveComments?: Record<number, string>;
  }>;
}): OpeningCourse {
  const sourceLines =
    Array.isArray(rep.lines) && rep.lines.length > 0
      ? rep.lines
      : [{ id: `${rep.id}-main`, name: "Főváltozat / Main Line", pgn: rep.pgn, notes: "", moveComments: {} }];

  const builtLines = sourceLines
    .map((item, lineNum) => {
      const c = new Chess();
      try {
        c.loadPgn(item.pgn);
      } catch {
        return null;
      }
      const sans = c.history();
      if (sans.length === 0) return null;
      return {
        id: item.id || `${rep.id}-line-${lineNum + 1}`,
        name: item.name || `Variáció #${lineNum + 1}`,
        subtitle: item.notes || `${sans.length} fél-lépés • Saját repertoár`,
        difficulty: "Intermediate" as const,
        chapterType: (lineNum === 0 ? "mainline" : "response") as "mainline" | "response",
        eloTier: "All Levels" as const,
        moves: sans.map((san, idx) => {
          const customNote = item.moveComments?.[idx];
          return {
            san,
            comment: customNote || `Move #${idx + 1}: ${san}`,
            commentHu: customNote || `${Math.floor(idx / 2) + 1}. lépés: ${san}`,
          };
        }),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    slug: rep.id,
    name: rep.name,
    eco: "CUSTOM",
    side: rep.side,
    category: rep.side === "white" ? "White 1.e4" : "Black vs 1.e4",
    eloRange: "Custom",
    minElo: 600,
    style: ["System"],
    tagline: "Saját egyéni repertoár — FSRS kikérdezéssel és Stockfish sparringgal.",
    overview:
      "Gyakorold a saját megnyitás-variációidat FSRS ismétlő kikérdezővel, majd teszteld őket élesben a zárolt Stockfish sparring módban!",
    keyIdeas: [
      "Ismételd át a saját variációidat FSRS kikérdezéssel, amíg minden lépés reflexből jön.",
      "Válts Középjáték Spar módra, és játszd tovább a variációid végállásait Stockfish ellen!",
    ],
    commonTraps: [
      "Használd a Saját repertoár szerkesztőt, ha új ellenfél-válaszokkal szeretnéd bővíteni ezt a rendszert.",
    ],
    pawnStructure: "Saját repertoár struktúra.",
    lines: builtLines,
  };
}

export default function OpeningCourseStudioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { boardTheme, locale, t, refreshProfile } = useAppContext();

  const [course, setCourse] = useState<OpeningCourse | null>(() => getOpeningCourseBySlug(slug) ?? null);
  const [loadingCustom, setLoadingCustom] = useState(!getOpeningCourseBySlug(slug));
  const [mode, setMode] = useState<StudioMode>("learn");
  const [lineIdx, setLineIdx] = useState(0);
  const [chapterFilter, setChapterFilter] = useState<string>("all");
  const [notesOpen, setNotesOpen] = useState(false);

  // Learn mode
  const [plyIndex, setPlyIndex] = useState(0);

  // Drill mode
  const [drillPly, setDrillPly] = useState(0);
  const [drillMistakes, setDrillMistakes] = useState(0);
  const [drillHintLevel, setDrillHintLevel] = useState<0 | 1 | 2>(0);
  const [drillHintHighlight, setDrillHintHighlight] = useState<Array<{ square: string; brush: "yellow" | "green" | "red" | "blue" }>>([]);
  const [drillHintArrow, setDrillHintArrow] = useState<BoardArrow[]>([]);
  const [drillFlash, setDrillFlash] = useState<"correct" | "wrong" | null>(null);
  const [drillFeedback, setDrillFeedback] = useState<{ mood: CoachMood; movePill?: string; text: string } | null>(null);
  const [drillAttemptsOnCurrent, setDrillAttemptsOnCurrent] = useState(0);
  const [completedLineIds, setCompletedLineIds] = useState<Set<string>>(() => new Set());
  const drillCompletedAnnouncedRef = React.useRef<string | null>(null);
  const [rotationStatus, setRotationStatus] = useState<RotationStatus | null>(null);
  const [rotationBusy, setRotationBusy] = useState(false);

  // Hydrate enriched 12-Pillar Golden course (lazy-loaded on server via /api/openings/[slug])
  useEffect(() => {
    let cancelled = false;
    const baseExists = Boolean(getOpeningCourseBySlug(slug));

    if (baseExists) {
      fetch(`/api/openings/${encodeURIComponent(slug)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!cancelled && d?.course) {
            setCourse(d.course as OpeningCourse);
          }
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }

    fetch("/api/repertoire")
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        const found = (d.repertoires || []).find((x: { id: string }) => x.id === slug);
        if (found) setCourse(pgnToCourse(found));
      })
      .finally(() => {
        if (!cancelled) setLoadingCustom(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Load persisted FSRS completion status per chapter for this opening
  useEffect(() => {
    if (!course) return;
    let cancelled = false;
    fetch(`/api/fsrs?courseId=${encodeURIComponent(course.slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !Array.isArray(d?.cards)) return;
        const countByLine = new Map<string, number>();
        for (const card of d.cards as Array<{ line_id: string; reps?: number }>) {
          if ((card.reps ?? 1) >= 1) {
            countByLine.set(card.line_id, (countByLine.get(card.line_id) ?? 0) + 1);
          }
        }
        const done = new Set<string>();
        for (const line of course.lines) {
          const playerMoveCount = line.moves.filter((_, idx) =>
            course.side === "white" ? idx % 2 === 0 : idx % 2 === 1
          ).length;
          if (playerMoveCount > 0 && (countByLine.get(line.id) ?? 0) >= playerMoveCount) {
            done.add(line.id);
          }
        }
        setCompletedLineIds((prev) => new Set([...prev, ...done]));
      })
      .catch(() => {});

    fetch("/api/openings/rotation")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !Array.isArray(d?.items)) return;
        const found = (d.items as Array<{ course_slug: string; status: RotationStatus }>).find(
          (x) => x.course_slug === course.slug
        );
        setRotationStatus(found?.status ?? null);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [course]);

  const handleRotationChange = async (next: RotationStatus | "none") => {
    if (!course || rotationBusy) return;
    setRotationBusy(true);
    try {
      const res = await fetch("/api/openings/rotation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug: course.slug, status: next }),
      });
      if (res.ok) {
        setRotationStatus(next === "none" ? null : next);
      }
    } finally {
      setRotationBusy(false);
    }
  };

  const activeLine = course?.lines[lineIdx] ?? course?.lines[0] ?? null;

  const lineSteps = useMemo(() => {
    if (!activeLine) return [];
    const c = new Chess();
    const steps: Array<{
      fenBefore: string;
      fenAfter: string;
      san: string;
      figurine: string;
      uci: string;
      from: string;
      to: string;
      color: ColorSide;
      comment: string;
      commentHu?: string;
      arrows?: BoardArrow[];
      highlights?: { square: string; brush?: "green" | "red" | "blue" | "yellow" }[];
      badge?: string;
    }> = [];

    for (const mv of activeLine.moves) {
      const fenBefore = c.fen();
      const res = c.move(mv.san);
      if (!res) break;
      const color: ColorSide = res.color === "w" ? "white" : "black";
      steps.push({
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
      });
    }
    return steps;
  }, [activeLine]);

  useEffect(() => {
    if (mode !== "learn") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setPlyIndex((p) => Math.min(lineSteps.length, p + 1));
      else if (e.key === "ArrowLeft") setPlyIndex((p) => Math.max(0, p - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, lineSteps.length]);

  const startDrill = useCallback(() => {
    setDrillPly(0);
    setDrillMistakes(0);
    setDrillHintLevel(0);
    setDrillHintHighlight([]);
    setDrillHintArrow([]);
    setDrillFeedback(null);
    setDrillAttemptsOnCurrent(0);
    drillCompletedAnnouncedRef.current = null;
  }, []);

  useEffect(() => {
    if (mode !== "drill" || !course || !activeLine) return;
    if (drillPly >= lineSteps.length) {
      const key = `${activeLine.id}:${lineSteps.length}`;
      if (lineSteps.length > 0 && drillCompletedAnnouncedRef.current !== key) {
        drillCompletedAnnouncedRef.current = key;
        playChapterCompleteSound();
        setCompletedLineIds((prev) => new Set(prev).add(activeLine.id));
        const perfect = drillMistakes === 0;
        setDrillFeedback({
          mood: perfect ? "brilliant" : "success",
          movePill: perfect ? "100% ★" : "✓",
          text:
            locale === "hu"
              ? perfect
                ? "Hibátlan kikérdezés! Minden lépést elsőre eltaláltál — az FSRS ütemterved frissült."
                : `Fejezet sikeresen teljesítve (${drillMistakes} hibával)! Az FSRS ismétlési ütemterv frissült.`
              : perfect
              ? "Flawless drill! Every move mastered on the first try — your FSRS schedule is updated."
              : `Chapter completed (${drillMistakes} mistake${drillMistakes === 1 ? "" : "s"})! FSRS schedule updated.`,
        });
      }
      return;
    }
    const step = lineSteps[drillPly];
    if (step.color !== course.side) {
      const timer = setTimeout(() => setDrillPly((p) => p + 1), 400);
      return () => clearTimeout(timer);
    }
  }, [mode, drillPly, lineSteps, course, activeLine, drillMistakes, locale]);

  useEffect(() => {
    if (mode === "drill") startDrill();
    else if (mode === "learn") {
      setPlyIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, lineIdx]);

  if (loadingCustom) {
    return <div className="py-20 text-center text-[var(--ink-muted)]">{t.common.loading}</div>;
  }
  if (!course || !activeLine) {
    return (
      <div className="space-y-4 py-20 text-center">
        <p className="font-editorial text-2xl text-[var(--ink)]">Course not found.</p>
        <Link href="/openings" className="font-mono text-sm text-[var(--accent)] underline">
          ← {t.nav.masterclasses}
        </Link>
      </div>
    );
  }

  const meta = localizeCourseMeta(course, locale);
  const currentLearnStep = plyIndex > 0 ? lineSteps[plyIndex - 1] : null;
  const learnFen = currentLearnStep ? currentLearnStep.fenAfter : new Chess().fen();
  const learnLastMove: [string, string] | null = currentLearnStep
    ? [currentLearnStep.from, currentLearnStep.to]
    : null;

  const drillComplete = drillPly >= lineSteps.length;
  const drillFen =
    drillPly === 0
      ? new Chess().fen()
      : lineSteps[Math.min(drillPly - 1, lineSteps.length - 1)].fenAfter;
  const drillLastMove: [string, string] | null =
    drillPly > 0 ? [lineSteps[drillPly - 1].from, lineSteps[drillPly - 1].to] : null;

  const handleDrillMove = async (move: { from: string; to: string; uci: string; san: string }) => {
    if (drillComplete) return;
    const expected = lineSteps[drillPly];
    if (!expected || expected.color !== course.side) return;

    const cardId = `${course.slug}:${activeLine.id}:ply-${drillPly}`;
    const playedFig = formatFigurine(move.san, course.side);
    const expComment = pickBilingual(expected.comment, expected.commentHu, locale);

    if (move.uci === expected.uci) {
      playSuccessSound();
      setDrillFlash("correct");
      setTimeout(() => setDrillFlash(null), 260);

      const rating = drillAttemptsOnCurrent === 0 ? 4 : drillAttemptsOnCurrent === 1 ? 3 : 2;
      setDrillHintArrow([]);
      setDrillAttemptsOnCurrent(0);

      fetch("/api/fsrs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardId,
          courseId: course.slug,
          lineId: activeLine.id,
          fen: expected.fenBefore,
          expectedUci: expected.uci,
          rating,
        }),
      })
        .then(() => {
          setRotationStatus((prev) => prev ?? "learning");
          refreshProfile();
        })
        .catch(() => {});

      const nextPly = drillPly + 1;
      setDrillPly(nextPly);
      if (nextPly >= lineSteps.length) {
        setDrillFeedback({
          mood: "success",
          movePill: `${expected.figurine} ★`,
          text:
            locale === "hu"
              ? `Fejezet teljesítve! (${drillMistakes} hiba). Az FSRS ismétlési ütemterv frissült.`
              : `Chapter complete (${drillMistakes} mistakes). FSRS schedule updated.`,
        });
      } else {
        setDrillFeedback({
          mood: "success",
          movePill: `${expected.figurine} ✓`,
          text: expComment,
        });
      }
    } else {
      playErrorSound();
      setDrillFlash("wrong");
      setTimeout(() => setDrillFlash(null), 260);
      setDrillMistakes((m) => m + 1);
      setDrillAttemptsOnCurrent((a) => a + 1);
      setDrillHintArrow([{ orig: expected.from, dest: expected.to, brush: "yellow" }]);
      setDrillFeedback({
        mood: "error",
        movePill: `${playedFig} ✗`,
        text:
          locale === "hu"
            ? `Nem ${playedFig}. A repertoár lépés ${expected.figurine}: ${expComment}`
            : `Not ${playedFig}. Play ${expected.figurine}: ${expComment}`,
      });

      fetch("/api/fsrs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardId,
          courseId: course.slug,
          lineId: activeLine.id,
          fen: expected.fenBefore,
          expectedUci: expected.uci,
          rating: 1,
        }),
      }).catch(() => {});
    }
  };

  const movePairs = useMemo(() => {
    const pairs: Array<{
      num: number;
      white?: (typeof lineSteps)[number] & { idx: number };
      black?: (typeof lineSteps)[number] & { idx: number };
    }> = [];
    for (let i = 0; i < lineSteps.length; i += 2) {
      pairs.push({
        num: i / 2 + 1,
        white: { ...lineSteps[i], idx: i + 1 },
        black: lineSteps[i + 1] ? { ...lineSteps[i + 1], idx: i + 2 } : undefined,
      });
    }
    return pairs;
  }, [lineSteps]);

  const puzzlesCount = course.openingPuzzles?.length ?? 0;
  const structuresCount = (course.pawnStructures?.length ?? 0) + (course.decisionQuizzes?.length ?? 0);
  const modelsCount = course.modelGames?.length ?? 0;
  const endgamesCount = course.characteristicEndgames?.length ?? 0;

  const tabs: Array<{ id: StudioMode; label: string; count?: number }> = [
    { id: "learn", label: t.openings.learnMode },
    { id: "drill", label: t.openings.drillMode },
    { id: "structures", label: t.openings.structuresMode, count: structuresCount || undefined },
    { id: "tactics", label: t.openings.tacticsMode, count: puzzlesCount || undefined },
    { id: "models", label: t.openings.modelsMode, count: modelsCount || undefined },
    {
      id: "spar",
      label: locale === "hu" ? "Középjáték Spar" : "Middlegame Spar",
      count: course.lines.length,
    },
    {
      id: "endgame",
      label: locale === "hu" ? "Végjátékok" : "Endgames",
      count: endgamesCount || undefined,
    },
  ];

  const keyIdeasList = pickList(course.keyIdeas, course.keyIdeasHu, locale);
  const commonTrapsList = pickList(course.commonTraps, course.commonTrapsHu, locale);
  const overviewText = pickBilingual(course.overview, course.overviewHu, locale);
  const activeLineName = pickBilingual(activeLine.name, activeLine.nameHu, locale);
  const activeLineSubtitle = pickBilingual(activeLine.subtitle, activeLine.subtitleHu, locale);
  const activeLinePlan = pickBilingual(activeLine.planSummary, activeLine.planSummaryHu, locale);

  return (
    <div className="space-y-4">
      {/* Compact Editorial Title Strip + 6-Tab Studio Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <div className="flex items-center gap-3">
          <Link
            href="/openings"
            className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
              <span>
                <strong className="text-[var(--brass)]">{course.eco}</strong> •{" "}
                {course.side === "white" ? t.common.white : t.common.black} • {course.lines.length}{" "}
                {t.common.chapters.toLowerCase()}
              </span>
              {course.masterclassTier === "golden-12" && (
                <span className="rounded-[2px] border border-[var(--brass)] bg-[var(--brass-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--brass)] uppercase">
                  {t.openings.goldenBadge}
                </span>
              )}
              <span className="font-mono text-[11px] font-bold text-[var(--accent)]">
                ✓ {completedLineIds.size}/{course.lines.length}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-3">
              <h1 className="font-editorial text-2xl font-semibold text-[var(--ink)]">{meta.name}</h1>
              {course.eco !== "PGN" && (
                <RotationStatusSelector
                  status={rotationStatus}
                  locale={locale}
                  busy={rotationBusy}
                  compact
                  onChange={handleRotationChange}
                />
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-xs font-bold">
          {tabs.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`border-r border-[var(--line)] px-3 py-2 transition last:border-r-0 ${
                mode === m.id
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {m.label}
              {m.count ? <span className="ml-1 font-mono text-[10px] opacity-80">({m.count})</span> : null}
            </button>
          ))}
        </div>
      </div>

      {/* DEDICATED WORKBENCHES FOR TABS 3, 4, 5 */}
      {mode === "structures" && (
        <StructuresQuizWorkbench
          structures={course.pawnStructures ?? []}
          quizzes={course.decisionQuizzes ?? []}
          boardTheme={boardTheme}
          locale={locale}
          labels={{
            structuresTitle: t.openings.structuresTitle,
            quizzesTitle: t.openings.quizzesTitle,
            whitePlans: t.openings.whitePlans,
            blackPlans: t.openings.blackPlans,
            keyBreaks: t.openings.keyBreaks,
          }}
        />
      )}

      {mode === "tactics" && (
        <OpeningTacticsWorkbench
          puzzles={course.openingPuzzles ?? []}
          boardTheme={boardTheme}
          locale={locale}
          courseName={meta.name}
          courseSlug={course.slug}
          emptyLabel={t.openings.tacticsEmpty}
        />
      )}

      {mode === "models" && (
        <ModelGamesWorkbench
          games={course.modelGames ?? []}
          boardTheme={boardTheme}
          locale={locale}
          labels={{
            guessMoveOn: t.openings.guessMoveOn,
            guessMoveOff: t.openings.guessMoveOff,
            guessPrompt: t.openings.guessPrompt,
            guessCorrect: t.openings.guessCorrect,
            guessWrong: t.openings.guessWrong,
          }}
        />
      )}

      {(mode === "spar" || mode === "endgame") && (
        <SparringWorkbench
          key={`${course.slug}:${mode}`}
          course={course}
          courseName={meta.name}
          initialLineIdx={lineIdx}
          initialCategory={mode === "endgame" ? "endgame" : "middlegame"}
          boardTheme={boardTheme}
          locale={locale}
          classifications={t.classifications}
          bestSequenceLabel={t.bots.bestSequence}
          onXpEarned={refreshProfile}
        />
      )}

      {/* UNIFIED BOARD + DOCKED STUDIO WORKBENCH FOR LEARN & DRILL */}
      {(mode === "learn" || mode === "drill") && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* LEFT: SPACIOUS CHESSBOARD */}
          <div className="mx-auto w-full max-w-[780px] lg:col-span-6">
            <div className="flex gap-2">
              <div className="flex-1">
                {mode === "learn" && (
                  <InteractiveBoard
                    fen={learnFen}
                    orientation={course.side}
                    interactive={false}
                    lastMove={learnLastMove}
                    arrows={currentLearnStep?.arrows ?? []}
                    highlights={currentLearnStep?.highlights ?? []}
                    boardTheme={boardTheme}
                  />
                )}
                {mode === "drill" && (
                  <InteractiveBoard
                    fen={drillFen}
                    orientation={course.side}
                    interactive={!drillComplete}
                    allowedColor={course.side}
                    lastMove={drillLastMove}
                    arrows={drillHintArrow}
                    highlights={drillHintHighlight}
                    flashState={drillFlash}
                    boardTheme={boardTheme}
                    onMove={(mv) => {
                      setDrillHintLevel(0);
                      setDrillHintHighlight([]);
                      handleDrillMove(mv);
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: SPACIOUS DOCKED STUDIO PANEL (Wide-screen balanced 6/6 split!) */}
          <div className="panel flex flex-col overflow-hidden lg:col-span-6 lg:h-[780px]">
            {/* 1. Fixed-Height Progressive Coach Editorial Block */}
            {mode === "learn" && (
              <CoachBubble
                fixedHeight="standard"
                mood={
                  currentLearnStep?.badge === "trap"
                    ? "warning"
                    : currentLearnStep?.badge === "brilliant"
                    ? "brilliant"
                    : "coach"
                }
                eyebrow={
                  currentLearnStep
                    ? `${locale === "hu" ? "Lépés" : "Move"} ${Math.ceil(plyIndex / 2)} • ${activeLine.eloTier ?? ""}`
                    : activeLineName
                }
                headline={currentLearnStep ? undefined : activeLineSubtitle}
                movePill={currentLearnStep ? currentLearnStep.figurine : undefined}
                message={
                  currentLearnStep
                    ? pickBilingual(currentLearnStep.comment, currentLearnStep.commentHu, locale)
                    : activeLinePlan || overviewText
                }
                subNote={
                  plyIndex === lineSteps.length && activeLinePlan ? activeLinePlan : undefined
                }
                actions={
                  plyIndex === lineSteps.length ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setMode("drill")}
                        className="rounded-[4px] bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--accent-ink)]"
                      >
                        {t.openings.drillChapter} →
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("spar")}
                        className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-bold text-[var(--ink)]"
                      >
                        {t.openings.sparMidgame}
                      </button>
                    </>
                  ) : undefined
                }
              />
            )}

            {mode === "drill" && (
              <CoachBubble
                fixedHeight="standard"
                mood={drillComplete ? (drillMistakes === 0 ? "brilliant" : "success") : drillFeedback?.mood ?? "coach"}
                eyebrow={
                  drillComplete
                    ? locale === "hu"
                      ? "✓ FEJEZET SIKERESEN TELJESÍTVE"
                      : "✓ CHAPTER COMPLETED"
                    : t.openings.drillMode
                }
                headline={activeLineName}
                movePill={drillFeedback?.movePill}
                message={
                  drillFeedback?.text ??
                  (locale === "hu"
                    ? `Húzd a betanult lépéseket a táblán (${course.side === "white" ? "Világos" : "Sötét"})!`
                    : `Play your repertoire moves on the board as ${course.side}.`)
                }
              />
            )}

            {/* SCROLLABLE MIDDLE WORKBENCH (NEVER shifts CoachBubble or bottom controls!) */}
            <div className="min-h-0 flex-1 overflow-y-auto">
              {/* Drill Live Progress Bar + Prominent Completion Summary Card */}
              {mode === "drill" && (() => {
                const playerTotal = lineSteps.filter((s) => s.color === course.side).length;
                const playerDone = lineSteps.slice(0, drillPly).filter((s) => s.color === course.side).length;
                const pct = playerTotal > 0 ? Math.round((playerDone / playerTotal) * 100) : 0;
                const acc =
                  playerTotal > 0
                    ? Math.max(0, Math.round((playerTotal / (playerTotal + drillMistakes)) * 100))
                    : 100;
                const xpEarned = playerTotal * 10;

                return (
                  <div className="border-b border-[var(--line)] bg-[var(--surface)]">
                    {/* Thin Progress Bar */}
                    <div className="px-4 py-2.5">
                      <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                        <span className="font-bold text-[var(--ink-muted)] uppercase">
                          {locale === "hu" ? "Fejezet haladás" : "Chapter Progress"}
                        </span>
                        <span className="font-bold text-[var(--accent)]">
                          {playerDone} / {playerTotal} {locale === "hu" ? "saját lépés" : "moves"} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-[2px] bg-[var(--surface-2)]">
                        <div
                          className="h-full bg-[var(--accent)] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Prominent Editorial Completion Card */}
                    {drillComplete && (
                      <div className="border-t border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" />
                            <div>
                              <div className="font-editorial text-lg font-semibold leading-tight text-[var(--ink)]">
                                {drillMistakes === 0
                                  ? locale === "hu"
                                    ? "Hibátlan teljesítés!"
                                    : "Flawless Completion!"
                                  : locale === "hu"
                                  ? "Kikérdezés sikeresen teljesítve!"
                                  : "Drill Successfully Completed!"}
                              </div>
                              <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                                {locale === "hu"
                                  ? "FSRS kártyák elmentve a fiókodba"
                                  : "FSRS memory cards saved to your account"}
                              </div>
                            </div>
                          </div>
                          <span className="rounded-[3px] border border-[var(--brass)] bg-[var(--brass-soft)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--brass)]">
                            +{xpEarned} XP
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-3 divide-x divide-[var(--line)] border border-[var(--line)] bg-[var(--surface)] text-center font-mono">
                          <div className="py-2">
                            <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                              {locale === "hu" ? "Pontosság" : "Accuracy"}
                            </div>
                            <div className="text-sm font-bold text-[var(--accent)]">{acc}%</div>
                          </div>
                          <div className="py-2">
                            <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                              {locale === "hu" ? "Hibák" : "Mistakes"}
                            </div>
                            <div className="text-sm font-bold text-[var(--ink)]">{drillMistakes}</div>
                          </div>
                          <div className="py-2">
                            <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                              {locale === "hu" ? "Teljesítve" : "Mastered"}
                            </div>
                            <div className="text-sm font-bold text-[var(--brass)]">
                              {completedLineIds.size}/{course.lines.length}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {lineIdx < course.lines.length - 1 ? (
                            <button
                              type="button"
                              onClick={() => setLineIdx((i) => i + 1)}
                              className="rounded-[4px] bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--accent-ink)]"
                            >
                              {t.openings.nextChapter} →
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setLineIdx(0)}
                              className="rounded-[4px] bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--accent-ink)]"
                            >
                              {locale === "hu" ? "Összes kész — 1. fejezet" : "All Done — Chapter 1"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setMode("spar")}
                            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-[var(--ink)]"
                          >
                            {t.openings.sparMidgame}
                          </button>
                          <button
                            type="button"
                            onClick={startDrill}
                            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
                          >
                            {locale === "hu" ? "Újra" : "Retry"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* 2. Fixed-Height Two-Column Chess Scoresheet (Learn Mode) */}
              {mode === "learn" && (
                <div className="h-36 overflow-y-auto border-b border-[var(--line)] bg-[var(--bg)] font-mono text-sm">
                {movePairs.map((pair) => (
                  <div
                    key={pair.num}
                    className="grid grid-cols-12 border-b border-[var(--line)]/50 text-sm"
                  >
                    <span className="col-span-2 bg-[var(--surface-2)] px-2.5 py-1.5 text-right text-xs text-[var(--ink-faint)]">
                      {pair.num}.
                    </span>
                    <button
                      type="button"
                      onClick={() => pair.white && setPlyIndex(pair.white.idx)}
                      className={`col-span-5 px-3 py-1.5 text-left font-medium transition ${
                        plyIndex === pair.white?.idx
                          ? "bg-[var(--accent)] font-bold text-[var(--accent-ink)]"
                          : "text-[var(--ink)] hover:bg-[var(--surface-2)]"
                      }`}
                    >
                      {pair.white?.figurine}
                    </button>
                    <button
                      type="button"
                      disabled={!pair.black}
                      onClick={() => pair.black && setPlyIndex(pair.black.idx)}
                      className={`col-span-5 px-3 py-1.5 text-left font-medium transition ${
                        plyIndex === pair.black?.idx
                          ? "bg-[var(--accent)] font-bold text-[var(--accent-ink)]"
                          : "text-[var(--ink)] hover:bg-[var(--surface-2)]"
                      }`}
                    >
                      {pair.black?.figurine ?? ""}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 2b. Real Opponent Elo-Bracket Stats (Learn Mode) */}
            {mode === "learn" && course.eloBracketStats && (
              <EloBracketStatsBar
                stats={course.eloBracketStats}
                locale={locale}
                title={t.openings.eloStatsTitle}
              />
            )}

            {/* 3. Chapter Selector with Opponent Elo Tier Filter */}
            <div className="border-b border-[var(--line)] p-3.5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[var(--ink-muted)] uppercase">
                  {t.common.chapters} ({course.lines.length})
                  {completedLineIds.size > 0 && (
                    <span className="ml-1.5 text-[var(--accent)]">
                      • ✓ {completedLineIds.size}/{course.lines.length}
                    </span>
                  )}
                </span>
                <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                  {[
                    { id: "all", label: t.openings.chapterAll },
                    { id: "600–1000", label: "600–1000" },
                    { id: "1000–1400", label: "1000–1400" },
                    { id: "1400–1800", label: "1400–1800" },
                    { id: "1800–2000+", label: "1800+" },
                    { id: "midend", label: t.openings.chapterMidEnd },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setChapterFilter(f.id)}
                      className={`rounded-[3px] px-2 py-0.5 font-bold ${
                        chapterFilter === f.id
                          ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                          : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-52 divide-y divide-[var(--line)] overflow-y-auto border border-[var(--line)] bg-[var(--bg)]">
                {course.lines
                  .map((line, i) => ({ line, i }))
                  .filter(({ line }) => {
                    if (chapterFilter === "all") return true;
                    if (chapterFilter === "midend") {
                      return (
                        line.chapterType === "middlegame" ||
                        line.chapterType === "endgame" ||
                        line.chapterType === "tactics" ||
                        line.chapterType === "trap"
                      );
                    }
                    return line.eloTier === chapterFilter;
                  })
                  .map(({ line, i }) => (
                    <button
                      key={line.id}
                      type="button"
                      onClick={() => setLineIdx(i)}
                      className={`flex w-full items-start justify-between gap-3 px-3 py-2 text-left transition ${
                        i === lineIdx
                          ? "bg-[var(--accent-soft)] text-[var(--ink)]"
                          : "text-[var(--ink-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {completedLineIds.has(line.id) && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                          )}
                          {line.eloTier && (
                            <span className="font-mono text-[10px] font-bold text-[var(--brass)]">
                              [{line.eloTier}]
                            </span>
                          )}
                          <span className="truncate text-sm font-semibold text-[var(--ink)]">
                            {pickBilingual(line.name, line.nameHu, locale)}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                          {pickBilingual(line.subtitle, line.subtitleHu, locale)}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[var(--ink-faint)]">
                        {Math.ceil(line.moves.length / 2)}m
                      </span>
                    </button>
                  ))}
              </div>
            </div>

            {/* 4. Collapsible Strategic Footnotes (Bilingual!) */}
            <div className="border-b border-[var(--line)]">
              <button
                type="button"
                onClick={() => setNotesOpen((o) => !o)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <span>{t.openings.strategicNotes}</span>
                <ChevronDown className={`h-4 w-4 transition ${notesOpen ? "rotate-180" : ""}`} />
              </button>
              {notesOpen && (
                <div className="space-y-3 border-t border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink-muted)]">
                  <div>
                    <div className="mb-1 font-mono text-[11px] font-bold text-[var(--accent)] uppercase">
                      {t.openings.keyIdeas}
                    </div>
                    <ul className="space-y-1">
                      {keyIdeasList.map((idea, i) => (
                        <li key={i}>— {idea}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="mb-1 font-mono text-[11px] font-bold text-[var(--brass)] uppercase">
                      {t.openings.commonTraps}
                    </div>
                    <ul className="space-y-1">
                      {commonTrapsList.map((trap, i) => (
                        <li key={i}>! {trap}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Pinned Sticky Control Footer (NEVER shifts!) */}
            </div>
            <div className="mt-auto flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] bg-[var(--surface-2)] px-4 py-3">
              {mode === "learn" && (
                <>
                  <button
                    type="button"
                    onClick={() => setPlyIndex(0)}
                    className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--ink)]"
                  >
                    {t.common.start}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPlyIndex((p) => Math.max(0, p - 1))}
                      disabled={plyIndex === 0}
                      className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] p-2 text-[var(--ink)] disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="min-w-[68px] text-center font-mono text-xs font-bold text-[var(--ink)]">
                      {plyIndex} / {lineSteps.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPlyIndex((p) => Math.min(lineSteps.length, p + 1))}
                      disabled={plyIndex === lineSteps.length}
                      className="rounded-[4px] bg-[var(--accent)] p-2 text-[var(--accent-ink)] disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMode("drill")}
                    className="rounded-[4px] bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-ink)]"
                  >
                    {t.openings.drillMode}
                  </button>
                </>
              )}

              {mode === "drill" && (
                <>
                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    {Math.min(drillPly, lineSteps.length)}/{lineSteps.length} • ✗ {drillMistakes}
                  </span>
                  <div className="flex gap-2">
                    {!drillComplete && lineSteps[drillPly]?.color === course.side && (
                      <button
                        type="button"
                        onClick={() => {
                          const exp = lineSteps[drillPly];
                          if (drillHintLevel === 0) {
                            setDrillHintLevel(1);
                            setDrillHintHighlight([{ square: exp.from, brush: "yellow" }]);
                            setDrillHintArrow([]);
                            setDrillFeedback({
                              mood: "warning",
                              text:
                                locale === "hu"
                                  ? `1. tipp: A(z) ${exp.from.toUpperCase()} mezőn álló bábuval lépj! (Nyomj még egyszer a pontos lépéshez.)`
                                  : `Hint 1: Move the piece on ${exp.from.toUpperCase()}! (Click again for the exact move.)`,
                            });
                          } else {
                            setDrillHintLevel(2);
                            setDrillHintHighlight([{ square: exp.from, brush: "yellow" }]);
                            setDrillHintArrow([{ orig: exp.from, dest: exp.to, brush: "yellow" }]);
                            setDrillAttemptsOnCurrent((a) => a + 1);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-3 py-1.5 text-xs font-bold text-[var(--brass)]"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        {drillHintLevel === 0
                          ? t.common.hint
                          : locale === "hu"
                          ? "Lépés mutatása"
                          : "Show Move"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={startDrill}
                      className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {t.common.reset}
                    </button>
                  </div>
                </>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
