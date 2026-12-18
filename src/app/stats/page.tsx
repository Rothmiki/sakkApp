"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, BarChart3, Cpu, RefreshCw, Shield, Swords, Trophy } from "lucide-react";
import { useAppContext } from "@/components/layout/AppShell";
import { markAutoSyncedChessCom, shouldAutoSyncChessCom } from "@/lib/chesscom-autosync";
import {
  rotationBadgeClasses,
  rotationStatusLabel,
  type RotationStatus,
} from "@/components/openings/RotationStatusControl";
import {
  ChessComGraphicalAnalytics,
  SparringGraphicalAnalytics,
  type AccuracyPoint,
  type RatingPoint,
  type SparTrendPoint,
} from "@/components/stats/StatsCharts";
import type { ColorSide } from "@/types/chess";

interface SparSummary {
  total: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
  scoreRate: number;
  avgElo: number;
  bestWinElo: number;
  avgPlies: number;
  totalGood: number;
  totalInaccuracies: number;
  totalMistakes: number;
  totalBlunders: number;
  blundersPerGame: number;
  mistakesPerGame: number;
}

interface SparOpeningRow {
  key: string;
  courseSlug: string | null;
  openingName: string;
  side: ColorSide;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
  scoreRate: number;
  avgElo: number;
  bestWinElo: number;
  blundersPerGame: number;
  mistakesPerGame: number;
  rotationStatus: RotationStatus | null;
}

interface RecentSparRow {
  id: string;
  source: "opening-spar" | "endgame-spar" | "bot-play";
  course_slug: string;
  opening_name: string;
  variation_name: string;
  user_side: ColorSide;
  stockfish_elo: number;
  outcome: "win" | "loss" | "draw";
  reason: string;
  plies: number;
  blunders: number;
  mistakes: number;
  played_at: string;
}

interface ChessComSummary {
  total: number;
  reviewed: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
  scoreRate: number;
  avgAccuracy: number | null;
  bestAccuracy: number | null;
  blunders: number;
  mistakes: number;
  inaccuracies: number;
  brilliant: number;
}

interface ChessComOpeningRow {
  key: string;
  opening: string;
  eco: string;
  side: ColorSide;
  games: number;
  reviewed: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
  scoreRate: number;
  avgAccuracy: number | null;
  blunders: number;
  mistakes: number;
  courseSlug: string | null;
  rotationStatus: RotationStatus | null;
}

interface StockfishStatsPayload {
  chesscomUsername: string;
  sparring: {
    overall: SparSummary;
    bySide: { white: SparSummary; black: SparSummary };
    byMode: { middlegame: SparSummary; endgame: SparSummary; botPlay: SparSummary };
    byEloBracket: Array<{
      bracket: string;
      games: number;
      wins: number;
      draws: number;
      losses: number;
      scoreRate: number;
      blundersPerGame: number;
    }>;
    byOpening: SparOpeningRow[];
    recentMatches: RecentSparRow[];
    trendSeries?: SparTrendPoint[];
  };
  chesscomReview: {
    activeTimeClass: string;
    timeClassCounts: {
      live: number;
      rapid: number;
      blitz: number;
      bullet: number;
      daily: number;
      all: number;
    };
    overall: ChessComSummary;
    bySide: { white: ChessComSummary; black: ChessComSummary };
    byOpening: ChessComOpeningRow[];
    ratingSeries?: RatingPoint[];
    accuracySeries?: AccuracyPoint[];
  };
}

function WdlBar({ wins, draws, losses }: { wins: number; draws: number; losses: number }) {
  const total = wins + draws + losses;
  if (total === 0) {
    return <div className="h-2 w-full rounded-[2px] bg-[var(--surface-2)]" />;
  }
  const wPct = (wins / total) * 100;
  const dPct = (draws / total) * 100;
  const lPct = (losses / total) * 100;
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-[2px] bg-[var(--surface-2)]">
      {wPct > 0 && <div className="bg-[var(--accent)]" style={{ width: `${wPct}%` }} />}
      {dPct > 0 && <div className="bg-[var(--ink-faint)]" style={{ width: `${dPct}%` }} />}
      {lPct > 0 && <div className="bg-[var(--crimson)]" style={{ width: `${lPct}%` }} />}
    </div>
  );
}

