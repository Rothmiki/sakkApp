import { NextResponse } from "next/server";
import { dbGet } from "@/lib/db";
import { createSessionCookie, getCurrentUser, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      password?: string;
    };

    const identifier = body.identifier?.trim().toLowerCase() || "";
    const password = body.password || "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email/username and password are required." },
        { status: 400 }
      );
    }

    const row = await dbGet<{ id: string; password_hash: string }>(
      "SELECT id, password_hash FROM users WHERE (LOWER(email) = ? OR LOWER(username) = ?) AND id != 'guest'",
      [identifier, identifier]
    );

    if (!row || !verifyPassword(password, row.password_hash)) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    await createSessionCookie(row.id);
    const profile = await getCurrentUser();
    return NextResponse.json({ user: profile });
  } catch (err) {
    return NextResponse.json({ error: "Sign in failed.", details: String(err) }, { status: 500 });
  }
}
