"use client";

import React, { useEffect, useState } from "react";
import { Chess } from "chess.js";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Cpu,
  FlipVertical,
  RotateCcw,
} from "lucide-react";
import type { BoardArrow, ColorSide } from "@/types/chess";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { EvalBar } from "@/components/chess/EvalBar";
import { SequencePlayer } from "@/components/chess/SequencePlayer";
import { useAppContext } from "@/components/layout/AppShell";
import { getStockfish, type EngineLine } from "@/lib/stockfish/engine";
import { detectOpeningFromMoves } from "@/lib/eco";
import { formatFigurine, type SequenceStep } from "@/lib/notation";

export default function AnalysisBoardPage() {
  const { boardTheme, t } = useAppContext();
  const [moves, setMoves] = useState<string[]>([]);
  const [plyIdx, setPlyIdx] = useState(0);
  const [baseFen, setBaseFen] = useState<string | null>(null);
  const [orientation, setOrientation] = useState<ColorSide>("white");
  const [engineOn, setEngineOn] = useState(true);
  const [lines, setLines] = useState<EngineLine[]>([]);
  const [evalCp, setEvalCp] = useState(0);
  const [mateWhite, setMateWhite] = useState<number | null>(null);
  const [engineBusy, setEngineBusy] = useState(false);

  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [seqStep, setSeqStep] = useState<SequenceStep | null>(null);
  const [seqIdx, setSeqIdx] = useState(-1);

  const [importOpen, setImportOpen] = useState(false);
  const [importInput, setImportInput] = useState("");
  const [importError, setImportError] = useState("");
  const [copiedFen, setCopiedFen] = useState(false);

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
    if (!engineOn) {
      setLines([]);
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
  }, [currentFen, engineOn]);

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
      setImportInput("");
      setImportOpen(false);
    } catch {
      setImportError("Invalid FEN / PGN.");
    }
  };

  const bestArrows: BoardArrow[] =
    !seqStep && engineOn && lines[0]?.pvUci[0] && lines[0].pvUci[0].length >= 4
      ? [{ orig: lines[0].pvUci[0].slice(0, 2), dest: lines[0].pvUci[0].slice(2, 4), brush: "green" }]
      : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[var(--ink)]">
            {t.analysis.title}
          </h1>
          <p className="font-mono text-xs text-[var(--ink-muted)]">
            {openingInfo?.opening
              ? `${openingInfo.opening.eco} — ${openingInfo.opening.name}`
              : "Stockfish 19 NNUE • Multi-PV 3"}
          </p>
        </div>

        <div className="flex gap-2 font-mono text-xs font-bold">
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
          <div className="flex gap-2">
            <EvalBar whiteCp={evalCp} mateWhite={mateWhite} orientation={orientation} />
            <div className="flex-1">
              <InteractiveBoard
                fen={seqStep ? seqStep.fenAfter : currentFen}
                orientation={orientation}
                interactive={!seqStep}
                allowedColor="both"
                lastMove={seqStep ? [seqStep.from, seqStep.to] : lastMove}
                arrows={bestArrows}
                boardTheme={boardTheme}
                onMove={handleMove}
              />
            </div>
          </div>
        </div>

        <div className="panel flex flex-col overflow-hidden lg:col-span-5">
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
              {t.common.moves}
            </div>
            <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto font-mono text-sm">
              {moves.map((san, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPlyIdx(idx + 1)}
                  className={`rounded-[3px] px-2 py-0.5 font-medium ${
                    plyIdx === idx + 1
                      ? "bg-[var(--accent)] font-bold text-[var(--accent-ink)]"
                      : "bg-[var(--surface-2)] text-[var(--ink)]"
                  }`}
                >
                  {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : ""}
                  {formatFigurine(san, idx % 2 === 0 ? "white" : "black")}
                </button>
              ))}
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