export default function StockfishStatsPage() {
  const { profile, locale, t } = useAppContext();
  const isHu = locale === "hu";

  const [data, setData] = useState<StockfishStatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoSyncing, setAutoSyncing] = useState(false);
  const [autoSyncNote, setAutoSyncNote] = useState("");
  const [section, setSection] = useState<"sparring" | "chesscom">("sparring");
  const [sideFilter, setSideFilter] = useState<"all" | ColorSide>("all");
  const [ccTimeClass, setCcTimeClass] = useState<string>("live");

  const loadStats = (tc: string, initial = false) => {
    fetch(`/api/stats/stockfish?timeClass=${encodeURIComponent(tc)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          const payload = d as StockfishStatsPayload;
          setData(payload);
          if (
            initial &&
            payload.sparring.overall.total === 0 &&
            (payload.chesscomReview.timeClassCounts?.all ?? payload.chesscomReview.overall.total) > 0
          ) {
            setSection("chesscom");
          }
        }
      })
      .finally(() => {
        if (initial) setLoading(false);
      });
  };

  useEffect(() => {
    loadStats("live", true);
  }, []);

  // Automatically background-sync linked Chess.com games when opening Stats / Analytics
  useEffect(() => {
    const handle = profile?.chesscom_username?.trim() || "";
    if (!handle || !shouldAutoSyncChessCom(handle)) return;
    let cancelled = false;
    markAutoSyncedChessCom(handle);
    setAutoSyncing(true);
    fetch("/api/chesscom/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: handle, maxGames: 250, timeClass: "live" }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (cancelled || !res) return;
        if (res.importedCount > 0) {
          setAutoSyncNote(
            isHu
              ? `+${res.importedCount} új Chess.com parti automatikusan szinkronizálva.`
              : `+${res.importedCount} new Chess.com games auto-synced.`
          );
        }
        loadStats(ccTimeClass, false);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setAutoSyncing(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.chesscom_username]);

  if (loading) {
    return <div className="py-20 text-center font-mono text-xs text-[var(--ink-muted)]">{t.common.loading}</div>;
  }

  const sp = data?.sparring;
  const cc = data?.chesscomReview;

  const filteredSparOpenings = (sp?.byOpening ?? []).filter(
    (o) => sideFilter === "all" || o.side === sideFilter
  );
  const filteredCcOpenings = (cc?.byOpening ?? []).filter(
    (o) => sideFilter === "all" || o.side === sideFilter
  );

  return (
    <div className="space-y-6">
      {/* Header + Section Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <p className="font-mono text-xs font-semibold tracking-widest text-[var(--brass)] uppercase">
            {isHu ? "STOCKFISH 19 TELJESÍTMÉNY-ELEMZŐ" : "STOCKFISH 19 PERFORMANCE ANALYTICS"}
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            {isHu ? "Mély Statisztikák & Megnyitás-bontás" : "Deep Analytics & Opening Breakdown"}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">
            {isHu
              ? "Összesített W/D/L mérleg, Világos vs. Fekete teljesítmény, Stockfish Elo-sávok, baki-mutatók és megnyitásokra bontott elemzés."
              : "Overall W/D/L record, White vs. Black splits, Stockfish Elo brackets, blunder rates, and per-opening performance."}
          </p>
          {(autoSyncing || autoSyncNote) && (
            <div className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--accent)]">
              {autoSyncing && <RefreshCw className="h-3 w-3 animate-spin" />}
              <span>
                {autoSyncing
                  ? isHu
                    ? "Chess.com partik automatikus frissítése..."
                    : "Auto-syncing latest Chess.com games..."
                  : autoSyncNote}
              </span>
            </div>
          )}
        </div>

        <div className="flex overflow-hidden rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] text-xs font-bold">
          <button
            type="button"
            onClick={() => setSection("sparring")}
            className={`inline-flex items-center gap-1.5 border-r border-[var(--line)] px-4 py-2.5 transition ${
              section === "sparring"
                ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            <Swords className="h-3.5 w-3.5" />
            {isHu ? "Stockfish Spar & Botok" : "Stockfish Spar & Bots"} ({sp?.overall.total ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setSection("chesscom")}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 transition ${
              section === "chesscom"
                ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            {isHu ? "Chess.com × Stockfish 19" : "Chess.com × Stockfish 19"} ({cc?.overall.total ?? 0})
          </button>
        </div>
      </div>

      {/* ===================== SECTION 1: STOCKFISH SPARRING & BOTS ===================== */}
      {section === "sparring" && sp && (
        <div className="space-y-6">
          {sp.overall.total === 0 ? (
            <div className="panel space-y-4 p-8 text-center">
              <Cpu className="mx-auto h-8 w-8 text-[var(--brass)]" />
              <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
                {isHu
                  ? "Még nincs rögzített Stockfish sparring partid"
                  : "No Stockfish sparring games recorded yet"}
              </h2>
              <p className="mx-auto max-w-md text-sm text-[var(--ink-muted)]">
                {isHu
                  ? "Játssz le egy Középjáték Spar, Végjáték vagy Edző Bot meccset Stockfish ellen — a rendszer automatikusan rögzíti az eredményt, az Elót, a megnyitást és a bakijaidat!"
                  : "Finish any Middlegame Spar, Endgame Drill, or Coach Bot game against Stockfish — results, Elo, opening, and blunder counts are tracked automatically!"}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  href="/openings"
                  className="inline-flex items-center gap-2 rounded-[4px] bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-[var(--accent-ink)]"
                >
                  {isHu ? "Középjáték Spar indítása" : "Start Opening Sparring"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/play"
                  className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-5 py-2.5 text-xs font-bold text-[var(--ink)]"
                >
                  {t.nav.bots}
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* 1. Overall KPI Hairline Strip */}
              <div className="grid grid-cols-2 border border-[var(--line)] bg-[var(--surface)] lg:grid-cols-4">
                <div className="p-4">
                  <div className="font-mono text-[11px] text-[var(--ink-muted)] uppercase">
                    {isHu ? "Összesített mérleg" : "Overall Record"}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[var(--ink)]">
                    <span className="text-[var(--accent)]">{sp.overall.wins}W</span>{" "}
                    <span className="text-[var(--ink-muted)]">{sp.overall.draws}D</span>{" "}
                    <span className="text-[var(--crimson)]">{sp.overall.losses}L</span>
                  </div>
                  <div className="mt-2">
                    <WdlBar
                      wins={sp.overall.wins}
                      draws={sp.overall.draws}
                      losses={sp.overall.losses}
                    />
                  </div>
                </div>

                <div className="border-l border-[var(--line)] p-4">
                  <div className="font-mono text-[11px] text-[var(--ink-muted)] uppercase">
                    {isHu ? "Eredményesség (Score)" : "Score Rate"}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[var(--accent)]">
                    {sp.overall.scoreRate}%
                  </div>
                  <div className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
                    {sp.overall.winRate}% {isHu ? "tiszta győzelem" : "win rate"} • {sp.overall.total}{" "}
                    {isHu ? "parti" : "games"}
                  </div>
                </div>

                <div className="border-t border-[var(--line)] p-4 lg:border-t-0 lg:border-l">
                  <div className="font-mono text-[11px] text-[var(--ink-muted)] uppercase">
                    {isHu ? "Csúcs legyőzött Stockfish" : "Peak Stockfish Defeated"}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 font-mono text-2xl font-bold text-[var(--brass)]">
                    <Trophy className="h-5 w-5" />
                    {sp.overall.bestWinElo > 0 ? `${sp.overall.bestWinElo} Elo` : "—"}
                  </div>
                  <div className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
                    {isHu ? "Átlag ellenfél:" : "Avg opponent:"} {sp.overall.avgElo} Elo
                  </div>
                </div>

                <div className="border-t border-l border-[var(--line)] p-4 lg:border-t-0">
                  <div className="font-mono text-[11px] text-[var(--ink-muted)] uppercase">
                    {isHu ? "Lépésminőség / Baki-átlag" : "Blunders / Game"}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[var(--ink)]">
                    {sp.overall.blundersPerGame}
                    <span className="ml-1.5 text-xs font-normal text-[var(--ink-muted)]">
                      {isHu ? "baki/meccs" : "blunders/g"}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
                    <span className="text-[var(--accent)]">{sp.overall.totalGood} ✓</span> •{" "}
                    <span className="text-[var(--brass)]">
                      {sp.overall.totalInaccuracies + sp.overall.totalMistakes} ?!
                    </span>{" "}
                    • <span className="text-[var(--crimson)]">{sp.overall.totalBlunders} ??</span>
                  </div>
                </div>
              </div>

              {/* 2. White vs. Black Split Cards */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(["white", "black"] as const).map((side) => {
                  const s = sp.bySide[side];
                  return (
                    <div key={side} className="panel p-5">
                      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{side === "white" ? "♔" : "♚"}</span>
                          <h2 className="font-editorial text-xl font-semibold text-[var(--ink)]">
                            {side === "white"
                              ? isHu
                                ? "Világossal (Stockfish ellen)"
                                : "Playing as White"
                              : isHu
                              ? "Feketével (Stockfish ellen)"
                              : "Playing as Black"}
                          </h2>
                        </div>
                        <span className="font-mono text-sm font-bold text-[var(--accent)]">
                          {s.scoreRate}%
                        </span>
                      </div>
                      <div className="mt-3">
                        <WdlBar wins={s.wins} draws={s.draws} losses={s.losses} />
                      </div>
                      <div className="mt-3 grid grid-cols-4 gap-2 font-mono text-xs">
                        <div>
                          <div className="text-[10px] text-[var(--ink-muted)] uppercase">W / D / L</div>
                          <div className="font-bold text-[var(--ink)]">
                            {s.wins}/{s.draws}/{s.losses}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                            {isHu ? "Átl. Elo" : "Avg Elo"}
                          </div>
                          <div className="font-bold text-[var(--ink)]">{s.avgElo || "—"}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                            {isHu ? "Csúcs W" : "Best Win"}
                          </div>
                          <div className="font-bold text-[var(--brass)]">
                            {s.bestWinElo || "—"}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                            {isHu ? "Baki/g" : "Blund/g"}
                          </div>
                          <div className="font-bold text-[var(--crimson)]">
                            {s.blundersPerGame}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 3. Mode Breakdown + Stockfish Elo Brackets */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="panel p-5 lg:col-span-5">
                  <h2 className="font-editorial mb-3 border-b border-[var(--line)] pb-2 text-xl font-semibold text-[var(--ink)]">
                    {isHu ? "Játékmód szerinti bontás" : "Performance by Mode"}
                  </h2>
                  <div className="divide-y divide-[var(--line)]">
                    {[
                      {
                        label: isHu ? "Középjáték Sparring" : "Middlegame Spar",
                        icon: <Swords className="h-3.5 w-3.5 text-[var(--accent)]" />,
                        stat: sp.byMode.middlegame,
                      },
                      {
                        label: isHu ? "Karakterisztikus Végjátékok" : "Endgame Drills",
                        icon: <Shield className="h-3.5 w-3.5 text-[var(--brass)]" />,
                        stat: sp.byMode.endgame,
                      },
                      {
                        label: isHu ? "Szabad Edző Botok" : "Coach Bots",
                        icon: <Cpu className="h-3.5 w-3.5 text-[var(--ink-muted)]" />,
                        stat: sp.byMode.botPlay,
                      },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1.5 py-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-2 font-bold text-[var(--ink)]">
                            {row.icon}
                            {row.label}
                          </span>
                          <span className="font-mono text-[var(--ink-muted)]">
                            {row.stat.wins}W / {row.stat.draws}D / {row.stat.losses}L ({row.stat.scoreRate}%)
                          </span>
                        </div>
                        <WdlBar
                          wins={row.stat.wins}
                          draws={row.stat.draws}
                          losses={row.stat.losses}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="panel p-5 lg:col-span-7">
                  <h2 className="font-editorial mb-3 border-b border-[var(--line)] pb-2 text-xl font-semibold text-[var(--ink)]">
                    {isHu ? "Teljesítmény Stockfish Elo-sávonként" : "Performance by Stockfish Elo Bracket"}
                  </h2>
                  <div className="divide-y divide-[var(--line)]">
                    {sp.byEloBracket.map((b) => (
                      <div
                        key={b.bracket}
                        className="grid grid-cols-12 items-center gap-3 py-3 font-mono text-xs"
                      >
                        <span className="col-span-3 font-bold text-[var(--brass)]">
                          SF {b.bracket}
                        </span>
                        <div className="col-span-5">
                          <WdlBar wins={b.wins} draws={b.draws} losses={b.losses} />
                        </div>
                        <span className="col-span-2 text-right text-[var(--ink)]">
                          {b.wins}/{b.draws}/{b.losses}
                        </span>
                        <span className="col-span-2 text-right font-bold text-[var(--accent)]">
                          {b.games > 0 ? `${b.scoreRate}%` : "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Graphical Sparring Analytics */}
              <SparringGraphicalAnalytics
                trendSeries={sp.trendSeries ?? []}
                byEloBracket={sp.byEloBracket}
                isHu={isHu}
              />

              {/* 4. Per-Opening Deep Table */}
              <div className="panel overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-3">
                  <h2 className="font-editorial text-xl font-semibold text-[var(--ink)]">
                    {isHu ? "Megnyitások szerinti bontás (Stockfish)" : "Opening Breakdown (Stockfish)"}
                  </h2>
                  <div className="flex overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--bg)] font-mono text-xs font-bold">
                    {(["all", "white", "black"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSideFilter(s)}
                        className={`px-2.5 py-1 ${
                          sideFilter === s
                            ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                            : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {s === "all" ? t.common.all : s === "white" ? t.common.white : t.common.black}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[var(--line)] bg-[var(--bg)] font-mono text-[10px] text-[var(--ink-muted)] uppercase">
                      <tr>
                        <th className="px-4 py-2.5">{isHu ? "Megnyitás" : "Opening"}</th>
                        <th className="px-3 py-2.5">{isHu ? "Partik" : "Games"}</th>
                        <th className="px-3 py-2.5">W / D / L</th>
                        <th className="px-3 py-2.5">{isHu ? "Eredmény %" : "Score %"}</th>
                        <th className="px-3 py-2.5">{isHu ? "Csúcs SF" : "Best SF"}</th>
                        <th className="px-3 py-2.5">{isHu ? "Baki/g" : "Blund/g"}</th>
                        <th className="px-4 py-2.5 text-right">{isHu ? "Művelet" : "Action"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {filteredSparOpenings.map((row) => (
                        <tr key={row.key} className="hover:bg-[var(--surface-2)]/60">
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span>{row.side === "white" ? "♔" : "♚"}</span>
                              <span className="font-bold text-[var(--ink)]">{row.openingName}</span>
                              {row.rotationStatus && (
                                <span
                                  className={`rounded-[2px] border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${rotationBadgeClasses(row.rotationStatus)}`}
                                >
                                  {rotationStatusLabel(row.rotationStatus, locale)}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-3 font-mono font-bold text-[var(--ink)]">
                            {row.games}
                          </td>
                          <td className="w-36 px-3 py-3 font-mono">
                            <div className="mb-1 text-[11px] text-[var(--ink-muted)]">
                              {row.wins}W / {row.draws}D / {row.losses}L
                            </div>
                            <WdlBar wins={row.wins} draws={row.draws} losses={row.losses} />
                          </td>
                          <td
                            className={`px-3 py-3 font-mono font-bold ${
                              row.scoreRate >= 55
                                ? "text-[var(--accent)]"
                                : row.scoreRate < 40
                                ? "text-[var(--crimson)]"
                                : "text-[var(--ink)]"
                            }`}
                          >
                            {row.scoreRate}%
                          </td>
                          <td className="px-3 py-3 font-mono text-[var(--brass)]">
                            {row.bestWinElo ? `${row.bestWinElo}` : `(${row.avgElo})`}
                          </td>
                          <td className="px-3 py-3 font-mono text-[var(--ink-muted)]">
                            {row.blundersPerGame}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {row.courseSlug ? (
                              <Link
                                href={`/openings/${row.courseSlug}`}
                                className="font-mono font-bold text-[var(--accent)] hover:underline"
                              >
                                {isHu ? "Gyakorlás →" : "Train →"}
                              </Link>
                            ) : (
                              <span className="text-[var(--ink-faint)]">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 5. Recent Stockfish Matches Log */}
              <div className="panel p-5">
                <h2 className="font-editorial mb-3 border-b border-[var(--line)] pb-2 text-xl font-semibold text-[var(--ink)]">
                  {isHu ? "Legutóbbi Stockfish meccseid" : "Recent Stockfish Matches"}
                </h2>
                <div className="divide-y divide-[var(--line)]">
                  {sp.recentMatches.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`w-14 text-center font-mono text-[11px] font-bold uppercase ${
                            m.outcome === "win"
                              ? "text-[var(--accent)]"
                              : m.outcome === "draw"
                              ? "text-[var(--brass)]"
                              : "text-[var(--crimson)]"
                          }`}
                        >
                          {m.outcome === "win"
                            ? isHu
                              ? "NYERÉS"
                              : "WIN"
                            : m.outcome === "draw"
                            ? isHu
                              ? "DÖNT."
                              : "DRAW"
                            : isHu
                            ? "VERESÉG"
                            : "LOSS"}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-bold text-[var(--ink)]">
                            {m.user_side === "white" ? "♔" : "♚"} {m.opening_name}
                            {m.variation_name && m.variation_name !== m.opening_name
                              ? ` — ${m.variation_name}`
                              : ""}
                          </div>
                          <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                            Stockfish {m.stockfish_elo} Elo • {Math.ceil(m.plies / 2)}{" "}
                            {isHu ? "lépés" : "moves"} • {m.blunders} ?? / {m.mistakes} ?
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-[var(--ink-faint)]">
                        {new Date(m.played_at).toLocaleDateString(isHu ? "hu-HU" : "en-US")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ===================== SECTION 2: CHESS.COM × STOCKFISH 19 ===================== */}
      {section === "chesscom" && cc && (
        <div className="space-y-6">
          {/* Online Game Mode Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
              <span className="mr-1 font-bold text-[var(--ink-faint)] uppercase">
                {isHu ? "Online játékmód:" : "Online Mode:"}
              </span>
              {(
                [
                  { id: "live", label: isHu ? "Élő online" : "Live", count: cc.timeClassCounts?.live ?? cc.overall.total },
                  { id: "rapid", label: "Rapid", count: cc.timeClassCounts?.rapid ?? 0 },
                  { id: "blitz", label: "Blitz", count: cc.timeClassCounts?.blitz ?? 0 },
                  { id: "bullet", label: "Bullet", count: cc.timeClassCounts?.bullet ?? 0 },
                  { id: "daily", label: "Daily", count: cc.timeClassCounts?.daily ?? 0 },
                ] as const
              ).map((tc) => (
                <button
                  key={tc.id}
                  type="button"
                  onClick={() => {
                    setCcTimeClass(tc.id);
                    loadStats(tc.id, false);
                  }}
                  className={`rounded-[3px] px-2.5 py-1 font-bold uppercase transition ${
                    ccTimeClass === tc.id
                      ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                      : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {tc.label} ({tc.count})
                </button>
              ))}
            </div>
            {data?.chesscomUsername && (
              <Link
                href="/chesscom"
                className="font-mono text-xs font-bold text-[var(--accent)] hover:underline"
              >
                {data.chesscomUsername} • {isHu ? "Szinkron →" : "Sync →"}
              </Link>
            )}
          </div>

          {cc.overall.total === 0 ? (
            <div className="panel space-y-4 p-8 text-center">
              <BarChart3 className="mx-auto h-8 w-8 text-[var(--accent)]" />
              <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
                {isHu
                  ? "Nincs szinkronizált parti ebben az online játékmódban"
                  : "No synced games in this online mode"}
              </h2>
              <p className="mx-auto max-w-md text-sm text-[var(--ink-muted)]">
                {isHu
                  ? "Válassz másik online játékmódot fent, vagy szinkronizálj több partit (100 / 250 / 500) a Chess.com oldalon!"
                  : "Pick another online mode above, or sync more games (100 / 250 / 500) on the Chess.com page!"}
              </p>
              <Link
                href="/chesscom"
                className="inline-flex items-center gap-2 rounded-[4px] bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-[var(--accent-ink)]"
              >
                {t.nav.chesscom}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <>

              {/* Overall KPI Strip */}
              <div className="grid grid-cols-2 border border-[var(--line)] bg-[var(--surface)] lg:grid-cols-4">
                <div className="p-4">
                  <div className="font-mono text-[11px] text-[var(--ink-muted)] uppercase">
                    {isHu ? "Chess.com mérleg" : "Chess.com Record"}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold">
                    <span className="text-[var(--accent)]">{cc.overall.wins}W</span>{" "}
                    <span className="text-[var(--ink-muted)]">{cc.overall.draws}D</span>{" "}
                    <span className="text-[var(--crimson)]">{cc.overall.losses}L</span>
                  </div>
                  <div className="mt-2">
                    <WdlBar
                      wins={cc.overall.wins}
                      draws={cc.overall.draws}
                      losses={cc.overall.losses}
                    />
                  </div>
                </div>

                <div className="border-l border-[var(--line)] p-4">
                  <div className="font-mono text-[11px] text-[var(--ink-muted)] uppercase">
                    {isHu ? "Átl. Stockfish 19 Pontosság" : "Avg SF19 Accuracy"}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[var(--brass)]">
                    {cc.overall.avgAccuracy !== null ? `${cc.overall.avgAccuracy}%` : "—"}
                  </div>
                  <div className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
                    {cc.overall.reviewed}/{cc.overall.total} {isHu ? "elemzett parti" : "reviewed"}
                  </div>
                </div>

                <div className="border-t border-[var(--line)] p-4 lg:border-t-0 lg:border-l">
                  <div className="font-mono text-[11px] text-[var(--ink-muted)] uppercase">
                    {isHu ? "Legjobb pontosság" : "Best Accuracy"}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[var(--accent)]">
                    {cc.overall.bestAccuracy !== null ? `${cc.overall.bestAccuracy}%` : "—"}
                  </div>
                  <div className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
                    {cc.overall.brilliant} {isHu ? "briliáns/remek" : "brilliant/great"}
                  </div>
                </div>

                <div className="border-t border-l border-[var(--line)] p-4 lg:border-t-0">
                  <div className="font-mono text-[11px] text-[var(--ink-muted)] uppercase">
                    {isHu ? "Elemzett hibák" : "Reviewed Errors"}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[var(--crimson)]">
                    {cc.overall.blunders} ??
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 font-mono text-xs text-[var(--ink-muted)]">
                    <span>
                      {cc.overall.mistakes} ? • {cc.overall.inaccuracies} ?!
                    </span>
                    <Link
                      href="/tactics?mode=personal"
                      className="font-bold text-[var(--accent)] hover:underline"
                    >
                      {isHu ? "Bakik gyakorlása →" : "Drill blunders →"}
                    </Link>
                  </div>
                </div>
              </div>

              {/* Graphical Chess.com Analytics (Elo Curve, Accuracy & Blunders, Top Openings) */}
              <ChessComGraphicalAnalytics
                ratingSeries={cc.ratingSeries ?? []}
                accuracySeries={cc.accuracySeries ?? []}
                topOpenings={cc.byOpening.slice(0, 10).map((o) => ({
                  label: `${o.opening.slice(0, 18)}${o.opening.length > 18 ? "…" : ""} (${o.side === "white" ? "W" : "B"})`,
                  scoreRate: o.scoreRate,
                  games: o.games,
                  wins: o.wins,
                  draws: o.draws,
                  losses: o.losses,
                }))}
                isHu={isHu}
              />

              {/* White vs Black Split */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(["white", "black"] as const).map((side) => {
                  const s = cc.bySide[side];
                  return (
                    <div key={side} className="panel p-5">
                      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{side === "white" ? "♔" : "♚"}</span>
                          <h2 className="font-editorial text-xl font-semibold text-[var(--ink)]">
                            {side === "white" ? t.common.white : t.common.black} ({s.total})
                          </h2>
                        </div>
                        <span className="font-mono text-sm font-bold text-[var(--brass)]">
                          {s.avgAccuracy !== null ? `${s.avgAccuracy}% SF19` : `${s.scoreRate}%`}
                        </span>
                      </div>
                      <div className="mt-3">
                        <WdlBar wins={s.wins} draws={s.draws} losses={s.losses} />
                      </div>
                      <div className="mt-3 flex justify-between font-mono text-xs text-[var(--ink-muted)]">
                        <span>
                          {s.wins}W / {s.draws}D / {s.losses}L ({s.scoreRate}%)
                        </span>
                        <span>
                          {s.blunders} ?? • {s.mistakes} ?
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Per-Opening Leak Radar Table */}
              <div className="panel overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-3">
                  <h2 className="font-editorial text-xl font-semibold text-[var(--ink)]">
                    {isHu
                      ? "Megnyitások szerinti Chess.com × Stockfish Radar"
                      : "Opening Leak Radar (Chess.com × Stockfish 19)"}
                  </h2>
                  <div className="flex overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--bg)] font-mono text-xs font-bold">
                    {(["all", "white", "black"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSideFilter(s)}
                        className={`px-2.5 py-1 ${
                          sideFilter === s
                            ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                            : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {s === "all" ? t.common.all : s === "white" ? t.common.white : t.common.black}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[var(--line)] bg-[var(--bg)] font-mono text-[10px] text-[var(--ink-muted)] uppercase">
                      <tr>
                        <th className="px-4 py-2.5">{isHu ? "Megnyitás" : "Opening"}</th>
                        <th className="px-3 py-2.5">{isHu ? "Partik" : "Games"}</th>
                        <th className="px-3 py-2.5">W / D / L</th>
                        <th className="px-3 py-2.5">{isHu ? "Eredmény %" : "Score %"}</th>
                        <th className="px-3 py-2.5">{isHu ? "SF19 Pont." : "SF19 Acc."}</th>
                        <th className="px-3 py-2.5">?? / ?</th>
                        <th className="px-4 py-2.5 text-right">{isHu ? "Kurzus" : "Course"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {filteredCcOpenings.map((row) => {
                        const isLeak = row.games >= 2 && row.scoreRate < 45;
                        return (
                          <tr key={row.key} className="hover:bg-[var(--surface-2)]/60">
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span>{row.side === "white" ? "♔" : "♚"}</span>
                                <span className="font-bold text-[var(--ink)]">{row.opening}</span>
                                {row.eco && (
                                  <span className="font-mono text-[10px] text-[var(--ink-faint)]">
                                    {row.eco}
                                  </span>
                                )}
                                {isLeak && (
                                  <span className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--crimson)]/60 bg-[var(--crimson-soft)] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[var(--crimson)] uppercase">
                                    <AlertTriangle className="h-2.5 w-2.5" />
                                    {isHu ? "Javítandó" : "Leak"}
                                  </span>
                                )}
                                {row.rotationStatus && (
                                  <span
                                    className={`rounded-[2px] border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${rotationBadgeClasses(row.rotationStatus)}`}
                                  >
                                    {rotationStatusLabel(row.rotationStatus, locale)}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-3 font-mono font-bold text-[var(--ink)]">
                              {row.games}
                            </td>
                            <td className="w-36 px-3 py-3 font-mono">
                              <div className="mb-1 text-[11px] text-[var(--ink-muted)]">
                                {row.wins}W / {row.draws}D / {row.losses}L
                              </div>
                              <WdlBar wins={row.wins} draws={row.draws} losses={row.losses} />
                            </td>
                            <td
                              className={`px-3 py-3 font-mono font-bold ${
                                row.scoreRate >= 55
                                  ? "text-[var(--accent)]"
                                  : isLeak
                                  ? "text-[var(--crimson)]"
                                  : "text-[var(--ink)]"
                              }`}
                            >
                              {row.scoreRate}%
                            </td>
                            <td className="px-3 py-3 font-mono font-bold text-[var(--brass)]">
                              {row.avgAccuracy !== null ? `${row.avgAccuracy}%` : "—"}
                            </td>
                            <td className="px-3 py-3 font-mono text-[var(--ink-muted)]">
                              {row.blunders} / {row.mistakes}
                            </td>
                            <td className="px-4 py-3 text-right">
                              {row.courseSlug ? (
                                <Link
                                  href={`/openings/${row.courseSlug}`}
                                  className="font-mono font-bold text-[var(--accent)] hover:underline"
                                >
                                  {isHu ? "Mesterkurzus →" : "Study →"}
                                </Link>
                              ) : (
                                <span className="text-[var(--ink-faint)]">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
