import Stripe from "stripe";
import { env } from "@/lib/env";

const priceByPack: Record<string, { amount: number; quantity: number; label: string }> = {
  "1": { amount: 990, quantity: 1, label: "1 Book Pack" },
  "3": { amount: 1900, quantity: 3, label: "3 Books Pack" },
};

const getStripe = () => {
  if (!env.stripeSecretKey) return undefined;
  return new Stripe(env.stripeSecretKey);
};

export const createCheckoutUrl = async (pack: "1" | "3", bookId: string) => {
  const stripe = getStripe();
  if (!stripe) return `${env.appUrl}/payment/success?bookId=${bookId}&mock=1`;

  const selected = priceByPack[pack];
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: `${env.appUrl}/payment/success?bookId=${bookId}`,
    cancel_url: `${env.appUrl}/pricing?payment=cancel`,
    client_reference_id: bookId,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: selected.amount,
          product_data: {
            name: selected.label,
          },
        },
      },
    ],
    metadata: {
      bookId,
      booksIncluded: String(selected.quantity),
    },
  });

  return session.url || `${env.appUrl}/pricing`;
};
