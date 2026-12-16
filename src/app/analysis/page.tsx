"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import {
  BarChart3,
  BookMarked,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Cpu,
  FlipVertical,
  RotateCcw,
  Target,
} from "lucide-react";
import type { BoardArrow, ColorSide, GameReviewResult, MoveClassification } from "@/types/chess";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { EvalBar } from "@/components/chess/EvalBar";
import { PlayerMaterialBar } from "@/components/chess/CapturedPiecesBar";
import { SequencePlayer } from "@/components/chess/SequencePlayer";
import {
  ANALYSIS_IMPORT_KEY,
  type AnalysisImportPayload,
} from "@/components/openings/SparringWorkbench";
import { useAppContext } from "@/components/layout/AppShell";
import { getStockfish, type EngineLine } from "@/lib/stockfish/engine";
import { detectOpeningFromMoves } from "@/lib/eco";
import { formatFigurine, type SequenceStep } from "@/lib/notation";

function badgeColorClass(cls: MoveClassification): string {
  if (cls === "brilliant" || cls === "great" || cls === "best") return "text-[var(--accent)]";
  if (cls === "blunder") return "text-[var(--crimson)]";
  if (cls === "mistake" || cls === "inaccuracy") return "text-[var(--brass)]";
  return "text-[var(--ink-muted)]";
}

