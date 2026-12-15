import { NextResponse } from "next/server";
import { getCatalogEnhancements } from "@/lib/courses/loader";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const enhancements = getCatalogEnhancements();
  return NextResponse.json({ enhancements });
}
