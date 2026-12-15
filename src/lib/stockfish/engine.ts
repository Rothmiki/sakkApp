"use client";

import { Chess } from "chess.js";
import { buildGameReview, type RawPlyEvaluation } from "@/lib/stockfish/game-review";
import type { GameReviewResult } from "@/types/chess";

export interface EngineLine {
  multipv: number;
  depth: number;
  /** Centipawn score from White's perspective */
  whiteCp: number;
  /** Mate in N from White's perspective (+ white mates, - black mates) */
  mateWhite: number | null;
  pvUci: string[];
  pvSan: string[];
}

export interface EngineEvalResult {
  fen: string;
  bestMoveUci: string;
  whiteCp: number;
  mateWhite: number | null;
  depth: number;
  lines: EngineLine[];
}

function pvUciToSan(fen: string, pvUci: string[]): string[] {
  const chess = new Chess(fen);
  const sans: string[] = [];
  for (const uci of pvUci.slice(0, 8)) {
    try {
      const m = chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.length > 4 ? uci[4] : undefined,
      });
      if (m) sans.push(m.san);
      else break;
    } catch {
      break;
    }
  }
  return sans;
}

class StockfishEngineManager {
  private worker: Worker | null = null;
  private readyPromise: Promise<void> | null = null;
  private listeners = new Set<(line: string) => void>();
  private queue: Promise<unknown> = Promise.resolve();

  private init(): Promise<void> {
    if (typeof window === "undefined") {
      return Promise.reject(new Error("Stockfish can only run in browser"));
    }
    if (this.readyPromise) return this.readyPromise;

    this.readyPromise = new Promise<void>((resolve, reject) => {
      try {
        const w = new Worker("/stockfish/stockfish-19-lite-single.js");
        this.worker = w;

        const onLine = (e: MessageEvent) => {
          const text = typeof e.data === "string" ? e.data : String(e.data);
          if (text.includes("readyok")) {
            resolve();
          }
          for (const fn of this.listeners) {
            fn(text);
          }
        };

        w.onmessage = onLine;
        w.onerror = (err) => {
          console.error("Stockfish worker error:", err);
          this.worker = null;
          this.readyPromise = null;
          reject(err);
        };

        w.postMessage("uci");
        w.postMessage("isready");
      } catch (err) {
        reject(err);
      }
    });

    return this.readyPromise;
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(task, task);
    this.queue = run.catch(() => {});
    return run;
  }

  public stop() {
    this.worker?.postMessage("stop");
  }

  public evaluatePosition(
    fen: string,
    options: { depth?: number; multiPv?: number; movetime?: number } = {}
  ): Promise<EngineEvalResult> {
    const { depth = 14, multiPv = 1, movetime } = options;

    return this.enqueue(async () => {
      await this.init();
      const w = this.worker!;
      const turn = fen.split(" ")[1] === "b" ? "b" : "w";
      const sign = turn === "w" ? 1 : -1;

      const pvMap = new Map<number, EngineLine>();

      return new Promise<EngineEvalResult>((resolve) => {
        let settled = false;
        const finish = (bestMoveUci: string) => {
          if (settled) return;
          settled = true;
          clearTimeout(softTimeout);
          clearTimeout(hardTimeout);
          this.listeners.delete(listener);
          const lines = Array.from(pvMap.values()).sort((a, b) => a.multipv - b.multipv);
          const top = lines[0];
          resolve({
            fen,
            bestMoveUci: bestMoveUci === "(none)" ? "" : bestMoveUci,
            whiteCp: top?.whiteCp ?? 0,
            mateWhite: top?.mateWhite ?? null,
            depth: top?.depth ?? depth,
            lines,
          });
        };

        const softMs = movetime ? movetime + 2000 : 6500;
        const softTimeout = setTimeout(() => {
          w.postMessage("stop");
        }, softMs);
        const hardTimeout = setTimeout(() => {
          const top = Array.from(pvMap.values()).sort((a, b) => a.multipv - b.multipv)[0];
          finish(top?.pvUci[0] || "");
        }, softMs + 1500);

        const listener = (line: string) => {
          if (line.startsWith("info ") && line.includes(" score ") && line.includes(" pv ")) {
            const depthMatch = line.match(/\bdepth (\d+)/);
            const mpvMatch = line.match(/\bmultipv (\d+)/);
            const cpMatch = line.match(/\bscore cp (-?\d+)/);
            const mateMatch = line.match(/\bscore mate (-?\d+)/);
            const pvMatch = line.match(/\bpv (.+)$/);

            if (pvMatch) {
              const mpv = mpvMatch ? parseInt(mpvMatch[1], 10) : 1;
              const d = depthMatch ? parseInt(depthMatch[1], 10) : 1;
              const pvUci = pvMatch[1].trim().split(/\s+/);

              let whiteCp = 0;
              let mateWhite: number | null = null;
              if (mateMatch) {
                mateWhite = parseInt(mateMatch[1], 10) * sign;
                whiteCp = mateWhite > 0 ? 1500 : -1500;
              } else if (cpMatch) {
                whiteCp = parseInt(cpMatch[1], 10) * sign;
              }

              pvMap.set(mpv, {
                multipv: mpv,
                depth: d,
                whiteCp,
                mateWhite,
                pvUci,
                pvSan: pvUciToSan(fen, pvUci),
              });
            }
          } else if (line.startsWith("bestmove ")) {
            finish(line.split(/\s+/)[1] || "");
          }
        };

        this.listeners.add(listener);
        w.postMessage("setoption name UCI_LimitStrength value false");
        w.postMessage(`setoption name MultiPV value ${multiPv}`);
        w.postMessage(`position fen ${fen}`);
        if (movetime) {
          w.postMessage(`go movetime ${movetime}`);
        } else {
          w.postMessage(`go depth ${depth}`);
        }
      });
    });
  }

