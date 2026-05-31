import { NextResponse } from "next/server";
import { startBookGeneration } from "@/lib/book-service";
import { generateBookSchema } from "@/lib/schemas";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const input = generateBookSchema.parse(json);
    const result = await startBookGeneration(input.bookId, input.force);
    return NextResponse.json(result, { status: 202 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate book" },
      { status: 400 },
    );
  }
}
