# TinyTales MVP

This repository contains the first implementation of the TinyTales personalized storybook MVP.

## Stack

- Next.js App Router (TypeScript)
- OpenAI (story + image generation, with fallback mode)
- Stripe Checkout (with mock fallback when no key is provided)
- Supabase (books/pages persistence, with local fallback)
- PDF export via `@react-pdf/renderer`

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Create env file:

```bash
cp apps/web/.env.example apps/web/.env.local
```

3. Start dev server:

```bash
npm run dev
```

Then open `http://localhost:3000`.

## Implemented MVP flow

1. Landing page (`/`)
2. Create form (`/create`)
3. Generate (`/generating?bookId=<uuid>`)
4. Preview (`/preview/[id]`)
5. Pricing + checkout (`/pricing`)
6. Payment success (`/payment/success`)

## API routes

- `POST /api/book/create`
- `POST /api/book/generate` (async start)
- `GET /api/book/[id]`
- `POST /api/checkout`
- `POST /api/stripe/webhook`

## Notes

- Persistence defaults to Supabase when `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` are set; otherwise falls back to local `.data/books.json`.
- Photo upload is implemented with local storage to `public/uploads` (1~3 images). Supabase Storage can be swapped in next.
- Generate flow uses async kickoff + polling progress, and writes failed state/error back to book records.
- PDF download is gated by payment status (`paymentStatus=paid`) and confirmed by Stripe webhook.
- When OpenAI API key is present, photo analysis uses vision input for child profile extraction.
- When OpenAI/Stripe keys are missing, the app runs in fallback mode so the full flow is still testable.

## Supabase schema

Execute this SQL in Supabase:

`/Users/amagnate/Documents/TinyTales/apps/web/supabase/schema.sql`

## Stripe webhook (local)

Use Stripe CLI to forward events:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Then set `STRIPE_WEBHOOK_SECRET` from the CLI output in `apps/web/.env.local`.

## Deploy (Vercel)

1. Import this repo in Vercel (or use CLI).
2. Set environment variables in Vercel Project Settings:
   - `OPENAI_API_KEY`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_APP_URL` (set to your production domain)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Deploy from repo root:

```bash
npx vercel --prod
```
