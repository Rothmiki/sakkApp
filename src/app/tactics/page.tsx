"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import { Eye, HelpCircle, RotateCcw, Timer, XCircle } from "lucide-react";
import type { BoardArrow, ChessPuzzle, ColorSide } from "@/types/chess";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { CoachBubble, type CoachMood } from "@/components/chess/CoachBubble";
import { SequencePlayer } from "@/components/chess/SequencePlayer";
import { useAppContext } from "@/components/layout/AppShell";
import { playErrorSound, playSuccessSound } from "@/lib/sound";
import { formatFigurine, uciToFigurine, type SequenceStep } from "@/lib/notation";
import { translateMotif } from "@/lib/i18n/dictionary";

interface PersonalPuzzleRow {
  id: string;
  source_game_url: string;
  fen: string;
  user_move_uci: string;
  best_move_uci: string;
  eval_drop_cp: number;
  phase: string;
  classification: string;
  solved_count: number;
}

const MOTIF_IDS = [
  "all",
  "mateIn1",
  "mateIn2",
  "mateIn3",
  "backRankMate",
  "fork",
  "pin",
  "skewer",
  "discoveredAttack",
  "sacrifice",
  "deflection",
  "attraction",
  "hangingPiece",
  "trappedPiece",
  "promotion",
  "endgame",
  "middlegame",
  "opening",
];

