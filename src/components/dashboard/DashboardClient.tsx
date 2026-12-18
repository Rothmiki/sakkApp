"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAppContext } from "@/components/layout/AppShell";
import { MiniBoard } from "@/components/chess/MiniBoard";
import { ALL_OPENING_COURSES, getOpeningCourseBySlug } from "@/data/openings";
import { localizeCourseMeta } from "@/lib/i18n/openings-hu";
import {
  rotationBadgeClasses,
  rotationStatusLabel,
  type RotationStatus,
} from "@/components/openings/RotationStatusControl";

interface RotationItem {
  course_slug: string;
  side: "white" | "black";
  status: RotationStatus;
  completedChapters: number;
  totalChapters: number;
  progressPct: number;
}

interface DashboardData {
  profile: {
    username: string;
    isAuthenticated: boolean;
    chesscom_username: string;
    current_elo: number;
    target_elo: number;
    xp: number;
    streak_days: number;
    tactics_rating: number;
  };
  counts: {
    openingCourses: number;
    totalChapters: number;
    ecoOpenings: number;
    verifiedPuzzles: number;
    fsrsLearned: number;
    fsrsDue: number;
    puzzlesSolved: number;
    personalBlunders: number;
    gamesSynced: number;
    gamesReviewed: number;
    visionBest: number;
  };
}

