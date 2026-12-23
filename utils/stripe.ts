import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

export const isStripeTestMode = () =>
  Boolean(process.env.STRIPE_SECRET_KEY?.startsWith('sk_test'))

export const getWebsiteUrl = () => {
  const raw = process.env.NEXT_PUBLIC_WEBSITE_URL?.replace(/\/$/, '')
  if (raw) return raw.startsWith('http') ? raw : `https://${raw}`
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}
