import db from '@/utils/db'
import { Cart } from '@prisma/client'
import { DEFAULT_SHIPPING, TAX_RATE } from '@/utils/constants'

export const includeProductClause = {
  cartItems: {
    include: {
      product: true,
    },
    orderBy: {
      createdAt: 'asc' as const,
    },
  },
}

export const fetchOrCreateCart = async ({
  userId,
  errorOnFailure = false,
}: {
  userId: string
  errorOnFailure?: boolean
}) => {
  let cart = await db.cart.findUnique({
    where: {
      clerkId: userId,
    },
    include: includeProductClause,
  })

  if (!cart && errorOnFailure) {
    throw new Error('Cart not found')
  }

  if (!cart) {
    cart = await db.cart.create({
      data: {
        clerkId: userId,
        shipping: DEFAULT_SHIPPING,
        taxRate: TAX_RATE,
      },
      include: includeProductClause,
    })
  }

  return cart
}

export const updateCart = async (cart: Cart) => {
  const cartItems = await db.cartItem.findMany({
    where: {
      cartId: cart.id,
    },
    include: {
      product: true,
    },
    orderBy: {
      createdAt: 'asc',
    },
  })

  let numItemsInCart = 0
  let cartTotal = 0

  for (const item of cartItems) {
    numItemsInCart += item.amount
    cartTotal += item.amount * item.product.price
  }

  const tax = Math.round(cart.taxRate * cartTotal)
  const shipping = cartTotal ? cart.shipping : 0
  const orderTotal = cartTotal + tax + shipping

  const currentCart = await db.cart.update({
    where: {
      id: cart.id,
    },
    data: {
      numItemsInCart,
      cartTotal,
      tax,
      shipping,
      orderTotal,
    },
    include: includeProductClause,
  })

  return { currentCart, cartItems }
}
