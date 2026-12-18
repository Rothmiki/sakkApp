"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import {
  Area,
  AreaChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import type { BoardArrow, ColorSide, GameReviewResult, MoveClassification } from "@/types/chess";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { EvalBar } from "@/components/chess/EvalBar";
import { CoachBubble, type CoachMood } from "@/components/chess/CoachBubble";
import { SequencePlayer } from "@/components/chess/SequencePlayer";
import { useAppContext } from "@/components/layout/AppShell";
import { getStockfish } from "@/lib/stockfish/engine";
import { markAutoSyncedChessCom, shouldAutoSyncChessCom } from "@/lib/chesscom-autosync";
import { formatFigurine, type SequenceStep } from "@/lib/notation";

interface StoredGame {
  game_url: string;
  username: string;
  pgn: string;
  white_user: string;
  black_user: string;
  white_elo: number;
  black_elo: number;
  user_color: ColorSide;
  result: "win" | "loss" | "draw";
  time_class: string;
  eco_code: string;
  opening_name: string;
  end_time: number;
  review_json: string | null;
  white_accuracy: number | null;
  black_accuracy: number | null;
}

interface OpeningStat {
  opening: string;
  family?: string;
  side?: ColorSide;
  eco: string;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  courseSlug: string | null;
}

const CLASS_MOOD: Record<MoveClassification, { color: string; mood: CoachMood }> = {
  book: { color: "text-[var(--brass)]", mood: "coach" },
  brilliant: { color: "text-[var(--accent)]", mood: "brilliant" },
  great: { color: "text-[var(--accent)]", mood: "success" },
  best: { color: "text-[var(--accent)]", mood: "success" },
  good: { color: "text-[var(--ink)]", mood: "coach" },
  inaccuracy: { color: "text-[var(--brass)]", mood: "warning" },
  mistake: { color: "text-[var(--brass)]", mood: "warning" },
  blunder: { color: "text-[var(--crimson)]", mood: "error" },
};

