"use client";

import React, { useMemo } from "react";
import { Chess } from "chess.js";
import type { ColorSide } from "@/types/chess";

const PIECE_GLYPH: Record<string, string> = {
  wp: "♙",
  wn: "♘",
  wb: "♗",
  wr: "♖",
  wq: "♕",
  wk: "♔",
  bp: "♟",
  bn: "♞",
  bb: "♝",
  br: "♜",
  bq: "♛",
  bk: "♚",
};

interface MiniBoardProps {
  /** Either a FEN string or an array of SAN moves from startpos */
  fen?: string;
  moves?: string[];
  orientation?: ColorSide;
  className?: string;
}

/**
 * Pure-SVG archival miniature chessboard diagram (like a classic chess book plate!)
 * Zero Chessground overhead — instant 60fps rendering inside catalog cards.
 */
export function MiniBoard({
  fen,
  moves,
  orientation = "white",
  className = "",
}: MiniBoardProps) {
  const squares = useMemo(() => {
    const chess = new Chess(fen);
    if (!fen && moves) {
      for (const san of moves) {
        try {
          chess.move(san);
        } catch {
          break;
        }
      }
    }
    const board = chess.board();
    const out: Array<{ r: number; c: number; key: string; color: "w" | "b" }> = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (!piece) continue;
        const dr = orientation === "white" ? r : 7 - r;
        const dc = orientation === "white" ? c : 7 - c;
        out.push({
          r: dr,
          c: dc,
          key: piece.color + piece.type,
          color: piece.color,
        });
      }
    }
    return out;
  }, [fen, moves, orientation]);

  return (
    <svg
      viewBox="0 0 80 80"
      className={`block aspect-square w-full rounded-[3px] border border-[var(--line-strong)] ${className}`}
      aria-hidden="true"
    >
      {/* 8x8 tactile warm squares */}
      <rect width="80" height="80" fill="#739552" />
      {Array.from({ length: 64 }).map((_, i) => {
        const r = Math.floor(i / 8);
        const c = i % 8;
        if ((r + c) % 2 !== 0) return null;
        return <rect key={i} x={c * 10} y={r * 10} width="10" height="10" fill="#ebecd0" />;
      })}

      {/* Crisp Unicode pieces with subtle contrast */}
      {squares.map((p, idx) => (
        <text
          key={idx}
          x={p.c * 10 + 5}
          y={p.r * 10 + 8.1}
          textAnchor="middle"
          fontSize="8.4"
          fill={p.color === "w" ? "#ffffff" : "#161412"}
          stroke={p.color === "w" ? "#1e1b18" : "none"}
          strokeWidth={p.color === "w" ? "0.45" : "0"}
          style={{ fontFamily: "Segoe UI Symbol, Apple Symbols, serif" }}
        >
          {PIECE_GLYPH[p.key]}
        </text>
      ))}
    </svg>
  );
}
