"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Chess } from "chess.js";
import {
  BarChart3,
  CheckCircle2,
  Flag,
  Lock,
  Play,
  RotateCcw,
  Settings2,
  Shield,
  Swords,
  Trophy,
  Undo2,
} from "lucide-react";
import type {
  BoardArrow,
  CharacteristicEndgame,
  ColorSide,
  MoveClassification,
  OpeningCourse,
  OpeningLine,
} from "@/types/chess";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { EvalBar } from "@/components/chess/EvalBar";
import { PlayerMaterialBar } from "@/components/chess/CapturedPiecesBar";
import { CoachBubble, type CoachMood } from "@/components/chess/CoachBubble";
import { SequencePlayer } from "@/components/chess/SequencePlayer";
import type { BoardTheme } from "@/components/layout/AppShell";
import type { Locale } from "@/lib/i18n/dictionary";
import { getStockfish } from "@/lib/stockfish/engine";
import { classifyMove, cpToWinPct } from "@/lib/stockfish/game-review";
import { formatFigurine, uciToFigurine, type SequenceStep } from "@/lib/notation";
import { pickBilingual, pickText } from "@/lib/i18n/localized";
import { playChapterCompleteSound, playErrorSound, playSuccessSound } from "@/lib/sound";

type SparCategory = "middlegame" | "endgame";
type SparStartMode = "tabiya" | "fromStart";
type SparPhase = "setup" | "playing" | "finished";

interface MatchResult {
  outcome: "win" | "loss" | "draw";
  reasonHu: string;
  reasonEn: string;
  xpAwarded: number;
}

interface CoachFeedbackState {
  mood: CoachMood;
  eyebrow: string;
  movePill?: string;
  message: string;
  classification?: MoveClassification;
  badgeSquare?: string;
  bestArrow?: BoardArrow[];
  pvStartFen?: string;
  pvUci?: string[];
}

export interface AnalysisImportPayload {
  title: string;
  subtitle: string;
  orientation: ColorSide;
  baseFen: string | null;
  moves: string[];
  bookPlies: number;
  opponentElo: number;
  resultLabel: string;
  autoReview?: boolean;
}

export const ANALYSIS_IMPORT_KEY = "sakkmuhely_analysis_import";

const ELO_PRESETS: Array<{ elo: number; hu: string; en: string }> = [
  { elo: 600, hu: "Kezdő", en: "Beginner" },
  { elo: 800, hu: "Alap", en: "Novice" },
  { elo: 1000, hu: "Amatőr", en: "Casual" },
  { elo: 1200, hu: "Klub", en: "Club" },
  { elo: 1400, hu: "Erős klub", en: "Strong Club" },
  { elo: 1600, hu: "Haladó", en: "Advanced" },
  { elo: 1800, hu: "Szakértő", en: "Expert" },
  { elo: 2000, hu: "Mester", en: "Master" },
  { elo: 2200, hu: "IM", en: "IM" },
  { elo: 2400, hu: "GM Max", en: "GM Full" },
];

function computeLineTabiya(line: OpeningLine): { fen: string; sans: string[]; lastMove: [string, string] | null } {
  const c = new Chess();
  const sans: string[] = [];
  let lastMove: [string, string] | null = null;
  for (const mv of line.moves) {
    const applied = c.move(mv.san);
    if (!applied) break;
    sans.push(applied.san);
    lastMove = [applied.from, applied.to];
  }
  return { fen: c.fen(), sans, lastMove };
}

function buildChessFromHistory(baseFen: string | null, sans: string[]): Chess {
  const c = new Chess(baseFen ?? undefined);
  for (const san of sans) {
    c.move(san);
  }
  return c;
}

interface SparringWorkbenchProps {
  course: OpeningCourse;
  courseName: string;
  initialLineIdx: number;
  initialCategory?: SparCategory;
  boardTheme: BoardTheme;
  locale: Locale;
  classifications: Record<MoveClassification, string>;
  bestSequenceLabel: string;
  onXpEarned?: () => void;
}

