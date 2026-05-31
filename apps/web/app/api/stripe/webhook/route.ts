import Stripe from "stripe";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { markBookPaid } from "@/lib/book-service";

export const runtime = "nodejs";

const getStripe = () => {
  if (!env.stripeSecretKey) return undefined;
  return new Stripe(env.stripeSecretKey);
};

const resolveBookIdFromSession = (session: Stripe.Checkout.Session): string | undefined => {
  const fromMetadata = session.metadata?.bookId;
  if (fromMetadata) return fromMetadata;
  if (session.client_reference_id) return session.client_reference_id;
  return undefined;
};

export async function POST(request: Request) {
  try {
    const stripe = getStripe();
    const webhookSecret = env.stripeWebhookSecret;
    if (!stripe || !webhookSecret) {
      return NextResponse.json(
        { error: "Missing Stripe webhook configuration." },
        { status: 500 },
      );
    }

    const signature = request.headers.get("stripe-signature");
    if (!signature) {
      return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
    }

    const rawBody = await request.text();
    const event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);

    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      const bookId = resolveBookIdFromSession(session);
      if (bookId) {
        await markBookPaid(bookId, session.id);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Stripe webhook error." },
      { status: 400 },
    );
  }
}
