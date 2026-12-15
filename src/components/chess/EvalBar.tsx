"use client";

import React from "react";
import type { ColorSide } from "@/types/chess";

interface EvalBarProps {
  /** Centipawn score from White's perspective */
  whiteCp: number;
  mateWhite?: number | null;
  orientation?: ColorSide;
  className?: string;
}

export function EvalBar({
  whiteCp,
  mateWhite = null,
  orientation = "white",
  className = "",
}: EvalBarProps) {
  let whitePercent = 50;
  let label = "0.0";

  if (mateWhite !== null && mateWhite !== undefined) {
    whitePercent = mateWhite > 0 ? 100 : 0;
    label = `M${Math.abs(mateWhite)}`;
  } else {
    // Sigmoid mapping for visual clarity between -10 and +10 pawns
    const clamped = Math.max(-1000, Math.min(1000, whiteCp));
    whitePercent = 50 + 50 * (2 / (1 + Math.exp(-0.004 * clamped)) - 1);
    const pawns = Math.abs(whiteCp / 100);
    label = pawns >= 10 ? pawns.toFixed(0) : pawns.toFixed(1);
    if (whiteCp > 15) label = `+${label}`;
    else if (whiteCp < -15) label = `-${label}`;
    else label = "0.0";
  }

  const whiteAdvantage = mateWhite !== null ? mateWhite > 0 : whiteCp >= 0;

  return (
    <div
      className={`relative flex w-7 shrink-0 flex-col overflow-clip rounded-lg border border-white/10 bg-slate-900 select-none ${className}`}
      aria-label={`Engine evaluation ${label}`}
    >
      {orientation === "white" ? (
        <>
          <div
            className="w-full bg-slate-800 transition-all duration-300"
            style={{ height: `${100 - whitePercent}%` }}
          />
          <div
            className="w-full bg-slate-100 transition-all duration-300"
            style={{ height: `${whitePercent}%` }}
          />
        </>
      ) : (
        <>
          <div
            className="w-full bg-slate-100 transition-all duration-300"
            style={{ height: `${whitePercent}%` }}
          />
          <div
            className="w-full bg-slate-800 transition-all duration-300"
            style={{ height: `${100 - whitePercent}%` }}
          />
        </>
      )}

      <span
        className={`pointer-events-none absolute inset-x-0 text-center font-mono text-[10px] font-bold tracking-tight ${
          (orientation === "white" && whiteAdvantage) || (orientation === "black" && !whiteAdvantage)
            ? "bottom-1.5 text-slate-900"
            : "top-1.5 text-slate-100"
        }`}
      >
        {label}
      </span>
    </div>
  );
}
