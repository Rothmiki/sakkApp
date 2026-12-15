import { NextResponse } from "next/server";
import { awardXpForUser, dbRun } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json(user);
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  const body = (await request.json()) as Record<string, unknown>;

  if (typeof body.xpDelta === "number" && body.xpDelta > 0) {
    await awardXpForUser(user.id, Math.round(body.xpDelta));
  }

  const allowed = [
    "username",
    "chesscom_username",
    "current_elo",
    "target_elo",
    "tactics_rating",
    "sound_enabled",
    "board_theme",
    "ui_theme",
    "locale",
  ] as const;

  for (const field of allowed) {
    if (body[field] !== undefined) {
      await dbRun(`UPDATE users SET ${field} = ? WHERE id = ?`, [
        body[field] as string | number,
        user.id,
      ]);
    }
  }

  const updated = await getCurrentUser();
  return NextResponse.json(updated);
}
