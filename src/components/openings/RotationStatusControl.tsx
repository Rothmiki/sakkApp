"use client";

import React from "react";
import type { Locale } from "@/lib/i18n/dictionary";

export type RotationStatus = "learning" | "active" | "mastered";

export function rotationStatusLabel(status: RotationStatus, locale: Locale): string {
  if (locale === "hu") {
    if (status === "active") return "Aktív rotáció";
    if (status === "mastered") return "Megtanulva";
    return "Tanulás alatt";
  }
  if (status === "active") return "Active Rotation";
  if (status === "mastered") return "Mastered";
  return "Learning";
}

export function rotationBadgeClasses(status: RotationStatus): string {
  if (status === "active") {
    return "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]";
  }
  if (status === "mastered") {
    return "border-[var(--brass)] bg-[var(--brass-soft)] text-[var(--brass)]";
  }
  return "border-[var(--line-strong)] bg-[var(--surface-2)] text-[var(--ink)]";
}

interface RotationStatusSelectorProps {
  status: RotationStatus | null;
  locale: Locale;
  busy?: boolean;
  compact?: boolean;
  onChange: (next: RotationStatus | "none") => void;
}

export function RotationStatusSelector({
  status,
  locale,
  busy = false,
  compact = false,
  onChange,
}: RotationStatusSelectorProps) {
  const isHu = locale === "hu";
  const options: Array<{ id: RotationStatus; label: string }> = [
    { id: "learning", label: isHu ? "Tanulom" : "Learning" },
    { id: "active", label: isHu ? "Aktív" : "Active" },
    { id: "mastered", label: isHu ? "Kész" : "Mastered" },
  ];

  return (
    <div
      className="inline-flex items-center overflow-hidden rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] font-mono"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {options.map((opt) => {
        const isSelected = status === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            disabled={busy}
            title={
              isSelected
                ? isHu
                  ? "Kattints újra az eltávolításhoz"
                  : "Click again to remove from rotation"
                : rotationStatusLabel(opt.id, locale)
            }
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onChange(isSelected ? "none" : opt.id);
            }}
            className={`border-r border-[var(--line)] transition last:border-r-0 disabled:opacity-50 ${
              compact ? "px-2 py-1 text-[10px]" : "px-2.5 py-1.5 text-[11px]"
            } font-bold ${
              isSelected
                ? opt.id === "active"
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : opt.id === "mastered"
                  ? "bg-[var(--brass)] text-[#151310]"
                  : "bg-[var(--surface-3)] text-[var(--ink)]"
                : "text-[var(--ink-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
