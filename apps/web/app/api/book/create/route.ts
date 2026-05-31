import { NextResponse } from "next/server";
import { createBook } from "@/lib/book-service";
import { createBookSchema } from "@/lib/schemas";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const input = createBookSchema.parse(json);
    const book = await createBook(input);
    return NextResponse.json({ book });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create book" },
      { status: 400 },
    );
  }
}
