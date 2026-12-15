import { NextResponse } from "next/server";
import { Chess } from "chess.js";
import { awardXpForUser, dbAll, dbRun } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  const rows = await dbAll(
    "SELECT id, name, side, pgn, created_at FROM user_repertoires WHERE user_id = ? ORDER BY created_at DESC",
    [user.id]
  );
  return NextResponse.json({ repertoires: rows });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  const body = (await request.json()) as {
    name: string;
    side: "white" | "black";
    pgn: string;
  };

  if (!body.name?.trim() || !body.pgn?.trim()) {
    return NextResponse.json({ error: "Name and PGN are required" }, { status: 400 });
  }

  try {
    const chess = new Chess();
    chess.loadPgn(body.pgn.trim());
    if (chess.history().length === 0) {
      return NextResponse.json({ error: "No valid moves found in PGN" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid PGN format" }, { status: 400 });
  }

  const id = `custom-${Date.now()}`;
  const createdAt = new Date().toISOString();
  await dbRun(
    "INSERT INTO user_repertoires (id, user_id, name, side, pgn, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [id, user.id, body.name.trim(), body.side || "white", body.pgn.trim(), createdAt]
  );

  await awardXpForUser(user.id, 20);
  return NextResponse.json({
    id,
    name: body.name.trim(),
    side: body.side,
    pgn: body.pgn.trim(),
    created_at: createdAt,
  });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await dbRun("DELETE FROM user_repertoires WHERE id = ? AND user_id = ?", [id, user.id]);
  return NextResponse.json({ deleted: true });
}
