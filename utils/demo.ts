export const DEMO_EMAIL = 'empire.attire.demo+clerk_test@example.com'
export const DEMO_FIRST_NAME = 'Demo'
export const DEMO_LAST_NAME = 'Shopper'

export const isStripeTestMode = () =>
  Boolean(process.env.STRIPE_SECRET_KEY?.startsWith('sk_test'))

export const isStripeTestPublishableKey = () =>
  Boolean(
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.startsWith('pk_test')
  )
