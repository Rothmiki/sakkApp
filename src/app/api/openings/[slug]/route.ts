import { NextResponse } from "next/server";
import { loadEnrichedCourse } from "@/lib/courses/loader";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const course = loadEnrichedCourse(slug);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }
  return NextResponse.json({ course });
}