export default function ChessComPage() {
  const { profile, boardTheme, locale, t, refreshProfile } = useAppContext();

  const [username, setUsername] = useState("");
  const [activeFilterUser, setActiveFilterUser] = useState<string>("");
  const [maxGames, setMaxGames] = useState<number>(250);
  const [timeFilter, setTimeFilter] = useState<string>("live");
  const [timeClassCounts, setTimeClassCounts] = useState<{
    live: number;
    rapid: number;
    blitz: number;
    bullet: number;
    daily: number;
    all: number;
  }>({ live: 0, rapid: 0, blitz: 0, bullet: 0, daily: 0, all: 0 });
  const [resultFilter, setResultFilter] = useState<string>("all");
  const [openingFilter, setOpeningFilter] = useState<string>("");
  const [totalCount, setTotalCount] = useState<number>(0);
  const [filteredCount, setFilteredCount] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const [syncError, setSyncError] = useState("");
  const [ratings, setRatings] = useState<{ rapid: number | null; blitz: number | null; bullet: number | null } | null>(null);
  const autoSyncedHandleRef = React.useRef<string | null>(null);

  const [games, setGames] = useState<StoredGame[]>([]);
  const [openingStats, setOpeningStats] = useState<OpeningStat[]>([]);
  const [view, setView] = useState<"library" | "review">("library");
  const [selectedGame, setSelectedGame] = useState<StoredGame | null>(null);

  const [review, setReview] = useState<GameReviewResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeProgress, setAnalyzeProgress] = useState({ current: 0, total: 0 });
  const [depth, setDepth] = useState(11);
  const [plyIdx, setPlyIdx] = useState(0);
  const [savedBlundersMsg, setSavedBlundersMsg] = useState("");

  const [seqStep, setSeqStep] = useState<SequenceStep | null>(null);
  const [seqIdx, setSeqIdx] = useState(-1);

  const loadGames = async (
    user?: string,
    opts?: {
      offset?: number;
      append?: boolean;
      timeClass?: string;
      result?: string;
      opening?: string;
    }
  ): Promise<StoredGame[]> => {
    const clean = user !== undefined ? user.trim() : activeFilterUser;
    const tc = opts?.timeClass ?? timeFilter;
    const rf = opts?.result ?? resultFilter;
    const op = opts?.opening ?? openingFilter;
    const offset = opts?.offset ?? 0;

    if (user !== undefined) setActiveFilterUser(clean);

    const params = new URLSearchParams();
    if (clean) params.set("username", clean);
    if (tc) params.set("timeClass", tc);
    if (rf && rf !== "all") params.set("result", rf);
    if (op) params.set("opening", op);
    params.set("limit", "50");
    params.set("offset", String(offset));

    const res = await fetch(`/api/chesscom/games?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      const loaded = (data.games || []) as StoredGame[];
      setGames((prev) => (opts?.append ? [...prev, ...loaded] : loaded));
      setTotalCount(Number(data.totalCount ?? loaded.length));
      setFilteredCount(Number(data.filteredCount ?? loaded.length));
      setHasMore(Boolean(data.hasMore));
      if (data.timeClassCounts) setTimeClassCounts(data.timeClassCounts);
      setOpeningStats(data.openingStats || []);
      return loaded;
    }
    return [];
  };

  useEffect(() => {
    const savedHandle = profile?.chesscom_username?.trim() || "";
    if (savedHandle) {
      setUsername(savedHandle);
      loadGames(savedHandle).then((loaded) => {
        const lower = savedHandle.toLowerCase();
        if (
          autoSyncedHandleRef.current !== lower &&
          shouldAutoSyncChessCom(savedHandle, loaded.length === 0)
        ) {
          autoSyncedHandleRef.current = lower;
          markAutoSyncedChessCom(savedHandle);
          void handleSync(savedHandle, { silent: loaded.length > 0 });
        }
      });
    } else {
      void loadGames();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.chesscom_username, profile?.id]);

  useEffect(() => {
    setSeqStep(null);
    setSeqIdx(-1);
  }, [plyIdx, selectedGame?.game_url]);

  const openGameReview = (g: StoredGame) => {
    setSelectedGame(g);
    setPlyIdx(0);
    setSavedBlundersMsg("");
    setSeqStep(null);
    setSeqIdx(-1);
    if (g.review_json) {
      try {
        setReview(JSON.parse(g.review_json) as GameReviewResult);
      } catch {
        setReview(null);
      }
    } else {
      setReview(null);
    }
    setView("review");
  };

  const handleSync = async (targetUser?: string, opts?: { silent?: boolean }) => {
    const userToSync = (targetUser ?? username).trim();
    if (!userToSync) return;
    setUsername(userToSync);
    setSyncing(true);
    setSyncError("");
    if (!opts?.silent) setSyncMessage("");
    try {
      const res = await fetch("/api/chesscom/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: userToSync, maxGames, timeClass: timeFilter }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (!opts?.silent) setSyncError(data.error || "Sync failed.");
      } else {
        markAutoSyncedChessCom(userToSync);
        setRatings({
          rapid: data.profile.rapid,
          blitz: data.profile.blitz,
          bullet: data.profile.bullet,
        });
        setSyncMessage(
          opts?.silent
            ? locale === "hu"
              ? data.importedCount > 0
                ? `Automatikusan frissítve (+${data.importedCount} új online parti — ${data.profile.username}).`
                : `Naprakész (${data.totalStored ?? data.totalFetched} online parti — ${data.profile.username}).`
              : data.importedCount > 0
              ? `Auto-synced (+${data.importedCount} new online games for ${data.profile.username}).`
              : `Up to date (${data.totalStored ?? data.totalFetched} online games for ${data.profile.username}).`
            : locale === "hu"
            ? `${data.totalFetched} parti lekérve (+${data.importedCount} új, összesen ${data.totalStored ?? data.totalFetched} mentve — ${data.profile.username}).`
            : `Fetched ${data.totalFetched} games (+${data.importedCount} new, ${data.totalStored ?? data.totalFetched} stored for ${data.profile.username}).`
        );
        await loadGames(userToSync, { offset: 0, append: false });
        refreshProfile();
      }
    } catch {
      if (!opts?.silent) setSyncError("Network error reaching Chess.com API.");
    } finally {
      setSyncing(false);
    }
  };

  const runGameReview = async () => {
    if (!selectedGame || analyzing) return;
    setAnalyzing(true);
    setSavedBlundersMsg("");
    setAnalyzeProgress({ current: 0, total: 1 });
    try {
      const result = await getStockfish().analyzeGame(selectedGame.pgn, {
        depth,
        onProgress: (current, total) => setAnalyzeProgress({ current, total }),
      });
      setReview(result);
      setPlyIdx(1);

      const res = await fetch("/api/chesscom/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameUrl: selectedGame.game_url,
          review: result,
          userColor: selectedGame.user_color,
          saveBlunders: true,
        }),
      });
      if (res.ok) {
        const saved = await res.json();
        setSavedBlundersMsg(
          locale === "hu"
            ? `Elmentve! ${saved.savedBlunders} saját hiba/baki átkerült a Taktika → Saját bakijaim sorba.`
            : `Saved! Exported ${saved.savedBlunders} personal mistake/blunder puzzle(s) to Tactics.`
        );
        await loadGames(selectedGame.username);
        refreshProfile();
      }
    } catch (err) {
      setSyncError(`Analysis error: ${String(err)}`);
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    if (view !== "review" || !selectedGame) return;
    const onKey = (e: KeyboardEvent) => {
      const total = review ? review.moves.length : 0;
      if (e.key === "ArrowRight" && total > 0) setPlyIdx((p) => Math.min(total, p + 1));
      else if (e.key === "ArrowLeft") setPlyIdx((p) => Math.max(0, p - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, selectedGame, review]);

  const rawMoves = useMemo(() => {
    if (!selectedGame) return [];
    try {
      const c = new Chess();
      c.loadPgn(selectedGame.pgn);
      const hist = c.history({ verbose: true });
      const replay = new Chess();
      return hist.map((h) => {
        replay.move(h);
        return {
          san: h.san,
          color: h.color === "w" ? ("white" as ColorSide) : ("black" as ColorSide),
          from: h.from,
          to: h.to,
          fen: replay.fen(),
        };
      });
    } catch {
      return [];
    }
  }, [selectedGame]);

  const currentEvalMove = review && plyIdx > 0 ? review.moves[plyIdx - 1] : null;
  const boardFen = seqStep
    ? seqStep.fenAfter
    : currentEvalMove
    ? currentEvalMove.fenAfter
    : plyIdx > 0 && rawMoves[plyIdx - 1]
    ? rawMoves[plyIdx - 1].fen
    : new Chess().fen();

  const lastMove: [string, string] | null = seqStep
    ? [seqStep.from, seqStep.to]
    : currentEvalMove
    ? [currentEvalMove.uci.slice(0, 2), currentEvalMove.uci.slice(2, 4)]
    : plyIdx > 0 && rawMoves[plyIdx - 1]
    ? [rawMoves[plyIdx - 1].from, rawMoves[plyIdx - 1].to]
    : null;

  const bestArrows: BoardArrow[] = useMemo(() => {
    if (seqStep || !currentEvalMove) return [];
    if (
      currentEvalMove.classification === "inaccuracy" ||
      currentEvalMove.classification === "mistake" ||
      currentEvalMove.classification === "blunder"
    ) {
      const b = currentEvalMove.bestMoveUci;
      if (b && b.length >= 4) return [{ orig: b.slice(0, 2), dest: b.slice(2, 4), brush: "green" }];
    }
    return [];
  }, [currentEvalMove, seqStep]);

  const chartData = useMemo(() => {
    if (!review) return [];
    return review.moves.map((m) => ({
      ply: m.ply,
      label: `${m.moveNumber}${m.color === "white" ? "." : "..."} ${formatFigurine(m.san, m.color)}`,
      cp: Math.max(-8, Math.min(8, Number((m.evalAfterCp / 100).toFixed(2)))),
    }));
  }, [review]);

  // =================== FULL-FOCUS REVIEW WORKBENCH ===================
  if (view === "review" && selectedGame) {
    const pvLine =
      currentEvalMove?.bestLineUci && currentEvalMove.bestLineUci.length > 0
        ? currentEvalMove.bestLineUci
        : currentEvalMove?.bestMoveUci
        ? [currentEvalMove.bestMoveUci]
        : [];

    const movePairs: Array<{ num: number; w?: (typeof review extends null ? never : NonNullable<typeof review>["moves"][number]); b?: (typeof review extends null ? never : NonNullable<typeof review>["moves"][number]) }> = [];
    if (review) {
      for (let i = 0; i < review.moves.length; i += 2) {
        movePairs.push({ num: i / 2 + 1, w: review.moves[i], b: review.moves[i + 1] });
      }
    }

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setView("library")}
              className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2 font-editorial text-xl font-semibold text-[var(--ink)]">
                <span>
                  {selectedGame.white_user} ({selectedGame.white_elo}) — {selectedGame.black_user} (
                  {selectedGame.black_elo})
                </span>
                <a
                  href={selectedGame.game_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--ink-muted)] hover:text-[var(--accent)]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="font-mono text-xs text-[var(--ink-muted)]">
                {selectedGame.eco_code} • {selectedGame.opening_name}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={depth}
              onChange={(e) => setDepth(Number(e.target.value))}
              className="rounded-[4px] border border-[var(--line)] bg-[var(--surface)] px-3 py-2 font-mono text-xs font-bold text-[var(--ink)]"
            >
              <option value={10}>{t.chesscom.fast}</option>
              <option value={12}>{t.chesscom.balanced}</option>
              <option value={15}>{t.chesscom.deep}</option>
            </select>
            <button
              type="button"
              disabled={analyzing}
              onClick={runGameReview}
              className="inline-flex items-center gap-2 rounded-[4px] bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)] disabled:opacity-50"
            >
              <Cpu className="h-4 w-4" />
              {analyzing
                ? `${t.chesscom.analyzing} ${analyzeProgress.current}/${analyzeProgress.total}`
                : review
                ? t.chesscom.reAnalyze
                : t.chesscom.runReview}
            </button>
          </div>
        </div>

        {savedBlundersMsg && (
          <div className="panel flex flex-wrap items-center justify-between gap-3 border-[var(--accent)] px-4 py-2.5 text-sm">
            <span>{savedBlundersMsg}</span>
            <Link
              href="/tactics?mode=personal"
              className="font-mono text-xs font-bold text-[var(--accent)] underline"
            >
              {t.chesscom.drillBlunders} →
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="mx-auto w-full max-w-[780px] lg:col-span-6">
            <div className="flex gap-2">
              <EvalBar
                whiteCp={currentEvalMove?.evalAfterCp ?? 0}
                mateWhite={currentEvalMove?.mateAfter ?? null}
                orientation={selectedGame.user_color}
              />
              <div className="flex-1">
                <InteractiveBoard
                  fen={boardFen}
                  orientation={selectedGame.user_color}
                  interactive={false}
                  lastMove={lastMove}
                  arrows={bestArrows}
                  boardTheme={boardTheme}
                  moveBadge={
                    !seqStep && currentEvalMove
                      ? {
                          square: currentEvalMove.uci.slice(2, 4),
                          classification: currentEvalMove.classification,
                        }
                      : null
                  }
                />
              </div>
            </div>
          </div>

          <div className="panel flex flex-col overflow-hidden lg:col-span-6 lg:h-[780px]">
            {review ? (
              <>
                <div className="grid shrink-0 grid-cols-2 divide-x divide-[var(--line)] border-b border-[var(--line)] bg-[var(--surface-2)] font-mono">
                  <div className="p-3.5">
                    <div className="truncate text-[11px] text-[var(--ink-muted)]">
                      ♔ {selectedGame.white_user}
                    </div>
                    <div className="mt-0.5 text-2xl font-bold text-[var(--ink)]">
                      {review.whiteAccuracy}%
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      ★{review.summary.white.best} ?{review.summary.white.mistake}{" "}
                      <span className="text-[var(--crimson)]">??{review.summary.white.blunder}</span>
                    </div>
                  </div>
                  <div className="p-3.5">
                    <div className="truncate text-[11px] text-[var(--ink-muted)]">
                      ♚ {selectedGame.black_user}
                    </div>
                    <div className="mt-0.5 text-2xl font-bold text-[var(--ink)]">
                      {review.blackAccuracy}%
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      ★{review.summary.black.best} ?{review.summary.black.mistake}{" "}
                      <span className="text-[var(--crimson)]">??{review.summary.black.blunder}</span>
                    </div>
                  </div>
                </div>

                <CoachBubble
                  fixedHeight="compact"
                  mood={currentEvalMove ? CLASS_MOOD[currentEvalMove.classification].mood : "coach"}
                  eyebrow={
                    currentEvalMove
                      ? `${t.classifications[currentEvalMove.classification]} • ${currentEvalMove.phase}`
                      : `${review.openingEco} • ${review.openingName}`
                  }
                  movePill={
                    currentEvalMove
                      ? formatFigurine(currentEvalMove.san, currentEvalMove.color)
                      : undefined
                  }
                  message={
                    currentEvalMove
                      ? currentEvalMove.comment
                      : locale === "hu"
                      ? "Lépkedj a nyilakkal vagy kattints a görbére a játszma elemzéséhez!"
                      : "Step forward with arrows or click the eval chart to inspect each move."
                  }
                />

                <div className="min-h-0 flex-1 overflow-y-auto">
                  {currentEvalMove && pvLine.length > 0 && currentEvalMove.classification !== "book" && (
                    <div className="border-b border-[var(--line)] p-3">
                      <SequencePlayer
                        startFen={currentEvalMove.fenBefore}
                        pvUci={pvLine}
                        label={t.chesscom.bestSequence}
                        isActive={seqStep !== null}
                        activeStepIdx={seqIdx}
                        onPreviewStep={(step, idx) => {
                          setSeqStep(step);
                          setSeqIdx(idx);
                        }}
                      />
                    </div>
                  )}

                  <div className="border-b border-[var(--line)] p-3">
                  <div className="mb-1 font-mono text-[11px] text-[var(--ink-muted)]">
                    {t.chesscom.evalGraph}
                  </div>
                  <div className="h-28 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={chartData}
                        onClick={(e) => {
                          if (e && typeof e.activeTooltipIndex === "number") {
                            setPlyIdx(e.activeTooltipIndex + 1);
                          }
                        }}
                      >
                        <XAxis dataKey="ply" hide />
                        <YAxis domain={[-8, 8]} hide />
                        <ReferenceLine y={0} stroke="#756d62" strokeDasharray="3 3" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#1d1a16",
                            border: "1px solid #494238",
                            borderRadius: 4,
                            fontSize: 12,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="cp"
                          stroke="#6c9946"
                          fill="#6c9946"
                          fillOpacity={0.22}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Two-Column Scoresheet */}
                <div className="max-h-52 overflow-y-auto border-b border-[var(--line)] bg-[var(--bg)] font-mono text-sm">
                  {movePairs.map((pair) => (
                    <div key={pair.num} className="grid grid-cols-12 border-b border-[var(--line)]/40">
                      <span className="col-span-2 bg-[var(--surface-2)] px-2 py-1 text-right text-xs text-[var(--ink-faint)]">
                        {pair.num}.
                      </span>
                      <button
                        type="button"
                        onClick={() => pair.w && setPlyIdx(pair.w.ply)}
                        className={`col-span-5 px-2.5 py-1 text-left font-medium ${
                          plyIdx === pair.w?.ply
                            ? "bg-[var(--accent)] font-bold text-[var(--accent-ink)]"
                            : pair.w
                            ? CLASS_MOOD[pair.w.classification].color
                            : ""
                        }`}
                      >
                        {pair.w ? formatFigurine(pair.w.san, "white") : ""}
                      </button>
                      <button
                        type="button"
                        disabled={!pair.b}
                        onClick={() => pair.b && setPlyIdx(pair.b.ply)}
                        className={`col-span-5 px-2.5 py-1 text-left font-medium ${
                          plyIdx === pair.b?.ply
                            ? "bg-[var(--accent)] font-bold text-[var(--accent-ink)]"
                            : pair.b
                            ? CLASS_MOOD[pair.b.classification].color
                            : ""
                        }`}
                      >
                        {pair.b ? formatFigurine(pair.b.san, "black") : ""}
                      </button>
                    </div>
                  ))}
                </div>
                </div>
              </>
            ) : (
              <CoachBubble
                mood="coach"
                eyebrow="Stockfish 19"
                headline={t.chesscom.runReview}
                message={t.chesscom.subtitle}
                actions={
                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={runGameReview}
                    className="inline-flex items-center gap-2 rounded-[4px] bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)]"
                  >
                    <Cpu className="h-4 w-4" />
                    {t.chesscom.runReview}
                  </button>
                }
              />
            )}

            {/* Docked Playback Footer (NEVER jumps!) */}
            <div className="mt-auto flex shrink-0 items-center justify-between border-t border-[var(--line)] bg-[var(--surface-2)] px-4 py-3">
              <button
                type="button"
                onClick={() => setPlyIdx(0)}
                className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--ink)]"
              >
                {t.common.start}
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlyIdx((p) => Math.max(0, p - 1))}
                  className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] p-1.5 text-[var(--ink)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs font-bold text-[var(--ink)]">
                  {plyIdx} / {review ? review.moves.length : rawMoves.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPlyIdx((p) =>
                      Math.min(review ? review.moves.length : rawMoves.length, p + 1)
                    )
                  }
                  className="rounded-[4px] bg-[var(--accent)] p-1.5 text-[var(--accent-ink)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              {review && (
                <button
                  type="button"
                  onClick={() => {
                    const nextMistake = review.moves.find(
                      (m) =>
                        m.ply > plyIdx &&
                        m.color === selectedGame.user_color &&
                        (m.classification === "mistake" || m.classification === "blunder")
                    );
                    if (nextMistake) setPlyIdx(nextMistake.ply);
                  }}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--crimson)] bg-[var(--crimson-soft)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--crimson)]"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {t.chesscom.nextMistake}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =================== MATCH ARCHIVE LIBRARY ===================
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            {t.chesscom.title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{t.chesscom.subtitle}</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSync();
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={t.chesscom.usernamePlaceholder}
            className="w-48 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
          />
          <select
            value={maxGames}
            onChange={(e) => setMaxGames(Number(e.target.value))}
            title={locale === "hu" ? "Szinkronizálandó partik száma" : "Games to sync"}
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-2 font-mono text-xs font-bold text-[var(--ink)]"
          >
            {[30, 100, 250, 500].map((n) => (
              <option key={n} value={n}>
                {n} {locale === "hu" ? "parti" : "games"}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={syncing || !username.trim()}
            className="inline-flex items-center gap-2 rounded-[4px] bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? t.chesscom.syncing : t.chesscom.syncBtn}
          </button>
          <button
            type="button"
            disabled={syncing}
            onClick={() => handleSync("GothamChess")}
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 font-mono text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            {t.chesscom.demoBtn}
          </button>
        </form>
      </div>

      {syncMessage && <p className="font-mono text-xs font-bold text-[var(--accent)]">{syncMessage}</p>}
      {syncError && <p className="font-mono text-xs font-bold text-[var(--crimson)]">{syncError}</p>}

      {/* Account Auto-Filter & Quick Switch Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2 text-[var(--ink-muted)]">
          {profile?.chesscom_username ? (
            <>
              <span>
                {locale === "hu" ? "Fiókhoz kötött Chess.com:" : "Linked account:"}{" "}
                <strong className="text-[var(--ink)]">{profile.chesscom_username}</strong>
              </span>
              {activeFilterUser &&
                activeFilterUser.toLowerCase() !== profile.chesscom_username.toLowerCase() && (
                  <span className="rounded-[2px] border border-[var(--brass)]/50 bg-[var(--brass-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--brass)]">
                    {locale === "hu"
                      ? `Keresett: ${activeFilterUser}`
                      : `Viewing: ${activeFilterUser}`}
                  </span>
                )}
            </>
          ) : (
            <span>
              {locale === "hu"
                ? "Nincs alapértelmezett Chess.com név mentve a fiókodban."
                : "No default Chess.com handle saved in your account yet."}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {profile?.chesscom_username &&
            activeFilterUser.toLowerCase() !== profile.chesscom_username.toLowerCase() && (
              <button
                type="button"
                onClick={() => {
                  setUsername(profile.chesscom_username);
                  void loadGames(profile.chesscom_username);
                }}
                className="rounded-[3px] border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent)]"
              >
                {locale === "hu"
                  ? `Saját fiókom (${profile.chesscom_username})`
                  : `My Account (${profile.chesscom_username})`}
              </button>
            )}
          {activeFilterUser && (
            <button
              type="button"
              onClick={() => void loadGames("", { offset: 0, append: false })}
              className="rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              {locale === "hu" ? "Összes mentett parti" : "All Saved Games"}
            </button>
          )}
          <Link
            href="/account"
            className="text-[11px] font-bold text-[var(--ink-muted)] underline underline-offset-2 hover:text-[var(--ink)]"
          >
            {locale === "hu" ? "Fiók beállítás →" : "Account settings →"}
          </Link>
        </div>
      </div>

      {ratings && (
        <div className="flex flex-wrap gap-3 font-mono text-xs">
          {[
            { label: "Rapid", val: ratings.rapid },
            { label: "Blitz", val: ratings.blitz },
            { label: "Bullet", val: ratings.bullet },
          ].map(
            (r) =>
              r.val && (
                <div key={r.label} className="panel px-4 py-2">
                  <span className="text-[var(--ink-muted)]">{r.label}: </span>
                  <strong className="text-sm text-[var(--ink)]">{r.val}</strong>
                </div>
              )
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="panel p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
            <h2 className="font-editorial text-xl font-semibold text-[var(--ink)]">
              {t.chesscom.recentMatches} ({filteredCount}
              {filteredCount !== totalCount ? ` / ${totalCount}` : ""})
            </h2>

            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
              {(
                [
                  { id: "live", label: locale === "hu" ? "Élő online" : "Live", count: timeClassCounts.live },
                  { id: "rapid", label: "Rapid", count: timeClassCounts.rapid },
                  { id: "blitz", label: "Blitz", count: timeClassCounts.blitz },
                  { id: "bullet", label: "Bullet", count: timeClassCounts.bullet },
                  { id: "daily", label: "Daily", count: timeClassCounts.daily },
                ] as const
              ).map((tc) => (
                <button
                  key={tc.id}
                  type="button"
                  onClick={() => {
                    setTimeFilter(tc.id);
                    void loadGames(undefined, { timeClass: tc.id, offset: 0, append: false });
                  }}
                  className={`rounded-[3px] px-2 py-1 font-bold uppercase ${
                    timeFilter === tc.id
                      ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                      : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {tc.label} ({tc.count})
                </button>
              ))}
              <span className="mx-0.5 text-[var(--line-strong)]">|</span>
              {(["all", "win", "draw", "loss"] as const).map((rf) => (
                <button
                  key={rf}
                  type="button"
                  onClick={() => {
                    setResultFilter(rf);
                    void loadGames(undefined, { result: rf, offset: 0, append: false });
                  }}
                  className={`rounded-[3px] px-2 py-1 font-bold uppercase ${
                    resultFilter === rf
                      ? "bg-[var(--surface-3)] text-[var(--ink)]"
                      : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {rf === "all" ? "W/D/L" : rf}
                </button>
              ))}
              {openingFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setOpeningFilter("");
                    void loadGames(undefined, { opening: "", offset: 0, append: false });
                  }}
                  className="rounded-[3px] border border-[var(--brass)] bg-[var(--brass-soft)] px-2 py-1 font-bold text-[var(--brass)]"
                >
                  {openingFilter} ✕
                </button>
              )}
            </div>
          </div>
          {games.length === 0 ? (
            <p className="py-12 text-center text-sm text-[var(--ink-muted)]">{t.chesscom.subtitle}</p>
          ) : (
            <>
              <div className="divide-y divide-[var(--line)]">
                {games.map((g) => {
                  const myAcc = g.user_color === "white" ? g.white_accuracy : g.black_accuracy;
                  return (
                    <button
                      key={g.game_url}
                      type="button"
                      onClick={() => openGameReview(g)}
                      className="group flex w-full flex-wrap items-center justify-between gap-3 py-3 text-left transition hover:bg-[var(--surface-2)] hover:px-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-12 text-center font-mono text-[11px] font-bold uppercase ${
                              g.result === "win"
                                ? "text-[var(--accent)]"
                                : g.result === "draw"
                                ? "text-[var(--ink-muted)]"
                                : "text-[var(--crimson)]"
                            }`}
                          >
                            {g.result}
                          </span>
                          <span className="truncate text-sm font-bold text-[var(--ink)]">
                            {g.white_user} ({g.white_elo}) — {g.black_user} ({g.black_elo})
                          </span>
                        </div>
                        <div className="mt-0.5 pl-14 font-mono text-xs text-[var(--ink-muted)]">
                          {g.time_class} • {g.eco_code} • {g.opening_name}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-xs">
                        {myAcc !== null && (
                          <span className="font-bold text-[var(--brass)]">{myAcc}%</span>
                        )}
                        <span className="font-bold text-[var(--accent)] group-hover:underline">
                          {t.chesscom.openReview} →
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {hasMore && (
                <div className="mt-4 border-t border-[var(--line)] pt-3 text-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={async () => {
                      setLoadingMore(true);
                      try {
                        await loadGames(undefined, { offset: games.length, append: true });
                      } finally {
                        setLoadingMore(false);
                      }
                    }}
                    className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-4 py-2 font-mono text-xs font-bold text-[var(--ink)] transition hover:border-[var(--accent)] disabled:opacity-50"
                  >
                    {loadingMore
                      ? t.common.loading
                      : locale === "hu"
                      ? `További 50 betöltése (${games.length} / ${filteredCount})`
                      : `Load 50 more (${games.length} / ${filteredCount})`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="panel p-5 lg:col-span-4">
          <h2 className="font-editorial mb-3 border-b border-[var(--line)] pb-2 text-xl font-semibold text-[var(--ink)]">
            {t.chesscom.openingScoreboard}
          </h2>
          {(() => {
            const leaks = openingStats.filter((st) => {
              const scorePct = Math.round(((st.wins + st.draws * 0.5) / st.games) * 100);
              return st.games >= 2 && scorePct <= 45;
            });
            if (leaks.length === 0) return null;
            return (
              <div className="mb-3 rounded-[4px] border border-[var(--crimson)]/40 bg-[var(--crimson-soft)] p-3">
                <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--crimson)] uppercase">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {locale === "hu"
                    ? `Nyitás-szivárgások (${leaks.length} gyenge pont ≤45%)`
                    : `Opening Leaks (${leaks.length} weak spots ≤45%)`}
                </div>
                <div className="space-y-1.5">
                  {leaks.slice(0, 6).map((lk) => {
                    const pct = Math.round(((lk.wins + lk.draws * 0.5) / lk.games) * 100);
                    return (
                      <div key={lk.opening} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-[var(--ink)]">
                          {lk.opening}{" "}
                          <span className="font-mono text-[11px] text-[var(--crimson)]">
                            ({pct}% • {lk.games}g)
                          </span>
                        </span>
                        {lk.courseSlug && (
                          <Link
                            href={`/openings/${lk.courseSlug}`}
                            className="shrink-0 font-mono text-[11px] font-bold text-[var(--accent)] hover:underline"
                          >
                            {locale === "hu" ? "Javítás →" : "Fix →"}
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
          <div className="max-h-[600px] divide-y divide-[var(--line)] overflow-y-auto">
            {openingStats.slice(0, 25).map((st) => {
              const winPct = Math.round(((st.wins + st.draws * 0.5) / st.games) * 100);
              const isLeak = st.games >= 2 && winPct <= 45;
              const family = st.family || st.opening.replace(/\s*\((White|Black)\)$/, "");
              return (
                <div key={st.opening} className="flex items-center justify-between gap-2 py-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOpeningFilter(family);
                      void loadGames(undefined, { opening: family, offset: 0, append: false });
                    }}
                    className="min-w-0 text-left hover:text-[var(--accent)]"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-semibold text-[var(--ink)]">
                        {st.opening}
                      </span>
                      {isLeak && (
                        <span className="shrink-0 rounded-[2px] border border-[var(--crimson)]/50 bg-[var(--crimson-soft)] px-1 py-0.5 font-mono text-[9px] font-bold text-[var(--crimson)] uppercase">
                          LEAK
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-xs text-[var(--ink-muted)]">
                      {st.wins}W / {st.draws}D / {st.losses}L ({winPct}%)
                    </div>
                  </button>
                  {st.courseSlug && (
                    <Link
                      href={`/openings/${st.courseSlug}`}
                      className="shrink-0 font-mono text-xs font-bold text-[var(--accent)] hover:underline"
                    >
                      {t.chesscom.studyCourse} →
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
