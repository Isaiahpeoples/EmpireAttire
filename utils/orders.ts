import db from '@/utils/db'
import { stripe } from '@/utils/stripe'
import Stripe from 'stripe'

export const fulfillPaidOrder = async (sessionId: string) => {
  const session = await stripe.checkout.sessions.retrieve(sessionId)
  return fulfillCheckoutSession(session)
}

export const fulfillCheckoutSession = async (
  session: Stripe.Checkout.Session
) => {
  if (session.payment_status !== 'paid' && session.status !== 'complete') {
    return { fulfilled: false, reason: 'unpaid' as const }
  }

  const orderId = session.metadata?.orderId
  const cartId = session.metadata?.cartId

  if (!orderId) {
    return { fulfilled: false, reason: 'missing-order' as const }
  }

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { orderItems: true },
  })

  if (!order) {
    return { fulfilled: false, reason: 'missing-order' as const }
  }

  if (session.amount_total !== order.orderTotal * 100) {
    return { fulfilled: false, reason: 'amount-mismatch' as const }
  }

  if (order.isPaid) {
    return { fulfilled: true, reason: 'already-paid' as const }
  }

  await db.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: {
        isPaid: true,
        stripeSessionId: session.id,
      },
    })

    for (const item of order.orderItems) {
      if (!item.productId) continue
      await tx.product.updateMany({
        where: {
          id: item.productId,
          stock: { gte: item.amount },
        },
        data: {
          stock: { decrement: item.amount },
        },
      })
    }

    if (cartId) {
      await tx.cart.deleteMany({
        where: {
          id: cartId,
          clerkId: order.clerkId,
        },
      })
    }
  })

  return { fulfilled: true, reason: 'paid' as const }
}
