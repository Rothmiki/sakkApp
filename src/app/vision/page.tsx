"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Color, type Square } from "chess.js";
import { Play } from "lucide-react";
import { InteractiveBoard } from "@/components/chess/InteractiveBoard";
import { CoachBubble } from "@/components/chess/CoachBubble";
import { useAppContext } from "@/components/layout/AppShell";
import { playErrorSound, playSuccessSound } from "@/lib/sound";
import { STARTER_PUZZLES } from "@/data/puzzles/starter-puzzles";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RANKS = ["1", "2", "3", "4", "5", "6", "7", "8"];

function randomSquare(): string {
  return FILES[Math.floor(Math.random() * 8)] + RANKS[Math.floor(Math.random() * 8)];
}

function isLightSquare(sq: string): boolean {
  const f = sq.charCodeAt(0) - "a".charCodeAt(0);
  const r = parseInt(sq[1], 10) - 1;
  return (f + r) % 2 === 1;
}

interface VerifiedHangingDrill {
  fen: string;
  sideToFind: "white" | "black";
  undefendedEnemySquares: string[];
}

function buildVerifiedHangingDrills(): VerifiedHangingDrill[] {
  const drills: VerifiedHangingDrill[] = [];
  for (const pz of STARTER_PUZZLES) {
    try {
      const chess = new Chess(pz.fen);
      if (pz.moves[0] && pz.moves[0].length >= 4) {
        chess.move({
          from: pz.moves[0].slice(0, 2),
          to: pz.moves[0].slice(2, 4),
          promotion: pz.moves[0][4],
        });
      }
      const turn: Color = chess.turn();
      const enemy: Color = turn === "w" ? "b" : "w";

      const undefended: string[] = [];
      for (const row of chess.board()) {
        for (const piece of row) {
          if (!piece || piece.color !== enemy) continue;
          if (piece.type === "k" || piece.type === "p") continue;
          const sq = piece.square as Square;
          if (chess.attackers(sq, enemy).length === 0) {
            undefended.push(sq);
          }
        }
      }
      if (undefended.length >= 1 && undefended.length <= 2) {
        drills.push({
          fen: chess.fen(),
          sideToFind: turn === "w" ? "white" : "black",
          undefendedEnemySquares: undefended,
        });
      }
      if (drills.length >= 80) break;
    } catch {
      // skip
    }
  }
  return drills;
}

