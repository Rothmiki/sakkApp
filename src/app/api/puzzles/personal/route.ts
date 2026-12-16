import { NextResponse } from "next/server";
import { awardXpForUser, dbAll, dbBatch, dbRun } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { extractPersonalBlunders } from "@/lib/stockfish/game-review";
import type { ColorSide, GameReviewResult } from "@/types/chess";

export interface PersonalBlunderRow {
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

export async function GET() {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const rows = await dbAll<PersonalBlunderRow>(
    `SELECT id, source_game_url, fen, user_move_uci, best_move_uci, eval_drop_cp, phase,
            classification, opening_name, opponent, source_type, best_line_uci,
            stability, difficulty, reps, lapses, state, solved_count, due_at
     FROM user_personal_puzzles
     WHERE user_id = ?
     ORDER BY due_at ASC, eval_drop_cp DESC`,
    [user.id]
  );

  const nowMs = Date.now();
  const dueCount = rows.filter((r) => new Date(r.due_at).getTime() <= nowMs).length;
  const masteredCount = rows.filter((r) => Number(r.stability) >= 5 && Number(r.reps) >= 2).length;
  const byPhase = { opening: 0, middlegame: 0, endgame: 0 };
  for (const r of rows) {
    if (r.phase === "opening") byPhase.opening += 1;
    else if (r.phase === "endgame") byPhase.endgame += 1;
    else byPhase.middlegame += 1;
  }

  return NextResponse.json({
    personalPuzzles: rows,
    total: rows.length,
    dueCount,
    masteredCount,
    byPhase,
  });
}

export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = (await request.json()) as {
    action?: "backfill" | "save-review" | "save-single";
    review?: GameReviewResult;
    userColor?: ColorSide;
    sourceUrl?: string;
    sourceType?: "chesscom" | "sparring" | "analysis";
    openingName?: string;
    opponent?: string;
    single?: {
      id?: string;
      fen: string;
      userMoveUci: string;
      bestMoveUci: string;
      bestLineUci?: string[];
      evalDropCp: number;
      phase?: "opening" | "middlegame" | "endgame";
      classification?: "mistake" | "blunder";
      openingName?: string;
      opponent?: string;
      sourceType?: "chesscom" | "sparring" | "analysis";
      sourceUrl?: string;
    };
  };

  const now = new Date().toISOString();

  // 1. Backfill from all already-reviewed Chess.com games
  if (body.action === "backfill") {
    const reviewedGames = await dbAll<{
      game_url: string;
      user_color: ColorSide;
      white_user: string;
      black_user: string;
      opening_name: string;
      review_json: string;
    }>(
      `SELECT game_url, user_color, white_user, black_user, opening_name, review_json
       FROM user_chesscom_games
       WHERE user_id = ? AND review_json IS NOT NULL`,
      [user.id]
    );

    const stmts: Array<{ sql: string; args: (string | number | null)[] }> = [];
    for (const g of reviewedGames) {
      try {
        const rev = JSON.parse(g.review_json) as GameReviewResult;
        const opponent = g.user_color === "white" ? g.black_user : g.white_user;
        const openingName = (rev.openingName || g.opening_name || "").slice(0, 120);
        const extracted = extractPersonalBlunders(g.game_url, rev, g.user_color);
        for (const b of extracted) {
          stmts.push({
            sql: `INSERT INTO user_personal_puzzles (
              user_id, id, source_game_url, fen, user_move_uci, best_move_uci, eval_drop_cp,
              phase, classification, opening_name, opponent, source_type, best_line_uci,
              stability, difficulty, reps, lapses, state, solved_count, due_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'chesscom', ?, 0.4, 5.0, 0, 0, 'new', 0, ?)
            ON CONFLICT(user_id, id) DO UPDATE SET
              opening_name = CASE WHEN opening_name = '' THEN excluded.opening_name ELSE opening_name END,
              opponent = CASE WHEN opponent = '' THEN excluded.opponent ELSE opponent END,
              best_line_uci = CASE WHEN best_line_uci = '' THEN excluded.best_line_uci ELSE best_line_uci END`,
            args: [
              user.id,
              b.id,
              g.game_url,
              b.fen,
              b.userMoveUci,
              b.bestMoveUci,
              b.evalDropCp,
              b.phase,
              b.classification,
              openingName,
              opponent.slice(0, 80),
              b.bestLineUci.join(" "),
              now,
            ],
          });
        }
      } catch {
        // skip malformed review JSON
      }
    }

    if (stmts.length > 0) {
      await dbBatch(stmts);
    }

    return NextResponse.json({
      ok: true,
      scannedGames: reviewedGames.length,
      extractedCount: stmts.length,
    });
  }

