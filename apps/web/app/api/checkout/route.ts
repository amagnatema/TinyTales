import { NextResponse } from "next/server";
import { z } from "zod";
import { createCheckoutUrl } from "@/lib/payments";

export const runtime = "nodejs";

const checkoutSchema = z.object({
  pack: z.enum(["1", "3"]),
  bookId: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const { pack, bookId } = checkoutSchema.parse(json);
    const url = await createCheckoutUrl(pack, bookId);
    return NextResponse.json({ url });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create checkout session" },
      { status: 400 },
    );
  }
}
