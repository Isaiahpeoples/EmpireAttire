<p align="center">
  <img src="https://online-project-images.s3.us-east-2.amazonaws.com/empireattire/Empire+Attire.svg" height="55%" width="55%" alt="Empire Attire Logo"/>
</p>

<h1 align="center">👑 Empire Attire</h1>

<p align="center">
  <a href="https://github.com/Isaiahpeoples/EmpireAttire"><img src="https://img.shields.io/badge/version-11.0.0-yellow.svg" alt="Version"/></a>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Built_with-Next.js_14-yellow" alt="Built With Next.js 14"/></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-18-yellow" alt="React 18"/></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/Language-TypeScript-yellow" alt="TypeScript"/></a>
  <a href="https://www.prisma.io/"><img src="https://img.shields.io/badge/ORM-Prisma-yellow" alt="Prisma"/></a>
  <a href="https://clerk.dev/"><img src="https://img.shields.io/badge/Auth-Clerk-yellow" alt="Clerk"/></a>
  <a href="https://stripe.com/"><img src="https://img.shields.io/badge/Payments-Stripe-yellow" alt="Stripe"/></a>
  <a href="https://vercel.com/"><img src="https://img.shields.io/badge/Deploy-Vercel-brightgreen" alt="Deployed on Vercel"/></a>
  <a href="https://empire-attire.vercel.app/"><img src="https://img.shields.io/badge/Live-Demo-brightgreen" alt="Live Demo"/></a>
</p>

<br/>

## 🛍️ Project Overview

**Empire Attire** is a full-stack shop built with **Next.js 14**, **React 18**, and **TypeScript**. The platform supports product management, secure checkout via **Stripe**, and order history. **Prisma** handles PostgreSQL data, **Clerk** handles authentication, and the app is deployed on **Vercel**.

<br/>

## 🚀 Technologies Used

| Technology | Description |
| --- | --- |
| **Next.js 14** | App Router framework for server-rendered React pages and API routes. |
| **React 18** | Component-based UI library. |
| **TypeScript** | Static typing for reliability and scalability. |
| **Tailwind CSS / shadcn/ui** | Styling system and accessible UI components. |
| **Prisma** | ORM for PostgreSQL queries, schema, and seed data. |
| **Clerk** | User authentication, sessions, and demo sign-in tokens. |
| **Stripe** | Embedded checkout and payment confirmation. |
| **S3-compatible storage** | Product image uploads, with an optional image proxy. |
| **Vercel** | Hosting for the storefront and serverless functions. |

<br/>

## 📸 Project Screenshot

![Empire Attire Preview](https://online-project-images.s3.us-east-2.amazonaws.com/empireattire/Empire+Attire-1.png)

*A polished e-commerce storefront featuring an admin dashboard, product cards, and secure checkout.*

<br/>

## 📑 Key Features

- 🛒 **Product catalog** – Search, category filters, sorting, and grid or list layouts.
- 🖼️ **Consistent product images** – Catalog and product pages show each photo in a square frame without cropping the item.
- ⭐ **Product pages** – Sizes, stock, reviews, favorites, and share links.
- 👤 **Demo login** – Visitors can choose **Continue as demo** in the menu and try cart, checkout, favorites, and orders without creating an account.
- 💳 **Cart and checkout** – Persistent cart with tax and shipping, plus Stripe embedded checkout.
- 📦 **Order history** – Paid orders and purchased items for the signed-in shopper.
- 🧑‍💼 **Admin dashboard** – Create and edit products, upload images, manage stock, and review sales.
- 🌙 **Dark mode and responsive layout** – Theme toggle and layouts that work across screen sizes.

<br/>

## 🔧 Installation & Setup

1. **Clone the repository and install dependencies**:

```bash
git clone https://github.com/Isaiahpeoples/EmpireAttire.git
cd EmpireAttire
npm install
```

2. **Copy `.env.example` to `.env` and fill in the values.**

3. **Push the Prisma schema and seed the catalog**:

```bash
npx prisma db push
npx prisma db seed
```

4. **Start the development server**:

```bash
npm run dev
```

The store runs at [http://localhost:3000](http://localhost:3000).

<br/>

## Image server

Product uploads are stored in S3-compatible storage. If the bucket is private, run the image proxy in `image-server`:

```bash
cd image-server
npm install
npm start
```

Set `IMAGE_PUBLIC_BASE_URL` to the public image host, including the `/images` path when using the proxy.

<br/>

## Stripe webhooks

For local webhook testing:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Add the printed webhook secret to `STRIPE_WEBHOOK_SECRET`. Checkout also confirms payment on the return URL, so orders still complete if a webhook is delayed.

Set `NEXT_PUBLIC_WEBSITE_URL` to the site shoppers are using, such as `http://localhost:3000` locally or `https://empire-attire.vercel.app` in production. Stripe returns to that host after checkout.

<br/>

## Demo login

Set `DEMO_USER_ID` to a Clerk user that visitors can enter with **Continue as demo**. The app creates a short-lived Clerk sign-in token, so shoppers do not type a password. Signed-out visitors also see a short banner pointing them to the demo option in the menu.

In Stripe test mode, that demo shopper is attached to a saved test card. Checkout can prefill the card and billing details. If the fields are empty, use `4242 4242 4242 4242`, any future expiry, any CVC, and any ZIP code.

<br/>

## Admin access

Set `ADMIN_USER_ID` to the Clerk user id that should manage products and sales. Admin routes live under `/admin/sales` and `/admin/products`.

<br/>

## 📂 Project Structure

- `/app` — routes, layouts, and API handlers
- `/components` — storefront, cart, and admin UI
- `/utils` — queries, server actions, cart, payments, and storage
- `/prisma` — schema and seed data
- `/image-server` — optional image proxy

<br/>

## 🌐 Live Demo

Check out the live version:  
👉 [Empire Attire Live Demo](https://empire-attire.vercel.app/)

<br/>

## ⭐️ Support

If you found this project helpful or inspiring, consider giving it a ⭐️ Star!  
It helps improve visibility and encourages continued development. **Thanks for visiting Empire Attire!** 👑