  // 2. Save blunders from an /analysis Stockfish full review
  if (body.action === "save-review" && body.review) {
    const color: ColorSide = body.userColor === "black" ? "black" : "white";
    const sourceUrl = String(body.sourceUrl || `analysis-${Date.now()}`).slice(0, 200);
    const sourceType = body.sourceType || "analysis";
    const openingName = String(body.openingName || body.review.openingName || "").slice(0, 120);
    const opponent = String(body.opponent || "Stockfish 19").slice(0, 80);

    const extracted = extractPersonalBlunders(sourceUrl, body.review, color);
    const stmts = extracted.map((b) => ({
      sql: `INSERT INTO user_personal_puzzles (
        user_id, id, source_game_url, fen, user_move_uci, best_move_uci, eval_drop_cp,
        phase, classification, opening_name, opponent, source_type, best_line_uci,
        stability, difficulty, reps, lapses, state, solved_count, due_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0.4, 5.0, 0, 0, 'new', 0, ?)
      ON CONFLICT(user_id, id) DO UPDATE SET
        opening_name = excluded.opening_name,
        best_line_uci = excluded.best_line_uci`,
      args: [
        user.id,
        b.id,
        sourceUrl,
        b.fen,
        b.userMoveUci,
        b.bestMoveUci,
        b.evalDropCp,
        b.phase,
        b.classification,
        openingName,
        opponent,
        sourceType,
        b.bestLineUci.join(" "),
        now,
      ],
    }));

    if (stmts.length > 0) {
      await dbBatch(stmts);
      await awardXpForUser(user.id, 15);
    }
    return NextResponse.json({ ok: true, savedBlunders: stmts.length });
  }

  // 3. Save a single blunder directly (e.g. caught live during Stockfish Sparring / Coach Bot)
  if (body.action === "save-single" && body.single) {
    const s = body.single;
    if (!s.fen || !s.userMoveUci || !s.bestMoveUci || s.userMoveUci === s.bestMoveUci) {
      return NextResponse.json({ error: "Invalid blunder position." }, { status: 400 });
    }
    const id = String(s.id || `spar-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`).slice(0, 100);
    const pv = Array.isArray(s.bestLineUci) && s.bestLineUci.length > 0 ? s.bestLineUci.slice(0, 6).join(" ") : s.bestMoveUci;

    await dbRun(
      `INSERT INTO user_personal_puzzles (
        user_id, id, source_game_url, fen, user_move_uci, best_move_uci, eval_drop_cp,
        phase, classification, opening_name, opponent, source_type, best_line_uci,
        stability, difficulty, reps, lapses, state, solved_count, due_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0.4, 5.0, 0, 0, 'new', 0, ?)
      ON CONFLICT(user_id, id) DO NOTHING`,
      [
        user.id,
        id,
        String(s.sourceUrl || "").slice(0, 300),
        String(s.fen).slice(0, 150),
        String(s.userMoveUci).slice(0, 10),
        String(s.bestMoveUci).slice(0, 10),
        Math.max(0, Math.min(5000, Math.round(Number(s.evalDropCp) || 200))),
        s.phase === "opening" || s.phase === "endgame" ? s.phase : "middlegame",
        s.classification === "mistake" ? "mistake" : "blunder",
        String(s.openingName || "").slice(0, 120),
        String(s.opponent || "Stockfish 19").slice(0, 80),
        s.sourceType || "sparring",
        pv.slice(0, 100),
        now,
      ]
    );
    return NextResponse.json({ ok: true, id });
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}

export async function DELETE(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Missing id." }, { status: 400 });
  }
  await dbRun("DELETE FROM user_personal_puzzles WHERE user_id = ? AND id = ?", [user.id, id]);
  return NextResponse.json({ deleted: true });
}
