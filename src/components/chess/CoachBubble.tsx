"use client";

import React from "react";

export type CoachMood = "coach" | "success" | "error" | "warning" | "brilliant";

interface CoachBubbleProps {
  mood?: CoachMood;
  eyebrow?: string;
  headline?: string;
  movePill?: string;
  message: string;
  subNote?: string;
  actions?: React.ReactNode;
  fixedHeight?: "auto" | "compact" | "standard" | "tall";
  className?: string;
}

const ACCENT_BAR: Record<CoachMood, string> = {
  coach: "border-l-[var(--accent)]",
  success: "border-l-[var(--accent)]",
  error: "border-l-[var(--crimson)]",
  warning: "border-l-[var(--brass)]",
  brilliant: "border-l-[var(--brass)]",
};

const LABEL_COLOR: Record<CoachMood, string> = {
  coach: "text-[var(--ink-muted)]",
  success: "text-[var(--accent)]",
  error: "text-[var(--crimson)]",
  warning: "text-[var(--brass)]",
  brilliant: "text-[var(--brass)]",
};

const HEIGHT_CLASS: Record<NonNullable<CoachBubbleProps["fixedHeight"]>, string> = {
  auto: "",
  compact: "h-[144px] shrink-0 overflow-y-auto",
  standard: "h-[188px] shrink-0 overflow-y-auto",
  tall: "h-[216px] shrink-0 overflow-y-auto",
};

/**
 * Editorial Chess Footnote / Coach Commentary block.
 * Fixed-height by default ("standard") so stepping through moves NEVER causes vertical UI jumps.
 */
export function CoachBubble({
  mood = "coach",
  eyebrow = "Coach",
  headline,
  movePill,
  message,
  subNote,
  actions,
  fixedHeight = "standard",
  className = "",
}: CoachBubbleProps) {
  return (
    <div
      className={`flex flex-col border-b border-[var(--line)] border-l-[3px] bg-[var(--surface)] px-5 py-3.5 ${ACCENT_BAR[mood]} ${HEIGHT_CLASS[fixedHeight]} ${className}`}
    >
      <div className="flex min-h-[26px] shrink-0 flex-wrap items-center justify-between gap-2">
        <span className={`font-mono text-xs font-semibold tracking-wider uppercase ${LABEL_COLOR[mood]}`}>
          {eyebrow}
        </span>
        {movePill ? (
          <span className="rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-sm font-bold text-[var(--ink)]">
            {movePill}
          </span>
        ) : (
          <span className="h-[26px]" aria-hidden="true" />
        )}
      </div>

      {headline && (
        <h3 className="font-editorial mt-1 text-lg font-semibold leading-snug tracking-tight text-[var(--ink)]">
          {headline}
        </h3>
      )}

      <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--ink)]">{message}</p>

      {subNote && (
        <p className="mt-2 border-l-2 border-[var(--line-strong)] pl-3 text-xs leading-relaxed text-[var(--ink-muted)] italic">
          {subNote}
        </p>
      )}

      {actions && <div className="mt-auto flex flex-wrap gap-2 pt-3">{actions}</div>}
    </div>
  );
}
