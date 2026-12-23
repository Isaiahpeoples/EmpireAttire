# Empire Attire

Empire Attire is a full-stack clothing storefront built with Next.js 14, TypeScript, Prisma, Clerk, and Stripe. Shoppers can browse the catalog, save favorites, leave reviews, and check out. An admin dashboard covers products, stock, and paid orders.

Live demo: [https://empire-attire.vercel.app/](https://empire-attire.vercel.app/)

## Features

- Product catalog with search, category filters, and sorting
- Product pages with sizes, stock, reviews, and favorites
- Persistent cart with tax and shipping
- One-click demo shopper login
- Stripe embedded checkout with test-mode demo card prefill
- Order history with purchased items
- Admin tools for products, images, stock, and sales
- Dark mode and responsive layout

## Tech stack

- Next.js 14 App Router
- React 18 and TypeScript
- Tailwind CSS and shadcn/ui
- Prisma with PostgreSQL
- Clerk authentication
- Stripe payments
- S3-compatible image storage

## Setup

1. Clone the repository and install dependencies:

```bash
git clone https://github.com/Isaiahpeoples/EmpireAttire.git
cd EmpireAttire
npm install
```

2. Copy `.env.example` to `.env` and fill in the values.

3. Push the Prisma schema and seed the catalog:

```bash
npx prisma db push
npx prisma db seed
```

4. Start the app:

```bash
npm run dev
```

The store runs at [http://localhost:3000](http://localhost:3000).

## Image server

Product uploads are stored in S3-compatible storage. If the bucket is private, run the image proxy in `image-server`:

```bash
cd image-server
npm install
npm start
```

Set `IMAGE_PUBLIC_BASE_URL` to the public image host, including the `/images` path when using the proxy.

## Stripe webhooks

For local webhook testing:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Add the printed webhook secret to `STRIPE_WEBHOOK_SECRET`. Checkout also confirms payment on the return URL, so orders still complete if a webhook is delayed.

## Demo login

Set `DEMO_USER_ID` to a Clerk user that visitors can enter with **Continue as demo**. The app creates a short-lived Clerk sign-in token, so shoppers do not type a password.

In Stripe test mode, that demo shopper is attached to a saved test card. Checkout can prefill the card and billing details. If the fields are empty, use `4242 4242 4242 4242`, any future expiry, any CVC, and any ZIP code.

## Admin access

Set `ADMIN_USER_ID` to the Clerk user id that should manage products and sales. Admin routes live under `/admin/sales` and `/admin/products`.

## Project structure

- `/app` — routes, layouts, and API handlers
- `/components` — storefront, cart, and admin UI
- `/utils` — queries, server actions, cart, payments, and storage
- `/prisma` — schema and seed data
- `/image-server` — optional image proxy
