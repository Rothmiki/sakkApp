"use client";

import React, { useEffect, useRef, useState } from "react";
import { Chess, type Square } from "chess.js";
import { Chessground } from "@lichess-org/chessground";
import type { Api } from "@lichess-org/chessground/api";
import type { Config } from "@lichess-org/chessground/config";
import type { Key } from "@lichess-org/chessground/types";
import type { DrawShape } from "@lichess-org/chessground/draw";
import type { BoardArrow, ColorSide, MoveClassification, SquareHighlight } from "@/types/chess";
import { playCaptureSound, playCastleSound, playCheckSound, playMoveSound } from "@/lib/sound";

export interface InteractiveBoardProps {
  fen: string;
  orientation?: ColorSide;
  interactive?: boolean;
  allowedColor?: ColorSide | "both" | "none";
  lastMove?: [string, string] | null;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
  showCoordinates?: boolean;
  boardTheme?: "slate" | "emerald" | "brown" | "blue";
  moveBadge?: { square: string; classification: MoveClassification } | null;
  flashState?: "correct" | "wrong" | null;
  onMove?: (move: { from: string; to: string; promotion?: string; san: string; uci: string }) => void;
  onSquareClick?: (square: string) => void;
  className?: string;
}

const BADGE_META: Record<MoveClassification, { label: string; bg: string; text: string }> = {
  book: { label: "📖", bg: "#a16207", text: "#fff" },
  brilliant: { label: "!!", bg: "#06b6d4", text: "#042f2e" },
  great: { label: "!", bg: "#3b82f6", text: "#fff" },
  best: { label: "★", bg: "#10b981", text: "#fff" },
  good: { label: "✓", bg: "#22c55e", text: "#fff" },
  inaccuracy: { label: "?!", bg: "#eab308", text: "#111827" },
  mistake: { label: "?", bg: "#f97316", text: "#fff" },
  blunder: { label: "??", bg: "#ef4444", text: "#fff" },
};

function computeDests(fen: string): Map<Key, Key[]> {
  const dests = new Map<Key, Key[]>();
  try {
    const chess = new Chess(fen);
    const moves = chess.moves({ verbose: true });
    for (const m of moves) {
      const from = m.from as Key;
      const to = m.to as Key;
      const existing = dests.get(from);
      if (existing) {
        if (!existing.includes(to)) existing.push(to);
      } else {
        dests.set(from, [to]);
      }
    }
  } catch {
    // invalid fen
  }
  return dests;
}

function squareToPercent(square: string, orientation: ColorSide): { left: string; top: string } {
  const file = square.charCodeAt(0) - "a".charCodeAt(0);
  const rank = parseInt(square[1], 10) - 1;
  const x = orientation === "white" ? file : 7 - file;
  const y = orientation === "white" ? 7 - rank : rank;
  return {
    left: `${(x + 0.78) * 12.5}%`,
    top: `${(y + 0.04) * 12.5}%`,
  };
}

