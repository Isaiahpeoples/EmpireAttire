import { type NextRequest } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import db from '@/utils/db'
import { stripe, getWebsiteUrl } from '@/utils/stripe'
import { getCheckoutCustomerOptions } from '@/utils/checkout'

export const POST = async (req: NextRequest) => {
  const { userId } = auth()
  if (!userId) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { orderId } = await req.json()
  if (!orderId || typeof orderId !== 'string') {
    return Response.json({ error: 'Order is required' }, { status: 400 })
  }

  const order = await db.order.findFirst({
    where: {
      id: orderId,
      clerkId: userId,
      isPaid: false,
    },
    include: {
      orderItems: true,
    },
  })
  const cart = await db.cart.findUnique({
    where: {
      clerkId: userId,
    },
  })

  if (!order || !cart || order.orderItems.length === 0) {
    return Response.json({ error: 'Not Found' }, { status: 404 })
  }

  const line_items: {
    quantity: number
    price_data: {
      currency: string
      product_data: { name: string; images?: string[] }
      unit_amount: number
    }
  }[] = order.orderItems.map((item) => {
    return {
      quantity: item.amount,
      price_data: {
        currency: 'usd',
        product_data: {
          name: `${item.name} (${item.size})`,
          images: item.image.startsWith('http') ? [item.image] : undefined,
        },
        unit_amount: item.price * 100,
      },
    }
  })

  if (order.tax > 0) {
    line_items.push({
      quantity: 1,
      price_data: {
        currency: 'usd',
        product_data: {
          name: 'Tax',
        },
        unit_amount: order.tax * 100,
      },
    })
  }

  if (order.shipping > 0) {
    line_items.push({
      quantity: 1,
      price_data: {
        currency: 'usd',
        product_data: {
          name: 'Shipping',
        },
        unit_amount: order.shipping * 100,
      },
    })
  }

  try {
    const user = await currentUser()
    const customerOptions = await getCheckoutCustomerOptions({
      userId,
      email: user?.emailAddresses[0]?.emailAddress || order.email,
    })

    const session = await stripe.checkout.sessions.create({
      ui_mode: 'embedded',
      metadata: { orderId: order.id, cartId: cart.id, clerkId: userId },
      line_items,
      mode: 'payment',
      return_url: `${getWebsiteUrl(req.nextUrl.origin)}/api/confirm?session_id={CHECKOUT_SESSION_ID}`,
      ...customerOptions,
    })

    return Response.json({ clientSecret: session.client_secret })
  } catch (error) {
    console.log(error)
    return Response.json({ error: 'Unable to start checkout' }, { status: 500 })
  }
}