export default function VisionArcadePage() {
  const { boardTheme, locale, t, refreshProfile } = useAppContext();
  const [game, setGame] = useState<"coords" | "colors" | "hanging">("coords");
  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [targetSq, setTargetSq] = useState("e4");
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [showCoords, setShowCoords] = useState(false);
  const [hangingIdx, setHangingIdx] = useState(0);
  const [flash, setFlash] = useState<"correct" | "wrong" | null>(null);
  const [statusNote, setStatusNote] = useState<string>("");
  const [bestScores, setBestScores] = useState<Record<string, number>>({});

  const verifiedDrills = useMemo(() => buildVerifiedHangingDrills(), []);

  const scoreRef = useRef(0);
  const attemptsRef = useRef(0);
  const gameRef = useRef(game);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    attemptsRef.current = attempts;
  }, [attempts]);
  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    fetch("/api/vision")
      .then((r) => r.json())
      .then((d) => {
        const best: Record<string, number> = {};
        for (const s of d.scores || []) {
          if (!best[s.mode] || s.score > best[s.mode]) best[s.mode] = s.score;
        }
        setBestScores(best);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          const finalScore = scoreRef.current;
          const finalAttempts = attemptsRef.current;
          const modeNow = gameRef.current;
          const acc = finalAttempts > 0 ? Math.round((finalScore / finalAttempts) * 100) : 100;
          fetch("/api/vision", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: modeNow, score: finalScore, accuracy: acc }),
          })
            .then(() => {
              setBestScores((b) => ({
                ...b,
                [modeNow]: Math.max(b[modeNow] || 0, finalScore),
              }));
              refreshProfile();
            })
            .catch(() => {});
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const startRound = () => {
    scoreRef.current = 0;
    attemptsRef.current = 0;
    setScore(0);
    setAttempts(0);
    setSecondsLeft(30);
    setTargetSq(randomSquare());
    setHangingIdx(Math.floor(Math.random() * Math.max(1, verifiedDrills.length)));
    setStatusNote("");
    setRunning(true);
  };

  const triggerFlash = (type: "correct" | "wrong") => {
    setFlash(type);
    setTimeout(() => setFlash(null), 200);
  };

  const currentDrill = verifiedDrills[hangingIdx];

  const handleSquareClick = (sq: string) => {
    if (!running) return;
    setAttempts((a) => a + 1);

    if (game === "coords") {
      if (sq === targetSq) {
        playSuccessSound();
        setScore((s) => s + 1);
        triggerFlash("correct");
        setTargetSq(randomSquare());
        setStatusNote(`✓ ${sq}`);
      } else {
        playErrorSound();
        triggerFlash("wrong");
        setStatusNote(`✗ ${sq} → ${targetSq}`);
      }
    } else if (game === "hanging" && currentDrill) {
      if (currentDrill.undefendedEnemySquares.includes(sq)) {
        playSuccessSound();
        setScore((s) => s + 1);
        triggerFlash("correct");
        setStatusNote(
          locale === "hu"
            ? `Találat! A ${sq.toUpperCase()} bábu teljesen védtelen volt (0 védő).`
            : `Spot on! ${sq.toUpperCase()} had 0 defenders.`
        );
        setHangingIdx((i) => (i + 1 + Math.floor(Math.random() * 5)) % verifiedDrills.length);
      } else {
        playErrorSound();
        triggerFlash("wrong");
        const answers = currentDrill.undefendedEnemySquares.map((s) => s.toUpperCase()).join(" / ");
        setStatusNote(
          locale === "hu"
            ? `Nem ${sq.toUpperCase()} — itt a védtelen (0 védős) bábu: ${answers}.`
            : `Not ${sq.toUpperCase()} — undefended piece: ${answers}.`
        );
      }
    }
  };

  const handleColorGuess = (guessLight: boolean) => {
    if (!running) return;
    setAttempts((a) => a + 1);
    if (isLightSquare(targetSq) === guessLight) {
      playSuccessSound();
      setScore((s) => s + 1);
      triggerFlash("correct");
      setStatusNote(`✓ ${targetSq}`);
    } else {
      playErrorSound();
      triggerFlash("wrong");
      setStatusNote(`✗ ${targetSq}`);
    }
    setTargetSq(randomSquare());
  };

  const boardFen = game === "hanging" && currentDrill ? currentDrill.fen : new Chess().fen();
  const boardOrientation = game === "hanging" && currentDrill ? currentDrill.sideToFind : orientation;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[var(--ink)]">{t.vision.title}</h1>
          <p className="text-sm text-[var(--ink-muted)]">{t.vision.subtitle}</p>
        </div>

        <div className="flex overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-xs font-bold">
          {(
            [
              { id: "coords", label: t.vision.coords },
              { id: "hanging", label: t.vision.hanging },
              { id: "colors", label: t.vision.colors },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setGame(m.id);
                setRunning(false);
                setStatusNote("");
              }}
              className={`px-3.5 py-2 transition ${
                game === m.id
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="mx-auto w-full max-w-[660px] lg:col-span-7">
          {game === "colors" ? (
            <div className="panel flex aspect-square flex-col items-center justify-center p-8">
              <div className="font-mono text-xs font-bold text-[var(--ink-muted)] uppercase">
                {t.vision.colors}
              </div>
              <div className="my-8 font-mono text-8xl font-bold text-[var(--ink)]">
                {running ? targetSq : "e4"}
              </div>
              <div className="flex w-full max-w-sm gap-4">
                <button
                  type="button"
                  disabled={!running}
                  onClick={() => handleColorGuess(true)}
                  className="flex-1 rounded-[4px] border border-[var(--line-strong)] bg-[#f2ede3] py-4 text-base font-bold text-[#151310] disabled:opacity-40"
                >
                  {t.vision.lightSquare}
                </button>
                <button
                  type="button"
                  disabled={!running}
                  onClick={() => handleColorGuess(false)}
                  className="flex-1 rounded-[4px] border border-[var(--line-strong)] bg-[#2a2621] py-4 text-base font-bold text-[#f2ede3] disabled:opacity-40"
                >
                  {t.vision.darkSquare}
                </button>
              </div>
            </div>
          ) : (
            <InteractiveBoard
              fen={boardFen}
              orientation={boardOrientation}
              interactive={false}
              showCoordinates={game === "coords" ? showCoords : true}
              flashState={flash}
              boardTheme={boardTheme}
              onSquareClick={handleSquareClick}
            />
          )}
        </div>

        <div className="panel flex flex-col overflow-hidden lg:col-span-5">
          {/* Swiss 3-col HUD */}
          <div className="grid grid-cols-3 divide-x divide-[var(--line)] border-b border-[var(--line)] bg-[var(--surface-2)] text-center font-mono">
            <div className="p-4">
              <div className="text-[11px] text-[var(--ink-muted)] uppercase">{t.vision.time}</div>
              <div className="mt-1 text-3xl font-bold text-[var(--brass)]">{secondsLeft}s</div>
            </div>
            <div className="p-4">
              <div className="text-[11px] text-[var(--ink-muted)] uppercase">{t.vision.score}</div>
              <div className="mt-1 text-3xl font-bold text-[var(--accent)]">{score}</div>
            </div>
            <div className="p-4">
              <div className="text-[11px] text-[var(--ink-muted)] uppercase">{t.vision.best}</div>
              <div className="mt-1 text-3xl font-bold text-[var(--ink)]">{bestScores[game] ?? 0}</div>
            </div>
          </div>

          {running && game === "coords" && (
            <div className="border-b border-[var(--line)] py-8 text-center">
              <div className="font-mono text-xs text-[var(--ink-muted)] uppercase">
                {t.vision.clickSquare}
              </div>
              <div className="mt-1 font-mono text-7xl font-bold text-[var(--ink)]">{targetSq}</div>
            </div>
          )}

          {running && game === "hanging" && currentDrill && (
            <CoachBubble
              mood="warning"
              eyebrow={currentDrill.sideToFind === "white" ? t.common.white : t.common.black}
              headline={t.vision.clickUnprotected}
              message={
                locale === "hu"
                  ? "Kattints arra az ellenséges tisztre (Vezér, Bástya, Futó vagy Huszár), amelyet EGYETLEN saját bábu sem véd!"
                  : "Click an enemy Queen, Rook, Bishop, or Knight that has ZERO defenders."
              }
              subNote={statusNote || undefined}
            />
          )}

          {(!running || game !== "hanging") && (
            <CoachBubble
              mood={flash === "wrong" ? "error" : flash === "correct" ? "success" : "coach"}
              eyebrow={t.vision.title}
              message={statusNote || t.vision.subtitle}
            />
          )}

          <div className="space-y-3 p-4">
            {game === "coords" && !running && (
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}
                  className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 py-2 font-bold text-[var(--ink)]"
                >
                  {orientation === "white" ? `♔ ${t.common.white}` : `♚ ${t.common.black}`}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCoords((s) => !s)}
                  className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 py-2 font-bold text-[var(--ink)]"
                >
                  {showCoords ? t.vision.labelsVisible : t.vision.labelsHidden}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={startRound}
              className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-[var(--accent)] py-3.5 text-sm font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
            >
              <Play className="h-4 w-4 fill-current" />
              {running ? t.vision.restartSprint : t.vision.startSprint}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