export function SparringWorkbench({
  course,
  courseName,
  initialLineIdx,
  initialCategory = "middlegame",
  boardTheme,
  locale,
  classifications,
  bestSequenceLabel,
  onXpEarned,
}: SparringWorkbenchProps) {
  const router = useRouter();
  const isHu = locale === "hu";
  const endgames = useMemo(() => course.characteristicEndgames ?? [], [course.characteristicEndgames]);

  // Setup state
  const [category, setCategory] = useState<SparCategory>(
    initialCategory === "endgame" && endgames.length > 0 ? "endgame" : "middlegame"
  );
  const [selectedLineIdx, setSelectedLineIdx] = useState<number>(
    Math.max(0, Math.min(course.lines.length - 1, initialLineIdx))
  );
  const [startMode, setStartMode] = useState<SparStartMode>("tabiya");
  const [selectedEndgameIdx, setSelectedEndgameIdx] = useState<number>(0);
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [selectedElo, setSelectedElo] = useState<number>(1100);
  const [coachEnabled, setCoachEnabled] = useState<boolean>(true);

  // Match lifecycle state
  const [phase, setPhase] = useState<SparPhase>("setup");
  const [lockedElo, setLockedElo] = useState<number>(1100);
  const [baseFen, setBaseFen] = useState<string | null>(null);
  const [bookPliesCount, setBookPliesCount] = useState<number>(0);
  const [allSans, setAllSans] = useState<string[]>([]);
  const [currentFen, setCurrentFen] = useState<string>(() => new Chess().fen());
  const [lastMove, setLastMove] = useState<[string, string] | null>(null);
  const [botThinking, setBotThinking] = useState<boolean>(false);
  const [evalCp, setEvalCp] = useState<number>(0);
  const [coach, setCoach] = useState<CoachFeedbackState | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [mistakeCounts, setMistakeCounts] = useState({ good: 0, inaccuracy: 0, mistake: 0, blunder: 0 });
  const [seqStep, setSeqStep] = useState<SequenceStep | null>(null);
  const [seqIdx, setSeqIdx] = useState<number>(-1);

  // Atomic match token prevents any stale async Stockfish reply from freezing or mutating a new match
  const matchTokenRef = useRef<number>(0);
  const baseFenRef = useRef<string | null>(null);
  const allSansRef = useRef<string[]>([]);
  const lockedEloRef = useRef<number>(1100);
  const playerSideRef = useRef<ColorSide>(course.side);
  const mistakeCountsRef = useRef({ good: 0, inaccuracy: 0, mistake: 0, blunder: 0 });
  const recordedMatchTokenRef = useRef<number>(-1);

  const selectedLine = course.lines[selectedLineIdx] ?? course.lines[0];
  const selectedEndgame: CharacteristicEndgame | null =
    endgames.length > 0 ? endgames[selectedEndgameIdx] ?? endgames[0] : null;

  const previewData = useMemo(() => {
    if (category === "endgame" && selectedEndgame) {
      const c = new Chess(selectedEndgame.fen);
      return {
        fen: c.fen(),
        side: selectedEndgame.orientation,
        lastMove: null as [string, string] | null,
        turnSide: (c.turn() === "w" ? "white" : "black") as ColorSide,
        arrows: selectedEndgame.arrows ?? [],
        highlights: selectedEndgame.highlights ?? [],
      };
    }
    if (startMode === "fromStart") {
      const c = new Chess();
      return {
        fen: c.fen(),
        side: course.side,
        lastMove: null as [string, string] | null,
        turnSide: "white" as ColorSide,
        arrows: [] as BoardArrow[],
        highlights: [] as { square: string; brush?: "green" | "red" | "blue" | "yellow" }[],
      };
    }
    const tab = computeLineTabiya(selectedLine);
    const c = new Chess(tab.fen);
    return {
      fen: tab.fen,
      side: course.side,
      lastMove: tab.lastMove,
      turnSide: (c.turn() === "w" ? "white" : "black") as ColorSide,
      arrows: [] as BoardArrow[],
      highlights: [] as { square: string; brush?: "green" | "red" | "blue" | "yellow" }[],
    };
  }, [category, selectedEndgame, startMode, selectedLine, course.side]);

  const activePlayerSide: ColorSide =
    phase === "setup" ? previewData.side : playerSideRef.current;

  const activeTitle =
    category === "endgame" && selectedEndgame
      ? pickText(selectedEndgame.title, locale)
      : pickBilingual(selectedLine.name, selectedLine.nameHu, locale);

  const awardMatchXp = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xpDelta: amount }),
      })
        .then(() => onXpEarned?.())
        .catch(() => {});
    },
    [onXpEarned]
  );

  const recordMatchStats = useCallback(
    (outcome: "win" | "loss" | "draw", reason: string) => {
      const tok = matchTokenRef.current;
      if (recordedMatchTokenRef.current === tok) return;
      recordedMatchTokenRef.current = tok;
      const mc = mistakeCountsRef.current;
      const pliesPlayed = Math.max(0, allSansRef.current.length - bookPliesCount);
      fetch("/api/stats/stockfish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: category === "endgame" ? "endgame-spar" : "opening-spar",
          courseSlug: course.slug,
          openingName: course.name,
          variationName: activeTitle,
          userSide: playerSideRef.current,
          stockfishElo: lockedEloRef.current,
          outcome,
          reason,
          plies: pliesPlayed,
          goodMoves: mc.good,
          inaccuracies: mc.inaccuracy,
          mistakes: mc.mistake,
          blunders: mc.blunder,
        }),
      }).catch(() => {});
    },
    [activeTitle, bookPliesCount, category, course.name, course.slug]
  );

  const finalizeIfGameOver = useCallback(
    (chess: Chess, lastMover: ColorSide, lastSan: string): boolean => {
      const pSide = playerSideRef.current;
      const fig = formatFigurine(lastSan, lastMover);

      if (chess.isCheckmate()) {
        const playerWon = lastMover === pSide;
        if (playerWon) {
          playChapterCompleteSound();
          setEvalCp(pSide === "white" ? 1500 : -1500);
          setResult({
            outcome: "win",
            reasonHu: `Sakk-matt a ${fig} lépéssel!`,
            reasonEn: `Checkmate with ${fig}!`,
            xpAwarded: 40,
          });
          setCoach({
            mood: "brilliant",
            eyebrow: isHu ? "SAKK-MATT — GYŐZELEM!" : "CHECKMATE — VICTORY!",
            movePill: `${fig} #`,
            message: isHu
              ? `Bravó! Sakk-mattot adtál a zárolt Stockfish (${lockedEloRef.current} Elo) ellen!`
              : `Brilliant! You checkmated locked Stockfish (${lockedEloRef.current} Elo)!`,
          });
          awardMatchXp(40);
          recordMatchStats("win", "checkmate");
        } else {
          playErrorSound();
          setEvalCp(pSide === "white" ? -1500 : 1500);
          setResult({
            outcome: "loss",
            reasonHu: `Stockfish mattot adott (${fig}).`,
            reasonEn: `Stockfish delivered checkmate (${fig}).`,
            xpAwarded: 10,
          });
          setCoach({
            mood: "error",
            eyebrow: isHu ? "SAKK-MATT — VERESÉG" : "CHECKMATE — DEFEAT",
            movePill: `${fig} #`,
            message: isHu
              ? `Stockfish (${lockedEloRef.current} Elo) mattot adott a ${fig} lépéssel. Nyisd meg az elemzőben, hogy lásd a fordulópontot!`
              : `Stockfish (${lockedEloRef.current} Elo) mated with ${fig}. Open the game in Analysis to spot the turning point!`,
          });
          awardMatchXp(10);
          recordMatchStats("loss", "checkmate");
        }
        setPhase("finished");
        return true;
      }

      if (
        chess.isStalemate() ||
        chess.isThreefoldRepetition() ||
        chess.isInsufficientMaterial() ||
        chess.isDraw()
      ) {
        playSuccessSound();
        setEvalCp(0);
        let reasonHu = "Döntetlen (50 lépéses szabály).";
        let reasonEn = "Draw (50-move rule).";
        let reasonKey = "50-move";
        if (chess.isStalemate()) {
          reasonHu = `Patt a ${fig} lépés után — döntetlen.`;
          reasonEn = `Stalemate after ${fig} — draw.`;
          reasonKey = "stalemate";
        } else if (chess.isThreefoldRepetition()) {
          reasonHu = "Döntetlen háromszoros állásismétléssel.";
          reasonEn = "Draw by threefold repetition.";
          reasonKey = "repetition";
        } else if (chess.isInsufficientMaterial()) {
          reasonHu = "Döntetlen elégtelen mattadó anyag miatt.";
          reasonEn = "Draw by insufficient mating material.";
          reasonKey = "insufficient";
        }
        setResult({
          outcome: "draw",
          reasonHu,
          reasonEn,
          xpAwarded: 20,
        });
        setCoach({
          mood: "warning",
          eyebrow: isHu ? "DÖNTETLEN" : "DRAW",
          movePill: fig,
          message: isHu ? reasonHu : reasonEn,
        });
        awardMatchXp(20);
        recordMatchStats("draw", reasonKey);
        setPhase("finished");
        return true;
      }

      return false;
    },
    [awardMatchXp, isHu, recordMatchStats]
  );

  const runBotMove = useCallback(
    async (fenForBot: string, token: number, elo: number) => {
      setBotThinking(true);
      try {
        const botUci = await getStockfish().getBestMoveForElo(fenForBot, elo);
        if (matchTokenRef.current !== token) return;

        const c = buildChessFromHistory(baseFenRef.current, allSansRef.current);
        if (c.isGameOver()) return;

        let applied = null;
        if (botUci && botUci.length >= 4 && botUci !== "(none)") {
          try {
            applied = c.move({
              from: botUci.slice(0, 2),
              to: botUci.slice(2, 4),
              promotion: botUci.length > 4 ? botUci[4] : undefined,
            });
          } catch {
            applied = null;
          }
        }
        // Guaranteed legal fallback so the bot can NEVER stall the board
        if (!applied) {
          const legal = c.moves({ verbose: true });
          if (legal.length > 0) {
            applied = c.move(legal[0]);
          }
        }

        if (applied && matchTokenRef.current === token) {
          const updatedSans = [...allSansRef.current, applied.san];
          allSansRef.current = updatedSans;
          setAllSans(updatedSans);
          setCurrentFen(c.fen());
          setLastMove([applied.from, applied.to]);

          const botSide: ColorSide = playerSideRef.current === "white" ? "black" : "white";
          finalizeIfGameOver(c, botSide, applied.san);
        }
      } catch (err) {
        console.error("[SparringWorkbench] Bot reply fallback triggered:", err);
        if (matchTokenRef.current !== token) return;
        const c = buildChessFromHistory(baseFenRef.current, allSansRef.current);
        const legal = c.moves({ verbose: true });
        if (legal.length > 0) {
          const fallback = c.move(legal[0]);
          if (fallback) {
            const updatedSans = [...allSansRef.current, fallback.san];
            allSansRef.current = updatedSans;
            setAllSans(updatedSans);
            setCurrentFen(c.fen());
            setLastMove([fallback.from, fallback.to]);
            const botSide: ColorSide = playerSideRef.current === "white" ? "black" : "white";
            finalizeIfGameOver(c, botSide, fallback.san);
          }
        }
      } finally {
        if (matchTokenRef.current === token) {
          setBotThinking(false);
        }
      }
    },
    [finalizeIfGameOver]
  );

  const startLockedMatch = useCallback(
    (overrideElo?: number) => {
      const eloToLock = overrideElo ?? selectedElo;
      const nextToken = matchTokenRef.current + 1;
      matchTokenRef.current = nextToken;

      let nextBaseFen: string | null = null;
      let nextSans: string[] = [];
      let nextLastMove: [string, string] | null = null;
      let nextSide: ColorSide = course.side;
      let introMsg = "";

      if (category === "endgame" && selectedEndgame) {
        nextBaseFen = selectedEndgame.fen;
        nextSans = [];
        nextLastMove = null;
        nextSide = selectedEndgame.orientation;
        introMsg = pickText(selectedEndgame.summary, locale);
      } else if (startMode === "fromStart") {
        nextBaseFen = null;
        nextSans = [];
        nextLastMove = null;
        nextSide = course.side;
        introMsg = isHu
          ? `Teljes parti az 1. lépéstől a zárolt Stockfish (${eloToLock} Elo) ellen! Használd a ${courseName} terveit.`
          : `Full game from move 1 against locked Stockfish (${eloToLock} Elo)! Play your ${courseName} repertoire.`;
      } else {
        const tab = computeLineTabiya(selectedLine);
        nextBaseFen = null;
        nextSans = tab.sans;
        nextLastMove = tab.lastMove;
        nextSide = course.side;
        const plan = pickBilingual(selectedLine.planSummary, selectedLine.planSummaryHu, locale);
        introMsg =
          plan ||
          (isHu
            ? `A variáció könyvlépései véget értek — játszd tovább a középjátékot a zárolt Stockfish (${eloToLock} Elo) ellen!`
            : `Opening theory complete — play the middlegame against locked Stockfish (${eloToLock} Elo)!`);
      }

      const startChess = buildChessFromHistory(nextBaseFen, nextSans);

      baseFenRef.current = nextBaseFen;
      allSansRef.current = nextSans;
      lockedEloRef.current = eloToLock;
      playerSideRef.current = nextSide;

      setLockedElo(eloToLock);
      setBaseFen(nextBaseFen);
      setBookPliesCount(nextSans.length);
      setAllSans(nextSans);
      setCurrentFen(startChess.fen());
      setLastMove(nextLastMove);
      setEvalCp(0);
      setResult(null);
      setSeqStep(null);
      setSeqIdx(-1);
      mistakeCountsRef.current = { good: 0, inaccuracy: 0, mistake: 0, blunder: 0 };
      setMistakeCounts({ good: 0, inaccuracy: 0, mistake: 0, blunder: 0 });
      setBotThinking(false);
      setPhase("playing");
      setCoach({
        mood: "coach",
        eyebrow: isHu
          ? `ZÁROLT MECCS • STOCKFISH ${eloToLock} ELO`
          : `LOCKED MATCH • STOCKFISH ${eloToLock} ELO`,
        message: introMsg,
      });

      const turnSide: ColorSide = startChess.turn() === "w" ? "white" : "black";
      if (!startChess.isGameOver() && turnSide !== nextSide) {
        void runBotMove(startChess.fen(), nextToken, eloToLock);
      }
    },
    [category, selectedEndgame, startMode, selectedLine, course.side, courseName, selectedElo, locale, isHu, runBotMove]
  );

  const handleUserMove = useCallback(
    async (move: { from: string; to: string; promotion?: string; san: string; uci: string }) => {
      if (phase !== "playing" || botThinking || seqStep) return;

      const token = matchTokenRef.current;
      const c = buildChessFromHistory(baseFenRef.current, allSansRef.current);
      const turnSide: ColorSide = c.turn() === "w" ? "white" : "black";
      if (c.isGameOver() || turnSide !== playerSideRef.current) return;

      const fenBefore = c.fen();
      const applied = c.move({ from: move.from, to: move.to, promotion: move.promotion });
      if (!applied) return;

      const afterUserFen = c.fen();
      const updatedSans = [...allSansRef.current, applied.san];
      allSansRef.current = updatedSans;
      setAllSans(updatedSans);
      setCurrentFen(afterUserFen);
      setLastMove([applied.from, applied.to]);

      // Check immediate game end by player's move
      if (finalizeIfGameOver(c, playerSideRef.current, applied.san)) {
        return;
      }

      // 1. Trigger Stockfish reply FIRST so the board responds briskly and never stalls!
      await runBotMove(afterUserFen, token, lockedEloRef.current);

      // 2. Non-blocking live Coach grading (runs AFTER bot already replied so user can even move immediately)
      if (coachEnabled && matchTokenRef.current === token) {
        const playedFig = formatFigurine(applied.san, playerSideRef.current);
        const pSide = playerSideRef.current;
        void (async () => {
          try {
            const evBefore = await getStockfish().evaluatePosition(fenBefore, { depth: 11, multiPv: 2 });
            if (matchTokenRef.current !== token) return;
            const evAfter = await getStockfish().evaluatePosition(afterUserFen, { depth: 11, multiPv: 1 });
            if (matchTokenRef.current !== token) return;

            setEvalCp(evAfter.whiteCp);

            const sign = pSide === "white" ? 1 : -1;
            const evalBeforeForSide = evBefore.whiteCp * sign;
            const evalAfterForSide = evAfter.whiteCp * sign;
            const cpLoss = Math.max(0, evalBeforeForSide - evalAfterForSide);
            const secondLine = evBefore.lines.find((l) => l.multipv === 2);
            const secondBestGapCp = secondLine
              ? Math.max(0, evalBeforeForSide - secondLine.whiteCp * sign)
              : null;

            const winBefore = cpToWinPct(evBefore.whiteCp, pSide);
            const winAfter = cpToWinPct(evAfter.whiteCp, pSide);
            const loss = Math.max(0, winBefore - winAfter);
            const cls = classifyMove({
              isBook: false,
              playedUci: move.uci,
              bestUci: evBefore.bestMoveUci,
              winPctLoss: loss,
              winPctBefore: winBefore,
              winPctAfter: winAfter,
              evalBeforeForSide,
              evalAfterForSide,
              mateBeforeForSide: evBefore.mateWhite !== null ? evBefore.mateWhite * sign : null,
              mateAfterForSide: evAfter.mateWhite !== null ? evAfter.mateWhite * sign : null,
              secondBestGapCp,
              ply: allSansRef.current.length,
            });

            setMistakeCounts((prev) => {
              const next = {
                good: prev.good + (cls === "best" || cls === "good" || cls === "brilliant" || cls === "great" || cls === "book" ? 1 : 0),
                inaccuracy: prev.inaccuracy + (cls === "inaccuracy" ? 1 : 0),
                mistake: prev.mistake + (cls === "mistake" ? 1 : 0),
                blunder: prev.blunder + (cls === "blunder" ? 1 : 0),
              };
              mistakeCountsRef.current = next;
              return next;
            });

            const bestFig = uciToFigurine(fenBefore, evBefore.bestMoveUci);
            const topPv =
              evBefore.lines[0]?.pvUci ?? (evBefore.bestMoveUci ? [evBefore.bestMoveUci] : []);
            const isBad = cls === "blunder" || cls === "mistake" || cls === "inaccuracy";

            // Auto-save real sparring blunders into the user's Personal FSRS Blunder Bank!
            if (cls === "blunder" && evBefore.bestMoveUci && evBefore.bestMoveUci !== move.uci) {
              const dropCp =
                pSide === "white"
                  ? Math.max(0, evBefore.whiteCp - evAfter.whiteCp)
                  : Math.max(0, evAfter.whiteCp - evBefore.whiteCp);
              fetch("/api/puzzles/personal", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: "save-single",
                  single: {
                    fen: fenBefore,
                    userMoveUci: move.uci,
                    bestMoveUci: evBefore.bestMoveUci,
                    bestLineUci: topPv.slice(0, 6),
                    evalDropCp: Math.round(dropCp),
                    phase: category === "endgame" ? "endgame" : "middlegame",
                    classification: "blunder",
                    openingName: course.name,
                    opponent: `Stockfish ${lockedEloRef.current} Elo`,
                    sourceType: "sparring",
                  },
                }),
              }).catch(() => {});
            }

            setCoach((prev) => {
              // Don't overwrite a final checkmate/draw banner
              if (matchTokenRef.current !== token) return prev;
              return {
                mood: cls === "blunder" ? "error" : isBad ? "warning" : "success",
                eyebrow: classifications[cls],
                movePill: playedFig,
                message: isBad
                  ? isHu
                    ? `A ${playedFig} lépés ${
                        cpLoss >= 120
                          ? `−${(cpLoss / 100).toFixed(1)} gyalognyi előnyt vesztett`
                          : `−${loss.toFixed(1)}% nyerési esélyt adott el`
                      }. Stockfish a ${bestFig} lépést javasolta — nézd meg lent a folytatást!`
                    : `${playedFig} lost ${
                        cpLoss >= 120
                          ? `−${(cpLoss / 100).toFixed(1)} eval`
                          : `${loss.toFixed(1)}% win chance`
                      }. Stockfish preferred ${bestFig} — inspect the line below!`
                  : isHu
                  ? `Pontos lépés (${playedFig}), tartod a tervet a ${lockedEloRef.current} Elo-s motor ellen.`
                  : `Solid move (${playedFig}), staying in control against Stockfish ${lockedEloRef.current}.`,
                classification: cls,
                badgeSquare: applied.to,
                bestArrow:
                  isBad && evBefore.bestMoveUci.length >= 4
                    ? [
                        {
                          orig: evBefore.bestMoveUci.slice(0, 2),
                          dest: evBefore.bestMoveUci.slice(2, 4),
                          brush: "green",
                        },
                      ]
                    : [],
                pvStartFen: fenBefore,
                pvUci: topPv,
              };
            });
          } catch {
            // Coach evaluation is optional — never disrupt active play
          }
        })();
      }
    },
    [phase, botThinking, seqStep, finalizeIfGameOver, runBotMove, coachEnabled, classifications, isHu]
  );

  const handleUndo = () => {
    if (phase !== "playing" || botThinking) return;
    const playedPlies = allSansRef.current.length - bookPliesCount;
    if (playedPlies <= 0) return;

    // Step back to player's turn (usually 2 plies, or 1 if player's move was last)
    const token = matchTokenRef.current + 1;
    matchTokenRef.current = token;

    let trimCount = playedPlies >= 2 ? 2 : 1;
    let candidate = allSansRef.current.slice(0, allSansRef.current.length - trimCount);
    let c = buildChessFromHistory(baseFenRef.current, candidate);
    const turnSide: ColorSide = c.turn() === "w" ? "white" : "black";
    if (turnSide !== playerSideRef.current && candidate.length > bookPliesCount) {
      trimCount += 1;
      candidate = allSansRef.current.slice(0, allSansRef.current.length - trimCount);
      c = buildChessFromHistory(baseFenRef.current, candidate);
    }

    allSansRef.current = candidate;
    setAllSans(candidate);
    setCurrentFen(c.fen());
    const hist = c.history({ verbose: true });
    const last = hist[hist.length - 1];
    setLastMove(last ? [last.from, last.to] : null);
    setSeqStep(null);
    setSeqIdx(-1);
    setCoach({
      mood: "coach",
      eyebrow: isHu ? "Visszalépés" : "Takeback",
      message: isHu
        ? "Visszaléptél az előző állásba — próbálj ki egy erősebb folytatást!"
        : "Stepped back to your previous position — try a stronger continuation!",
    });
  };

  const handleResign = () => {
    if (phase !== "playing") return;
    recordMatchStats("loss", "resign");
    matchTokenRef.current += 1;
    setBotThinking(false);
    playErrorSound();
    setResult({
      outcome: "loss",
      reasonHu: "Feladtad a partit.",
      reasonEn: "You resigned the game.",
      xpAwarded: 5,
    });
    setCoach({
      mood: "error",
      eyebrow: isHu ? "FELADÁS — PARTI VÉGE" : "RESIGNED — GAME OVER",
      message: isHu
        ? `A meccs véget ért a zárolt Stockfish (${lockedElo} Elo) ellen. Elemezd ki a partit, vagy kérj visszavágót!`
        : `Match finished against locked Stockfish (${lockedElo} Elo). Analyze the game or hit Rematch!`,
    });
    setPhase("finished");
  };

  const handleBackToSetup = () => {
    matchTokenRef.current += 1;
    setBotThinking(false);
    setSeqStep(null);
    setSeqIdx(-1);
    setResult(null);
    setPhase("setup");
  };

  const handleOpenAnalysis = () => {
    const resLabel =
      result?.outcome === "win"
        ? isHu
          ? "Győzelem"
          : "Win"
        : result?.outcome === "draw"
        ? isHu
          ? "Döntetlen"
          : "Draw"
        : isHu
        ? "Vereség"
        : "Loss";

    const payload: AnalysisImportPayload = {
      title: `${courseName} — ${activeTitle}`,
      subtitle: `vs Stockfish ${lockedElo} Elo • ${resLabel}`,
      orientation: playerSideRef.current,
      baseFen: baseFenRef.current,
      moves: allSansRef.current,
      bookPlies: bookPliesCount,
      opponentElo: lockedElo,
      resultLabel: resLabel,
      autoReview: !baseFenRef.current,
    };

    try {
      window.sessionStorage.setItem(ANALYSIS_IMPORT_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
    router.push("/analysis?from=spar");
  };

  // Filtered variations for setup list
  const filteredLines = useMemo(() => {
    return course.lines
      .map((line, idx) => ({ line, idx }))
      .filter(({ line }) => {
        if (tierFilter === "all") return true;
        if (tierFilter === "midend") {
          return (
            line.chapterType === "middlegame" ||
            line.chapterType === "endgame" ||
            line.chapterType === "tactics" ||
            line.chapterType === "trap"
          );
        }
        return line.eloTier === tierFilter;
      });
  }, [course.lines, tierFilter]);

  // Scoresheet pairs during active/finished match
  const scorePairs = useMemo(() => {
    const pairs: Array<{
      num: number;
      white?: { san: string; isBook: boolean };
      black?: { san: string; isBook: boolean };
    }> = [];

    if (baseFen) {
      // Endgame FEN may start with Black to move
      const startsBlack = baseFen.split(" ")[1] === "b";
      const startMoveNum = parseInt(baseFen.split(" ")[5] || "1", 10) || 1;
      let i = 0;
      let moveNum = startMoveNum;
      if (startsBlack && allSans.length > 0) {
        pairs.push({
          num: moveNum,
          black: { san: formatFigurine(allSans[0], "black"), isBook: false },
        });
        i = 1;
        moveNum += 1;
      }
      while (i < allSans.length) {
        pairs.push({
          num: moveNum,
          white: { san: formatFigurine(allSans[i], "white"), isBook: false },
          black: allSans[i + 1]
            ? { san: formatFigurine(allSans[i + 1], "black"), isBook: false }
            : undefined,
        });
        i += 2;
        moveNum += 1;
      }
      return pairs;
    }

    for (let i = 0; i < allSans.length; i += 2) {
      pairs.push({
        num: i / 2 + 1,
        white: { san: formatFigurine(allSans[i], "white"), isBook: i < bookPliesCount },
        black: allSans[i + 1]
          ? { san: formatFigurine(allSans[i + 1], "black"), isBook: i + 1 < bookPliesCount }
          : undefined,
      });
    }
    return pairs;
  }, [allSans, baseFen, bookPliesCount]);

  const sparPliesPlayed = Math.max(0, allSans.length - bookPliesCount);
  const displayFen = phase === "setup" ? previewData.fen : seqStep ? seqStep.fenAfter : currentFen;
  const displayLastMove =
    phase === "setup"
      ? previewData.lastMove
      : seqStep
      ? ([seqStep.from, seqStep.to] as [string, string])
      : lastMove;
  const displayArrows =
    phase === "setup"
      ? previewData.arrows
      : seqStep
      ? []
      : coach?.bestArrow ?? [];
  const displayHighlights = phase === "setup" ? previewData.highlights : [];

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* LEFT: BOARD + EVAL BAR + CHESS.COM-STYLE CAPTURED PIECES BARS */}
      <div className="mx-auto w-full max-w-[780px] lg:col-span-6">
        {(() => {
          const topSide: ColorSide = activePlayerSide === "white" ? "black" : "white";
          const turnSide: ColorSide = displayFen.split(" ")[1] === "b" ? "black" : "white";
          const shownElo = phase === "setup" ? selectedElo : lockedElo;
          const baseline = phase === "setup"
            ? category === "endgame" && selectedEndgame
              ? selectedEndgame.fen
              : null
            : baseFen;
          return (
            <div className="flex gap-2">
              <div className="py-9">
                <EvalBar whiteCp={phase === "setup" ? 0 : evalCp} orientation={activePlayerSide} />
              </div>
              <div className="flex-1 space-y-1.5">
                <PlayerMaterialBar
                  fen={displayFen}
                  baselineFen={baseline}
                  side={topSide}
                  label={`Stockfish (${shownElo} Elo)`}
                  isTurn={phase === "playing" && turnSide === topSide}
                />
                <InteractiveBoard
                  fen={displayFen}
                  orientation={activePlayerSide}
                  interactive={phase === "playing" && !botThinking && !seqStep}
                  allowedColor={activePlayerSide}
                  lastMove={displayLastMove}
                  arrows={displayArrows}
                  highlights={displayHighlights}
                  moveBadge={
                    phase === "playing" && !seqStep && coach?.classification && coach.badgeSquare
                      ? { square: coach.badgeSquare, classification: coach.classification }
                      : null
                  }
                  boardTheme={boardTheme}
                  onMove={handleUserMove}
                />
                <PlayerMaterialBar
                  fen={displayFen}
                  baselineFen={baseline}
                  side={activePlayerSide}
                  label={isHu ? "Te" : "You"}
                  sublabel={
                    activePlayerSide === "white"
                      ? isHu
                        ? "Világos"
                        : "White"
                      : isHu
                      ? "Fekete"
                      : "Black"
                  }
                  isTurn={phase === "playing" && turnSide === activePlayerSide}
                />
              </div>
            </div>
          );
        })()}
      </div>

      {/* RIGHT: STRUCTURED 3-PHASE SPARRING & ENDGAME PANEL (Fixed 680px height = zero jump) */}
      <div className="panel flex flex-col overflow-hidden lg:col-span-6 lg:h-[780px]">
        {/* ================= PHASE 1: CLEAR SETUP & ELO SELECTION ================= */}
        {phase === "setup" && (
          <>
            {/* Top Mode Switcher: Middlegame Variations vs. Characteristic Endgames */}
            <div className="grid shrink-0 grid-cols-2 border-b border-[var(--line)] bg-[var(--surface-2)]">
              <button
                type="button"
                onClick={() => setCategory("middlegame")}
                className={`flex items-center justify-center gap-2 border-r border-[var(--line)] px-3 py-3 text-xs font-bold transition ${
                  category === "middlegame"
                    ? "bg-[var(--surface)] text-[var(--accent)] shadow-[inset_0_-2px_0_0_var(--accent)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Swords className="h-3.5 w-3.5" />
                <span>
                  {isHu ? "Középjáték Sparring" : "Middlegame Spar"} ({course.lines.length})
                </span>
              </button>
              <button
                type="button"
                disabled={endgames.length === 0}
                onClick={() => {
                  setCategory("endgame");
                  if (selectedEndgame) setSelectedElo(selectedEndgame.recommendedElo);
                }}
                className={`flex items-center justify-center gap-2 px-3 py-3 text-xs font-bold transition disabled:opacity-40 ${
                  category === "endgame"
                    ? "bg-[var(--surface)] text-[var(--brass)] shadow-[inset_0_-2px_0_0_var(--brass)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                <span>
                  {isHu ? "Végjáték Edzés" : "Endgame Drills"} ({endgames.length})
                </span>
              </button>
            </div>

            {/* Scrollable Setup Body */}
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              {/* STEP 1: Choose Variation OR Endgame */}
              {category === "middlegame" ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                      {isHu
                        ? `1. Válassz variációt (${course.lines.length} db)`
                        : `1. Pick Any Variation (${course.lines.length})`}
                    </span>
                    <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                      {[
                        { id: "all", label: isHu ? "Mind" : "All" },
                        { id: "600–1000", label: "600" },
                        { id: "1000–1400", label: "1000" },
                        { id: "1400–1800", label: "1400" },
                        { id: "1800–2000+", label: "1800+" },
                        { id: "midend", label: isHu ? "Csapda/Közép" : "Trap/Mid" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setTierFilter(f.id)}
                          className={`rounded-[3px] px-1.5 py-0.5 font-bold ${
                            tierFilter === f.id
                              ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                              : "bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="max-h-44 divide-y divide-[var(--line)] overflow-y-auto rounded-[4px] border border-[var(--line)] bg-[var(--bg)]">
                    {filteredLines.map(({ line, idx }) => {
                      const active = idx === selectedLineIdx;
                      return (
                        <button
                          key={line.id}
                          type="button"
                          onClick={() => setSelectedLineIdx(idx)}
                          className={`flex w-full items-start justify-between gap-2 px-3 py-2 text-left transition ${
                            active
                              ? "bg-[var(--accent-soft)] text-[var(--ink)]"
                              : "text-[var(--ink-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {line.eloTier && (
                                <span className="font-mono text-[10px] font-bold text-[var(--brass)]">
                                  [{line.eloTier}]
                                </span>
                              )}
                              <span className="truncate text-xs font-bold text-[var(--ink)]">
                                {pickBilingual(line.name, line.nameHu, locale)}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-[var(--ink-muted)]">
                              {pickBilingual(line.subtitle, line.subtitleHu, locale)}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] text-[var(--ink-faint)]">
                            {Math.ceil(line.moves.length / 2)}m
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Start position toggle: Tabiya vs. Move 1 */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setStartMode("tabiya")}
                      className={`rounded-[4px] border px-2.5 py-2 text-left transition ${
                        startMode === "tabiya"
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                          : "border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-muted)]"
                      }`}
                    >
                      <div className="text-xs font-bold">
                        {isHu ? "Variáció tabiyájából" : "From Variation Tabiya"}
                      </div>
                      <div className="font-mono text-[10px] text-[var(--ink-muted)]">
                        {isHu
                          ? `${selectedLine.moves.length} könyvlépés után`
                          : `After ${selectedLine.moves.length} book plies`}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStartMode("fromStart")}
                      className={`rounded-[4px] border px-2.5 py-2 text-left transition ${
                        startMode === "fromStart"
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                          : "border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-muted)]"
                      }`}
                    >
                      <div className="text-xs font-bold">
                        {isHu ? "1. lépéstől (teljes)" : "From Move 1 (Full)"}
                      </div>
                      <div className="font-mono text-[10px] text-[var(--ink-muted)]">
                        {isHu ? "Teljes nyitás + középjáték" : "Full opening + middlegame"}
                      </div>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="font-mono text-[11px] font-bold text-[var(--brass)] uppercase">
                    {isHu
                      ? `1. Válassz karakterisztikus végjátékot (${endgames.length} db)`
                      : `1. Pick a Characteristic Endgame (${endgames.length})`}
                  </div>
                  <div className="space-y-2">
                    {endgames.map((eg, idx) => {
                      const active = idx === selectedEndgameIdx;
                      return (
                        <button
                          key={eg.id}
                          type="button"
                          onClick={() => {
                            setSelectedEndgameIdx(idx);
                            setSelectedElo(eg.recommendedElo);
                          }}
                          className={`w-full rounded-[4px] border p-3 text-left transition ${
                            active
                              ? "border-[var(--brass)] bg-[var(--brass-soft)]"
                              : "border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--ink)]">
                              {pickText(eg.title, locale)}
                            </span>
                            <span className="shrink-0 rounded-[2px] border border-[var(--brass)]/50 bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--brass)]">
                              {eg.objective === "win"
                                ? isHu
                                  ? "NYERÉS"
                                  : "WIN"
                                : isHu
                                ? "DÖNTETLEN"
                                : "DRAW"}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                            {pickText(eg.summary, locale)}
                          </p>
                          <div className="mt-1.5 font-mono text-[10px] text-[var(--ink-faint)]">
                            {isHu ? "Ajánlott szint:" : "Recommended:"} Stockfish {eg.recommendedElo} Elo
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: Pick & Lock Stockfish Strength */}
              <div className="space-y-2 border-t border-[var(--line)] pt-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                    {isHu
                      ? "2. Válaszd ki a zárolandó Stockfish szintet"
                      : "2. Select Stockfish Elo to Lock"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[var(--accent)]">
                    <Lock className="h-3 w-3" />
                    {selectedElo} Elo
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {ELO_PRESETS.map((preset) => {
                    const active = selectedElo === preset.elo;
                    const isRecommended =
                      category === "endgame" &&
                      selectedEndgame &&
                      Math.abs(selectedEndgame.recommendedElo - preset.elo) <= 100;
                    return (
                      <button
                        key={preset.elo}
                        type="button"
                        onClick={() => setSelectedElo(preset.elo)}
                        className={`rounded-[4px] border px-2 py-2 text-center transition ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                            : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--line-strong)]"
                        }`}
                      >
                        <div className="font-mono text-xs font-bold">{preset.elo}</div>
                        <div
                          className={`text-[10px] ${
                            active ? "opacity-90" : "text-[var(--ink-muted)]"
                          }`}
                        >
                          {isHu ? preset.hu : preset.en}
                          {isRecommended && !active ? " ★" : ""}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live Coach Toggle */}
                <label className="flex cursor-pointer items-center justify-between rounded-[4px] border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-xs">
                  <span className="font-semibold text-[var(--ink)]">
                    {isHu
                      ? "Élő Stockfish edző-értékelés lépésenként"
                      : "Live Stockfish coach grading per move"}
                  </span>
                  <input
                    type="checkbox"
                    checked={coachEnabled}
                    onChange={(e) => setCoachEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                </label>
              </div>
            </div>

            {/* Pinned Start & Lock Footer */}
            <div className="mt-auto shrink-0 border-t border-[var(--line)] bg-[var(--surface-2)] p-4">
              <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-[var(--ink-muted)]">
                <span>
                  {isHu ? "Színed:" : "Playing as:"}{" "}
                  <strong className="text-[var(--ink)]">
                    {previewData.side === "white"
                      ? isHu
                        ? "Világos"
                        : "White"
                      : isHu
                      ? "Fekete"
                      : "Black"}
                  </strong>
                </span>
                <span>
                  {previewData.turnSide === previewData.side
                    ? isHu
                      ? "Te kezdesz"
                      : "Your move first"
                    : isHu
                    ? "Stockfish kezd"
                    : "Stockfish moves first"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => startLockedMatch()}
                className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>
                  {isHu
                    ? `Sparring indítása • Stockfish ${selectedElo} Elo zárolása`
                    : `Start Sparring • Lock Stockfish ${selectedElo} Elo`}
                </span>
              </button>
            </div>
          </>
        )}

        {/* ================= PHASE 2 & 3: LOCKED ACTIVE MATCH / CLEAR RESULT ================= */}
        {(phase === "playing" || phase === "finished") && (
          <>
            {/* Always-Visible Locked Elo Match Header */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-[3px] border border-[var(--brass)] bg-[var(--brass-soft)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--brass)]">
                  <Lock className="h-3 w-3" />
                  Stockfish {lockedElo} Elo
                </span>
                <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                  {category === "endgame"
                    ? isHu
                      ? "Végjáték"
                      : "Endgame"
                    : isHu
                    ? "Középjáték"
                    : "Middlegame"}
                </span>
              </div>

              {phase === "playing" ? (
                <span
                  className={`font-mono text-[11px] font-bold ${
                    botThinking ? "animate-pulse text-[var(--brass)]" : "text-[var(--accent)]"
                  }`}
                >
                  {botThinking
                    ? isHu
                      ? "Stockfish gondolkodik..."
                      : "Stockfish thinking..."
                    : isHu
                    ? "● Te lépsz"
                    : "● Your move"}
                </span>
              ) : (
                <span className="font-mono text-[11px] font-bold text-[var(--ink)] uppercase">
                  {isHu ? "Meccs vége" : "Match Finished"}
                </span>
              )}
            </div>

            {/* Fixed-height Coach Bubble */}
            {coach && (
              <CoachBubble
                fixedHeight="compact"
                mood={coach.mood}
                eyebrow={coach.eyebrow}
                headline={activeTitle}
                movePill={coach.movePill}
                message={coach.message}
              />
            )}

            {/* Scrollable Center: Result Card / Best Sequence / Live Scoresheet */}
            <div className="min-h-0 flex-1 overflow-y-auto">
              {/* PROMINENT FINISHED RESULT CARD */}
              {phase === "finished" && result && (
                <div
                  className={`border-b p-4 ${
                    result.outcome === "win"
                      ? "border-[var(--accent)]/50 bg-[var(--accent-soft)]"
                      : result.outcome === "draw"
                      ? "border-[var(--brass)]/50 bg-[var(--brass-soft)]"
                      : "border-[var(--crimson)]/50 bg-[var(--crimson-soft)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {result.outcome === "win" ? (
                        <Trophy className="h-6 w-6 shrink-0 text-[var(--accent)]" />
                      ) : result.outcome === "draw" ? (
                        <CheckCircle2 className="h-6 w-6 shrink-0 text-[var(--brass)]" />
                      ) : (
                        <Flag className="h-6 w-6 shrink-0 text-[var(--crimson)]" />
                      )}
                      <div>
                        <div className="font-editorial text-xl font-semibold text-[var(--ink)]">
                          {result.outcome === "win"
                            ? isHu
                              ? "Győzelem!"
                              : "Victory!"
                            : result.outcome === "draw"
                            ? isHu
                              ? "Döntetlen"
                              : "Draw"
                            : isHu
                            ? "Vereség"
                            : "Defeat"}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          {isHu ? result.reasonHu : result.reasonEn}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-[3px] border border-[var(--brass)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--brass)]">
                      +{result.xpAwarded} XP
                    </span>
                  </div>

                  {/* Match Metrics Strip */}
                  <div className="mt-3 grid grid-cols-3 divide-x divide-[var(--line)] border border-[var(--line)] bg-[var(--surface)] text-center font-mono">
                    <div className="py-2">
                      <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                        {isHu ? "Zárolt bot" : "Locked Bot"}
                      </div>
                      <div className="text-xs font-bold text-[var(--brass)]">SF {lockedElo}</div>
                    </div>
                    <div className="py-2">
                      <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                        {isHu ? "Lépések" : "Spar Moves"}
                      </div>
                      <div className="text-xs font-bold text-[var(--ink)]">
                        {Math.ceil(sparPliesPlayed / 2)}
                      </div>
                    </div>
                    <div className="py-2">
                      <div className="text-[10px] text-[var(--ink-muted)] uppercase">
                        {isHu ? "Bakik / Hibák" : "Blunders"}
                      </div>
                      <div className="text-xs font-bold text-[var(--ink)]">
                        {mistakeCounts.blunder} / {mistakeCounts.mistake}
                      </div>
                    </div>
                  </div>

                  {/* Clear Post-Game Actions: Analyze / Rematch / New Setup */}
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleOpenAnalysis}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-[var(--accent)] px-3.5 py-2.5 text-xs font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
                    >
                      <BarChart3 className="h-4 w-4" />
                      {isHu ? "Parti elemzése (Stockfish 19)" : "Analyze Game (Stockfish 19)"}
                    </button>
                    <button
                      type="button"
                      onClick={() => startLockedMatch(lockedElo)}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--accent)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {isHu ? "Visszavágó" : "Rematch"}
                    </button>
                  </div>
                </div>
              )}

              {/* Best Sequence Inspector (when coach finds a better line) */}
              {phase === "playing" && coach?.pvStartFen && coach.pvUci && coach.pvUci.length > 0 && (
                <div className="border-b border-[var(--line)] p-3">
                  <SequencePlayer
                    startFen={coach.pvStartFen}
                    pvUci={coach.pvUci}
                    label={bestSequenceLabel}
                    isActive={seqStep !== null}
                    activeStepIdx={seqIdx}
                    onPreviewStep={(step, idx) => {
                      setSeqStep(step);
                      setSeqIdx(idx);
                    }}
                  />
                </div>
              )}

              {/* Endgame Key Rules Reminder */}
              {category === "endgame" && selectedEndgame && phase === "playing" && (
                <div className="border-b border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-xs text-[var(--ink-muted)]">
                  <div className="mb-1 font-mono text-[10px] font-bold text-[var(--brass)] uppercase">
                    {isHu ? "Végjáték kulcsszabályok" : "Endgame Key Rules"}
                  </div>
                  <ul className="space-y-0.5">
                    {selectedEndgame.keyRules.map((rule, i) => (
                      <li key={i}>• {pickText(rule, locale)}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Live Two-Column Chess Scoresheet */}
              <div className="bg-[var(--bg)]">
                <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface-2)] px-3 py-1.5 font-mono text-[10px] font-bold text-[var(--ink-muted)] uppercase">
                  <span>{isHu ? "Játszma lépései" : "Match Scoresheet"}</span>
                  <span>
                    {allSans.length} {isHu ? "fél-lépés" : "plies"}
                  </span>
                </div>
                {scorePairs.length === 0 ? (
                  <div className="px-4 py-6 text-center font-mono text-xs text-[var(--ink-faint)]">
                    {isHu ? "Húzd meg az első lépést a táblán!" : "Play your first move on the board!"}
                  </div>
                ) : (
                  <div className="font-mono text-xs">
                    {scorePairs.map((pair) => (
                      <div
                        key={pair.num}
                        className="grid grid-cols-12 border-b border-[var(--line)]/50"
                      >
                        <span className="col-span-2 bg-[var(--surface-2)] px-2 py-1 text-right text-[11px] text-[var(--ink-faint)]">
                          {pair.num}.
                        </span>
                        <span
                          className={`col-span-5 px-2.5 py-1 ${
                            pair.white?.isBook
                              ? "text-[var(--ink-muted)]"
                              : "font-bold text-[var(--ink)]"
                          }`}
                        >
                          {pair.white?.san ?? "..."}
                        </span>
                        <span
                          className={`col-span-5 px-2.5 py-1 ${
                            pair.black?.isBook
                              ? "text-[var(--ink-muted)]"
                              : "font-bold text-[var(--ink)]"
                          }`}
                        >
                          {pair.black?.san ?? ""}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Pinned Bottom Match Controls */}
            <div className="mt-auto flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] bg-[var(--surface-2)] px-4 py-3">
              {phase === "playing" ? (
                <>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={botThinking || sparPliesPlayed === 0}
                      onClick={handleUndo}
                      className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink)] disabled:opacity-40"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      {isHu ? "Vissza" : "Undo"}
                    </button>
                    <button
                      type="button"
                      disabled={botThinking}
                      onClick={handleResign}
                      className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--crimson)]/50 bg-[var(--crimson-soft)] px-2.5 py-1.5 text-xs font-bold text-[var(--crimson)] disabled:opacity-40"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      {isHu ? "Feladás" : "Resign"}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleBackToSetup}
                    className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    <Settings2 className="h-3.5 w-3.5" />
                    {isHu ? "Beállítás / Elo" : "Setup / Elo"}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleBackToSetup}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]"
                  >
                    <Settings2 className="h-3.5 w-3.5" />
                    {isHu ? "Másik variáció / Elo választása" : "Pick Another Variation / Elo"}
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenAnalysis}
                    className="inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-ink)]"
                  >
                    <BarChart3 className="h-3.5 w-3.5" />
                    {isHu ? "Elemzés" : "Analyze"}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