  /**
   * Calibrated bot move from 600 to 2400 Elo.
   * Stockfish's built-in UCI_Elo minimum is ~1320, so for 600-1250 Elo we combine MultiPV
   * candidate selection with realistic Elo-scaled human imprecision.
   */
  public getBestMoveForElo(fen: string, targetElo: number): Promise<string> {
    return this.enqueue(async () => {
      await this.init();
      const chess = new Chess(fen);
      const legal = chess.moves({ verbose: true });
      if (legal.length === 0) return "";
      if (legal.length === 1) {
        return legal[0].from + legal[0].to + (legal[0].promotion || "");
      }

      // Low-Elo human-like calibration (600 - 1250)
      if (targetElo < 1320) {
        const res = await this.evaluatePositionInternal(fen, 8, Math.min(5, legal.length));
        const candidates = res.lines.map((l) => l.pvUci[0]).filter(Boolean);
        if (candidates.length === 0) {
          const pick = legal[Math.floor(Math.random() * legal.length)];
          return pick.from + pick.to + (pick.promotion || "");
        }

        // At 600 Elo: ~45% top move, ~30% 2nd/3rd move, ~25% random legal move
        // At 1200 Elo: ~80% top move, ~18% 2nd/3rd move, ~2% random move
        const t = Math.max(0, Math.min(1, (targetElo - 600) / 650));
        const roll = Math.random();
        if (roll < 0.42 + t * 0.4) {
          return candidates[0];
        }
        if (roll < 0.75 + t * 0.22 && candidates.length > 1) {
          const idx = Math.min(candidates.length - 1, 1 + Math.floor(Math.random() * 2));
          return candidates[idx];
        }
        const pick = legal[Math.floor(Math.random() * legal.length)];
        return pick.from + pick.to + (pick.promotion || "");
      }

      // Standard Stockfish UCI_LimitStrength for 1320 - 2400
      const w = this.worker!;
      const clampedElo = Math.max(1320, Math.min(2800, Math.round(targetElo)));
      const fallbackLegal = legal[0].from + legal[0].to + (legal[0].promotion || "");

      return new Promise<string>((resolve) => {
        let settled = false;
        const finish = (uci: string) => {
          if (settled) return;
          settled = true;
          clearTimeout(softTimeout);
          clearTimeout(hardTimeout);
          this.listeners.delete(listener);
          if (!uci || uci === "(none)" || uci.length < 4) {
            resolve(fallbackLegal);
            return;
          }
          resolve(uci);
        };

        const softTimeout = setTimeout(() => w.postMessage("stop"), 3500);
        const hardTimeout = setTimeout(() => finish(fallbackLegal), 5000);

        const listener = (line: string) => {
          if (line.startsWith("bestmove ")) {
            finish(line.split(/\s+/)[1] || "");
          }
        };
        this.listeners.add(listener);
        w.postMessage("setoption name MultiPV value 1");
        w.postMessage("setoption name UCI_LimitStrength value true");
        w.postMessage(`setoption name UCI_Elo value ${clampedElo}`);
        w.postMessage(`position fen ${fen}`);
        w.postMessage("go movetime 550");
      });
    });
  }