export function InteractiveBoard({
  fen,
  orientation = "white",
  interactive = true,
  allowedColor = "both",
  lastMove = null,
  arrows = [],
  highlights = [],
  showCoordinates = true,
  boardTheme = "emerald",
  moveBadge = null,
  flashState = null,
  onMove,
  onSquareClick,
  className = "",
}: InteractiveBoardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<Api | null>(null);
  const onMoveRef = useRef(onMove);
  const onSquareClickRef = useRef(onSquareClick);
  const fenRef = useRef(fen);
  const promoDialogRef = useRef<HTMLDialogElement | null>(null);

  /**
   * CRITICAL SNAP-BACK TICK:
   * Chessground mutates its internal piece map immediately on drop.
   * If the parent rejects a move (e.g. wrong tactic/drill answer) and keeps `fen` unchanged,
   * incrementing `syncTick` forces Chessground to snap the piece back cleanly and re-arm all legal `dests`!
   */
  const [syncTick, setSyncTick] = useState(0);

  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
    color: ColorSide;
  } | null>(null);

  useEffect(() => {
    onMoveRef.current = onMove;
  }, [onMove]);

  useEffect(() => {
    onSquareClickRef.current = onSquareClick;
  }, [onSquareClick]);

  useEffect(() => {
    fenRef.current = fen;
  }, [fen]);

  useEffect(() => {
    if (pendingPromotion && promoDialogRef.current && !promoDialogRef.current.open) {
      promoDialogRef.current.showModal();
    } else if (!pendingPromotion && promoDialogRef.current?.open) {
      promoDialogRef.current.close();
    }
  }, [pendingPromotion]);

  const executeMove = (from: string, to: string, promotion?: string) => {
    try {
      const chess = new Chess(fenRef.current);
      const result = chess.move({ from: from as Square, to: to as Square, promotion });
      if (!result) {
        setSyncTick((t) => t + 1);
        return;
      }
      if (chess.inCheck()) playCheckSound();
      else if (result.flags.includes("k") || result.flags.includes("q")) playCastleSound();
      else if (result.captured) playCaptureSound();
      else playMoveSound();

      onMoveRef.current?.({
        from: result.from,
        to: result.to,
        promotion: result.promotion,
        san: result.san,
        uci: result.from + result.to + (result.promotion || ""),
      });
    } catch {
      // snap back cleanly
    } finally {
      // Always schedule a sync tick so rejected moves immediately snap back & re-arm dests
      setSyncTick((t) => t + 1);
    }
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const api = Chessground(containerRef.current, {
      fen,
      orientation,
      coordinates: showCoordinates,
      animation: { enabled: true, duration: 170 },
      highlight: { lastMove: true, check: true },
      drawable: {
        enabled: true,
        visible: true,
        defaultSnapToValidMove: true,
        brushes: {
          green: { key: "g", color: "#15b874", opacity: 0.9, lineWidth: 9 },
          red: { key: "r", color: "#ef4444", opacity: 0.9, lineWidth: 9 },
          blue: { key: "b", color: "#38bdf8", opacity: 0.9, lineWidth: 9 },
          yellow: { key: "y", color: "#f59e0b", opacity: 0.92, lineWidth: 9 },
        },
      },
      events: {
        select: (key) => {
          onSquareClickRef.current?.(key);
        },
        move: (orig, dest) => {
          const chess = new Chess(fenRef.current);
          const piece = chess.get(orig as Square);
          const isPawnPromo =
            piece?.type === "p" &&
            ((piece.color === "w" && dest[1] === "8") ||
              (piece.color === "b" && dest[1] === "1"));

          if (isPawnPromo) {
            setPendingPromotion({
              from: orig,
              to: dest,
              color: piece.color === "w" ? "white" : "black",
            });
            return;
          }
          executeMove(orig, dest);
        },
      },
    });
    apiRef.current = api;

    return () => {
      api.destroy();
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;

    let turnColor: ColorSide = "white";
    let isCheck = false;
    try {
      const c = new Chess(fen);
      turnColor = c.turn() === "w" ? "white" : "black";
      isCheck = c.inCheck();
    } catch {
      // fallback
    }

    const canMove = interactive && allowedColor !== "none";
    const movableColor: Config["movable"] = canMove
      ? {
          free: false,
          color: allowedColor,
          dests: computeDests(fen),
          showDests: true,
        }
      : {
          free: false,
          color: undefined,
          dests: new Map(),
          showDests: false,
        };

    const shapes: DrawShape[] = [
      ...arrows.map((a) => ({
        orig: a.orig as Key,
        dest: a.dest as Key,
        brush: a.brush ?? "green",
      })),
      ...highlights.map((h) => ({
        orig: h.square as Key,
        brush: h.brush ?? "yellow",
      })),
    ];

    api.set({
      fen,
      orientation,
      turnColor,
      check: isCheck,
      coordinates: showCoordinates,
      lastMove: lastMove ? ([lastMove[0] as Key, lastMove[1] as Key]) : undefined,
      movable: movableColor,
      drawable: {
        enabled: true,
        visible: true,
        autoShapes: shapes,
      },
    });
  }, [
    fen,
    orientation,
    interactive,
    allowedColor,
    lastMove,
    arrows,
    highlights,
    showCoordinates,
    syncTick,
  ]);

  const badgePos = moveBadge ? squareToPercent(moveBadge.square, orientation) : null;
  const badgeStyle = moveBadge ? BADGE_META[moveBadge.classification] : null;

  const flashRing =
    flashState === "correct"
      ? "ring-4 ring-emerald-400/80"
      : flashState === "wrong"
      ? "ring-4 ring-rose-500/85"
      : "";

  return (
    <div
      className={`chessforge-board-wrap board-theme-${boardTheme} transition-shadow duration-200 ${flashRing} ${className}`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {moveBadge && badgePos && badgeStyle && (
        <div
          style={{
            left: badgePos.left,
            top: badgePos.top,
            backgroundColor: badgeStyle.bg,
            color: badgeStyle.text,
          }}
          className="pointer-events-none absolute z-20 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full text-xs font-black shadow-lg ring-2 ring-slate-950"
        >
          {badgeStyle.label}
        </div>
      )}

      <dialog
        ref={promoDialogRef}
        aria-label="Choose promotion piece"
        className="m-auto rounded-2xl border border-white/15 bg-slate-900 p-6 text-slate-100 shadow-2xl"
        onCancel={() => {
          setPendingPromotion(null);
          setSyncTick((t) => t + 1);
        }}
      >
        <h2 className="mb-4 text-center text-base font-bold tracking-wide text-slate-200 uppercase">
          Promote Pawn
        </h2>
        <div className="grid grid-cols-4 gap-3">
          {[
            { code: "q", label: "Queen", glyph: "♕" },
            { code: "r", label: "Rook", glyph: "♖" },
            { code: "b", label: "Bishop", glyph: "♗" },
            { code: "n", label: "Knight", glyph: "♘" },
          ].map((p) => (
            <button
              key={p.code}
              type="button"
              onClick={() => {
                if (pendingPromotion) {
                  executeMove(pendingPromotion.from, pendingPromotion.to, p.code);
                  setPendingPromotion(null);
                }
              }}
              className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-slate-800 px-5 py-4 transition hover:border-emerald-400 hover:bg-emerald-500/15"
            >
              <span className="text-4xl leading-none">{p.glyph}</span>
              <span className="text-sm font-semibold text-slate-200">{p.label}</span>
            </button>
          ))}
        </div>
      </dialog>
    </div>
  );
}
