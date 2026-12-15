import { NextResponse } from "next/server";
import { Chess } from "chess.js";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    const res = await fetch("https://lichess.org/api/puzzle/daily", {
      headers: { Accept: "application/json", "User-Agent": "ChessForgeLocal/1.0" },
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Lichess daily puzzle unavailable" }, { status: 502 });
    }
    const data = (await res.json()) as {
      game: { pgn: string };
      puzzle: { id: string; rating: number; initialPly: number; solution: string[]; themes: string[] };
    };

    const chess = new Chess();
    chess.loadPgn(data.game.pgn);
    const history = chess.history({ verbose: true });

    // Position BEFORE the opponent's trigger move (initialPly)
    const replay = new Chess();
    const targetPlies = Math.min(data.puzzle.initialPly, history.length);
    for (let i = 0; i < targetPlies; i++) {
      replay.move(history[i]);
    }
    const setupMove = history[targetPlies];
    if (!setupMove) {
      return NextResponse.json({ error: "Could not align daily puzzle ply" }, { status: 500 });
    }
    const setupUci = setupMove.from + setupMove.to + (setupMove.promotion || "");

    return NextResponse.json({
      puzzle: {
        id: `lichess-daily-${data.puzzle.id}`,
        title: `Lichess Daily Puzzle (#${data.puzzle.id})`,
        fen: replay.fen(),
        moves: [setupUci, ...data.puzzle.solution],
        rating: data.puzzle.rating,
        themes: data.puzzle.themes,
        source: "lichess",
      },
    });
  } catch (err) {
    console.error("[lichess/daily] Fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch Lichess Daily Puzzle." }, { status: 500 });
  }
}
