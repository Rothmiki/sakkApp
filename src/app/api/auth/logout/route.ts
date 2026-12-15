import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";

export async function POST() {
  await clearSessionCookie();
  const guest = await getCurrentUser();
  return NextResponse.json({ user: guest });
}
