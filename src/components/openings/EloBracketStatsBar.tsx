"use client";

import React, { useState } from "react";
import type { EloBracketKey, EloBracketStats } from "@/types/chess";
import type { Locale } from "@/lib/i18n/dictionary";
import { pickText } from "@/lib/i18n/localized";
import { formatFigurine } from "@/lib/notation";

const BRACKETS: Array<{ key: EloBracketKey; label: string }> = [
  { key: "600-1000", label: "600–1000" },
  { key: "1000-1400", label: "1000–1400" },
  { key: "1400-1800", label: "1400–1800" },
  { key: "1800-2200", label: "1800–2200" },
  { key: "masters", label: "Masters" },
];

export function EloBracketStatsBar({
  stats,
  locale,
  title,
}: {
  stats: EloBracketStats;
  locale: Locale;
  title: string;
}) {
  const [bracket, setBracket] = useState<EloBracketKey>("600-1000");
  const rows = stats.brackets[bracket] ?? [];
  const sideToMove = stats.tabiyaFen.split(" ")[1] === "w" ? "white" : "black";

  return (
    <div className="border-b border-[var(--line)] bg-[var(--surface)] p-3.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] font-bold tracking-wider text-[var(--brass)] uppercase">
            {title}
          </div>
          <div className="text-xs text-[var(--ink-muted)]">
            {pickText(stats.tabiyaLabel, locale)}
          </div>
        </div>
        <div className="flex flex-wrap gap-1 font-mono text-[10px]">
          {BRACKETS.map((b) => (
            <button
              key={b.key}
              type="button"
              onClick={() => setBracket(b.key)}
              className={`rounded-[3px] px-1.5 py-0.5 font-bold transition ${
                bracket === b.key
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[var(--line)] border border-[var(--line)] bg-[var(--bg)]">
        {rows.map((row) => (
          <div key={row.uci} className="px-3 py-1.5 text-xs">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-block min-w-[58px] shrink-0 whitespace-nowrap font-mono font-bold text-[var(--ink)]">
                  {formatFigurine(row.san, sideToMove)}
                </span>
                <span className="w-9 shrink-0 font-mono text-[11px] font-bold text-[var(--brass)]">
                  {row.pct}%
                </span>
                {row.note && (
                  <span className="truncate text-[11px] text-[var(--ink-muted)]">
                    {pickText(row.note, locale)}
                  </span>
                )}
              </div>
              <div
                className="flex h-2 w-20 shrink-0 overflow-hidden rounded-[2px] border border-[var(--line)]"
                title={`W ${row.whiteWinPct}% / D ${row.drawPct}% / B ${row.blackWinPct}%`}
              >
                <div
                  style={{ width: `${row.whiteWinPct}%` }}
                  className="bg-[#e8e2d5]"
                />
                <div
                  style={{ width: `${row.drawPct}%` }}
                  className="bg-[#8b857a]"
                />
                <div
                  style={{ width: `${row.blackWinPct}%` }}
                  className="bg-[#2b2620]"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
