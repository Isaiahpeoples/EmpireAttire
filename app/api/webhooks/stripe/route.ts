import { headers } from 'next/headers'
import { stripe } from '@/utils/stripe'
import { fulfillCheckoutSession } from '@/utils/orders'
import Stripe from 'stripe'

export const POST = async (req: Request) => {
  const body = await req.text()
  const signature = headers().get('stripe-signature')
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!signature || !webhookSecret) {
    return Response.json({ error: 'Webhook is not configured' }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (error) {
    console.log(error)
    return Response.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    await fulfillCheckoutSession(session)
  }

  return Response.json({ received: true })
}