export default function AnalysisBoardPage() {
  const { boardTheme, locale, t } = useAppContext();
  const isHu = locale === "hu";

  const [moves, setMoves] = useState<string[]>([]);
  const [plyIdx, setPlyIdx] = useState(0);
  const [baseFen, setBaseFen] = useState<string | null>(null);
  const [orientation, setOrientation] = useState<ColorSide>("white");
  const [engineOn, setEngineOn] = useState(true);
  const [lines, setLines] = useState<EngineLine[]>([]);
  const [evalCp, setEvalCp] = useState(0);
  const [mateWhite, setMateWhite] = useState<number | null>(null);
  const [engineBusy, setEngineBusy] = useState(false);

  const [importedMeta, setImportedMeta] = useState<{ title: string; subtitle: string } | null>(null);
  const [review, setReview] = useState<GameReviewResult | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [reviewProgress, setReviewProgress] = useState<{ current: number; total: number } | null>(
    null
  );

  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [seqStep, setSeqStep] = useState<SequenceStep | null>(null);
  const [seqIdx, setSeqIdx] = useState(-1);

  const [importOpen, setImportOpen] = useState(false);
  const [importInput, setImportInput] = useState("");
  const [importError, setImportError] = useState("");
  const [copiedFen, setCopiedFen] = useState(false);
  const [savedBlundersMsg, setSavedBlundersMsg] = useState("");
  const [savedRepMsg, setSavedRepMsg] = useState("");

  // Auto-load imported sparring / endgame match from sessionStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem(ANALYSIS_IMPORT_KEY);
      if (!raw) return;
      const payload = JSON.parse(raw) as AnalysisImportPayload;
      window.sessionStorage.removeItem(ANALYSIS_IMPORT_KEY);

      setBaseFen(payload.baseFen ?? null);
      setMoves(Array.isArray(payload.moves) ? payload.moves : []);
      setOrientation(payload.orientation === "black" ? "black" : "white");
      setPlyIdx(
        payload.bookPlies > 0 && payload.bookPlies < (payload.moves?.length ?? 0)
          ? payload.bookPlies
          : (payload.moves?.length ?? 0)
      );
      setImportedMeta({
        title: payload.title,
        subtitle: payload.subtitle,
      });
      setReview(null);
    } catch {
      // ignore invalid storage
    }
  }, []);

  const currentChess = new Chess(baseFen ?? undefined);
  let lastMove: [string, string] | null = null;
  for (let i = 0; i < plyIdx; i++) {
    const m = currentChess.move(moves[i]);
    if (m && i === plyIdx - 1) lastMove = [m.from, m.to];
  }
  const currentFen = currentChess.fen();
  const openingInfo = !baseFen ? detectOpeningFromMoves(moves.slice(0, plyIdx)) : null;

  useEffect(() => {
    setActiveLineIdx(null);
    setSeqStep(null);
    setSeqIdx(-1);
  }, [currentFen]);

  useEffect(() => {
    if (!engineOn || reviewing) {
      if (!engineOn) setLines([]);
      return;
    }
    let cancelled = false;
    setEngineBusy(true);
    const timer = setTimeout(() => {
      getStockfish()
        .evaluatePosition(currentFen, { depth: 15, multiPv: 3 })
        .then((res) => {
          if (cancelled) return;
          setLines(res.lines);
          setEvalCp(res.whiteCp);
          setMateWhite(res.mateWhite);
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setEngineBusy(false);
        });
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [currentFen, engineOn, reviewing]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") setPlyIdx((p) => Math.min(moves.length, p + 1));
      else if (e.key === "ArrowLeft") setPlyIdx((p) => Math.max(0, p - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moves.length]);

  const handleMove = (move: { san: string }) => {
    const nextMoves = [...moves.slice(0, plyIdx), move.san];
    setMoves(nextMoves);
    setPlyIdx(nextMoves.length);
    setReview(null);
  };

  const handleRunFullReview = async () => {
    if (reviewing || moves.length === 0 || baseFen) return;
    setReviewing(true);
    setReviewProgress({ current: 0, total: moves.length + 1 });
    try {
      const c = new Chess();
      for (const san of moves) c.move(san);
      const res = await getStockfish().analyzeGame(c.pgn(), {
        depth: 11,
        onProgress: (current, total) => setReviewProgress({ current, total }),
      });
      setReview(res);
      setSavedBlundersMsg("");
    } catch (err) {
      console.error("[Analysis] Full review error:", err);
    } finally {
      setReviewing(false);
      setReviewProgress(null);
    }
  };

  const handleSaveBlundersToBank = async () => {
    if (!review) return;
    const res = await fetch("/api/puzzles/personal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save-review",
        review,
        userColor: orientation,
        sourceType: importedMeta ? "sparring" : "analysis",
        openingName: importedMeta?.title || review.openingName,
        opponent: importedMeta?.subtitle || "Stockfish 19",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSavedBlundersMsg(
        isHu
          ? `${data.savedBlunders} hiba elmentve a Saját Bakik (FSRS) bankba!`
          : `Saved ${data.savedBlunders} blunders to your Personal FSRS Bank!`
      );
    }
  };

  const handleSaveLineToRepertoire = async () => {
    if (moves.length === 0 || baseFen) return;
    const c = new Chess();
    for (const san of moves.slice(0, Math.max(plyIdx, 2))) c.move(san);
    const title =
      importedMeta?.title ||
      openingInfo?.opening?.name ||
      (isHu ? "Elemzésből mentett vonal" : "Saved Analysis Line");
    const res = await fetch("/api/repertoire", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: title.slice(0, 75),
        side: orientation,
        pgn: c.pgn(),
      }),
    });
    if (res.ok) {
      setSavedRepMsg(
        isHu ? "Mentve a Saját Repertoárba!" : "Saved to Custom Repertoire!"
      );
      setTimeout(() => setSavedRepMsg(""), 4000);
    }
  };

  const handleImport = () => {
    setImportError("");
    const text = importInput.trim();
    if (!text) return;
    if (text.split(" ").length >= 4 && text.includes("/")) {
      try {
        const c = new Chess(text);
        setBaseFen(c.fen());
        setMoves([]);
        setPlyIdx(0);
        setReview(null);
        setImportedMeta(null);
        setImportInput("");
        setImportOpen(false);
        return;
      } catch {
        // try PGN
      }
    }
    try {
      const c = new Chess();
      c.loadPgn(text);
      const hist = c.history();
      setBaseFen(null);
      setMoves(hist);
      setPlyIdx(hist.length);
      setReview(null);
      setImportedMeta(null);
      setImportInput("");
      setImportOpen(false);
    } catch {
      setImportError("Invalid FEN / PGN.");
    }
  };

  const currentReviewedMove = review && plyIdx > 0 ? review.moves[plyIdx - 1] ?? null : null;

  const bestArrows: BoardArrow[] =
    !seqStep && engineOn && lines[0]?.pvUci[0] && lines[0].pvUci[0].length >= 4
      ? [{ orig: lines[0].pvUci[0].slice(0, 2), dest: lines[0].pvUci[0].slice(2, 4), brush: "green" }]
      : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[var(--ink)]">
            {importedMeta ? importedMeta.title : t.analysis.title}
          </h1>
          <p className="font-mono text-xs text-[var(--ink-muted)]">
            {importedMeta
              ? importedMeta.subtitle
              : openingInfo?.opening
              ? `${openingInfo.opening.eco} — ${openingInfo.opening.name}`
              : "Stockfish 19 NNUE • Multi-PV 3"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 font-mono text-xs font-bold">
          {moves.length > 0 && !baseFen && (
            <button
              type="button"
              disabled={reviewing}
              onClick={handleRunFullReview}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--accent)] px-3 py-2 text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              {reviewing && reviewProgress
                ? `${isHu ? "Elemzés" : "Reviewing"} ${reviewProgress.current}/${reviewProgress.total}`
                : isHu
                ? "Teljes parti elemzése"
                : "Full Game Review"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setEngineOn((e) => !e)}
            className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-2 ${
              engineOn
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            {engineOn ? t.analysis.engineOn : t.analysis.engineOff}
          </button>
          <button
            type="button"
            onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}
            className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
          >
            <FlipVertical className="h-3.5 w-3.5" />
            {t.common.flip}
          </button>
          <button
            type="button"
            onClick={() => {
              setBaseFen(null);
              setMoves([]);
              setPlyIdx(0);
              setReview(null);
              setImportedMeta(null);
            }}
            className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.common.reset}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="mx-auto w-full max-w-[680px] lg:col-span-7">
          {(() => {
            const activeFen = seqStep ? seqStep.fenAfter : currentFen;
            const topSide: ColorSide = orientation === "white" ? "black" : "white";
            const turnSide: ColorSide = activeFen.split(" ")[1] === "b" ? "black" : "white";
            return (
              <div className="flex gap-2">
                <div className="py-9">
                  <EvalBar whiteCp={evalCp} mateWhite={mateWhite} orientation={orientation} />
                </div>
                <div className="flex-1 space-y-1.5">
                  <PlayerMaterialBar
                    fen={activeFen}
                    baselineFen={baseFen}
                    side={topSide}
                    label={topSide === "white" ? t.common.white : t.common.black}
                    isTurn={turnSide === topSide}
                  />
                  <InteractiveBoard
                    fen={activeFen}
                    orientation={orientation}
                    interactive={!seqStep}
                    allowedColor="both"
                    lastMove={seqStep ? [seqStep.from, seqStep.to] : lastMove}
                    arrows={bestArrows}
                    moveBadge={
                      !seqStep && currentReviewedMove && lastMove
                        ? { square: lastMove[1], classification: currentReviewedMove.classification }
                        : null
                    }
                    boardTheme={boardTheme}
                    onMove={handleMove}
                  />
                  <PlayerMaterialBar
                    fen={activeFen}
                    baselineFen={baseFen}
                    side={orientation}
                    label={orientation === "white" ? t.common.white : t.common.black}
                    isTurn={turnSide === orientation}
                  />
                </div>
              </div>
            );
          })()}
        </div>

        <div className="panel flex flex-col overflow-hidden lg:col-span-5">
          {/* Full Game Review Accuracy Banner (when run) */}
          {review && (
            <div className="border-b border-[var(--line)] bg-[var(--surface-2)]">
              <div className="grid grid-cols-2 divide-x divide-[var(--line)] text-center font-mono">
                <div className="p-3">
                  <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                    {isHu ? "Világos pontosság" : "White Accuracy"}
                  </div>
                  <div className="mt-0.5 text-lg font-bold text-[var(--ink)]">
                    {review.whiteAccuracy.toFixed(1)}%
                  </div>
                </div>
                <div className="p-3">
                  <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                    {isHu ? "Fekete pontosság" : "Black Accuracy"}
                  </div>
                  <div className="mt-0.5 text-lg font-bold text-[var(--ink)]">
                    {review.blackAccuracy.toFixed(1)}%
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] px-3 py-2 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={handleSaveBlundersToBank}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[var(--brass)] bg-[var(--brass-soft)] px-2.5 py-1 font-bold text-[var(--brass)] hover:brightness-110"
                >
                  <Target className="h-3 w-3" />
                  {isHu ? "Bakik mentése FSRS bankba" : "Save Blunders to FSRS Bank"}
                </button>
                <div className="flex items-center gap-2">
                  {savedBlundersMsg && (
                    <Link
                      href="/tactics?mode=personal"
                      className="font-bold text-[var(--accent)] hover:underline"
                    >
                      {savedBlundersMsg} →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}

          {moves.length > 0 && !baseFen && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={handleSaveLineToRepertoire}
                className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--accent)]"
              >
                <BookMarked className="h-3 w-3" />
                {isHu
                  ? `Aktuális vonal mentése Saját Repertoárba (${orientation === "white" ? "Világos" : "Fekete"})`
                  : `Save current line to Custom Repertoire (${orientation})`}
              </button>
              {savedRepMsg && <span className="font-bold text-[var(--accent)]">{savedRepMsg}</span>}
            </div>
          )}

          {/* Reviewed Move Summary */}
          {currentReviewedMove && (
            <div className="border-b border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-xs">
              <div className="flex items-center justify-between font-mono">
                <span className={`font-bold uppercase ${badgeColorClass(currentReviewedMove.classification)}`}>
                  {t.classifications[currentReviewedMove.classification]}
                </span>
                <span className="text-[var(--ink-muted)]">
                  {currentReviewedMove.san}
                  {currentReviewedMove.winPctLoss > 2
                    ? ` (−${currentReviewedMove.winPctLoss.toFixed(1)}%)`
                    : ""}
                </span>
              </div>
            </div>
          )}

          {/* Interactive Stockfish PV Lines */}
          <div className="space-y-2.5 border-b border-[var(--line)] p-4">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="font-bold text-[var(--ink-muted)] uppercase">
                {t.analysis.bestLines}
              </span>
              {engineBusy && <span className="text-[var(--accent)]">{t.analysis.calculating}</span>}
            </div>
            {lines.map((line, i) => {
              const scoreLabel =
                line.mateWhite !== null
                  ? `M${line.mateWhite}`
                  : `${line.whiteCp >= 0 ? "+" : ""}${(line.whiteCp / 100).toFixed(2)}`;
              return (
                <SequencePlayer
                  key={line.multipv}
                  startFen={currentFen}
                  pvUci={line.pvUci}
                  label={`#${i + 1}`}
                  scoreLabel={scoreLabel}
                  depth={line.depth}
                  isActive={activeLineIdx === i && seqStep !== null}
                  activeStepIdx={activeLineIdx === i ? seqIdx : -1}
                  onPreviewStep={(step, idx) => {
                    setActiveLineIdx(step ? i : null);
                    setSeqStep(step);
                    setSeqIdx(idx);
                  }}
                />
              );
            })}
          </div>

          {/* Moves */}
          <div className="border-b border-[var(--line)] p-4">
            <div className="mb-2 font-mono text-xs font-bold text-[var(--ink-muted)] uppercase">
              {t.common.moves} ({moves.length})
            </div>
            <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto font-mono text-sm">
              {moves.map((san, idx) => {
                const rev = review?.moves[idx];
                const isBlunder = rev?.classification === "blunder";
                const isMistake = rev?.classification === "mistake";
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPlyIdx(idx + 1)}
                    className={`rounded-[3px] px-2 py-0.5 font-medium ${
                      plyIdx === idx + 1
                        ? "bg-[var(--accent)] font-bold text-[var(--accent-ink)]"
                        : isBlunder
                        ? "border border-[var(--crimson)]/60 bg-[var(--crimson-soft)] text-[var(--crimson)]"
                        : isMistake
                        ? "border border-[var(--brass)]/60 bg-[var(--brass-soft)] text-[var(--brass)]"
                        : "bg-[var(--surface-2)] text-[var(--ink)]"
                    }`}
                  >
                    {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : ""}
                    {formatFigurine(san, idx % 2 === 0 ? "white" : "black")}
                    {isBlunder ? " ??" : isMistake ? " ?" : ""}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Load FEN / PGN Accordion */}
          <div className="border-b border-[var(--line)]">
            <button
              type="button"
              onClick={() => setImportOpen((o) => !o)}
              className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              <span>{t.analysis.loadFenPgn}</span>
              <ChevronDown className={`h-4 w-4 transition ${importOpen ? "rotate-180" : ""}`} />
            </button>
            {importOpen && (
              <div className="space-y-2 border-t border-[var(--line)] bg-[var(--bg)] p-4">
                <textarea
                  rows={3}
                  value={importInput}
                  onChange={(e) => setImportInput(e.target.value)}
                  className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] p-2.5 font-mono text-xs text-[var(--ink)]"
                />
                {importError && <p className="text-xs text-[var(--crimson)]">{importError}</p>}
                <button
                  type="button"
                  onClick={handleImport}
                  className="rounded-[4px] bg-[var(--accent)] px-4 py-1.5 text-xs font-bold text-[var(--accent-ink)]"
                >
                  {t.analysis.loadBtn}
                </button>
              </div>
            )}
          </div>

          {/* Docked Playback Controls */}
          <div className="flex items-center justify-between bg-[var(--surface-2)] px-4 py-3">
            <button
              type="button"
              onClick={() => setPlyIdx(0)}
              className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--ink)]"
            >
              {t.common.start}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlyIdx((p) => Math.max(0, p - 1))}
                className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] p-1.5 text-[var(--ink)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono text-xs font-bold text-[var(--ink)]">
                {plyIdx} / {moves.length}
              </span>
              <button
                type="button"
                onClick={() => setPlyIdx((p) => Math.min(moves.length, p + 1))}
                className="rounded-[4px] bg-[var(--accent)] p-1.5 text-[var(--accent-ink)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(currentFen);
                setCopiedFen(true);
                setTimeout(() => setCopiedFen(false), 1500);
              }}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--ink)]"
            >
              <Copy className="h-3 w-3" />
              {copiedFen ? t.common.copied : t.common.copyFen}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
