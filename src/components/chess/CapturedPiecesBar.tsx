"use client";

import React, { useMemo } from "react";
import type { ColorSide } from "@/types/chess";

export type MaterialPieceType = "q" | "r" | "b" | "n" | "p";

const PIECE_ORDER: MaterialPieceType[] = ["q", "r", "b", "n", "p"];

const PIECE_VALUES: Record<MaterialPieceType, number> = {
  q: 9,
  r: 5,
  b: 3,
  n: 3,
  p: 1,
};

const START_COUNTS: Record<MaterialPieceType, number> = {
  q: 1,
  r: 2,
  b: 2,
  n: 2,
  p: 8,
};

// Crisp solid chess silhouettes (identical shape for both colors, colored cleanly by captured piece color)
const GLYPHS: Record<MaterialPieceType, string> = {
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};

function countPiecesFromFen(fen: string): {
  w: Record<MaterialPieceType, number>;
  b: Record<MaterialPieceType, number>;
} {
  const w: Record<MaterialPieceType, number> = { q: 0, r: 0, b: 0, n: 0, p: 0 };
  const b: Record<MaterialPieceType, number> = { q: 0, r: 0, b: 0, n: 0, p: 0 };
  const boardPart = (fen || "").split(" ")[0] || "";
  for (const ch of boardPart) {
    const lower = ch.toLowerCase();
    if (lower === "q" || lower === "r" || lower === "b" || lower === "n" || lower === "p") {
      if (ch === lower) b[lower] += 1;
      else w[lower] += 1;
    }
  }
  return { w, b };
}

export interface MaterialBalance {
  /** Black pieces captured by White, grouped in descending value order */
  capturedByWhite: Array<{ type: MaterialPieceType; count: number }>;
  /** White pieces captured by Black, grouped in descending value order */
  capturedByBlack: Array<{ type: MaterialPieceType; count: number }>;
  /** Material advantage for White (>0 only when White leads) */
  whiteAdvantage: number;
  /** Material advantage for Black (>0 only when Black leads) */
  blackAdvantage: number;
}

export function computeCapturedMaterial(
  fen: string,
  baselineFen?: string | null
): MaterialBalance {
  const current = countPiecesFromFen(fen);
  const base = baselineFen
    ? countPiecesFromFen(baselineFen)
    : { w: START_COUNTS, b: START_COUNTS };

  const capturedByWhite: Array<{ type: MaterialPieceType; count: number }> = [];
  const capturedByBlack: Array<{ type: MaterialPieceType; count: number }> = [];

  for (const type of PIECE_ORDER) {
    const blackLost = Math.max(0, base.b[type] - current.b[type]);
    if (blackLost > 0) capturedByWhite.push({ type, count: blackLost });

    const whiteLost = Math.max(0, base.w[type] - current.w[type]);
    if (whiteLost > 0) capturedByBlack.push({ type, count: whiteLost });
  }

  let whiteTotal = 0;
  let blackTotal = 0;
  for (const type of PIECE_ORDER) {
    whiteTotal += current.w[type] * PIECE_VALUES[type];
    blackTotal += current.b[type] * PIECE_VALUES[type];
  }

  const diff = whiteTotal - blackTotal;
  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdvantage: diff > 0 ? diff : 0,
    blackAdvantage: diff < 0 ? -diff : 0,
  };
}

interface PlayerMaterialBarProps {
  fen: string;
  baselineFen?: string | null;
  side: ColorSide;
  label: string;
  sublabel?: string;
  isTurn?: boolean;
}

/**
 * Chess.com-style compact player bar showing captured enemy pieces grouped by value
 * plus a +N material advantage badge. Fixed height (h-8) = zero layout jump.
 */
export function PlayerMaterialBar({
  fen,
  baselineFen,
  side,
  label,
  sublabel,
  isTurn = false,
}: PlayerMaterialBarProps) {
  const balance = useMemo(
    () => computeCapturedMaterial(fen, baselineFen),
    [fen, baselineFen]
  );

  const capturedGroups =
    side === "white" ? balance.capturedByWhite : balance.capturedByBlack;
  const advantage = side === "white" ? balance.whiteAdvantage : balance.blackAdvantage;

  // White captures Black pieces (dark glyphs with subtle light outline on dark bg);
  // Black captures White pieces (crisp ivory glyphs).
  const capturedPieceIsBlack = side === "white";

  return (
    <div className="flex h-8 items-center justify-between gap-2 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] px-2.5">
      {/* Left: Side Swatch + Player Name */}
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`h-3 w-3 shrink-0 rounded-[2px] border ${
            side === "white"
              ? "border-[#b9b0a0] bg-[#f2ede3]"
              : "border-[#5a5347] bg-[#1e1b17]"
          }`}
          aria-hidden="true"
        />
        <span className="truncate text-xs font-bold text-[var(--ink)]">{label}</span>
        {sublabel && (
          <span className="hidden shrink-0 font-mono text-[11px] text-[var(--ink-muted)] sm:inline">
            {sublabel}
          </span>
        )}
        {isTurn && (
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
            title="Turn"
          />
        )}
      </div>

      {/* Right: Chess.com-style grouped captured pieces + material lead (+N) */}
      <div className="flex shrink-0 items-center gap-2">
        {capturedGroups.length > 0 && (
          <div
            className="flex items-center gap-1.5 select-none"
            aria-label="Captured pieces"
          >
            {capturedGroups.map((group) => (
              <span
                key={group.type}
                className="inline-flex items-center -space-x-1 leading-none"
              >
                {Array.from({ length: group.count }).map((_, i) => (
                  <span
                    key={i}
                    className={`text-[15px] leading-none ${
                      capturedPieceIsBlack
                        ? "text-[#2c2822] drop-shadow-[0_0_1px_rgba(242,237,227,0.75)]"
                        : "text-[#f2ede3] drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]"
                    }`}
                  >
                    {GLYPHS[group.type]}
                  </span>
                ))}
              </span>
            ))}
          </div>
        )}

        {advantage > 0 && (
          <span className="rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none text-[var(--ink)]">
            +{advantage}
          </span>
        )}
      </div>
    </div>
  );
}
