import { NextResponse } from "next/server";
import { loadEnrichedCourse } from "@/lib/courses/loader";
import { requireAuth } from "@/lib/auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const { slug } = await context.params;
  const course = loadEnrichedCourse(slug);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }
  return NextResponse.json({ course });
}