export default function TacticsDojoPage() {
  const { boardTheme, locale, t, refreshProfile } = useAppContext();

  const [mode, setMode] = useState<"rated" | "motif" | "rush" | "daily" | "personal">("rated");
  const [selectedMotif, setSelectedMotif] = useState("all");
  const [puzzles, setPuzzles] = useState<ChessPuzzle[]>([]);
  const [personalPuzzles, setPersonalPuzzles] = useState<PersonalPuzzleRow[]>([]);
  const [tacticsRating, setTacticsRating] = useState(650);
  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [sessionSolved, setSessionSolved] = useState(0);

  const seenIdsRef = useRef<Set<string>>(new Set());

  const [currentPuzzle, setCurrentPuzzle] = useState<ChessPuzzle | null>(null);
  const [puzzleStartFen, setPuzzleStartFen] = useState(() => new Chess().fen());
  const [fen, setFen] = useState(() => new Chess().fen());
  const [orientation, setOrientation] = useState<ColorSide>("white");
  const [moveIdx, setMoveIdx] = useState(1);
  const [lastMove, setLastMove] = useState<[string, string] | null>(null);
  const [hintArrows, setHintArrows] = useState<BoardArrow[]>([]);
  const [status, setStatus] = useState<"solving" | "solved">("solving");
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [flashState, setFlashState] = useState<"correct" | "wrong" | null>(null);
  const [coachMood, setCoachMood] = useState<CoachMood>("coach");
  const [coachMessage, setCoachMessage] = useState<string>("");
  const [coachMovePill, setCoachMovePill] = useState<string | undefined>(undefined);
  const [dailyLoading, setDailyLoading] = useState(false);

  const [showSolutionSeq, setShowSolutionSeq] = useState(false);
  const [seqStep, setSeqStep] = useState<SequenceStep | null>(null);
  const [seqIdx, setSeqIdx] = useState(-1);

  const [rushActive, setRushActive] = useState(false);
  const [rushScore, setRushScore] = useState(0);
  const [rushStrikes, setRushStrikes] = useState(0);
  const [rushSeconds, setRushSeconds] = useState(180);

  const triggerFlash = (type: "correct" | "wrong") => {
    setFlashState(type);
    setTimeout(() => setFlashState(null), 300);
  };

  const loadPuzzle = useCallback(
    (pz: ChessPuzzle) => {
      const c = new Chess(pz.fen);
      const setup = pz.moves[0];
      let setupLast: [string, string] | null = null;
      let setupFig = "";
      if (setup && setup.length >= 4) {
        const m = c.move({
          from: setup.slice(0, 2),
          to: setup.slice(2, 4),
          promotion: setup.length > 4 ? setup[4] : undefined,
        });
        if (m) {
          setupLast = [m.from, m.to];
          setupFig = formatFigurine(m.san, m.color === "w" ? "white" : "black");
        }
      }
      const turnSide: ColorSide = c.turn() === "w" ? "white" : "black";
      const startFen = c.fen();

      seenIdsRef.current.add(pz.id);
      setCurrentPuzzle(pz);
      setPuzzleStartFen(startFen);
      setFen(startFen);
      setOrientation(turnSide);
      setMoveIdx(1);
      setLastMove(setupLast);
      setHintArrows([]);
      setStatus("solving");
      setHadWrongAttempt(false);
      setShowSolutionSeq(false);
      setSeqStep(null);
      setSeqIdx(-1);
      setCoachMood("coach");
      setCoachMovePill(setupFig ? setupFig : undefined);
      setCoachMessage(
        locale === "hu"
          ? `${turnSide === "white" ? "Világos" : "Sötét"} következik. Keresd a kényszerítő lépéseket (sakk, ütés, fenyegetés)!`
          : `Your move as ${turnSide}. Look for forcing checks, captures, and threats.`
      );
    },
    [locale]
  );

  const loadPersonalPuzzle = useCallback(
    (row: PersonalPuzzleRow) => {
      const c = new Chess(row.fen);
      const side: ColorSide = c.turn() === "w" ? "white" : "black";
      const badFig = uciToFigurine(row.fen, row.user_move_uci);
      const pz: ChessPuzzle = {
        id: row.id,
        title: `Chess.com ${row.classification}`,
        fen: row.fen,
        moves: ["", row.best_move_uci],
        rating: 1100,
        themes: [row.phase, "personalBlunder"],
        source: "personal",
      };
      setCurrentPuzzle(pz);
      setPuzzleStartFen(row.fen);
      setFen(row.fen);
      setOrientation(side);
      setMoveIdx(1);
      setLastMove(null);
      setHintArrows([]);
      setStatus("solving");
      setHadWrongAttempt(false);
      setShowSolutionSeq(false);
      setSeqStep(null);
      setSeqIdx(-1);
      setCoachMood("warning");
      setCoachMovePill(badFig);
      setCoachMessage(
        locale === "hu"
          ? `A valódi Chess.com meccseden ${badFig} lépést húztál (−${(row.eval_drop_cp / 100).toFixed(1)}). Találd meg helyette a nyerő lépést!`
          : `In your Chess.com game you played ${badFig} (−${(row.eval_drop_cp / 100).toFixed(1)}). Find the winning move instead!`
      );
    },
    [locale]
  );

  useEffect(() => {
    fetch("/api/puzzles")
      .then((r) => r.json())
      .then((d) => {
        const list: ChessPuzzle[] = d.puzzles || [];
        const rating = d.tacticsRating || 650;
        setPuzzles(list);
        setTacticsRating(rating);
        if (list.length > 0 && !currentPuzzle) {
          const band = list.filter((p) => Math.abs(p.rating - rating) <= 220);
          const source = band.length > 0 ? band : list;
          loadPuzzle(source[Math.floor(Math.random() * source.length)]);
        }
      })
      .catch(() => {});

    fetch("/api/puzzles?source=personal")
      .then((r) => r.json())
      .then((d) => setPersonalPuzzles(d.personalPuzzles || []))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!rushActive) return;
    const id = setInterval(() => {
      setRushSeconds((s) => {
        if (s <= 1) {
          setRushActive(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [rushActive]);

  const pickNextPuzzle = useCallback(
    (targetMode = mode, motif = selectedMotif) => {
      if (targetMode === "personal") {
        if (personalPuzzles.length > 0) {
          loadPersonalPuzzle(personalPuzzles[Math.floor(Math.random() * personalPuzzles.length)]);
        }
        return;
      }

      let pool = puzzles;
      if (targetMode === "motif" && motif !== "all") {
        pool = puzzles.filter((p) => p.themes.includes(motif));
      }
      if (pool.length === 0) pool = puzzles;
      if (pool.length === 0) return;

      let unseen = pool.filter((p) => !seenIdsRef.current.has(p.id));
      if (unseen.length === 0) {
        seenIdsRef.current.clear();
        unseen = pool.filter((p) => p.id !== currentPuzzle?.id);
      }

      if (targetMode === "rated") {
        const sorted = [...unseen].sort(
          (a, b) => Math.abs(a.rating - tacticsRating) - Math.abs(b.rating - tacticsRating)
        );
        loadPuzzle(sorted[Math.floor(Math.random() * Math.min(35, sorted.length))]);
      } else if (targetMode === "rush") {
        const targetElo = 650 + rushScore * 90;
        const sorted = [...unseen].sort(
          (a, b) => Math.abs(a.rating - targetElo) - Math.abs(b.rating - targetElo)
        );
        loadPuzzle(sorted[Math.floor(Math.random() * Math.min(12, sorted.length))]);
      } else {
        loadPuzzle(unseen[Math.floor(Math.random() * unseen.length)]);
      }
    },
    [mode, selectedMotif, puzzles, personalPuzzles, currentPuzzle?.id, tacticsRating, rushScore, loadPuzzle, loadPersonalPuzzle]
  );

  const fetchLichessDaily = async () => {
    setDailyLoading(true);
    setMode("daily");
    try {
      const res = await fetch("/api/lichess/daily");
      const data = await res.json();
      if (res.ok && data.puzzle) loadPuzzle(data.puzzle);
    } finally {
      setDailyLoading(false);
    }
  };

  const startRush = () => {
    seenIdsRef.current.clear();
    setMode("rush");
    setRushActive(true);
    setRushScore(0);
    setRushStrikes(0);
    setRushSeconds(180);
    const easy = puzzles.filter((p) => p.rating <= 900);
    const src = easy.length > 0 ? easy : puzzles;
    if (src.length > 0) loadPuzzle(src[Math.floor(Math.random() * src.length)]);
  };

  const reportAttempt = async (solved: boolean) => {
    if (!currentPuzzle) return;
    try {
      const res = await fetch("/api/puzzles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          puzzleId: currentPuzzle.id,
          motif: currentPuzzle.themes[0] || "general",
          puzzleRating: currentPuzzle.rating,
          solved,
          isPersonal: currentPuzzle.source === "personal",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setTacticsRating(data.newRating);
        setLastDelta(data.delta);
        refreshProfile();
      }
    } catch {
      // ignore
    }
  };

  const handleMove = (move: { from: string; to: string; promotion?: string; uci: string; san: string }) => {
    if (!currentPuzzle || status !== "solving" || seqStep) return;
    const expectedUci = currentPuzzle.moves[moveIdx];
    const c = new Chess(fen);
    const applied = c.move({ from: move.from, to: move.to, promotion: move.promotion });
    if (!applied) return;

    const playedFig = formatFigurine(applied.san, orientation);
    const isCorrect = move.uci === expectedUci || c.isCheckmate();

    if (isCorrect) {
      playSuccessSound();
      triggerFlash("correct");
      setFen(c.fen());
      setLastMove([move.from, move.to]);
      setHintArrows([]);

      const nextOppIdx = moveIdx + 1;
      if (nextOppIdx >= currentPuzzle.moves.length || c.isCheckmate()) {
        setStatus("solved");
        setShowSolutionSeq(true);
        setSessionSolved((n) => n + 1);
        setCoachMood("success");
        setCoachMovePill(`${playedFig} ★`);
        setCoachMessage(
          locale === "hu"
            ? `Megoldva! A ${playedFig} befejezi a kombinációt.`
            : `Solved! ${playedFig} finishes the tactic.`
        );
        if (!hadWrongAttempt) reportAttempt(true);
        if (mode === "rush" && rushActive) {
          setRushScore((s) => s + 1);
          setTimeout(() => pickNextPuzzle("rush"), 500);
        }
      } else {
        setCoachMood("success");
        setCoachMovePill(`${playedFig} ✓`);
        setCoachMessage(locale === "hu" ? "Jó lépés! Folytasd a számítást..." : "Good move! Keep calculating...");
        setTimeout(() => {
          const oppUci = currentPuzzle.moves[nextOppIdx];
          const afterOpp = new Chess(c.fen());
          const om = afterOpp.move({
            from: oppUci.slice(0, 2),
            to: oppUci.slice(2, 4),
            promotion: oppUci.length > 4 ? oppUci[4] : undefined,
          });
          if (om) {
            const oppFig = formatFigurine(om.san, om.color === "w" ? "white" : "black");
            setFen(afterOpp.fen());
            setLastMove([om.from, om.to]);
            setMoveIdx(nextOppIdx + 1);
            setCoachMood("coach");
            setCoachMovePill(oppFig);
            setCoachMessage(
              locale === "hu"
                ? `Az ellenfél válasza: ${oppFig}. Mi a folytatás?`
                : `Opponent replied ${oppFig}. Find the follow-up.`
            );
          }
        }, 360);
      }
    } else {
      playErrorSound();
      triggerFlash("wrong");
      setCoachMood("error");
      setCoachMovePill(`${playedFig} ✗`);
      setCoachMessage(
        locale === "hu"
          ? `${playedFig} nem a legjobb — próbálj másik lépést, vagy kérj tippet!`
          : `${playedFig} misses the tactic — try another move or ask for a hint.`
      );
      if (!hadWrongAttempt) {
        setHadWrongAttempt(true);
        reportAttempt(false);
      }
      if (mode === "rush" && rushActive) {
        const nextStrikes = rushStrikes + 1;
        setRushStrikes(nextStrikes);
        if (nextStrikes < 3) setTimeout(() => pickNextPuzzle("rush"), 650);
        else setRushActive(false);
      }
    }
  };

  const showHint = () => {
    if (!currentPuzzle) return;
    const expected = currentPuzzle.moves[moveIdx];
    if (expected && expected.length >= 4) {
      setHintArrows([{ orig: expected.slice(0, 2), dest: expected.slice(2, 4), brush: "yellow" }]);
      setCoachMood("warning");
      setCoachMessage(
        locale === "hu"
          ? `Tipp: Figyeld a ${expected.slice(0, 2).toUpperCase()} mezőn álló bábut!`
          : `Hint: Focus on the piece on ${expected.slice(0, 2).toUpperCase()}.`
      );
    }
  };

  const revealSolution = () => {
    if (!currentPuzzle) return;
    setShowSolutionSeq(true);
    setStatus("solved");
    if (!hadWrongAttempt) {
      setHadWrongAttempt(true);
      reportAttempt(false);
    }
    const firstAns = uciToFigurine(puzzleStartFen, currentPuzzle.moves[1] || "");
    setCoachMood("warning");
    setCoachMovePill(firstAns);
    setCoachMessage(
      locale === "hu"
        ? `A helyes folytatás ${firstAns} lépéssel indul. Kattints alul a „Vonal lejátszása” gombra!`
        : `The winning sequence starts with ${firstAns}. Click "Play Line" below to step through it.`
    );
  };

  const formattedRushTime = useMemo(() => {
    const m = Math.floor(rushSeconds / 60);
    const s = rushSeconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }, [rushSeconds]);

  return (
    <div className="space-y-4">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <div className="flex flex-wrap items-baseline gap-4">
          <h1 className="font-editorial text-3xl font-semibold text-[var(--ink)]">
            {t.tactics.title}
          </h1>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
            <span>
              Élő: <strong className="text-sm text-[var(--ink)]">{tacticsRating}</strong>
            </span>
            {lastDelta !== null && (
              <span className={lastDelta >= 0 ? "text-[var(--accent)]" : "text-[var(--crimson)]"}>
                ({lastDelta >= 0 ? `+${lastDelta}` : lastDelta})
              </span>
            )}
            <span>•</span>
            <span>
              {puzzles.length} {t.tactics.verifiedCount}
            </span>
            <span>•</span>
            <span>
              {sessionSolved} {t.tactics.solvedToday}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-xs font-bold">
          {(
            [
              { id: "rated", label: t.tactics.rated },
              { id: "motif", label: t.tactics.byMotif },
              { id: "rush", label: t.tactics.rush },
              { id: "daily", label: t.tactics.daily },
              { id: "personal", label: `${t.tactics.myBlunders} (${personalPuzzles.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === "rush") startRush();
                else if (tab.id === "daily") fetchLichessDaily();
                else if (tab.id === "personal") {
                  setMode("personal");
                  setRushActive(false);
                  if (personalPuzzles[0]) loadPersonalPuzzle(personalPuzzles[0]);
                } else {
                  setMode(tab.id);
                  setRushActive(false);
                  if (tab.id === "rated") pickNextPuzzle("rated");
                }
              }}
              className={`px-3 py-2 transition ${
                mode === tab.id
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {mode === "motif" && (
        <div className="panel flex flex-wrap gap-1.5 p-3">
          {MOTIF_IDS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setSelectedMotif(m);
                pickNextPuzzle("motif", m);
              }}
              className={`rounded-[3px] px-2.5 py-1 text-xs font-semibold ${
                selectedMotif === m
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {translateMotif(m, locale)}
            </button>
          ))}
        </div>
      )}

      {mode === "rush" && (
        <div className="panel flex flex-wrap items-center justify-between gap-4 border-[var(--brass)] px-5 py-3">
          <div className="flex items-center gap-6 font-mono">
            <span className="inline-flex items-center gap-1.5 text-xl font-bold text-[var(--brass)]">
              <Timer className="h-5 w-5" />
              {formattedRushTime}
            </span>
            <span className="text-base font-bold text-[var(--ink)]">
              {t.vision.score}: <span className="text-[var(--accent)]">{rushScore}</span>
            </span>
            <span className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <XCircle
                  key={i}
                  className={`h-5 w-5 ${
                    i < rushStrikes ? "text-[var(--crimson)]" : "text-[var(--line-strong)]"
                  }`}
                />
              ))}
            </span>
          </div>
          {!rushActive && (
            <button
              type="button"
              onClick={startRush}
              className="rounded-[4px] bg-[var(--accent)] px-4 py-1.5 text-xs font-bold text-[var(--accent-ink)]"
            >
              {t.common.retry}
            </button>
          )}
        </div>
      )}

      {mode === "personal" && personalPuzzles.length === 0 ? (
        <div className="panel p-14 text-center">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
            {t.tactics.noPersonalTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--ink-muted)]">
            {t.tactics.noPersonalDesc}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="mx-auto w-full max-w-[680px] lg:col-span-7">
            <InteractiveBoard
              fen={seqStep ? seqStep.fenAfter : fen}
              orientation={orientation}
              interactive={status === "solving" && !seqStep}
              allowedColor={orientation}
              lastMove={seqStep ? [seqStep.from, seqStep.to] : lastMove}
              arrows={seqStep ? [] : hintArrows}
              flashState={flashState}
              boardTheme={boardTheme}
              onMove={handleMove}
            />
          </div>

          <div className="panel flex flex-col overflow-hidden lg:col-span-5 lg:h-[680px]">
            {/* Turn & Rating Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 font-mono text-xs">
              <span className="font-bold text-[var(--ink)]">
                {orientation === "white" ? `♔ ${t.common.whiteToMove}` : `♚ ${t.common.blackToMove}`}
              </span>
              {currentPuzzle && (
                <span className="font-bold text-[var(--brass)]">
                  {dailyLoading ? t.common.loading : `Rating ${currentPuzzle.rating}`}
                </span>
              )}
            </div>

            <CoachBubble
              fixedHeight="tall"
              mood={coachMood}
              eyebrow={status === "solved" ? t.tactics.tacticMastered : t.tactics.title}
              headline={status === "solved" ? t.tactics.tacticMastered : t.tactics.findWinning}
              movePill={coachMovePill}
              message={coachMessage}
              actions={
                <>
                  {status === "solving" && (
                    <>
                      <button
                        type="button"
                        onClick={showHint}
                        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-3.5 py-2 text-xs font-bold text-[var(--brass)]"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        {t.common.hint}
                      </button>
                      <button
                        type="button"
                        onClick={revealSolution}
                        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-bold text-[var(--ink)]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t.tactics.showSolution}
                      </button>
                    </>
                  )}
                  {mode !== "daily" && (
                    <button
                      type="button"
                      onClick={() => pickNextPuzzle()}
                      className="rounded-[4px] bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)]"
                    >
                      {t.tactics.nextPuzzle} →
                    </button>
                  )}
                  {status === "solved" && currentPuzzle && (
                    <button
                      type="button"
                      onClick={() =>
                        currentPuzzle.source === "personal"
                          ? loadPersonalPuzzle(
                              personalPuzzles.find((p) => p.id === currentPuzzle.id) ??
                                personalPuzzles[0]
                            )
                          : loadPuzzle(currentPuzzle)
                      }
                      className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-bold text-[var(--ink)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {t.tactics.replay}
                    </button>
                  )}
                </>
              }
            />

            {showSolutionSeq && currentPuzzle && currentPuzzle.moves.length > 1 && (
              <div className="border-b border-[var(--line)] p-4">
                <SequencePlayer
                  startFen={puzzleStartFen}
                  pvUci={currentPuzzle.moves.slice(1)}
                  label={t.tactics.winningSequence}
                  isActive={seqStep !== null}
                  activeStepIdx={seqIdx}
                  onPreviewStep={(step, idx) => {
                    setSeqStep(step);
                    setSeqIdx(idx);
                  }}
                />
              </div>
            )}

            <div className="p-4">
              <div className="mb-2 font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                {status === "solved" ? t.tactics.motifsRevealed : t.tactics.motifsHidden}
              </div>
              {status === "solved" && currentPuzzle ? (
                <div className="flex flex-wrap gap-1.5">
                  {currentPuzzle.themes.map((th) => (
                    <span
                      key={th}
                      className="rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-xs text-[var(--ink)]"
                    >
                      {translateMotif(th, locale)}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--ink-muted)]">{t.tactics.hiddenHelp}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