export function DashboardClient() {
  const { t, locale, profile } = useAppContext();
  const [data, setData] = useState<DashboardData | null>(null);
  const [rotationItems, setRotationItems] = useState<RotationItem[]>([]);

  useEffect(() => {
    if (!profile?.isAuthenticated) return;
    fetch("/api/dashboard", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setData(d);
      })
      .catch(() => {});
    fetch("/api/openings/rotation", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items) setRotationItems(d.items as RotationItem[]);
      })
      .catch(() => {});
  }, [profile?.id, profile?.isAuthenticated]);

  const currentElo = data?.profile.current_elo ?? profile?.current_elo ?? 600;
  const targetElo = data?.profile.target_elo ?? profile?.target_elo ?? 2000;
  const pct = Math.max(
    4,
    Math.min(100, Math.round(((currentElo - 400) / Math.max(200, targetElo - 400)) * 100))
  );

  const featuredMasterclasses = ALL_OPENING_COURSES.slice(0, 4);

  const ledgerRows = [
    {
      num: "01",
      title: t.dashboard.q1Title,
      meta:
        locale === "hu"
          ? `${ALL_OPENING_COURSES.length} arany mesterkurzus • Saját repertoár • ${data?.counts.fsrsDue ?? 0} esedékes ismétlés`
          : `${ALL_OPENING_COURSES.length} Golden masterclasses • Custom repertoire • ${data?.counts.fsrsDue ?? 0} FSRS due`,
      href: "/openings",
      cta: t.dashboard.q1Cta,
    },
    {
      num: "02",
      title: t.dashboard.q2Title,
      meta:
        locale === "hu"
          ? `${(data?.counts.verifiedPuzzles ?? 433) + 1720} Lichess feladvány • ${data?.counts.personalBlunders ?? 0} saját FSRS baki`
          : `${(data?.counts.verifiedPuzzles ?? 433) + 1720} Lichess puzzles • ${data?.counts.personalBlunders ?? 0} personal FSRS blunders`,
      href: "/tactics",
      cta: t.dashboard.q2Cta,
    },
    {
      num: "03",
      title:
        locale === "hu"
          ? "Nagymesteri Briliánsok (!!)"
          : "GM Brilliancies & Horizon Tactics (!!)",
      meta:
        locale === "hu"
          ? "Carlsen, Nakamura, Firouzja, Dubov valódi áldozatai és horizont-taktikái (Stockfish 19)"
          : "Real sacrifices, quiet killers & horizon tactics from Carlsen, Nakamura, Firouzja & Dubov",
      href: "/tactics?mode=masters",
      cta: locale === "hu" ? "Megoldás →" : "Solve !!",
    },
    {
      num: "04",
      title: t.dashboard.q3Title,
      meta: data?.profile.chesscom_username
        ? `${data.profile.chesscom_username} • ${data.counts.gamesReviewed} ${locale === "hu" ? "elemzett parti" : "reviewed games"}`
        : locale === "hu"
        ? "Stockfish 19 pontosság, grafikus Elo-görbe és nyitás-szivárgások"
        : "Stockfish 19 accuracy, graphical Elo trend & opening leaks",
      href: "/chesscom",
      cta: t.dashboard.q3Cta,
    },
    {
      num: "05",
      title: t.dashboard.q4Title,
      meta:
        locale === "hu"
          ? "600–2400 Elo újrakalibrált Stockfish 19 botok élő edzővel"
          : "600–2400 Elo recalibrated Stockfish 19 bots with live coach",
      href: "/play",
      cta: t.dashboard.q4Cta,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Editorial Masthead Section — Zero gradients, pure typographic hierarchy */}
      <section className="grid grid-cols-1 gap-6 border-b border-[var(--line)] pb-7 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs font-semibold tracking-widest text-[var(--ink-muted)] uppercase">
            {t.dashboard.editionLine}
            {profile?.isAuthenticated ? ` — ${profile.username}` : ""}
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-semibold tracking-tight text-[var(--ink)] [text-wrap:balance] sm:text-5xl">
            {locale === "hu" ? (
              <>
                {currentElo} → <span className="italic text-[var(--brass)]">{targetElo}+</span>{" "}
                {t.dashboard.titleSuffix}
              </>
            ) : (
              <>
                {t.dashboard.titlePrefix} {currentElo} to{" "}
                <span className="italic text-[var(--brass)]">{targetElo}+</span>
              </>
            )}
          </h1>

          {/* Restrained Elo Progress Bar */}
          <div className="mt-5 max-w-md">
            <div className="mb-1.5 flex justify-between font-mono text-xs text-[var(--ink-muted)]">
              <span>
                {t.dashboard.currentRating}: <strong className="text-[var(--ink)]">{currentElo}</strong>
              </span>
              <span>
                {t.dashboard.goalRating}: <strong className="text-[var(--brass)]">{targetElo}+</strong>
              </span>
            </div>
            <div className="h-2 w-full bg-[var(--surface-2)]">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Swiss Hairline Metrics Grid */}
        <div className="grid grid-cols-2 border border-[var(--line)] bg-[var(--surface)] sm:grid-cols-4 lg:col-span-5">
          {[
            { label: t.dashboard.tacticsRating, value: data?.profile.tactics_rating ?? 650 },
            { label: t.dashboard.dueReviews, value: data?.counts.fsrsDue ?? 0 },
            { label: t.dashboard.streak, value: `${data?.profile.streak_days ?? 1}d` },
            { label: t.dashboard.xp, value: data?.profile.xp ?? 0 },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className={`p-4 ${idx > 0 ? "border-l border-[var(--line)]" : ""}`}
            >
              <div className="font-mono text-[11px] text-[var(--ink-muted)] uppercase">
                {stat.label}
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--ink)]">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Asymmetric Split: Left Ledger / Right Illustrated Masterclasses */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Daily Training Ledger (Clean Hairline Rows) */}
        <section className="lg:col-span-6">
          <div className="mb-3 flex items-baseline justify-between border-b border-[var(--line)] pb-2">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              {t.dashboard.todayTitle}
            </h2>
            <span className="font-mono text-xs text-[var(--ink-faint)]">
              {data?.counts.puzzlesSolved ?? 0} {locale === "hu" ? "megoldva" : "solved"}
            </span>
          </div>

          <div className="divide-y divide-[var(--line)] border-b border-[var(--line)]">
            {ledgerRows.map((row) => (
              <Link
                key={row.num}
                href={row.href}
                className="group flex items-center justify-between gap-4 py-4 transition hover:bg-[var(--surface)] hover:px-3"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs font-bold text-[var(--ink-faint)]">
                    {row.num}
                  </span>
                  <div>
                    <div className="text-base font-bold text-[var(--ink)] group-hover:text-[var(--accent)]">
                      {row.title}
                    </div>
                    <div className="mt-0.5 text-sm text-[var(--ink-muted)]">{row.meta}</div>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold text-[var(--ink)] group-hover:text-[var(--accent)]">
                  {row.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>

          {/* Quick Secondary Links */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <Link
              href="/stats"
              className="panel flex items-center justify-between px-3.5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:bg-[var(--surface-2)]"
            >
              <span>{locale === "hu" ? "Statisztika" : "Analytics"}</span>
              <span className="font-mono text-xs text-[var(--accent)]">SF 19</span>
            </Link>
            <Link
              href="/vision"
              className="panel flex items-center justify-between px-3.5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--line-strong)] hover:bg-[var(--surface-2)]"
            >
              <span>{t.nav.vision}</span>
              <span className="font-mono text-xs text-[var(--ink-muted)]">
                {data?.counts.visionBest ?? 0}
              </span>
            </Link>
            <Link
              href="/analysis"
              className="panel flex items-center justify-between px-3.5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--line-strong)] hover:bg-[var(--surface-2)]"
            >
              <span>{t.nav.analysis}</span>
              <span className="font-mono text-xs text-[var(--ink-muted)]">Multi-PV</span>
            </Link>
          </div>
        </section>

        {/* Right: Current Opening Rotation (White & Black) + Featured Masterclasses */}
        <section className="space-y-6 lg:col-span-6">
          {/* Active Opening Rotation Widget */}
          <div className="panel overflow-hidden">
            <div className="flex items-baseline justify-between border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5">
              <h2 className="font-editorial text-lg font-semibold text-[var(--ink)]">
                {locale === "hu" ? "Aktív Nyitás-Rotációm" : "My Opening Rotation"}
              </h2>
              <Link
                href="/openings"
                className="font-mono text-xs font-bold text-[var(--accent)] hover:underline"
              >
                {locale === "hu" ? "Kezelés →" : "Manage →"}
              </Link>
            </div>
            {rotationItems.length === 0 ? (
              <div className="px-4 py-4 text-xs text-[var(--ink-muted)]">
                {locale === "hu"
                  ? "Még nincs nyitás beállítva. A Mesterkurzusokban jelöld meg, melyik nyitásokat használod Világossal és Feketével!"
                  : "No openings tracked yet. Tag your White & Black openings in Masterclasses as Learning, Active, or Mastered!"}
              </div>
            ) : (
              <div className="grid grid-cols-1 divide-y divide-[var(--line)] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                {(["white", "black"] as const).map((side) => {
                  const list = rotationItems.filter((i) => i.side === side);
                  return (
                    <div key={side} className="p-3">
                      <div className="mb-2 font-mono text-[10px] font-bold text-[var(--ink-muted)] uppercase">
                        {side === "white" ? `♔ ${t.common.white}` : `♚ ${t.common.black}`}
                      </div>
                      {list.length === 0 ? (
                        <p className="font-mono text-[11px] text-[var(--ink-faint)]">—</p>
                      ) : (
                        <div className="space-y-1.5">
                          {list.slice(0, 4).map((item) => {
                            const c = getOpeningCourseBySlug(item.course_slug);
                            if (!c) return null;
                            const m = localizeCourseMeta(c, locale);
                            return (
                              <Link
                                key={item.course_slug}
                                href={`/openings/${item.course_slug}`}
                                className="block rounded-[4px] border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1.5 transition hover:border-[var(--accent)]"
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="truncate text-xs font-bold text-[var(--ink)]">
                                    {m.name}
                                  </span>
                                  <span
                                    className={`shrink-0 rounded-[2px] border px-1 py-0.5 font-mono text-[9px] font-bold uppercase ${rotationBadgeClasses(item.status)}`}
                                  >
                                    {rotationStatusLabel(item.status, locale)}
                                  </span>
                                </div>
                                <div className="mt-1 flex items-center gap-1.5">
                                  <div className="h-1 flex-1 overflow-hidden bg-[var(--surface-2)]">
                                    <div
                                      className="h-full bg-[var(--accent)]"
                                      style={{ width: `${item.progressPct}%` }}
                                    />
                                  </div>
                                  <span className="font-mono text-[10px] text-[var(--ink-faint)]">
                                    {item.completedChapters}/{item.totalChapters}
                                  </span>
                                </div>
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

          <div>
          <div className="mb-3 flex items-baseline justify-between border-b border-[var(--line)] pb-2">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              {t.nav.masterclasses}
            </h2>
            <Link
              href="/openings"
              className="font-mono text-xs font-bold text-[var(--accent)] hover:underline"
            >
              {locale === "hu"
                ? `Összes (${data?.counts.openingCourses ?? 45}) →`
                : `View all (${data?.counts.openingCourses ?? 45}) →`}
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {featuredMasterclasses.map((course) => {
              const meta = localizeCourseMeta(course, locale);
              const previewMoves = course.lines[0]?.moves.slice(0, 8).map((m) => m.san) ?? [];
              return (
                <Link
                  key={course.slug}
                  href={`/openings/${course.slug}`}
                  className="panel group flex gap-3.5 p-3.5 transition hover:border-[var(--accent)]"
                >
                  <div className="w-20 shrink-0">
                    <MiniBoard moves={previewMoves} orientation={course.side} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                        <span>{course.eco}</span>
                        <span>•</span>
                        <span>
                          {course.side === "white" ? t.common.white : t.common.black}
                        </span>
                      </div>
                      <h3 className="font-editorial mt-0.5 text-lg font-semibold leading-snug text-[var(--ink)] group-hover:text-[var(--accent)]">
                        {meta.name}
                      </h3>
                    </div>
                    <div className="mt-2 font-mono text-xs font-semibold text-[var(--brass)]">
                      12-Pillér 100%
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
          </div>
        </section>
      </div>
    </div>
  );
}
