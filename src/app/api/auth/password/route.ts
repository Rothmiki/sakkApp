import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";
import {
  createSessionCookie,
  getCurrentUser,
  hashPassword,
  revokeAllUserSessions,
  verifyPassword,
} from "@/lib/auth";
import {
  checkRateLimit,
  PASSWORD_MIN_LENGTH,
  rateLimitExceededResponse,
  validatePassword,
} from "@/lib/security";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user.isAuthenticated) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const limit = await checkRateLimit({
      key: `pwchange:${user.id}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
      persistent: true,
    });
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSec);
    }

    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };

    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    const pwCheck = validatePassword(newPassword);
    if (!pwCheck.ok) {
      return NextResponse.json(
        { error: `Az új jelszónak legalább ${PASSWORD_MIN_LENGTH} (max. 128) karakternek kell lennie.` },
        { status: 400 }
      );
    }

    const row = await dbGet<{ password_hash: string }>(
      "SELECT password_hash FROM users WHERE id = ?",
      [user.id]
    );
    if (!row || !verifyPassword(currentPassword, row.password_hash)) {
      return NextResponse.json({ error: "A jelenlegi jelszó hibás." }, { status: 400 });
    }

    await dbRun("UPDATE users SET password_hash = ? WHERE id = ?", [
      hashPassword(newPassword),
      user.id,
    ]);

    // Revoke all previously issued sessions and issue a fresh session cookie for this device
    await revokeAllUserSessions(user.id);
    await createSessionCookie(user.id);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[auth/password] Password update error:", err);
    return NextResponse.json({ error: "Jelszócsere sikertelen." }, { status: 500 });
  }
}
