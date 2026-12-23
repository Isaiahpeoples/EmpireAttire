import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

export const isStripeTestMode = () =>
  Boolean(process.env.STRIPE_SECRET_KEY?.startsWith('sk_test'))

const withProtocol = (value: string) => {
  const trimmed = value.replace(/\/$/, '')
  return trimmed.startsWith('http') ? trimmed : `https://${trimmed}`
}

export const getWebsiteUrl = (requestOrigin?: string) => {
  if (requestOrigin) return requestOrigin.replace(/\/$/, '')

  if (
    process.env.VERCEL_ENV === 'production' &&
    process.env.VERCEL_PROJECT_PRODUCTION_URL
  ) {
    return withProtocol(process.env.VERCEL_PROJECT_PRODUCTION_URL)
  }

  const raw = process.env.NEXT_PUBLIC_WEBSITE_URL
  if (raw) return withProtocol(raw)
  if (process.env.VERCEL_URL) return withProtocol(process.env.VERCEL_URL)
  return 'http://localhost:3000'
}
