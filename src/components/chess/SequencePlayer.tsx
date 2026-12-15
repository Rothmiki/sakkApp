"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { buildSequenceSteps, type SequenceStep } from "@/lib/notation";
import { useAppContext } from "@/components/layout/AppShell";

interface SequencePlayerProps {
  startFen: string;
  pvUci: string[];
  label?: string;
  scoreLabel?: string;
  depth?: number;
  isActive: boolean;
  activeStepIdx: number;
  onPreviewStep: (step: SequenceStep | null, index: number) => void;
}

export function SequencePlayer({
  startFen,
  pvUci,
  label,
  scoreLabel,
  depth,
  isActive,
  activeStepIdx,
  onPreviewStep,
}: SequencePlayerProps) {
  const { t } = useAppContext();
  const steps = buildSequenceSteps(startFen, pvUci, 8);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isActive) setPlaying(false);
  }, [isActive]);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    let current = isActive ? activeStepIdx : -1;
    timerRef.current = setInterval(() => {
      current += 1;
      if (current >= steps.length) {
        setPlaying(false);
        return;
      }
      onPreviewStep(steps[current], current);
    }, 780);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, startFen]);

  if (steps.length === 0) return null;

  return (
    <div
      className={`rounded-[4px] border px-3.5 py-2.5 transition ${
        isActive
          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
          : "border-[var(--line)] bg-[var(--surface-2)]"
      }`}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {scoreLabel && (
            <span
              className={`min-w-[52px] rounded-[3px] px-1.5 py-0.5 text-center font-mono text-xs font-bold ${
                scoreLabel.startsWith("-")
                  ? "bg-[#2a2621] text-[#f2ede3]"
                  : "bg-[#f2ede3] text-[#1a1714]"
              }`}
            >
              {scoreLabel}
            </span>
          )}
          {label && (
            <span className="font-mono text-xs font-semibold text-[var(--ink-muted)] uppercase">
              {label}
            </span>
          )}
          {depth && <span className="font-mono text-xs text-[var(--ink-faint)]">d{depth}</span>}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              if (playing) {
                setPlaying(false);
              } else {
                if (!isActive || activeStepIdx >= steps.length - 1) {
                  onPreviewStep(steps[0], 0);
                }
                setPlaying(true);
              }
            }}
            className="inline-flex items-center gap-1 rounded-[3px] bg-[var(--accent)] px-2.5 py-1 text-xs font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
            {playing ? t.common.pause : t.common.playLine}
          </button>

          {isActive && (
            <>
              <button
                type="button"
                disabled={activeStepIdx <= 0}
                onClick={() => {
                  setPlaying(false);
                  const prev = Math.max(0, activeStepIdx - 1);
                  onPreviewStep(steps[prev], prev);
                }}
                className="rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface)] p-1 text-[var(--ink)] disabled:opacity-35"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={activeStepIdx >= steps.length - 1}
                onClick={() => {
                  setPlaying(false);
                  const next = Math.min(steps.length - 1, activeStepIdx + 1);
                  onPreviewStep(steps[next], next);
                }}
                className="rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface)] p-1 text-[var(--ink)] disabled:opacity-35"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  onPreviewStep(null, -1);
                }}
                className="rounded-[3px] border border-[var(--crimson)] bg-[var(--crimson-soft)] p-1 text-[var(--crimson)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {steps.map((s, idx) => {
          const selected = isActive && activeStepIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setPlaying(false);
                onPreviewStep(s, idx);
              }}
              className={`rounded-[3px] px-2 py-0.5 font-mono text-sm font-medium transition ${
                selected
                  ? "bg-[var(--accent)] font-bold text-[var(--accent-ink)]"
                  : "bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-3)]"
              }`}
            >
              {s.color === "white"
                ? `${s.moveNumber}. `
                : idx === 0
                ? `${s.moveNumber}... `
                : ""}
              {s.figurine}
            </button>
          );
        })}
      </div>
    </div>
  );
}
