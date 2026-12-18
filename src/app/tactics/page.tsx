"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import {
  CheckCircle2,
  Crown,
  ExternalLink,
  Eye,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
  XCircle,
} from "lucide-react";
import type { BoardArrow, ChessPuzzle, ColorSide, MoveClassification } from "@/types/chess";
import type { BrilliancyType, GmBrilliancyPuzzle } from "@/lib/puzzles/gm-brilliancies";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { CoachBubble, type CoachMood } from "@/components/chess/CoachBubble";
import { SequencePlayer } from "@/components/chess/SequencePlayer";
import { useAppContext } from "@/components/layout/AppShell";
import { playErrorSound, playSuccessSound } from "@/lib/sound";
import { formatFigurine, uciToFigurine, type SequenceStep } from "@/lib/notation";
import { translateMotif } from "@/lib/i18n/dictionary";

interface PersonalPuzzleRow {
  id: string;
  source_game_url: string;
  fen: string;
  user_move_uci: string;
  best_move_uci: string;
  eval_drop_cp: number;
  phase: string;
  classification: string;
  opening_name: string;
  opponent: string;
  source_type: string;
  best_line_uci: string;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  state: string;
  solved_count: number;
  due_at: string;
}

const MOTIF_IDS = [
  "all",
  "mateIn1",
  "mateIn2",
  "mateIn3",
  "backRankMate",
  "fork",
  "pin",
  "skewer",
  "discoveredAttack",
  "sacrifice",
  "deflection",
  "attraction",
  "hangingPiece",
  "trappedPiece",
  "promotion",
  "endgame",
  "middlegame",
  "opening",
];

const BRILLIANCY_LABELS: Record<BrilliancyType | "all", { hu: string; en: string }> = {
  all: { hu: "Mind", en: "All" },
  queen_sac: { hu: "Vezéráldozat !!", en: "Queen Sac !!" },
  rook_sac: { hu: "Bástyaáldozat !!", en: "Rook Sac !!" },
  exchange_sac: { hu: "Minőségáldozat !!", en: "Exchange Sac !!" },
  piece_sac: { hu: "Tisztáldozat !!", en: "Piece Sac !!" },
  quiet_killer: { hu: "Csendes gyilkos !!", en: "Quiet Killer !!" },
  mating_net: { hu: "Mattkombináció", en: "Mating Net" },
  deep_tactic: { hu: "Mély taktika", en: "Deep Tactic" },
};

function getLocalTodayStartIso(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
}

function formatDueBadge(dueAtIso: string, stability: number, reps: number, isHu: boolean): {
  label: string;
  isDue: boolean;
  isMastered: boolean;
} {
  const dueMs = new Date(dueAtIso).getTime();
  const nowMs = Date.now();
  const isDue = Number.isNaN(dueMs) || dueMs <= nowMs;
  const isMastered = stability >= 5 && reps >= 2;
  if (isDue) {
    return { label: isHu ? "Esedékes" : "Due now", isDue: true, isMastered };
  }
  const diffHours = Math.max(1, Math.round((dueMs - nowMs) / (1000 * 60 * 60)));
  if (diffHours < 24) {
    return {
      label: isHu ? `${diffHours} óra múlva` : `in ${diffHours}h`,
      isDue: false,
      isMastered,
    };
  }
  const diffDays = Math.round(diffHours / 24);
  return {
    label: isHu ? `${diffDays} nap múlva` : `in ${diffDays}d`,
    isDue: false,
    isMastered,
  };
}

function formatCpEval(cp: number): string {
  if (Math.abs(cp) >= 10000) return cp > 0 ? "+M" : "-M";
  const val = cp / 100;
  return `${val >= 0 ? "+" : ""}${val.toFixed(1)}`;
}

