import { NextResponse } from "next/server";
import { dbGet, dbRun } from "@/lib/db";
import { getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user.isAuthenticated) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const body = (await request.json()) as {
    currentPassword?: string;
    newPassword?: string;
  };

  const currentPassword = body.currentPassword || "";
  const newPassword = body.newPassword || "";

  if (newPassword.length < 6) {
    return NextResponse.json(
      { error: "Az új jelszónak legalább 6 karakternek kell lennie." },
      { status: 400 }
    );
  }

  const row = await dbGet<{ password_hash: string }>(
    "SELECT password_hash FROM users WHERE id = ?",
    [user.id]
  );
  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    return NextResponse.json(
      { error: "A jelenlegi jelszó hibás." },
      { status: 400 }
    );
  }

  await dbRun("UPDATE users SET password_hash = ? WHERE id = ?", [
    hashPassword(newPassword),
    user.id,
  ]);

  return NextResponse.json({ ok: true });
}
