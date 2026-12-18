"use client";

import React, { useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import { Copy, Flag, HelpCircle, RotateCcw, Undo2 } from "lucide-react";
import type { BoardArrow, ColorSide, MoveClassification } from "@/types/chess";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { EvalBar } from "@/components/chess/EvalBar";
import { PlayerMaterialBar } from "@/components/chess/CapturedPiecesBar";
import { CoachBubble, type CoachMood } from "@/components/chess/CoachBubble";
import { SequencePlayer } from "@/components/chess/SequencePlayer";
import { useAppContext } from "@/components/layout/AppShell";
import { getStockfish } from "@/lib/stockfish/engine";
import { classifyMove, cpToWinPct } from "@/lib/stockfish/game-review";
import { detectOpeningFromMoves } from "@/lib/eco";
import { matchOpeningCourse } from "@/data/openings";
import { formatFigurine, uciToFigurine, type SequenceStep } from "@/lib/notation";

const BOTS = [
  { id: "pete", name: "Pawn Pusher Pete", elo: 600 },
  { id: "riley", name: "Club Rookie Riley", elo: 800 },
  { id: "tessa", name: "Tactical Tessa", elo: 1000 },
  { id: "paul", name: "Positional Paul", elo: 1200 },
  { id: "clara", name: "Candidate Clara", elo: 1500 },
  { id: "eric", name: "Expert Eric", elo: 1800 },
  { id: "maya", name: "Master Maya", elo: 2000 },
  { id: "forge", name: "IM Atelier", elo: 2250 },
  { id: "gm", name: "Stockfish 19 GM", elo: 2400 },
];

export default function PlayBotsPage() {
  const { boardTheme, locale, t } = useAppContext();
  const [botId, setBotId] = useState(BOTS[0].id);
  const [userSide, setUserSide] = useState<ColorSide>("white");
  const [coachMode, setCoachMode] = useState(true);

  const [chess, setChess] = useState(() => new Chess());
  const [fen, setFen] = useState(() => new Chess().fen());
  const [lastMove, setLastMove] = useState<[string, string] | null>(null);
  const [hintArrows, setHintArrows] = useState<BoardArrow[]>([]);
  const [thinking, setThinking] = useState(false);
  const [evalCp, setEvalCp] = useState(0);
  const [mateWhite, setMateWhite] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const [coachFeedback, setCoachFeedback] = useState<{
    mood: CoachMood;
    eyebrow: string;
    movePill?: string;
    message: string;
    classification?: MoveClassification;
    badgeSquare?: string;
    pvStartFen?: string;
    pvUci?: string[];
  }>({
    mood: "coach",
    eyebrow: "Stockfish 19",
    message: "",
  });

  const [seqStep, setSeqStep] = useState<SequenceStep | null>(null);
  const [seqIdx, setSeqIdx] = useState(-1);
  const [resigned, setResigned] = useState(false);

  const mistakeCountsRef = useRef({ good: 0, inaccuracy: 0, mistake: 0, blunder: 0 });
  const recordedGameRef = useRef(false);

  const bot = BOTS.find((b) => b.id === botId) ?? BOTS[0];

  const recordBotMatch = (
    finishedChess: Chess,
    outcome: "win" | "loss" | "draw",
    reason: string
  ) => {
    if (recordedGameRef.current) return;
    recordedGameRef.current = true;
    const movesHist = finishedChess.history();
    const detected = detectOpeningFromMoves(movesHist);
    const openingName = detected.opening?.name || "Free Play";
    const matched = detected.opening ? matchOpeningCourse(openingName, userSide) : null;
    const mc = mistakeCountsRef.current;

    fetch("/api/stats/stockfish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "bot-play",
        courseSlug: matched?.slug ?? "",
        openingName,
        variationName: `${bot.name} (${bot.elo} Elo)`,
        userSide,
        stockfishElo: bot.elo,
        outcome,
        reason,
        plies: movesHist.length,
        goodMoves: mc.good,
        inaccuracies: mc.inaccuracy,
        mistakes: mc.mistake,
        blunders: mc.blunder,
      }),
    }).catch(() => {});
  };

  const resetGame = (newSide = userSide) => {
    const c = new Chess();
    mistakeCountsRef.current = { good: 0, inaccuracy: 0, mistake: 0, blunder: 0 };
    recordedGameRef.current = false;
    setResigned(false);
    setUserSide(newSide);
    setChess(c);
    setFen(c.fen());
    setLastMove(null);
    setHintArrows([]);
    setEvalCp(0);
    setMateWhite(null);
    setThinking(false);
    setSeqStep(null);
    setSeqIdx(-1);
    setCoachFeedback({
      mood: "coach",
      eyebrow: `${bot.name} (${bot.elo} Elo)`,
      message:
        locale === "hu"
          ? "Minden lépésedet élőben értékeli a Stockfish edző — ha bakizol, rögtön visszaléphetsz és megnézheted a legjobb folytatást."
          : "Every move is graded live by Stockfish. If you slip, undo immediately and inspect the best line.",
    });
  };

  useEffect(() => {
    if (chess.isGameOver() || thinking) return;
    const turnSide: ColorSide = chess.turn() === "w" ? "white" : "black";
    if (turnSide === userSide || chess.history().length > 0) return;

    let cancelled = false;
    setThinking(true);
    getStockfish()
      .getBestMoveForElo(fen, bot.elo)
      .then((uci) => {
        if (cancelled || !uci) return;
        const next = new Chess();
        next.loadPgn(chess.pgn());
        const m = next.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.length > 4 ? uci[4] : undefined,
        });
        if (m) {
          setChess(next);
          setFen(next.fen());
          setLastMove([m.from, m.to]);
        }
      })
      .finally(() => {
        if (!cancelled) setThinking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fen, chess, userSide, bot.elo, thinking]);

  const handleUserMove = async (move: { from: string; to: string; promotion?: string; san: string; uci: string }) => {
    if (thinking || chess.isGameOver() || seqStep) return;
    const fenBefore = fen;
    const next = new Chess();
    next.loadPgn(chess.pgn());
    const m = next.move({ from: move.from, to: move.to, promotion: move.promotion });
    if (!m) return;

    const playedFig = formatFigurine(m.san, userSide);
    setChess(next);
    setFen(next.fen());
    setLastMove([m.from, m.to]);
    setHintArrows([]);

    if (next.isCheckmate()) {
      setEvalCp(userSide === "white" ? 1500 : -1500);
      setCoachFeedback({
        mood: "brilliant",
        eyebrow: t.openings.checkmateWin,
        movePill: `${playedFig} #`,
        message: locale === "hu" ? `Matt! Legyőzted ${bot.name} (${bot.elo} Elo) botot.` : `Checkmate! You defeated ${bot.name} (${bot.elo} Elo).`,
      });
      recordBotMatch(next, "win", "checkmate");
      return;
    }
    if (next.isDraw() || next.isStalemate()) {
      setEvalCp(0);
      setCoachFeedback({
        mood: "warning",
        eyebrow: next.isStalemate() ? t.openings.stalemate : t.openings.draw,
        movePill: playedFig,
        message: locale === "hu" ? "A parti döntetlennel zárult." : "Game ended in a draw.",
      });
      recordBotMatch(next, "draw", next.isStalemate() ? "stalemate" : "draw");
      return;
    }

    setThinking(true);
    try {
      if (coachMode) {
        const [evBefore, evAfter] = await Promise.all([
          getStockfish().evaluatePosition(fenBefore, { depth: 11, multiPv: 2 }),
          getStockfish().evaluatePosition(next.fen(), { depth: 11, multiPv: 1 }),
        ]);
        setEvalCp(evAfter.whiteCp);
        setMateWhite(evAfter.mateWhite);

        const sign = userSide === "white" ? 1 : -1;
        const evalBeforeForSide = evBefore.whiteCp * sign;
        const evalAfterForSide = evAfter.whiteCp * sign;
        const cpLoss = Math.max(0, evalBeforeForSide - evalAfterForSide);
        const secondLine = evBefore.lines.find((l) => l.multipv === 2);
        const secondBestGapCp = secondLine
          ? Math.max(0, evalBeforeForSide - secondLine.whiteCp * sign)
          : null;

        const winBefore = cpToWinPct(evBefore.whiteCp, userSide);
        const winAfter = cpToWinPct(evAfter.whiteCp, userSide);
        const loss = Math.max(0, winBefore - winAfter);
        const cls = classifyMove({
          isBook: next.history().length <= 4 && loss < 5 && cpLoss < 60,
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
          ply: next.history().length,
        });
        if (cls === "blunder") mistakeCountsRef.current.blunder += 1;
        else if (cls === "mistake") mistakeCountsRef.current.mistake += 1;
        else if (cls === "inaccuracy") mistakeCountsRef.current.inaccuracy += 1;
        else mistakeCountsRef.current.good += 1;

        const bestFig = uciToFigurine(fenBefore, evBefore.bestMoveUci);
        const isBad = cls === "blunder" || cls === "mistake" || cls === "inaccuracy";
        const pv = evBefore.lines[0]?.pvUci ?? (evBefore.bestMoveUci ? [evBefore.bestMoveUci] : []);

        if (cls === "blunder" && evBefore.bestMoveUci && evBefore.bestMoveUci !== move.uci) {
          const dropCp =
            userSide === "white"
              ? Math.max(0, evBefore.whiteCp - evAfter.whiteCp)
              : Math.max(0, evAfter.whiteCp - evBefore.whiteCp);
          const det = detectOpeningFromMoves(next.history());
          fetch("/api/puzzles/personal", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "save-single",
              single: {
                fen: fenBefore,
                userMoveUci: move.uci,
                bestMoveUci: evBefore.bestMoveUci,
                bestLineUci: pv.slice(0, 6),
                evalDropCp: Math.round(dropCp),
                phase: next.history().length <= 16 ? "opening" : "middlegame",
                classification: "blunder",
                openingName: det.opening?.name || "Bot Sparring",
                opponent: `${bot.name} (${bot.elo} Elo)`,
                sourceType: "sparring",
              },
            }),
          }).catch(() => {});
        }

        if (isBad && evBefore.bestMoveUci.length >= 4) {
          setHintArrows([{ orig: evBefore.bestMoveUci.slice(0, 2), dest: evBefore.bestMoveUci.slice(2, 4), brush: "green" }]);
        }

        setCoachFeedback({
          mood: cls === "blunder" ? "error" : isBad ? "warning" : "success",
          eyebrow: t.classifications[cls],
          movePill: playedFig,
          message: isBad
            ? locale === "hu"
              ? `A ${playedFig} lépés −${loss.toFixed(1)}% esélyt vesztett. A jobb lépés ${bestFig} volt — lépj vissza vagy játszd le lent a vonalat.`
              : `${playedFig} dropped ${loss.toFixed(1)}% win chance. Stockfish preferred ${bestFig}.`
            : locale === "hu"
            ? `Pontos lépés (${playedFig}).`
            : `Solid move (${playedFig}).`,
          classification: cls,
          badgeSquare: m.to,
          pvStartFen: fenBefore,
          pvUci: pv,
        });
      }

      if (!next.isGameOver()) {
        const replyUci = await getStockfish().getBestMoveForElo(next.fen(), bot.elo);
        if (replyUci) {
          const afterBot = new Chess();
          afterBot.loadPgn(next.pgn());
          const rm = afterBot.move({
            from: replyUci.slice(0, 2),
            to: replyUci.slice(2, 4),
            promotion: replyUci.length > 4 ? replyUci[4] : undefined,
          });
          if (rm) {
            setChess(afterBot);
            setFen(afterBot.fen());
            setLastMove([rm.from, rm.to]);
            if (afterBot.isCheckmate()) {
              setCoachFeedback({
                mood: "error",
                eyebrow: t.openings.checkmateLoss,
                message: locale === "hu" ? `${bot.name} mattot adott.` : `${bot.name} delivered checkmate.`,
              });
              recordBotMatch(afterBot, "loss", "checkmate");
            } else if (afterBot.isDraw() || afterBot.isStalemate()) {
              setCoachFeedback({
                mood: "warning",
                eyebrow: afterBot.isStalemate() ? t.openings.stalemate : t.openings.draw,
                message: locale === "hu" ? "A parti döntetlennel zárult." : "Game ended in a draw.",
              });
              recordBotMatch(afterBot, "draw", afterBot.isStalemate() ? "stalemate" : "draw");
            }
          }
        }
      }
    } finally {
      setThinking(false);
    }
  };

  const handleUndo = () => {
    if (thinking) return;
    const next = new Chess();
    next.loadPgn(chess.pgn());
    next.undo();
    next.undo();
    setChess(next);
    setFen(next.fen());
    setLastMove(null);
    setHintArrows([]);
    setSeqStep(null);
    setSeqIdx(-1);
  };

  const handleHint = async () => {
    if (thinking || chess.isGameOver()) return;
    setThinking(true);
    try {
      const ev = await getStockfish().evaluatePosition(fen, { depth: 13 });
      if (ev.bestMoveUci && ev.bestMoveUci.length >= 4) {
        const bestFig = uciToFigurine(fen, ev.bestMoveUci);
        setHintArrows([{ orig: ev.bestMoveUci.slice(0, 2), dest: ev.bestMoveUci.slice(2, 4), brush: "green" }]);
        setCoachFeedback({
          mood: "coach",
          eyebrow: t.bots.coachHint,
          movePill: bestFig,
          message: locale === "hu" ? `Ajánlott lépés: ${bestFig}.` : `Recommended move: ${bestFig}.`,
          pvStartFen: fen,
          pvUci: ev.lines[0]?.pvUci ?? [ev.bestMoveUci],
        });
      }
    } finally {
      setThinking(false);
    }
  };

  const hist = chess.history();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <h1 className="font-editorial text-3xl font-semibold text-[var(--ink)]">{t.bots.title}</h1>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={botId}
            onChange={(e) => {
              setBotId(e.target.value);
              resetGame(userSide);
            }}
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 font-mono text-xs font-bold text-[var(--ink)]"
          >
            {BOTS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.elo} Elo)
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setCoachMode((c) => !c)}
            className={`rounded-[4px] border px-3 py-2 font-mono text-xs font-bold ${
              coachMode
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]"
            }`}
          >
            {coachMode ? t.bots.coachOn : t.bots.coachOff}
          </button>

          <button
            type="button"
            onClick={() => resetGame(userSide === "white" ? "black" : "white")}
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 font-mono text-xs font-bold text-[var(--ink)]"
          >
            {userSide === "white" ? `♔ ${t.common.white}` : `♚ ${t.common.black}`}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="mx-auto w-full max-w-[680px] lg:col-span-7">
          {(() => {
            const activeFen = seqStep ? seqStep.fenAfter : fen;
            const botSide: ColorSide = userSide === "white" ? "black" : "white";
            const turnSide: ColorSide = activeFen.split(" ")[1] === "b" ? "black" : "white";
            return (
              <div className="flex gap-2">
                {coachMode && (
                  <div className="py-9">
                    <EvalBar whiteCp={evalCp} mateWhite={mateWhite} orientation={userSide} />
                  </div>
                )}
                <div className="flex-1 space-y-1.5">
                  <PlayerMaterialBar
                    fen={activeFen}
                    side={botSide}
                    label={`${bot.name} (${bot.elo} Elo)`}
                    isTurn={!chess.isGameOver() && turnSide === botSide}
                  />
                  <InteractiveBoard
                    fen={activeFen}
                    orientation={userSide}
                    interactive={!thinking && !resigned && !chess.isGameOver() && !seqStep}
                    allowedColor={userSide}
                    lastMove={seqStep ? [seqStep.from, seqStep.to] : lastMove}
                    arrows={seqStep ? [] : hintArrows}
                    moveBadge={
                      !seqStep && coachMode && coachFeedback.classification && coachFeedback.badgeSquare
                        ? { square: coachFeedback.badgeSquare, classification: coachFeedback.classification }
                        : null
                    }
                    boardTheme={boardTheme}
                    onMove={handleUserMove}
                  />
                  <PlayerMaterialBar
                    fen={activeFen}
                    side={userSide}
                    label={locale === "hu" ? "Te" : "You"}
                    sublabel={userSide === "white" ? t.common.white : t.common.black}
                    isTurn={!chess.isGameOver() && turnSide === userSide}
                  />
                </div>
              </div>
            );
          })()}
        </div>

        <div className="panel flex flex-col overflow-hidden lg:col-span-5 lg:h-[680px]">
          <CoachBubble
            fixedHeight="standard"
            mood={coachFeedback.mood}
            eyebrow={thinking ? t.analysis.calculating : coachFeedback.eyebrow}
            movePill={coachFeedback.movePill}
            message={
              coachFeedback.message ||
              (locale === "hu"
                ? "Kezdd el a játszmát a táblán!"
                : "Make your opening move on the board.")
            }
            actions={
              coachFeedback.mood === "error" || coachFeedback.mood === "warning" ? (
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={thinking}
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--brass)] px-3.5 py-1.5 text-xs font-bold text-[#151310]"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  {t.bots.undoRetry}
                </button>
              ) : undefined
            }
          />

          <div className="min-h-0 flex-1 overflow-y-auto">
          {coachMode && coachFeedback.pvStartFen && coachFeedback.pvUci && coachFeedback.pvUci.length > 0 && (
            <div className="border-b border-[var(--line)] p-3">
              <SequencePlayer
                startFen={coachFeedback.pvStartFen}
                pvUci={coachFeedback.pvUci}
                label={t.bots.bestSequence}
                isActive={seqStep !== null}
                activeStepIdx={seqIdx}
                onPreviewStep={(step, idx) => {
                  setSeqStep(step);
                  setSeqIdx(idx);
                }}
              />
            </div>
          )}

          <div className="border-b border-[var(--line)] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[var(--ink-muted)] uppercase">
                {t.common.moves}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(chess.pgn());
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[var(--accent)]"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? t.common.copied : t.common.copyPgn}
              </button>
            </div>
            <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto font-mono text-sm">
              {hist.map((san, idx) => (
                <span key={idx} className="rounded-[3px] bg-[var(--surface-2)] px-2 py-0.5 text-[var(--ink)]">
                  {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : ""}
                  {formatFigurine(san, idx % 2 === 0 ? "white" : "black")}
                </span>
              ))}
            </div>
          </div>

          </div>

          <div className="mt-auto flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] bg-[var(--surface-2)] px-4 py-3">
            <div className="flex gap-2">
              {coachMode && (
                <button
                  type="button"
                  onClick={handleHint}
                  disabled={thinking || resigned || chess.isGameOver()}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--brass)] bg-[var(--brass-soft)] px-3 py-1.5 text-xs font-bold text-[var(--brass)] disabled:opacity-40"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {t.common.hint}
                </button>
              )}
              {!resigned && !chess.isGameOver() && hist.length >= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    setResigned(true);
                    recordBotMatch(chess, "loss", "resign");
                    setCoachFeedback({
                      mood: "error",
                      eyebrow: locale === "hu" ? "FELADÁS" : "RESIGNED",
                      message:
                        locale === "hu"
                          ? `Feladtad a partit ${bot.name} (${bot.elo} Elo) ellen — rögzítve a Statisztikában.`
                          : `You resigned against ${bot.name} (${bot.elo} Elo) — recorded in Analytics.`,
                    });
                  }}
                  disabled={thinking}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--crimson)]/50 bg-[var(--crimson-soft)] px-3 py-1.5 text-xs font-bold text-[var(--crimson)] disabled:opacity-40"
                >
                  <Flag className="h-3.5 w-3.5" />
                  {locale === "hu" ? "Feladás" : "Resign"}
                </button>
              )}
              <button
                type="button"
                onClick={handleUndo}
                disabled={thinking || hist.length < 2}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" />
                {t.common.undo}
              </button>
            </div>
            <button
              type="button"
              onClick={() => resetGame(userSide)}
              className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.bots.newGame}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
