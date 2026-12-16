"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface RatingPoint {
  idx: number;
  date: string;
  elo: number;
  timeClass: string;
  result: "win" | "loss" | "draw";
  opening: string;
}

export interface AccuracyPoint {
  idx: number;
  date: string;
  accuracy: number;
  blunders: number;
  mistakes: number;
  result: "win" | "loss" | "draw";
  opening: string;
}

export interface SparTrendPoint {
  idx: number;
  date: string;
  elo: number;
  blunders: number;
  mistakes: number;
  outcome: "win" | "loss" | "draw";
  opening: string;
  runningScorePct: number;
}

export interface OpeningChartRow {
  label: string;
  scoreRate: number;
  games: number;
  wins: number;
  draws: number;
  losses: number;
}

export interface EloBracketRow {
  bracket: string;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  scoreRate: number;
  blundersPerGame: number;
}

const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "var(--surface)",
  border: "1px solid var(--line-strong)",
  borderRadius: "4px",
  fontSize: "12px",
  fontFamily: "var(--font-mono)",
  color: "var(--ink)",
};

export function ChessComGraphicalAnalytics({
  ratingSeries,
  accuracySeries,
  topOpenings,
  isHu,
}: {
  ratingSeries: RatingPoint[];
  accuracySeries: AccuracyPoint[];
  topOpenings: OpeningChartRow[];
  isHu: boolean;
}) {
  const peakElo = ratingSeries.reduce((m, p) => Math.max(m, p.elo), 0);
  const firstElo = ratingSeries[0]?.elo ?? 0;
  const lastElo = ratingSeries[ratingSeries.length - 1]?.elo ?? 0;
  const deltaElo = ratingSeries.length >= 2 ? lastElo - firstElo : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 1. Chess.com Elo Progression Chart */}
      <div className="panel p-5 lg:col-span-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-widest text-[var(--brass)] uppercase">
              {isHu ? "GRAFIKUS ELO-GÖRBE" : "GRAPHICAL ELO CURVE"}
            </p>
            <h3 className="font-editorial text-lg font-semibold text-[var(--ink)]">
              {isHu ? "Chess.com Elo fejlődés időben" : "Chess.com Rating Trend"}
            </h3>
          </div>
          {ratingSeries.length > 0 && (
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="text-[var(--ink-muted)]">
                {isHu ? "Csúcs:" : "Peak:"}{" "}
                <strong className="text-[var(--brass)]">{peakElo}</strong>
              </span>
              {ratingSeries.length >= 2 && (
                <span
                  className={
                    deltaElo >= 0
                      ? "font-bold text-[var(--accent)]"
                      : "font-bold text-[var(--crimson)]"
                  }
                >
                  {deltaElo >= 0 ? `+${deltaElo}` : deltaElo} Elo
                </span>
              )}
            </div>
          )}
        </div>

        {ratingSeries.length < 2 ? (
          <p className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
            {isHu
              ? "Legalább 2 online parti szükséges az Elo-görbe kirajzolásához."
              : "Sync at least 2 online games to display the Elo curve."}
          </p>
        ) : (
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ratingSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="eloFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f9d69" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#4f9d69" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(160,150,130,0.16)" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "var(--ink-muted)", fontSize: 10 }}
                  minTickGap={22}
                />
                <YAxis
                  domain={["dataMin - 25", "dataMax + 25"]}
                  tick={{ fill: "var(--ink-muted)", fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(value) => [`${value} Elo`, isHu ? "Értékszám" : "Rating"]}
                  labelFormatter={(_, payload) => {
                    const p = payload?.[0]?.payload as RatingPoint | undefined;
                    if (!p) return "";
                    return `${p.date} • ${p.timeClass.toUpperCase()} • ${p.opening || "-"}`;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="elo"
                  stroke="#4f9d69"
                  strokeWidth={2}
                  fill="url(#eloFill)"
                  dot={ratingSeries.length <= 35 ? { r: 2.5, fill: "#4f9d69" } : false}
                  activeDot={{ r: 4.5, fill: "#c89b3c" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 2. Stockfish 19 Accuracy % & Blunders Trend */}
      <div className="panel p-5 lg:col-span-5">
        <div className="mb-3 border-b border-[var(--line)] pb-2.5">
          <p className="font-mono text-[10px] font-bold tracking-widest text-[var(--brass)] uppercase">
            STOCKFISH 19 REVIEW
          </p>
          <h3 className="font-editorial text-lg font-semibold text-[var(--ink)]">
            {isHu ? "Pontosság (%) & Bakik / parti" : "Accuracy (%) & Blunders / Game"}
          </h3>
        </div>

        {accuracySeries.length === 0 ? (
          <p className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
            {isHu
              ? "Elemezz legalább 1 Chess.com partit Stockfish 19-cel a pontossági grafikonhoz."
              : "Review at least 1 Chess.com game with Stockfish 19 to plot accuracy & blunders."}
          </p>
        ) : (
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={accuracySeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(160,150,130,0.16)" />
                <XAxis dataKey="date" tick={{ fill: "var(--ink-muted)", fontSize: 10 }} minTickGap={16} />
                <YAxis
                  yAxisId="acc"
                  domain={[0, 100]}
                  tick={{ fill: "var(--ink-muted)", fontSize: 10 }}
                />
                <YAxis
                  yAxisId="err"
                  orientation="right"
                  allowDecimals={false}
                  tick={{ fill: "var(--ink-muted)", fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  labelFormatter={(_, payload) => {
                    const p = payload?.[0]?.payload as AccuracyPoint | undefined;
                    return p ? `${p.date} • ${p.opening || "-"}` : "";
                  }}
                />
                <ReferenceLine yAxisId="acc" y={75} stroke="rgba(200,155,60,0.4)" strokeDasharray="3 3" />
                <Bar
                  yAxisId="err"
                  dataKey="blunders"
                  name={isHu ? "Bakik" : "Blunders"}
                  fill="#c85a53"
                  opacity={0.75}
                  barSize={14}
                  radius={[2, 2, 0, 0]}
                />
                <Line
                  yAxisId="acc"
                  type="monotone"
                  dataKey="accuracy"
                  name={isHu ? "Pontosság %" : "Accuracy %"}
                  stroke="#c89b3c"
                  strokeWidth={2.2}
                  dot={{ r: 3, fill: "#c89b3c" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 3. Top Openings Score Rate Bar Chart */}
      {topOpenings.length > 0 && (
        <div className="panel p-5 lg:col-span-12">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
            <h3 className="font-editorial text-lg font-semibold text-[var(--ink)]">
              {isHu
                ? "Leggyakoribb megnyitásaid eredményessége (%)"
                : "Top Openings Score Rate (%)"}
            </h3>
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
              {isHu ? "50% felett nyereséges • 45% alatt nyitás-szivárgás (leak)" : ">50% profitable • <45% opening leak"}
            </span>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topOpenings.slice(0, 10)}
                margin={{ top: 8, right: 16, left: -12, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(160,150,130,0.16)" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--ink-muted)", fontSize: 10 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis domain={[0, 100]} tick={{ fill: "var(--ink-muted)", fontSize: 10 }} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(value, _name, item) => {
                    const row = item?.payload as OpeningChartRow | undefined;
                    return [
                      `${value}% (${row?.wins ?? 0}W/${row?.draws ?? 0}D/${row?.losses ?? 0}L)`,
                      isHu ? "Eredményesség" : "Score",
                    ];
                  }}
                />
                <ReferenceLine y={50} stroke="rgba(200,155,60,0.55)" strokeDasharray="3 3" />
                <Bar
                  dataKey="scoreRate"
                  fill="#4f9d69"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

export function SparringGraphicalAnalytics({
  trendSeries,
  byEloBracket,
  isHu,
}: {
  trendSeries: SparTrendPoint[];
  byEloBracket: EloBracketRow[];
  isHu: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Sparring Elo & Blunders Trend */}
      <div className="panel p-5 lg:col-span-7">
        <div className="mb-3 border-b border-[var(--line)] pb-2.5">
          <p className="font-mono text-[10px] font-bold tracking-widest text-[var(--brass)] uppercase">
            {isHu ? "GRAFIKUS SPARRING TREND" : "GRAPHICAL SPARRING TREND"}
          </p>
          <h3 className="font-editorial text-lg font-semibold text-[var(--ink)]">
            {isHu ? "Stockfish Elo szint & Bakik alakulása" : "Stockfish Elo Level & Blunders Over Time"}
          </h3>
        </div>
        {trendSeries.length < 2 ? (
          <p className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
            {isHu
              ? "Legalább 2 lejátszott sparring parti kell a trendgrafikonhoz."
              : "Finish at least 2 sparring games to plot your trend."}
          </p>
        ) : (
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trendSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(160,150,130,0.16)" />
                <XAxis dataKey="date" tick={{ fill: "var(--ink-muted)", fontSize: 10 }} />
                <YAxis
                  yAxisId="elo"
                  domain={[500, "dataMax + 150"]}
                  tick={{ fill: "var(--ink-muted)", fontSize: 10 }}
                />
                <YAxis
                  yAxisId="err"
                  orientation="right"
                  allowDecimals={false}
                  tick={{ fill: "var(--ink-muted)", fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  labelFormatter={(_, payload) => {
                    const p = payload?.[0]?.payload as SparTrendPoint | undefined;
                    return p ? `${p.date} • ${p.opening} (${p.outcome.toUpperCase()})` : "";
                  }}
                />
                <Bar
                  yAxisId="err"
                  dataKey="blunders"
                  name={isHu ? "Bakik" : "Blunders"}
                  fill="#c85a53"
                  opacity={0.75}
                  barSize={14}
                  radius={[2, 2, 0, 0]}
                />
                <Line
                  yAxisId="elo"
                  type="monotone"
                  dataKey="elo"
                  name="Stockfish Elo"
                  stroke="#4f9d69"
                  strokeWidth={2.2}
                  dot={{ r: 3, fill: "#4f9d69" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Score Rate by Elo Bracket Chart */}
      <div className="panel p-5 lg:col-span-5">
        <div className="mb-3 border-b border-[var(--line)] pb-2.5">
          <p className="font-mono text-[10px] font-bold tracking-widest text-[var(--brass)] uppercase">
            {isHu ? "ELO-SÁV BONTÁS" : "ELO BRACKET SPLIT"}
          </p>
          <h3 className="font-editorial text-lg font-semibold text-[var(--ink)]">
            {isHu ? "Eredményesség (%) Elo-sávonként" : "Score Rate (%) by Elo Bracket"}
          </h3>
        </div>
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byEloBracket} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(160,150,130,0.16)" />
              <XAxis dataKey="bracket" tick={{ fill: "var(--ink-muted)", fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fill: "var(--ink-muted)", fontSize: 10 }} />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={(value, _name, item) => {
                  const row = item?.payload as EloBracketRow | undefined;
                  return [
                    `${value}% (${row?.wins ?? 0}W/${row?.draws ?? 0}D/${row?.losses ?? 0}L)`,
                    isHu ? "Eredményesség" : "Score",
                  ];
                }}
              />
              <ReferenceLine y={50} stroke="rgba(200,155,60,0.5)" strokeDasharray="3 3" />
              <Bar dataKey="scoreRate" fill="#c89b3c" radius={[3, 3, 0, 0]} maxBarSize={42} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
