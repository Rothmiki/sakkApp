import { NextResponse } from "next/server";
import { findEcoContinuations, getAllEcoOpenings, searchEcoOpenings } from "@/lib/eco";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const vol = searchParams.get("vol") || "ALL";
  const uciPrefix = searchParams.get("uciPrefix");
  const limit = Math.min(100, parseInt(searchParams.get("limit") || "50", 10) || 50);

  if (uciPrefix !== null) {
    const continuations = findEcoContinuations(uciPrefix, limit);
    return NextResponse.json({
      total: getAllEcoOpenings().length,
      items: continuations,
    });
  }

  const items = searchEcoOpenings(q, vol, limit);
  return NextResponse.json({
    total: getAllEcoOpenings().length,
    items,
  });
}