  private evaluatePositionInternal(
    fen: string,
    depth: number,
    multiPv: number
  ): Promise<EngineEvalResult> {
    const w = this.worker!;
    const turn = fen.split(" ")[1] === "b" ? "b" : "w";
    const sign = turn === "w" ? 1 : -1;
    const pvMap = new Map<number, EngineLine>();

    return new Promise<EngineEvalResult>((resolve) => {
      let settled = false;
      const finish = (bestMoveUci: string) => {
        if (settled) return;
        settled = true;
        clearTimeout(softTimeout);
        clearTimeout(hardTimeout);
        this.listeners.delete(listener);
        const lines = Array.from(pvMap.values()).sort((a, b) => a.multipv - b.multipv);
        resolve({
          fen,
          bestMoveUci: bestMoveUci === "(none)" ? "" : bestMoveUci,
          whiteCp: lines[0]?.whiteCp ?? 0,
          mateWhite: lines[0]?.mateWhite ?? null,
          depth,
          lines,
        });
      };

      const softTimeout = setTimeout(() => w.postMessage("stop"), 3500);
      const hardTimeout = setTimeout(() => {
        const top = Array.from(pvMap.values()).sort((a, b) => a.multipv - b.multipv)[0];
        finish(top?.pvUci[0] || "");
      }, 5000);

      const listener = (line: string) => {
        if (line.startsWith("info ") && line.includes(" score ") && line.includes(" pv ")) {
          const mpvMatch = line.match(/\bmultipv (\d+)/);
          const cpMatch = line.match(/\bscore cp (-?\d+)/);
          const mateMatch = line.match(/\bscore mate (-?\d+)/);
          const pvMatch = line.match(/\bpv (.+)$/);
          if (pvMatch) {
            const mpv = mpvMatch ? parseInt(mpvMatch[1], 10) : 1;
            const pvUci = pvMatch[1].trim().split(/\s+/);
            let whiteCp = 0;
            let mateWhite: number | null = null;
            if (mateMatch) {
              mateWhite = parseInt(mateMatch[1], 10) * sign;
              whiteCp = mateWhite > 0 ? 1500 : -1500;
            } else if (cpMatch) {
              whiteCp = parseInt(cpMatch[1], 10) * sign;
            }
            pvMap.set(mpv, {
              multipv: mpv,
              depth,
              whiteCp,
              mateWhite,
              pvUci,
              pvSan: pvUciToSan(fen, pvUci),
            });
          }
        } else if (line.startsWith("bestmove ")) {
          finish(line.split(/\s+/)[1] || "");
        }
      };
      this.listeners.add(listener);
      w.postMessage("setoption name UCI_LimitStrength value false");
      w.postMessage(`setoption name MultiPV value ${multiPv}`);
      w.postMessage(`position fen ${fen}`);
      w.postMessage(`go depth ${depth}`);
    });
  }

  /**
   * Full local Stockfish game review for Chess.com games or bot sparring games.
   */
  public async analyzeGame(
    pgn: string,
    options: {
      depth?: number;
      onProgress?: (current: number, total: number) => void;
    } = {}
  ): Promise<GameReviewResult> {
    const { depth = 12, onProgress } = options;
    const chess = new Chess();
    chess.loadPgn(pgn);
    const history = chess.history({ verbose: true });

    const replay = new Chess();
    const fens: string[] = [replay.fen()];
    for (const mv of history) {
      replay.move(mv);
      fens.push(replay.fen());
    }

    const evaluations: RawPlyEvaluation[] = [];
    for (let i = 0; i < fens.length; i++) {
      onProgress?.(i, fens.length);
      const tmp = new Chess(fens[i]);
      if (tmp.isGameOver()) {
        let whiteCp = 0;
        let mateWhite: number | null = null;
        if (tmp.isCheckmate()) {
          // Side to move is checkmated
          whiteCp = tmp.turn() === "w" ? -1500 : 1500;
          mateWhite = tmp.turn() === "w" ? -1 : 1;
        }
        evaluations.push({ fen: fens[i], whiteCp, mateWhite, bestMoveUci: "" });
      } else {
        const res = await this.evaluatePosition(fens[i], { depth, multiPv: 1 });
        evaluations.push({
          fen: fens[i],
          whiteCp: res.whiteCp,
          mateWhite: res.mateWhite,
          bestMoveUci: res.bestMoveUci,
          bestLineUci: res.lines[0]?.pvUci?.slice(0, 6) ?? (res.bestMoveUci ? [res.bestMoveUci] : []),
        });
      }
    }
    onProgress?.(fens.length, fens.length);

    return buildGameReview(pgn, evaluations);
  }
}

let singleton: StockfishEngineManager | null = null;

export function getStockfish(): StockfishEngineManager {
  if (!singleton) {
    singleton = new StockfishEngineManager();
  }
  return singleton;
}