export default function TacticsDojoPage() {
  const { boardTheme, locale, t, refreshProfile } = useAppContext();
  const isHu = locale === "hu";

  const [mode, setMode] = useState<"rated" | "motif" | "rush" | "daily" | "masters" | "personal">("rated");
  const [selectedMotif, setSelectedMotif] = useState("all");
  const [personalPhaseFilter, setPersonalPhaseFilter] = useState<"all" | "opening" | "middlegame" | "endgame">("all");
  const [puzzles, setPuzzles] = useState<ChessPuzzle[]>([]);
  const [personalPuzzles, setPersonalPuzzles] = useState<PersonalPuzzleRow[]>([]);

  // GM Brilliancies state
  const [gmPuzzles, setGmPuzzles] = useState<GmBrilliancyPuzzle[]>([]);
  const [gmPlayers, setGmPlayers] = useState<Array<{ name: string; count: number }>>([]);
  const [gmSolvedIds, setGmSolvedIds] = useState<Set<string>>(() => new Set());
  const [gmPlayerFilter, setGmPlayerFilter] = useState<string>("all");
  const [gmTypeFilter, setGmTypeFilter] = useState<BrilliancyType | "all">("all");
  const [gmHorizonOnly, setGmHorizonOnly] = useState<boolean>(false);
  const [gmCourseFilter, setGmCourseFilter] = useState<string>("");
  const [currentGmRow, setCurrentGmRow] = useState<GmBrilliancyPuzzle | null>(null);

  const [backfillBusy, setBackfillBusy] = useState(false);
  const [backfillMsg, setBackfillMsg] = useState("");
  const [tacticsRating, setTacticsRating] = useState(650);
  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [solvedToday, setSolvedToday] = useState(0);

  const seenIdsRef = useRef<Set<string>>(new Set());
  const seenPersonalIdsRef = useRef<Set<string>>(new Set());
  const seenGmIdsRef = useRef<Set<string>>(new Set());

  const [currentPuzzle, setCurrentPuzzle] = useState<ChessPuzzle | null>(null);
  const [currentPersonalRow, setCurrentPersonalRow] = useState<PersonalPuzzleRow | null>(null);
  const [puzzleStartFen, setPuzzleStartFen] = useState(() => new Chess().fen());
  const [fen, setFen] = useState(() => new Chess().fen());
  const [orientation, setOrientation] = useState<ColorSide>("white");
  const [moveIdx, setMoveIdx] = useState(1);
  const [lastMove, setLastMove] = useState<[string, string] | null>(null);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [hintHighlights, setHintHighlights] = useState<Array<{ square: string; brush: "yellow" | "green" | "red" | "blue" }>>([]);
  const [hintArrows, setHintArrows] = useState<BoardArrow[]>([]);
  const [status, setStatus] = useState<"solving" | "solved">("solving");
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [flashState, setFlashState] = useState<"correct" | "wrong" | null>(null);
  const [coachMood, setCoachMood] = useState<CoachMood>("coach");
  const [coachMessage, setCoachMessage] = useState<string>("");
  const [coachMovePill, setCoachMovePill] = useState<string | undefined>(undefined);
  const [dailyLoading, setDailyLoading] = useState(false);

  const [showSolutionSeq, setShowSolutionSeq] = useState(false);
  const [seqStep, setSeqStep] = useState<SequenceStep | null>(null);
  const [seqIdx, setSeqIdx] = useState(-1);

  const [rushActive, setRushActive] = useState(false);
  const [rushScore, setRushScore] = useState(0);
  const [rushStrikes, setRushStrikes] = useState(0);
  const [rushSeconds, setRushSeconds] = useState(180);

  const triggerFlash = (type: "correct" | "wrong") => {
    setFlashState(type);
    setTimeout(() => setFlashState(null), 300);
  };

  const loadPuzzle = useCallback(
    (pz: ChessPuzzle) => {
      const c = new Chess(pz.fen);
      const setup = pz.moves[0];
      let setupLast: [string, string] | null = null;
      let setupFig = "";
      if (setup && setup.length >= 4) {
        const m = c.move({
          from: setup.slice(0, 2),
          to: setup.slice(2, 4),
          promotion: setup.length > 4 ? setup[4] : undefined,
        });
        if (m) {
          setupLast = [m.from, m.to];
          setupFig = formatFigurine(m.san, m.color === "w" ? "white" : "black");
        }
      }
      const turnSide: ColorSide = c.turn() === "w" ? "white" : "black";
      const startFen = c.fen();

      seenIdsRef.current.add(pz.id);
      setCurrentPuzzle(pz);
      setCurrentPersonalRow(null);
      setCurrentGmRow(null);
      setPuzzleStartFen(startFen);
      setFen(startFen);
      setOrientation(turnSide);
      setMoveIdx(1);
      setLastMove(setupLast);
      setHintLevel(0);
      setHintHighlights([]);
      setHintArrows([]);
      setStatus("solving");
      setHadWrongAttempt(false);
      setShowSolutionSeq(false);
      setSeqStep(null);
      setSeqIdx(-1);
      setCoachMood("coach");
      setCoachMovePill(setupFig ? setupFig : undefined);
      setCoachMessage(
        locale === "hu"
          ? `${turnSide === "white" ? "Világos" : "Sötét"} következik. Keresd a kényszerítő lépéseket (sakk, ütés, fenyegetés)!`
          : `Your move as ${turnSide}. Look for forcing checks, captures, and threats.`
      );
    },
    [locale]
  );

  const loadGmPuzzle = useCallback(
    (gm: GmBrilliancyPuzzle) => {
      const c = new Chess(gm.fen);
      const setup = gm.moves[0];
      let setupLast: [string, string] | null = null;
      let setupFig = "";
      if (setup && setup.length >= 4) {
        const m = c.move({
          from: setup.slice(0, 2),
          to: setup.slice(2, 4),
          promotion: setup.length > 4 ? setup[4] : undefined,
        });
        if (m) {
          setupLast = [m.from, m.to];
          setupFig = formatFigurine(m.san, m.color === "w" ? "white" : "black");
        }
      }
      const turnSide: ColorSide = c.turn() === "w" ? "white" : "black";
      const startFen = c.fen();

      const pz: ChessPuzzle = {
        id: gm.id,
        title: `${gm.heroPlayer} (${gm.year})`,
        fen: gm.fen,
        moves: gm.moves,
        rating: gm.rating,
        themes: gm.themes,
        source: "bundled",
      };

      seenGmIdsRef.current.add(gm.id);
      setCurrentPuzzle(pz);
      setCurrentPersonalRow(null);
      setCurrentGmRow(gm);
      setPuzzleStartFen(startFen);
      setFen(startFen);
      setOrientation(turnSide);
      setMoveIdx(1);
      setLastMove(setupLast);
      setHintLevel(0);
      setHintHighlights([]);
      setHintArrows([]);
      setStatus("solving");
      setHadWrongAttempt(false);
      setShowSolutionSeq(false);
      setSeqStep(null);
      setSeqIdx(-1);
      setCoachMood("coach");
      setCoachMovePill(setupFig || undefined);
      setCoachMessage(
        isHu
          ? `${gm.heroPlayer} (${gm.heroSide === "white" ? "Világos" : "Sötét"}) itt talált meg egy ${
              gm.badge === "brilliant" ? "briliáns (!!)" : "erős taktikai (!)"
            } lépést${gm.isHorizonEffect ? ", amit a felszínes számolás elsőre nem is látott" : ""}. Megtalálod te is?`
          : `${gm.heroPlayer} (${gm.heroSide}) unleashed a ${
              gm.badge === "brilliant" ? "brilliant (!!)" : "sharp tactical (!)"
            } move here${gm.isHorizonEffect ? " that shallow search missed on first glance" : ""}. Can you find it?`
      );
    },
    [isHu]
  );

  const loadPersonalPuzzle = useCallback(
    (row: PersonalPuzzleRow) => {
      const c = new Chess(row.fen);
      const side: ColorSide = c.turn() === "w" ? "white" : "black";
      const badFig = uciToFigurine(row.fen, row.user_move_uci);
      const pvMoves = row.best_line_uci
        ? row.best_line_uci.trim().split(/\s+/).filter(Boolean)
        : [row.best_move_uci];
      const pz: ChessPuzzle = {
        id: row.id,
        title: row.opening_name || `Chess.com ${row.classification}`,
        fen: row.fen,
        moves: ["", pvMoves[0] || row.best_move_uci],
        rating: Math.min(2000, Math.max(850, 950 + Math.round(row.eval_drop_cp / 3))),
        themes: [row.phase, "personalBlunder"],
        source: "personal",
      };
      seenPersonalIdsRef.current.add(row.id);
      setCurrentPuzzle(pz);
      setCurrentPersonalRow(row);
      setCurrentGmRow(null);
      setPuzzleStartFen(row.fen);
      setFen(row.fen);
      setOrientation(side);
      setMoveIdx(1);
      setLastMove(null);
      setHintLevel(0);
      setHintHighlights([]);
      setHintArrows([]);
      setStatus("solving");
      setHadWrongAttempt(false);
      setShowSolutionSeq(false);
      setSeqStep(null);
      setSeqIdx(-1);
      setCoachMood("warning");
      setCoachMovePill(badFig);
      const sourceLabel =
        row.source_type === "sparring"
          ? isHu
            ? "Stockfish sparring partidon"
            : "Stockfish sparring game"
          : row.source_type === "analysis"
          ? isHu
            ? "elemzett partidon"
            : "analyzed game"
          : row.opponent
          ? isHu
            ? `${row.opponent} elleni Chess.com meccseden`
            : `Chess.com game vs ${row.opponent}`
          : isHu
          ? "valódi Chess.com meccseden"
          : "Chess.com game";
      setCoachMessage(
        isHu
          ? `A ${sourceLabel} a ${badFig} lépést húztad (−${(row.eval_drop_cp / 100).toFixed(1)}). Találd meg helyette a Stockfish nyerő lépését!`
          : `In your ${sourceLabel} you played ${badFig} (−${(row.eval_drop_cp / 100).toFixed(1)}). Find Stockfish's winning move instead!`
      );
    },
    [isHu]
  );

  const fetchPersonalPuzzles = useCallback(async (): Promise<PersonalPuzzleRow[]> => {
    try {
      const res = await fetch("/api/puzzles/personal", { cache: "no-store" });
      if (!res.ok) return [];
      const data = await res.json();
      const rows = (data.personalPuzzles || []) as PersonalPuzzleRow[];
      setPersonalPuzzles(rows);
      return rows;
    } catch {
      return [];
    }
  }, []);

  const fetchGmBrilliancies = useCallback(async (): Promise<GmBrilliancyPuzzle[]> => {
    try {
      const res = await fetch("/api/puzzles/masters", { cache: "no-store" });
      if (!res.ok) return [];
      const data = await res.json();
      const rows = (data.puzzles || []) as GmBrilliancyPuzzle[];
      setGmPuzzles(rows);
      setGmPlayers(data.players || []);
      setGmSolvedIds(new Set<string>(data.solvedIds || []));
      return rows;
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    const todayStart = getLocalTodayStartIso();
    const params =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const urlMode = params?.get("mode");
    const urlCourse = params?.get("course") || "";
    if (urlCourse) setGmCourseFilter(urlCourse);

    Promise.all([
      fetch(`/api/puzzles?todayStart=${encodeURIComponent(todayStart)}`, { cache: "no-store" }).then((r) => r.json()),
      fetchPersonalPuzzles(),
      fetchGmBrilliancies(),
    ])
      .then(([d, personalRows, gmRows]) => {
        const list: ChessPuzzle[] = d.puzzles || [];
        const rating = d.tacticsRating || 650;
        setPuzzles(list);
        setTacticsRating(rating);
        if (typeof d.solvedToday === "number") {
          setSolvedToday(d.solvedToday);
        }

        if (urlMode === "masters") {
          setMode("masters");
          const matching = urlCourse
            ? gmRows.filter((g) => g.courseSlug === urlCourse)
            : gmRows;
          if (matching.length > 0) {
            loadGmPuzzle(matching[0]);
            return;
          } else if (gmRows.length > 0) {
            loadGmPuzzle(gmRows[0]);
            return;
          }
        }

        if (urlMode === "personal") {
          setMode("personal");
          if (personalRows.length > 0) {
            loadPersonalPuzzle(personalRows[0]);
            return;
          }
        }

        if (list.length > 0 && !currentPuzzle) {
          const band = list.filter((p) => Math.abs(p.rating - rating) <= 220);
          const source = band.length > 0 ? band : list;
          loadPuzzle(source[Math.floor(Math.random() * source.length)]);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!rushActive) return;
    const id = setInterval(() => {
      setRushSeconds((s) => {
        if (s <= 1) {
          setRushActive(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [rushActive]);

  const filteredPersonalPuzzles = useMemo(() => {
    if (personalPhaseFilter === "all") return personalPuzzles;
    return personalPuzzles.filter((p) => p.phase === personalPhaseFilter);
  }, [personalPuzzles, personalPhaseFilter]);

  const filteredGmPuzzles = useMemo(() => {
    return gmPuzzles.filter((g) => {
      if (gmPlayerFilter !== "all" && g.heroPlayer !== gmPlayerFilter) return false;
      if (gmTypeFilter !== "all" && g.brilliancyType !== gmTypeFilter) return false;
      if (gmHorizonOnly && !g.isHorizonEffect) return false;
      if (gmCourseFilter && g.courseSlug !== gmCourseFilter) return false;
      return true;
    });
  }, [gmPuzzles, gmPlayerFilter, gmTypeFilter, gmHorizonOnly, gmCourseFilter]);

  const personalStats = useMemo(() => {
    const nowMs = Date.now();
    const due = personalPuzzles.filter((p) => new Date(p.due_at).getTime() <= nowMs).length;
    const mastered = personalPuzzles.filter((p) => Number(p.stability) >= 5 && Number(p.reps) >= 2).length;
    return { total: personalPuzzles.length, due, mastered };
  }, [personalPuzzles]);

  const pickNextPuzzle = useCallback(
    (targetMode = mode, motif = selectedMotif) => {
      if (targetMode === "masters") {
        const pool = filteredGmPuzzles.length > 0 ? filteredGmPuzzles : gmPuzzles;
        if (pool.length === 0) return;
        const unsolved = pool.filter((g) => !gmSolvedIds.has(g.id) && !seenGmIdsRef.current.has(g.id));
        const unseen = pool.filter((g) => !seenGmIdsRef.current.has(g.id) && g.id !== currentGmRow?.id);
        let nextRow = unsolved[0] ?? unseen[0];
        if (!nextRow) {
          seenGmIdsRef.current.clear();
          const curIdx = pool.findIndex((g) => g.id === currentGmRow?.id);
          nextRow = pool[(curIdx + 1) % pool.length] ?? pool[0];
        }
        if (nextRow) loadGmPuzzle(nextRow);
        return;
      }

      if (targetMode === "personal") {
        const pool = filteredPersonalPuzzles.length > 0 ? filteredPersonalPuzzles : personalPuzzles;
        if (pool.length === 0) return;

        const nowMs = Date.now();
        const duePool = pool.filter((p) => new Date(p.due_at).getTime() <= nowMs);
        const preferred = duePool.length > 0 ? duePool : pool;
        let unseen = preferred.filter((p) => !seenPersonalIdsRef.current.has(p.id) && p.id !== currentPersonalRow?.id);
        if (unseen.length === 0) {
          seenPersonalIdsRef.current.clear();
          unseen = preferred.filter((p) => p.id !== currentPersonalRow?.id);
        }
        const nextRow = unseen[0] ?? preferred[0];
        if (nextRow) loadPersonalPuzzle(nextRow);
        return;
      }

      let pool = puzzles;
      if (targetMode === "motif" && motif !== "all") {
        pool = puzzles.filter((p) => p.themes.includes(motif));
      }
      if (pool.length === 0) pool = puzzles;
      if (pool.length === 0) return;

      let unseen = pool.filter((p) => !seenIdsRef.current.has(p.id));
      if (unseen.length === 0) {
        seenIdsRef.current.clear();
        unseen = pool.filter((p) => p.id !== currentPuzzle?.id);
      }

      if (targetMode === "rated") {
        const sorted = [...unseen].sort(
          (a, b) => Math.abs(a.rating - tacticsRating) - Math.abs(b.rating - tacticsRating)
        );
        loadPuzzle(sorted[Math.floor(Math.random() * Math.min(35, sorted.length))]);
      } else if (targetMode === "rush") {
        const targetElo = 650 + rushScore * 90;
        const sorted = [...unseen].sort(
          (a, b) => Math.abs(a.rating - targetElo) - Math.abs(b.rating - targetElo)
        );
        loadPuzzle(sorted[Math.floor(Math.random() * Math.min(12, sorted.length))]);
      } else {
        loadPuzzle(unseen[Math.floor(Math.random() * unseen.length)]);
      }
    },
    [
      mode,
      selectedMotif,
      filteredGmPuzzles,
      gmPuzzles,
      gmSolvedIds,
      currentGmRow?.id,
      filteredPersonalPuzzles,
      personalPuzzles,
      currentPersonalRow?.id,
      puzzles,
      currentPuzzle?.id,
      tacticsRating,
      rushScore,
      loadPuzzle,
      loadPersonalPuzzle,
      loadGmPuzzle,
    ]
  );

  const handleBackfillBlunders = async () => {
    setBackfillBusy(true);
    setBackfillMsg("");
    try {
      const res = await fetch("/api/puzzles/personal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "backfill" }),
      });
      if (res.ok) {
        const data = await res.json();
        const rows = await fetchPersonalPuzzles();
        setBackfillMsg(
          isHu
            ? `${data.scannedGames} elemzett parti átnézve — ${rows.length} saját baki a bankban.`
            : `Scanned ${data.scannedGames} reviewed games — ${rows.length} personal blunders in bank.`
        );
        if (rows.length > 0 && !currentPersonalRow) {
          loadPersonalPuzzle(rows[0]);
        }
      }
    } finally {
      setBackfillBusy(false);
    }
  };

  const handleDeletePersonal = async (id: string) => {
    await fetch(`/api/puzzles/personal?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const next = personalPuzzles.filter((p) => p.id !== id);
    setPersonalPuzzles(next);
    if (currentPersonalRow?.id === id) {
      if (next.length > 0) loadPersonalPuzzle(next[0]);
      else setCurrentPersonalRow(null);
    }
  };

  const fetchLichessDaily = async () => {
    setDailyLoading(true);
    setMode("daily");
    try {
      const res = await fetch("/api/lichess/daily");
      const data = await res.json();
      if (res.ok && data.puzzle) loadPuzzle(data.puzzle);
    } finally {
      setDailyLoading(false);
    }
  };

  const startRush = () => {
    seenIdsRef.current.clear();
    setMode("rush");
    setRushActive(true);
    setRushScore(0);
    setRushStrikes(0);
    setRushSeconds(180);
    const easy = puzzles.filter((p) => p.rating <= 900);
    const src = easy.length > 0 ? easy : puzzles;
    if (src.length > 0) loadPuzzle(src[Math.floor(Math.random() * src.length)]);
  };

  const reportAttempt = async (solved: boolean, opts?: { countOnly?: boolean; fsrsRating?: 1 | 2 | 3 | 4 }) => {
    if (!currentPuzzle) return;
    try {
      const res = await fetch("/api/puzzles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          puzzleId: currentPuzzle.id,
          motif: currentPuzzle.themes[0] || "general",
          puzzleRating: currentPuzzle.rating,
          solved,
          isPersonal: currentPuzzle.source === "personal",
          countOnly: opts?.countOnly ?? false,
          fsrsRating: opts?.fsrsRating,
          todayStart: getLocalTodayStartIso(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (!opts?.countOnly) {
          setTacticsRating(data.newRating);
          setLastDelta(data.delta);
        }
        if (typeof data.solvedToday === "number") {
          setSolvedToday(data.solvedToday);
        }
        if (solved && currentGmRow) {
          setGmSolvedIds((prev) => new Set(prev).add(currentGmRow.id));
        }
        if (currentPuzzle.source === "personal" && data.fsrs) {
          setPersonalPuzzles((prev) =>
            prev.map((row) =>
              row.id === currentPuzzle.id
                ? {
                    ...row,
                    solved_count: row.solved_count + (solved ? 1 : 0),
                    stability: data.fsrs.stability,
                    difficulty: data.fsrs.difficulty,
                    reps: data.fsrs.reps,
                    lapses: data.fsrs.lapses,
                    state: data.fsrs.state,
                    due_at: data.fsrs.due_at,
                  }
                : row
            )
          );
          setCurrentPersonalRow((prev) =>
            prev && prev.id === currentPuzzle.id
              ? {
                  ...prev,
                  solved_count: prev.solved_count + (solved ? 1 : 0),
                  stability: data.fsrs.stability,
                  difficulty: data.fsrs.difficulty,
                  reps: data.fsrs.reps,
                  lapses: data.fsrs.lapses,
                  state: data.fsrs.state,
                  due_at: data.fsrs.due_at,
                }
              : prev
          );
        }
        refreshProfile();
      }
    } catch {
      // ignore
    }
  };

  const handleMove = (move: { from: string; to: string; promotion?: string; uci: string; san: string }) => {
    if (!currentPuzzle || status !== "solving" || seqStep) return;
    const expectedUci = currentPuzzle.moves[moveIdx];
    const c = new Chess(fen);
    const applied = c.move({ from: move.from, to: move.to, promotion: move.promotion });
    if (!applied) return;

    const playedFig = formatFigurine(applied.san, orientation);
    const isCorrect = move.uci === expectedUci || c.isCheckmate();

    if (isCorrect) {
      playSuccessSound();
      triggerFlash("correct");
      setFen(c.fen());
      setLastMove([move.from, move.to]);
      setHintLevel(0);
      setHintHighlights([]);
      setHintArrows([]);

      const nextOppIdx = moveIdx + 1;
      if (nextOppIdx >= currentPuzzle.moves.length || c.isCheckmate()) {
        setStatus("solved");
        setShowSolutionSeq(true);
        setSolvedToday((n) => n + 1);
        setCoachMood(currentGmRow?.badge === "brilliant" ? "brilliant" : "success");
        setCoachMovePill(
          currentGmRow
            ? `${playedFig} ${currentGmRow.badge === "brilliant" ? "!!" : "!"}`
            : `${playedFig} ★`
        );
        setCoachMessage(
          currentGmRow
            ? isHu
              ? currentGmRow.horizonNoteHu
              : currentGmRow.horizonNoteEn
            : isHu
            ? currentPuzzle.source === "personal"
              ? `Kijavítva! A ${playedFig} lépéssel befoltoztad ezt a meccsbakit — az FSRS beütemezte a következő ismétlést.`
              : `Megoldva! A ${playedFig} befejezi a kombinációt.`
            : currentPuzzle.source === "personal"
            ? `Fixed! ${playedFig} patches this real-game blunder — FSRS scheduled your next review.`
            : `Solved! ${playedFig} finishes the tactic.`
        );
        if (!hadWrongAttempt) {
          void reportAttempt(true, { fsrsRating: 3 });
        } else {
          void reportAttempt(true, { countOnly: true, fsrsRating: 2 });
        }
        if (mode === "rush" && rushActive) {
          setRushScore((s) => s + 1);
          setTimeout(() => pickNextPuzzle("rush"), 500);
        }
      } else {
        setCoachMood(currentGmRow && moveIdx === 1 ? "brilliant" : "success");
        setCoachMovePill(
          currentGmRow && moveIdx === 1
            ? `${playedFig} ${currentGmRow.badge === "brilliant" ? "!!" : "!"}`
            : `${playedFig} ✓`
        );
        setCoachMessage(isHu ? "Briliáns! Folytasd a kényszerítő számítást..." : "Brilliant! Keep calculating the forcing line...");
        setTimeout(() => {
          const oppUci = currentPuzzle.moves[nextOppIdx];
          const afterOpp = new Chess(c.fen());
          const om = afterOpp.move({
            from: oppUci.slice(0, 2),
            to: oppUci.slice(2, 4),
            promotion: oppUci.length > 4 ? oppUci[4] : undefined,
          });
          if (om) {
            const oppFig = formatFigurine(om.san, om.color === "w" ? "white" : "black");
            setFen(afterOpp.fen());
            setLastMove([om.from, om.to]);
            setMoveIdx(nextOppIdx + 1);
            setCoachMood("coach");
            setCoachMovePill(oppFig);
            setCoachMessage(
              isHu
                ? `Az ellenfél válasza: ${oppFig}. Mi a folytatás?`
                : `Opponent replied ${oppFig}. Find the follow-up.`
            );
          }
        }, 360);
      }
    } else {
      playErrorSound();
      triggerFlash("wrong");
      setCoachMood("error");
      setCoachMovePill(`${playedFig} ✗`);
      setCoachMessage(
        isHu
          ? `${playedFig} nem a legjobb — gondolkozz mélyebbre (áldozat, csendes lépés, közbeiktatott sakk?), vagy kérj tippet!`
          : `${playedFig} misses the tactic — look deeper (sacrifice, quiet killer, intermediate check?) or ask for a hint.`
      );
      if (!hadWrongAttempt) {
        setHadWrongAttempt(true);
        void reportAttempt(false, { fsrsRating: 1 });
      }
      if (mode === "rush" && rushActive) {
        const nextStrikes = rushStrikes + 1;
        setRushStrikes(nextStrikes);
        if (nextStrikes < 3) setTimeout(() => pickNextPuzzle("rush"), 650);
        else setRushActive(false);
      }
    }
  };

  const showHint = () => {
    if (!currentPuzzle) return;
    const expected = currentPuzzle.moves[moveIdx];
    if (!expected || expected.length < 4) return;
    const fromSq = expected.slice(0, 2);
    const toSq = expected.slice(2, 4);

    if (hintLevel === 0) {
      setHintLevel(1);
      setHintHighlights([{ square: fromSq, brush: "yellow" }]);
      setHintArrows([]);
      setCoachMood("warning");
      setCoachMessage(
        isHu
          ? `1. tipp: A(z) ${fromSq.toUpperCase()} mezőn álló bábuval keress nyerő lépést! (Kattints még egyszer a pontos lépéshez.)`
          : `Hint 1: Move the piece on ${fromSq.toUpperCase()}! (Click again to reveal the exact move.)`
      );
    } else {
      setHintLevel(2);
      setHintHighlights([{ square: fromSq, brush: "yellow" }]);
      setHintArrows([{ orig: fromSq, dest: toSq, brush: "yellow" }]);
      setCoachMood("warning");
      setCoachMessage(
        isHu
          ? `2. tipp: Húzd a ${fromSq.toUpperCase()} → ${toSq.toUpperCase()} lépést!`
          : `Hint 2: Play ${fromSq.toUpperCase()} → ${toSq.toUpperCase()}!`
      );
    }
  };

  const revealSolution = () => {
    if (!currentPuzzle) return;
    setShowSolutionSeq(true);
    setStatus("solved");
    if (!hadWrongAttempt) {
      setHadWrongAttempt(true);
      void reportAttempt(false, { fsrsRating: 1 });
    }
    const firstAns = uciToFigurine(puzzleStartFen, currentPuzzle.moves[1] || "");
    setCoachMood(currentGmRow?.badge === "brilliant" ? "brilliant" : "warning");
    setCoachMovePill(
      currentGmRow
        ? `${firstAns} ${currentGmRow.badge === "brilliant" ? "!!" : "!"}`
        : firstAns
    );
    setCoachMessage(
      currentGmRow
        ? isHu
          ? currentGmRow.horizonNoteHu
          : currentGmRow.horizonNoteEn
        : isHu
        ? `A helyes folytatás ${firstAns} lépéssel indul. Kattints alul a „Vonal lejátszása” gombra!`
        : `The winning sequence starts with ${firstAns}. Click "Play Line" below to step through it.`
    );
  };

  const formattedRushTime = useMemo(() => {
    const m = Math.floor(rushSeconds / 60);
    const s = rushSeconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }, [rushSeconds]);

  const activeSolutionPv = useMemo(() => {
    if (!currentPuzzle) return [];
    if (currentGmRow && currentGmRow.fullPvUci.length > 0) {
      return currentGmRow.fullPvUci;
    }
    if (currentPuzzle.source === "personal" && currentPersonalRow?.best_line_uci) {
      const pv = currentPersonalRow.best_line_uci.trim().split(/\s+/).filter(Boolean);
      if (pv.length > 0) return pv;
    }
    return currentPuzzle.moves.slice(1);
  }, [currentPuzzle, currentGmRow, currentPersonalRow]);

  const activeMoveBadge: { square: string; classification: MoveClassification } | null =
    !seqStep && status === "solved" && currentGmRow && lastMove
      ? { square: lastMove[1], classification: currentGmRow.badge }
      : null;

  return (
    <div className="space-y-4">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <div className="flex flex-wrap items-baseline gap-4">
          <h1 className="font-editorial text-3xl font-semibold text-[var(--ink)]">
            {t.tactics.title}
          </h1>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
            <span>
              Elo: <strong className="text-sm text-[var(--ink)]">{tacticsRating}</strong>
            </span>
            {lastDelta !== null && (
              <span className={lastDelta >= 0 ? "text-[var(--accent)]" : "text-[var(--crimson)]"}>
                ({lastDelta >= 0 ? `+${lastDelta}` : lastDelta})
              </span>
            )}
            <span>•</span>
            <span>
              {puzzles.length} {t.tactics.verifiedCount}
            </span>
            <span>•</span>
            <span>
              <strong className="text-[var(--ink)]">{solvedToday}</strong> {t.tactics.solvedToday}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-xs font-bold">
          {(
            [
              { id: "rated", label: t.tactics.rated },
              { id: "motif", label: t.tactics.byMotif },
              {
                id: "masters",
                label: `${isHu ? "Nagymesteri !!" : "GM Brilliancies !!"} (${gmPuzzles.length})`,
              },
              { id: "rush", label: t.tactics.rush },
              { id: "daily", label: t.tactics.daily },
              {
                id: "personal",
                label: `${t.tactics.myBlunders} (${personalStats.due > 0 ? `${personalStats.due} / ` : ""}${personalStats.total})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === "rush") startRush();
                else if (tab.id === "daily") fetchLichessDaily();
                else if (tab.id === "masters") {
                  setMode("masters");
                  setRushActive(false);
                  const pool = filteredGmPuzzles.length > 0 ? filteredGmPuzzles : gmPuzzles;
                  if (pool[0]) loadGmPuzzle(pool[0]);
                } else if (tab.id === "personal") {
                  setMode("personal");
                  setRushActive(false);
                  const pool = filteredPersonalPuzzles.length > 0 ? filteredPersonalPuzzles : personalPuzzles;
                  if (pool[0]) loadPersonalPuzzle(pool[0]);
                } else {
                  setMode(tab.id);
                  setRushActive(false);
                  if (tab.id === "rated") pickNextPuzzle("rated");
                }
              }}
              className={`px-3 py-2 transition ${
                mode === tab.id
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : tab.id === "masters"
                  ? "text-[var(--brass)] hover:text-[var(--ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {mode === "motif" && (
        <div className="panel flex flex-wrap gap-1.5 p-3">
          {MOTIF_IDS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setSelectedMotif(m);
                pickNextPuzzle("motif", m);
              }}
              className={`rounded-[3px] px-2.5 py-1 text-xs font-semibold ${
                selectedMotif === m
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {translateMotif(m, locale)}
            </button>
          ))}
        </div>
      )}

      {/* GM Brilliancies Filter Bar */}
      {mode === "masters" && (
        <div className="panel space-y-2.5 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <Crown className="h-4 w-4 text-[var(--brass)]" />
              <span className="font-bold text-[var(--ink)]">
                {isHu
                  ? "Top Nagymesterek Valódi Briliánsai & Horizont-Taktikái"
                  : "Top GM Real-Game Brilliancies & Horizon Tactics"}
              </span>
              <span className="text-[var(--ink-muted)]">•</span>
              <span className="text-[var(--accent)]">
                {gmSolvedIds.size} / {gmPuzzles.length}{" "}
                {isHu ? "megoldva" : "solved"}
              </span>
              {gmCourseFilter && (
                <button
                  type="button"
                  onClick={() => setGmCourseFilter("")}
                  className="rounded-[3px] border border-[var(--brass)] bg-[var(--brass-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--brass)]"
                >
                  {gmCourseFilter} ✕
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !gmHorizonOnly;
                setGmHorizonOnly(next);
                const pool = gmPuzzles.filter(
                  (g) =>
                    (gmPlayerFilter === "all" || g.heroPlayer === gmPlayerFilter) &&
                    (gmTypeFilter === "all" || g.brilliancyType === gmTypeFilter) &&
                    (!next || g.isHorizonEffect)
                );
                if (pool[0]) loadGmPuzzle(pool[0]);
              }}
              className={`inline-flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                gmHorizonOnly
                  ? "border-[var(--brass)] bg-[var(--brass-soft)] text-[var(--brass)]"
                  : "border-[var(--line-strong)] bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isHu
                ? "Csak Horizont-taktikák (amit a sekély gép benézett)"
                : "Horizon Brilliancies Only (missed at low depth)"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => {
                setGmPlayerFilter("all");
                if (gmPuzzles[0]) loadGmPuzzle(gmPuzzles[0]);
              }}
              className={`rounded-[3px] px-2 py-1 font-bold ${
                gmPlayerFilter === "all"
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {isHu ? "Minden GM" : "All GMs"} ({gmPuzzles.length})
            </button>
            {gmPlayers.map((pl) => (
              <button
                key={pl.name}
                type="button"
                onClick={() => {
                  setGmPlayerFilter(pl.name);
                  const first = gmPuzzles.find(
                    (g) =>
                      g.heroPlayer === pl.name &&
                      (gmTypeFilter === "all" || g.brilliancyType === gmTypeFilter)
                  );
                  if (first) loadGmPuzzle(first);
                }}
                className={`rounded-[3px] px-2 py-1 font-semibold ${
                  gmPlayerFilter === pl.name
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {pl.name} ({pl.count})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--line)] pt-2 font-mono text-[11px]">
            {(
              [
                "all",
                "queen_sac",
                "rook_sac",
                "exchange_sac",
                "piece_sac",
                "quiet_killer",
                "mating_net",
                "deep_tactic",
              ] as const
            ).map((bt) => {
              const count =
                bt === "all"
                  ? gmPuzzles.length
                  : gmPuzzles.filter((g) => g.brilliancyType === bt).length;
              if (bt !== "all" && count === 0) return null;
              return (
                <button
                  key={bt}
                  type="button"
                  onClick={() => {
                    setGmTypeFilter(bt);
                    const first = gmPuzzles.find(
                      (g) =>
                        (gmPlayerFilter === "all" || g.heroPlayer === gmPlayerFilter) &&
                        (bt === "all" || g.brilliancyType === bt)
                    );
                    if (first) loadGmPuzzle(first);
                  }}
                  className={`rounded-[3px] px-2 py-0.5 font-bold ${
                    gmTypeFilter === bt
                      ? "bg-[var(--brass)] text-[#14120f]"
                      : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {isHu ? BRILLIANCY_LABELS[bt].hu : BRILLIANCY_LABELS[bt].en} ({count})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Personal Blunder Bank Toolbar */}
      {mode === "personal" && (
        <div className="panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
            <span>
              {isHu ? "Esedékes (FSRS):" : "Due (FSRS):"}{" "}
              <strong className="text-[var(--crimson)]">{personalStats.due}</strong>
            </span>
            <span>
              {isHu ? "Összes baki:" : "Total blunders:"}{" "}
              <strong className="text-[var(--ink)]">{personalStats.total}</strong>
            </span>
            <span>
              {isHu ? "Rögzítve:" : "Mastered:"}{" "}
              <strong className="text-[var(--accent)]">{personalStats.mastered}</strong>
            </span>
            <span className="text-[var(--line-strong)]">|</span>
            <div className="flex items-center gap-1">
              {(
                [
                  { id: "all", label: isHu ? "Mind" : "All" },
                  { id: "opening", label: isHu ? "Nyitás" : "Opening" },
                  { id: "middlegame", label: isHu ? "Középjáték" : "Middlegame" },
                  { id: "endgame", label: isHu ? "Végjáték" : "Endgame" },
                ] as const
              ).map((ph) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => {
                    setPersonalPhaseFilter(ph.id);
                    const nextPool =
                      ph.id === "all"
                        ? personalPuzzles
                        : personalPuzzles.filter((p) => p.phase === ph.id);
                    if (nextPool[0]) loadPersonalPuzzle(nextPool[0]);
                  }}
                  className={`rounded-[3px] px-2 py-1 text-[11px] font-bold ${
                    personalPhaseFilter === ph.id
                      ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                      : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {ph.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {backfillMsg && (
              <span className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                {backfillMsg}
              </span>
            )}
            <button
              type="button"
              disabled={backfillBusy}
              onClick={handleBackfillBlunders}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--ink)] transition hover:border-[var(--accent)] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${backfillBusy ? "animate-spin" : ""}`} />
              {isHu ? "Bakik kinyerése elemzett meccsekből" : "Extract from Reviewed Games"}
            </button>
          </div>
        </div>
      )}

      {mode === "rush" && (
        <div className="panel flex flex-wrap items-center justify-between gap-4 border-[var(--brass)] px-5 py-3">
          <div className="flex items-center gap-6 font-mono">
            <span className="inline-flex items-center gap-1.5 text-xl font-bold text-[var(--brass)]">
              <Timer className="h-5 w-5" />
              {formattedRushTime}
            </span>
            <span className="text-base font-bold text-[var(--ink)]">
              {t.vision.score}: <span className="text-[var(--accent)]">{rushScore}</span>
            </span>
            <span className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <XCircle
                  key={i}
                  className={`h-5 w-5 ${
                    i < rushStrikes ? "text-[var(--crimson)]" : "text-[var(--line-strong)]"
                  }`}
                />
              ))}
            </span>
          </div>
          {!rushActive && (
            <button
              type="button"
              onClick={startRush}
              className="rounded-[4px] bg-[var(--accent)] px-4 py-1.5 text-xs font-bold text-[var(--accent-ink)]"
            >
              {t.common.retry}
            </button>
          )}
        </div>
      )}

      {mode === "personal" && personalPuzzles.length === 0 ? (
        <div className="panel space-y-4 p-12 text-center">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
            {t.tactics.noPersonalTitle}
          </h2>
          <p className="mx-auto max-w-lg text-sm text-[var(--ink-muted)]">
            {t.tactics.noPersonalDesc}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={backfillBusy}
              onClick={handleBackfillBlunders}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${backfillBusy ? "animate-spin" : ""}`} />
              {isHu ? "Kinyerés az eddigi elemzéseimből" : "Scan My Reviewed Games"}
            </button>
            <Link
              href="/chesscom"
              className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
            >
              {isHu ? "Chess.com meccsek elemzése →" : "Review Chess.com Games →"}
            </Link>
          </div>
        </div>
      ) : mode === "masters" && filteredGmPuzzles.length === 0 ? (
        <div className="panel space-y-3 p-12 text-center">
          <Crown className="mx-auto h-7 w-7 text-[var(--brass)]" />
          <p className="text-sm text-[var(--ink-muted)]">
            {isHu
              ? "Nincs a jelenlegi szűrőnek megfelelő nagymesteri feladvány — állítsd vissza a szűrőket!"
              : "No GM brilliancies match your active filters — reset filters to see all."}
          </p>
          <button
            type="button"
            onClick={() => {
              setGmPlayerFilter("all");
              setGmTypeFilter("all");
              setGmHorizonOnly(false);
              setGmCourseFilter("");
              if (gmPuzzles[0]) loadGmPuzzle(gmPuzzles[0]);
            }}
            className="rounded-[4px] bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)]"
          >
            {isHu ? "Szűrők törlése" : "Reset Filters"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="mx-auto w-full max-w-[780px] lg:col-span-6">
            <InteractiveBoard
              fen={seqStep ? seqStep.fenAfter : fen}
              orientation={orientation}
              interactive={status === "solving" && !seqStep}
              allowedColor={orientation}
              lastMove={seqStep ? [seqStep.from, seqStep.to] : lastMove}
              arrows={seqStep ? [] : hintArrows}
              highlights={seqStep ? [] : hintHighlights}
              moveBadge={activeMoveBadge}
              flashState={flashState}
              boardTheme={boardTheme}
              onMove={handleMove}
            />
          </div>

          <div className="panel flex flex-col overflow-hidden lg:col-span-6 lg:h-[780px]">
            {/* Turn & Rating Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 font-mono text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[var(--ink)]">
                  {orientation === "white" ? `♔ ${t.common.whiteToMove}` : `♚ ${t.common.blackToMove}`}
                </span>
                {currentPuzzle && currentPuzzle.moves.length >= 4 && (
                  <span className="rounded-[2px] border border-[var(--line-strong)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                    {isHu ? "Lépés" : "Move"}{" "}
                    {Math.min(
                      Math.ceil((currentPuzzle.moves.length - 1) / 2),
                      Math.floor((moveIdx - 1) / 2) + 1
                    )}{" "}
                    / {Math.ceil((currentPuzzle.moves.length - 1) / 2)}
                  </span>
                )}
              </div>
              {currentPuzzle && (
                <span className="font-bold text-[var(--brass)]">
                  {dailyLoading
                    ? t.common.loading
                    : currentGmRow
                    ? `${currentGmRow.badge === "brilliant" ? "!! BRILIÁNS" : "! TAKTIKA"} • Elo ${currentGmRow.rating}`
                    : currentPersonalRow
                    ? `−${(currentPersonalRow.eval_drop_cp / 100).toFixed(1)} • ${currentPersonalRow.classification.toUpperCase()}`
                    : `Elo ${currentPuzzle.rating}`}
                </span>
              )}
            </div>

            {/* GM Match Context Strip */}
            {mode === "masters" && currentGmRow && (
              <div className="shrink-0 border-b border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 font-mono text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[var(--ink)]">
                    ♔ {currentGmRow.white} ({currentGmRow.whiteElo}) vs ♚ {currentGmRow.black} ({currentGmRow.blackElo})
                  </span>
                  <span className="text-[var(--brass)]">{currentGmRow.year}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[var(--ink-muted)]">
                  <span className="truncate">
                    {currentGmRow.eco} • {currentGmRow.openingName}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    {currentGmRow.courseSlug && (
                      <Link
                        href={`/openings/${currentGmRow.courseSlug}`}
                        className="font-bold text-[var(--accent)] hover:underline"
                      >
                        {isHu ? "Mesterkurzus →" : "Course →"}
                      </Link>
                    )}
                    {currentGmRow.sourceUrl.startsWith("http") && (
                      <a
                        href={currentGmRow.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 hover:text-[var(--ink)]"
                      >
                        Meccs <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
                {status === "solved" && currentGmRow.isHorizonEffect && (
                  <div className="mt-1.5 flex items-center gap-2 rounded-[3px] border border-[var(--brass)]/40 bg-[var(--brass-soft)] px-2 py-1 text-[10px] font-bold text-[var(--brass)]">
                    <Sparkles className="h-3 w-3 shrink-0" />
                    <span>
                      {isHu
                        ? `HORIZONT-EFFEKTUS: Sekély gép (d5): ${formatCpEval(currentGmRow.shallowEvalCp)} → Mély Stockfish 19: ${formatCpEval(currentGmRow.deepEvalCp)}`
                        : `HORIZON EFFECT: Shallow (d5): ${formatCpEval(currentGmRow.shallowEvalCp)} → Deep SF19: ${formatCpEval(currentGmRow.deepEvalCp)}`}
                    </span>
                  </div>
                )}
              </div>
            )}

            <CoachBubble
              fixedHeight="tall"
              mood={coachMood}
              eyebrow={
                currentGmRow
                  ? `${currentGmRow.heroPlayer} • ${isHu ? BRILLIANCY_LABELS[currentGmRow.brilliancyType].hu : BRILLIANCY_LABELS[currentGmRow.brilliancyType].en}`
                  : currentPersonalRow
                  ? `${currentPersonalRow.opening_name || (isHu ? "Saját meccsbaki" : "Personal Blunder")}`
                  : status === "solved"
                  ? t.tactics.tacticMastered
                  : t.tactics.title
              }
              headline={
                status === "solved"
                  ? currentGmRow
                    ? isHu
                      ? `Nagymesteri lépés megtalálva! (${currentGmRow.badge === "brilliant" ? "!!" : "!"})`
                      : `Grandmaster Move Found! (${currentGmRow.badge === "brilliant" ? "!!" : "!"})`
                    : t.tactics.tacticMastered
                  : currentGmRow
                  ? isHu
                    ? `Játssz úgy, mint ${currentGmRow.heroPlayer}!`
                    : `Play like ${currentGmRow.heroPlayer}!`
                  : t.tactics.findWinning
              }
              movePill={coachMovePill}
              message={coachMessage}
              actions={
                <>
                  {status === "solving" && (
                    <>
                      <button
                        type="button"
                        onClick={showHint}
                        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-3.5 py-2 text-xs font-bold text-[var(--brass)]"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        {hintLevel === 0
                          ? t.common.hint
                          : isHu
                          ? "Lépés mutatása"
                          : "Show Move"}
                      </button>
                      <button
                        type="button"
                        onClick={revealSolution}
                        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-bold text-[var(--ink)]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t.tactics.showSolution}
                      </button>
                    </>
                  )}
                  {mode !== "daily" && (
                    <button
                      type="button"
                      onClick={() => pickNextPuzzle()}
                      className="rounded-[4px] bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)]"
                    >
                      {t.tactics.nextPuzzle} →
                    </button>
                  )}
                  {status === "solved" && currentPuzzle && (
                    <button
                      type="button"
                      onClick={() =>
                        currentGmRow
                          ? loadGmPuzzle(currentGmRow)
                          : currentPuzzle.source === "personal" && currentPersonalRow
                          ? loadPersonalPuzzle(currentPersonalRow)
                          : loadPuzzle(currentPuzzle)
                      }
                      className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-bold text-[var(--ink)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {t.tactics.replay}
                    </button>
                  )}
                </>
              }
            />

            {showSolutionSeq && activeSolutionPv.length > 0 && (
              <div className="shrink-0 border-b border-[var(--line)] p-3.5">
                <SequencePlayer
                  startFen={puzzleStartFen}
                  pvUci={activeSolutionPv}
                  label={t.tactics.winningSequence}
                  isActive={seqStep !== null}
                  activeStepIdx={seqIdx}
                  onPreviewStep={(step, idx) => {
                    setSeqStep(step);
                    setSeqIdx(idx);
                  }}
                />
              </div>
            )}

            {/* GM Brilliancies Directory List */}
            {mode === "masters" ? (
              <div className="min-h-0 flex-1 divide-y divide-[var(--line)] overflow-y-auto">
                {filteredGmPuzzles.map((gm) => {
                  const isActive = currentGmRow?.id === gm.id;
                  const isSolved = gmSolvedIds.has(gm.id);
                  return (
                    <button
                      key={gm.id}
                      type="button"
                      onClick={() => loadGmPuzzle(gm)}
                      className={`flex w-full items-center justify-between gap-2 px-4 py-2 text-left transition ${
                        isActive ? "bg-[var(--accent-soft)]" : "hover:bg-[var(--surface-2)]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded-[2px] px-1 py-0.5 font-mono text-[10px] font-bold ${
                              gm.badge === "brilliant"
                                ? "bg-[var(--brass-soft)] text-[var(--brass)]"
                                : "bg-[var(--accent-soft)] text-[var(--accent)]"
                            }`}
                          >
                            {gm.badge === "brilliant" ? "!!" : "!"}
                          </span>
                          <span className="truncate text-xs font-semibold text-[var(--ink)]">
                            {gm.heroPlayer}
                          </span>
                          {gm.isHorizonEffect && (
                            <span className="font-mono text-[9px] text-[var(--brass)] uppercase">
                              HORIZON
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[10px] text-[var(--ink-muted)]">
                          {isHu
                            ? BRILLIANCY_LABELS[gm.brilliancyType].hu
                            : BRILLIANCY_LABELS[gm.brilliancyType].en}{" "}
                          • {gm.openingName} • Elo {gm.rating}
                        </div>
                      </div>
                      {isSolved && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : mode === "personal" ? (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                {currentPersonalRow && (
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-2 font-mono text-[11px]">
                    <div className="flex items-center gap-2 text-[var(--ink-muted)]">
                      <span>
                        FSRS: <strong className="text-[var(--ink)]">{currentPersonalRow.reps}x</strong>
                      </span>
                      <span>•</span>
                      <span>
                        {
                          formatDueBadge(
                            currentPersonalRow.due_at,
                            currentPersonalRow.stability,
                            currentPersonalRow.reps,
                            isHu
                          ).label
                        }
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {currentPersonalRow.source_game_url.startsWith("http") && (
                        <a
                          href={currentPersonalRow.source_game_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[var(--accent)] hover:underline"
                        >
                          Chess.com <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeletePersonal(currentPersonalRow.id)}
                        title={isHu ? "Eltávolítás a bankból" : "Remove from bank"}
                        className="text-[var(--ink-muted)] hover:text-[var(--crimson)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="min-h-0 flex-1 divide-y divide-[var(--line)] overflow-y-auto">
                  {filteredPersonalPuzzles.map((row) => {
                    const dueInfo = formatDueBadge(row.due_at, row.stability, row.reps, isHu);
                    const isActive = currentPersonalRow?.id === row.id;
                    return (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => loadPersonalPuzzle(row)}
                        className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition ${
                          isActive
                            ? "bg-[var(--accent-soft)]"
                            : "hover:bg-[var(--surface-2)]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-mono text-[10px] font-bold uppercase ${
                                row.classification === "blunder"
                                  ? "text-[var(--crimson)]"
                                  : "text-[var(--brass)]"
                              }`}
                            >
                              −{(row.eval_drop_cp / 100).toFixed(1)}
                            </span>
                            <span className="truncate text-xs font-semibold text-[var(--ink)]">
                              {row.opening_name || (row.opponent ? `vs ${row.opponent}` : row.phase)}
                            </span>
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
                            {row.opponent ? `vs ${row.opponent} • ` : ""}
                            {translateMotif(row.phase, locale)} • {row.solved_count}✓
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                            dueInfo.isMastered
                              ? "border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent)]"
                              : dueInfo.isDue
                              ? "border-[var(--crimson)]/50 bg-[var(--crimson-soft)] text-[var(--crimson)]"
                              : "border-[var(--line-strong)] bg-[var(--surface-2)] text-[var(--ink-muted)]"
                          }`}
                        >
                          {dueInfo.isMastered && <CheckCircle2 className="mr-1 inline h-2.5 w-2.5" />}
                          {dueInfo.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-4">
                <div className="mb-2 font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                  {status === "solved" ? t.tactics.motifsRevealed : t.tactics.motifsHidden}
                </div>
                {status === "solved" && currentPuzzle ? (
                  <div className="flex flex-wrap gap-1.5">
                    {currentPuzzle.themes.map((th) => (
                      <span
                        key={th}
                        className="rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-xs text-[var(--ink)]"
                      >
                        {translateMotif(th, locale)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--ink-muted)]">{t.tactics.hiddenHelp}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
