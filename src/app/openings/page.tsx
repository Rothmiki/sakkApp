"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { CheckCircle2, RotateCcw, Search, Trash2 } from "lucide-react";
import { ALL_OPENING_COURSES } from "@/data/openings";
import type { ColorSide, EcoOpening, FsrsCard } from "@/types/chess";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { MiniBoard } from "@/components/chess/MiniBoard";
import {
  rotationBadgeClasses,
  rotationStatusLabel,
  RotationStatusSelector,
  type RotationStatus,
} from "@/components/openings/RotationStatusControl";
import { useAppContext } from "@/components/layout/AppShell";
import { localizeCategory, localizeCourseMeta, localizeStyle } from "@/lib/i18n/openings-hu";

interface CustomRepertoireRow {
  id: string;
  name: string;
  side: ColorSide;
  pgn: string;
  created_at: string;
}

export default function OpeningsPage() {
  const { boardTheme, locale, t, refreshProfile } = useAppContext();
  const [activeTab, setActiveTab] = useState<"courses" | "eco" | "custom">("courses");

  const [search, setSearch] = useState("");
  const [sideFilter, setSideFilter] = useState<"all" | ColorSide>("all");
  const [rotationFilter, setRotationFilter] = useState<"all" | "any" | RotationStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [styleFilter, setStyleFilter] = useState<string>("all");
  const [fsrsCards, setFsrsCards] = useState<FsrsCard[]>([]);
  const [rotationMap, setRotationMap] = useState<Record<string, RotationStatus>>({});
  const [progressBySlug, setProgressBySlug] = useState<
    Record<
      string,
      {
        completedChapters: number;
        totalChapters: number;
        progressPct: number;
        learnedCards: number;
        dueCards: number;
      }
    >
  >({});
  const [rotationBusySlug, setRotationBusySlug] = useState<string | null>(null);
  const [catalogEnh, setCatalogEnh] = useState<
    Record<
      string,
      {
        tier: "golden-12" | "masterclass" | "starter";
        chaptersCount: number;
        puzzlesCount: number;
        modelGamesCount: number;
        endgamesCount: number;
      }
    >
  >({});

  const [ecoQuery, setEcoQuery] = useState("");
  const [ecoVol, setEcoVol] = useState("ALL");
  const [ecoItems, setEcoItems] = useState<EcoOpening[]>([]);
  const [ecoTotal, setEcoTotal] = useState(3865);
  const [explorerChess, setExplorerChess] = useState(() => new Chess());
  const [explorerFen, setExplorerFen] = useState(() => new Chess().fen());
  const [selectedEco, setSelectedEco] = useState<EcoOpening | null>(null);

  const [customReps, setCustomReps] = useState<CustomRepertoireRow[]>([]);
  const [newRepName, setNewRepName] = useState("");
  const [newRepSide, setNewRepSide] = useState<ColorSide>("white");
  const [newRepPgn, setNewRepPgn] = useState("");
  const [repError, setRepError] = useState("");
  const [repSaving, setRepSaving] = useState(false);

  useEffect(() => {
    fetch("/api/fsrs")
      .then((r) => r.json())
      .then((d) => setFsrsCards(d.cards || []))
      .catch(() => {});
    fetch("/api/repertoire")
      .then((r) => r.json())
      .then((d) => setCustomReps(d.repertoires || []))
      .catch(() => {});
    fetch("/api/openings/catalog")
      .then((r) => r.json())
      .then((d) => setCatalogEnh(d.enhancements || {}))
      .catch(() => {});
    fetch("/api/openings/rotation")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        const map: Record<string, RotationStatus> = {};
        for (const item of (d.items || []) as Array<{ course_slug: string; status: RotationStatus }>) {
          map[item.course_slug] = item.status;
        }
        setRotationMap(map);
        setProgressBySlug(d.progressBySlug || {});
      })
      .catch(() => {});
  }, []);

  const handleSetRotation = async (courseSlug: string, next: RotationStatus | "none") => {
    setRotationBusySlug(courseSlug);
    try {
      const res = await fetch("/api/openings/rotation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug, status: next }),
      });
      if (res.ok) {
        setRotationMap((prev) => {
          const copy = { ...prev };
          if (next === "none") delete copy[courseSlug];
          else copy[courseSlug] = next;
          return copy;
        });
      }
    } finally {
      setRotationBusySlug(null);
    }
  };

  useEffect(() => {
    if (activeTab !== "eco") return;
    const ctrl = new AbortController();
    const historyUci = explorerChess
      .history({ verbose: true })
      .map((m) => m.from + m.to + (m.promotion || ""))
      .join(" ");

    const params = new URLSearchParams();
    if (ecoQuery.trim()) {
      params.set("q", ecoQuery.trim());
      params.set("vol", ecoVol);
    } else if (historyUci) {
      params.set("uciPrefix", historyUci);
    } else {
      params.set("vol", ecoVol);
    }
    params.set("limit", "60");

    fetch(`/api/openings/eco?${params.toString()}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => {
        setEcoItems(d.items || []);
        if (d.total) setEcoTotal(d.total);
      })
      .catch(() => {});

    return () => ctrl.abort();
  }, [activeTab, ecoQuery, ecoVol, explorerFen, explorerChess]);

  const categories = useMemo(
    () => Array.from(new Set(ALL_OPENING_COURSES.map((c) => c.category))),
    []
  );

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_OPENING_COURSES.filter((c) => {
      if (sideFilter !== "all" && c.side !== sideFilter) return false;
      const rot = rotationMap[c.slug];
      if (rotationFilter === "any" && !rot) return false;
      if (
        rotationFilter !== "all" &&
        rotationFilter !== "any" &&
        rot !== rotationFilter
      ) {
        return false;
      }
      if (categoryFilter !== "all" && c.category !== categoryFilter) return false;
      if (styleFilter !== "all" && !c.style.includes(styleFilter as never)) return false;
      const hu = localizeCourseMeta(c, "hu");
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !hu.name.toLowerCase().includes(q) &&
        !c.eco.toLowerCase().includes(q) &&
        !c.tagline.toLowerCase().includes(q) &&
        !hu.tagline.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      const rotScore = (slug: string) => {
        const s = rotationMap[slug];
        if (s === "active") return 3000;
        if (s === "learning") return 2000;
        if (s === "mastered") return 1500;
        return 0;
      };
      const rank = (slug: string, baseLen: number) => {
        const enh = catalogEnh[slug];
        const base =
          enh?.tier === "golden-12"
            ? 1000 + enh.chaptersCount
            : enh?.tier === "masterclass" || baseLen >= 5
            ? 100 + baseLen
            : baseLen;
        return rotScore(slug) + base;
      };
      return rank(b.slug, b.lines.length) - rank(a.slug, a.lines.length);
    });
  }, [search, sideFilter, rotationFilter, categoryFilter, styleFilter, catalogEnh, rotationMap]);

  const rotationEntries = useMemo(() => {
    const entries = ALL_OPENING_COURSES.filter((c) => Boolean(rotationMap[c.slug])).map((c) => ({
      course: c,
      status: rotationMap[c.slug],
      progress: progressBySlug[c.slug],
    }));
    const order: Record<RotationStatus, number> = { active: 0, learning: 1, mastered: 2 };
    entries.sort((a, b) => order[a.status] - order[b.status]);
    return {
      white: entries.filter((e) => e.course.side === "white"),
      black: entries.filter((e) => e.course.side === "black"),
      total: entries.length,
    };
  }, [rotationMap, progressBySlug]);

  const cardStatsByCourse = useMemo(() => {
    const map = new Map<string, { learned: number; due: number }>();
    const now = Date.now();
    for (const card of fsrsCards) {
      const entry = map.get(card.course_id) ?? { learned: 0, due: 0 };
      entry.learned += 1;
      if (new Date(card.due_at).getTime() <= now) entry.due += 1;
      map.set(card.course_id, entry);
    }
    return map;
  }, [fsrsCards]);

  const handleExplorerMove = (move: { from: string; to: string; promotion?: string }) => {
    const next = new Chess();
    for (const h of explorerChess.history({ verbose: true })) next.move(h);
    if (next.move(move)) {
      setExplorerChess(next);
      setExplorerFen(next.fen());
      setEcoQuery("");
    }
  };

  const loadEcoOnBoard = (op: EcoOpening) => {
    const c = new Chess();
    try {
      c.loadPgn(op.pgn);
      setExplorerChess(c);
      setExplorerFen(c.fen());
      setSelectedEco(op);
    } catch {
      // ignore
    }
  };

  const saveEcoAsRepertoire = async (op: EcoOpening, side: ColorSide) => {
    const res = await fetch("/api/repertoire", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: `${op.eco} ${op.name}`, side, pgn: op.pgn }),
    });
    if (res.ok) {
      const created = (await res.json()) as CustomRepertoireRow;
      setCustomReps((prev) => [created, ...prev]);
      refreshProfile();
      setActiveTab("custom");
    }
  };

  const handleCreateCustomRep = async (e: React.FormEvent) => {
    e.preventDefault();
    setRepError("");
    setRepSaving(true);
    try {
      const res = await fetch("/api/repertoire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newRepName, side: newRepSide, pgn: newRepPgn }),
      });
      const data = await res.json();
      if (!res.ok) setRepError(data.error || "Failed to save PGN");
      else {
        setCustomReps((prev) => [data, ...prev]);
        setNewRepName("");
        setNewRepPgn("");
        refreshProfile();
      }
    } finally {
      setRepSaving(false);
    }
  };

  const handleDeleteRep = async (id: string) => {
    await fetch(`/api/repertoire?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setCustomReps((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header + Underline Tabs */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            {t.openings.title}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-[var(--ink-muted)]">{t.openings.subtitle}</p>
        </div>

        <div className="flex gap-1 border-b border-transparent">
          {[
            { id: "courses", label: `${t.openings.tabCourses} (${ALL_OPENING_COURSES.length})` },
            { id: "eco", label: `${t.openings.tabEco} (${ecoTotal.toLocaleString()})` },
            { id: "custom", label: `${t.openings.tabCustom} (${customReps.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as "courses" | "eco" | "custom")}
              className={`rounded-[4px] border px-3.5 py-2 text-xs font-bold transition ${
                activeTab === tab.id
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: ILLUSTRATED MASTERCLASSES CATALOG */}
      {activeTab === "courses" && (
        <div className="space-y-5">
          {/* CURRENT OPENING ROTATION BOARD (White & Black) */}
          <div className="panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[var(--ink)] uppercase">
                <span>
                  {locale === "hu"
                    ? "Aktív Nyitás-Rotációm (Világos & Fekete)"
                    : "Current Opening Rotation (White & Black)"}
                </span>
                <span className="rounded-[2px] border border-[var(--line-strong)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] text-[var(--brass)]">
                  {rotationEntries.total}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                {locale === "hu"
                  ? "Jelöld be lent a kártyákon: Tanulom / Aktív / Kész — szinkronban a Mesterkurzus haladásoddal"
                  : "Tag courses below as Learning / Active / Mastered — synced live with your FSRS mastery"}
              </span>
            </div>

            {rotationEntries.total === 0 ? (
              <div className="px-4 py-4 text-xs text-[var(--ink-muted)]">
                {locale === "hu"
                  ? "Még nincs nyitás a rotációdban. Kattints bármelyik kurzuskártyán a Tanulom / Aktív / Kész gombra, vagy indíts el egy kikérdezést!"
                  : "No openings in your rotation yet. Click Learning / Active / Mastered on any course card below, or start a drill!"}
              </div>
            ) : (
              <div className="grid grid-cols-1 divide-y divide-[var(--line)] md:grid-cols-2 md:divide-x md:divide-y-0">
                {(["white", "black"] as const).map((side) => {
                  const list = side === "white" ? rotationEntries.white : rotationEntries.black;
                  return (
                    <div key={side} className="p-3.5">
                      <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                        <span>
                          {side === "white" ? `♔ ${t.common.white}` : `♚ ${t.common.black}`} ({list.length})
                        </span>
                      </div>
                      {list.length === 0 ? (
                        <p className="py-2 font-mono text-xs text-[var(--ink-faint)]">
                          {locale === "hu"
                            ? "Még nincs kiválasztva erre a színre."
                            : "None selected for this side yet."}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {list.map(({ course, status, progress }) => {
                            const m = localizeCourseMeta(course, locale);
                            const chTotal =
                              progress?.totalChapters ||
                              catalogEnh[course.slug]?.chaptersCount ||
                              course.lines.length;
                            const chDone = progress?.completedChapters ?? 0;
                            const pct = chTotal > 0 ? Math.round((chDone / chTotal) * 100) : 0;
                            return (
                              <Link
                                key={course.slug}
                                href={`/openings/${course.slug}`}
                                className="flex items-center justify-between gap-3 rounded-[4px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2 transition hover:border-[var(--accent)]"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="truncate text-sm font-bold text-[var(--ink)]">
                                      {m.name}
                                    </span>
                                    <span
                                      className={`rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${rotationBadgeClasses(status)}`}
                                    >
                                      {rotationStatusLabel(status, locale)}
                                    </span>
                                  </div>
                                  <div className="mt-1.5 flex items-center gap-2">
                                    <div className="h-1.5 flex-1 overflow-hidden rounded-[2px] bg-[var(--surface-2)]">
                                      <div
                                        className="h-full bg-[var(--accent)]"
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                    <span className="shrink-0 font-mono text-[10px] text-[var(--ink-muted)]">
                                      {chDone}/{chTotal} {locale === "hu" ? "fej." : "ch."}
                                    </span>
                                  </div>
                                </div>
                                <span className="font-mono text-xs font-bold text-[var(--accent)]">
                                  →
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Crisp Filter Bar */}
          <div className="panel space-y-3 p-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-faint)]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.openings.searchPlaceholder}
                  className="w-full rounded-[4px] border border-[var(--line)] bg-[var(--bg)] py-2 pr-3 pl-9 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="flex overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--bg)] text-xs font-bold">
                {(["all", "white", "black"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSideFilter(s)}
                    className={`px-3 py-2 transition ${
                      sideFilter === s
                        ? "bg-[var(--surface-3)] text-[var(--ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {s === "all" ? t.common.bothSides : s === "white" ? t.common.white : t.common.black}
                  </button>
                ))}
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-[4px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)]"
              >
                <option value="all">{t.openings.allCategories}</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {localizeCategory(cat, locale)}
                  </option>
                ))}
              </select>

              <select
                value={styleFilter}
                onChange={(e) => setStyleFilter(e.target.value)}
                className="rounded-[4px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)]"
              >
                <option value="all">{t.openings.allStyles}</option>
                {["Beginner Friendly", "Solid", "Aggressive", "Gambit", "System", "Sharp", "Positional"].map(
                  (st) => (
                    <option key={st} value={st}>
                      {localizeStyle(st, locale)}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* Rotation Status Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--line)] pt-2.5 font-mono text-[11px]">
              <span className="mr-1 font-bold text-[var(--ink-faint)] uppercase">
                {locale === "hu" ? "Rotáció:" : "Rotation:"}
              </span>
              {(
                [
                  { id: "all", label: locale === "hu" ? "Mind (45)" : "All (45)" },
                  { id: "any", label: locale === "hu" ? `Követett (${rotationEntries.total})` : `Tracked (${rotationEntries.total})` },
                  { id: "active", label: locale === "hu" ? "Aktív rotáció" : "Active Rotation" },
                  { id: "learning", label: locale === "hu" ? "Tanulás alatt" : "Learning" },
                  { id: "mastered", label: locale === "hu" ? "Megtanulva" : "Mastered" },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setRotationFilter(chip.id)}
                  className={`rounded-[3px] px-2.5 py-1 font-bold transition ${
                    rotationFilter === chip.id
                      ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                      : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Illustrated Masterclass Grid with SVG MiniBoards! */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => {
              const stats = cardStatsByCourse.get(course.slug);
              const prog = progressBySlug[course.slug];
              const rotStatus = rotationMap[course.slug] ?? null;
              const meta = localizeCourseMeta(course, locale);
              const previewMoves = course.lines[0]?.moves.slice(0, 8).map((m) => m.san) ?? [];
              const enh = catalogEnh[course.slug];
              const isGolden = enh?.tier === "golden-12";
              const chaptersCount = enh?.chaptersCount ?? course.lines.length;
              const puzzlesCount = enh?.puzzlesCount ?? 0;
              const isDeep = isGolden || chaptersCount >= 5;
              const completedCh = prog?.completedChapters ?? 0;
              const progressPct = chaptersCount > 0 ? Math.round((completedCh / chaptersCount) * 100) : 0;

              return (
                <Link
                  key={course.slug}
                  href={`/openings/${course.slug}`}
                  className="panel group flex flex-col justify-between gap-3 p-4 transition hover:border-[var(--accent)]"
                >
                  <div className="flex gap-4">
                    <div className="w-24 shrink-0">
                      <MiniBoard moves={previewMoves} orientation={course.side} />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                          <span>
                            {course.side === "white" ? "♔" : "♚"}{" "}
                            {course.side === "white" ? t.common.white : t.common.black} • {course.eco}
                          </span>
                          <span>{course.eloRange}</span>
                        </div>

                        <h2 className="font-editorial mt-1 text-xl font-semibold leading-snug text-[var(--ink)] group-hover:text-[var(--accent)]">
                          {meta.name}
                        </h2>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                          {meta.tagline}
                        </p>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                        <span className="font-bold text-[var(--ink)]">
                          {chaptersCount} {t.common.chapters.toLowerCase()}
                        </span>
                        {puzzlesCount > 0 && (
                          <span className="text-[11px] text-[var(--ink-muted)]">
                            • {puzzlesCount} {locale === "hu" ? "takt." : "puz."}
                          </span>
                        )}
                        {isGolden ? (
                          <span className="rounded-[2px] border border-[var(--accent)] bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)] uppercase">
                            {t.openings.goldenBadge}
                          </span>
                        ) : isDeep ? (
                          <span className="rounded-[2px] border border-[var(--brass)] bg-[var(--brass-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--brass)] uppercase">
                            {t.common.fullMasterclass}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Synced Mastery + Quick Rotation Toggle Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-2.5">
                    <RotationStatusSelector
                      status={rotStatus}
                      locale={locale}
                      busy={rotationBusySlug === course.slug}
                      compact
                      onChange={(next) => handleSetRotation(course.slug, next)}
                    />

                    <div className="flex items-center gap-2 font-mono text-xs">
                      {completedCh > 0 || (stats && stats.learned > 0) ? (
                        <span className="inline-flex items-center gap-1 font-bold text-[var(--accent)]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {completedCh}/{chaptersCount} ({progressPct}%)
                        </span>
                      ) : (
                        <span className="text-[var(--ink-muted)] group-hover:text-[var(--accent)]">
                          →
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: 3,865 ECO ENCYCLOPEDIA */}
      {activeTab === "eco" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="mx-auto w-full max-w-[600px] space-y-3 lg:col-span-6">
            <InteractiveBoard
              fen={explorerFen}
              boardTheme={boardTheme}
              onMove={handleExplorerMove}
            />
            <div className="panel flex items-center justify-between gap-3 p-3.5 text-sm">
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-[var(--ink)]">
                  {selectedEco ? `${selectedEco.eco} — ${selectedEco.name}` : t.openings.ecoHelp}
                </div>
                <div className="mt-0.5 truncate font-mono text-xs text-[var(--ink-muted)]">
                  {explorerChess.pgn() || "1. ..."}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const c = new Chess();
                  setExplorerChess(c);
                  setExplorerFen(c.fen());
                  setSelectedEco(null);
                }}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.common.reset}
              </button>
            </div>
            {selectedEco && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => saveEcoAsRepertoire(selectedEco, "white")}
                  className="flex-1 rounded-[4px] bg-[var(--accent)] py-2 text-xs font-bold text-[var(--accent-ink)]"
                >
                  + {t.openings.saveWhite}
                </button>
                <button
                  type="button"
                  onClick={() => saveEcoAsRepertoire(selectedEco, "black")}
                  className="flex-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] py-2 text-xs font-bold text-[var(--ink)]"
                >
                  + {t.openings.saveBlack}
                </button>
              </div>
            )}
          </div>

          <div className="panel flex flex-col p-4 lg:col-span-6">
            <div className="mb-3 flex flex-wrap gap-2">
              <div className="relative min-w-[180px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-faint)]" />
                <input
                  type="search"
                  value={ecoQuery}
                  onChange={(e) => setEcoQuery(e.target.value)}
                  placeholder="B90, Caro-Kann, Najdorf, Evans..."
                  className="w-full rounded-[4px] border border-[var(--line)] bg-[var(--bg)] py-2 pr-3 pl-9 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div className="flex overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--bg)] font-mono text-xs font-bold">
                {["ALL", "A", "B", "C", "D", "E"].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setEcoVol(v)}
                    className={`px-2.5 py-1.5 ${
                      ecoVol === v
                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[560px] divide-y divide-[var(--line)] overflow-y-auto">
              {ecoItems.map((op) => (
                <button
                  key={`${op.eco}-${op.name}-${op.pgn}`}
                  type="button"
                  onClick={() => loadEcoOnBoard(op)}
                  className={`flex w-full items-start justify-between gap-3 px-2 py-2.5 text-left transition ${
                    selectedEco?.pgn === op.pgn
                      ? "bg-[var(--accent-soft)]"
                      : "hover:bg-[var(--surface-2)]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--brass)]">
                        {op.eco}
                      </span>
                      <span className="truncate text-sm font-semibold text-[var(--ink)]">
                        {op.name}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate font-mono text-xs text-[var(--ink-muted)]">
                      {op.pgn}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOM PGN REPERTOIRES */}
      {activeTab === "custom" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleCreateCustomRep} className="panel space-y-4 p-5 lg:col-span-5">
            <h2 className="font-editorial text-xl font-semibold text-[var(--ink)]">
              {t.openings.importTitle}
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">{t.openings.importDesc}</p>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                {t.openings.repertoireName}
              </label>
              <input
                type="text"
                required
                value={newRepName}
                onChange={(e) => setNewRepName(e.target.value)}
                className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                {t.openings.sideYouPlay}
              </label>
              <div className="flex gap-2">
                {(["white", "black"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setNewRepSide(s)}
                    className={`flex-1 rounded-[4px] border py-2 text-xs font-bold ${
                      newRepSide === s
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                        : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)]"
                    }`}
                  >
                    {s === "white" ? t.common.white : t.common.black}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--ink-muted)] uppercase">
                {t.openings.pgnMoves}
              </label>
              <textarea
                required
                rows={5}
                value={newRepPgn}
                onChange={(e) => setNewRepPgn(e.target.value)}
                placeholder="1. e4 e5 2. Nc3 Nf6 3. f4 d5..."
                className="w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--ink)]"
              />
            </div>
            {repError && <p className="text-sm font-semibold text-[var(--crimson)]">{repError}</p>}
            <button
              type="submit"
              disabled={repSaving}
              className="w-full rounded-[4px] bg-[var(--accent)] py-2.5 text-sm font-bold text-[var(--accent-ink)]"
            >
              {t.openings.saveAndOpen}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {customReps.length === 0 ? (
              <div className="panel p-10 text-center text-sm text-[var(--ink-muted)]">
                {t.openings.noCustomReps}
              </div>
            ) : (
              customReps.map((rep) => (
                <div
                  key={rep.id}
                  className="panel flex items-center justify-between gap-4 p-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--brass)] uppercase">
                        {rep.side === "white" ? t.common.white : t.common.black}
                      </span>
                      <span className="truncate font-semibold text-[var(--ink)]">{rep.name}</span>
                    </div>
                    <p className="mt-1 truncate font-mono text-xs text-[var(--ink-muted)]">
                      {rep.pgn}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/openings/${rep.id}`}
                      className="rounded-[4px] bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--accent-ink)]"
                    >
                      {t.openings.drillMode}
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteRep(rep.id)}
                      className="rounded-[4px] border border-[var(--line)] p-2 text-[var(--ink-muted)] hover:text-[var(--crimson)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
