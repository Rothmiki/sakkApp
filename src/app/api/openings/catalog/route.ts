import { NextResponse } from "next/server";
import { getCatalogEnhancements } from "@/lib/courses/loader";

export async function GET() {
  const enhancements = getCatalogEnhancements();
  return NextResponse.json({ enhancements });
}
