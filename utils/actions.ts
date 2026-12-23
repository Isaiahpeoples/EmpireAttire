'use server'

import db from '@/utils/db'
import { redirect } from 'next/navigation'
import {
  cartAmountSchema,
  imageSchema,
  parseProductSchema,
  reviewSchema,
  validateWithZodSchema,
} from './schemas'
import { deleteImage, uploadImage } from './storage'
import { revalidatePath } from 'next/cache'
import { getAdminUser, getAuthUser, renderError } from '@/utils/auth'
import { fetchOrCreateCart, updateCart } from '@/utils/cart'
import { MAX_CART_QUANTITY } from '@/utils/constants'

const parseProductForm = (formData: FormData) => {
  const rawData = Object.fromEntries(formData)
  return parseProductSchema({
    ...rawData,
    featured:
      formData.get('featured') === 'on' || formData.get('featured') === 'true',
  })
}

export const createProductAction = async (
  prevState: unknown,
  formData: FormData
): Promise<{ message: string }> => {
  const user = await getAdminUser()
  try {
    const file = formData.get('image') as File
    const validatedFields = parseProductForm(formData)
    const validatedFile = validateWithZodSchema(imageSchema, { image: file })
    const fullPath = await uploadImage(validatedFile.image)

    await db.product.create({
      data: {
        ...validatedFields,
        image: fullPath,
        clerkId: user.id,
      },
    })
  } catch (error) {
    return renderError(error)
  }
  redirect('/admin/products')
}

export const deleteProductAction = async (prevState: { productId: string }) => {
  const { productId } = prevState
  await getAdminUser()
  try {
    const product = await db.product.delete({
      where: {
        id: productId,
      },
    })
    await deleteImage(product.image)
    revalidatePath('/admin/products')
    revalidatePath('/products')
    return { message: 'Product removed' }
  } catch (error) {
    return renderError(error)
  }
}

export const updateProductAction = async (
  prevState: unknown,
  formData: FormData
) => {
  await getAdminUser()
  try {
    const productId = formData.get('id') as string
    const validatedFields = parseProductForm(formData)

    await db.product.update({
      where: {
        id: productId,
      },
      data: validatedFields,
    })
    revalidatePath(`/admin/products/${productId}/edit`)
    revalidatePath(`/products/${productId}`)
    revalidatePath('/products')
    return { message: 'Product updated successfully' }
  } catch (error) {
    return renderError(error)
  }
}

export const updateProductImageAction = async (
  prevState: unknown,
  formData: FormData
) => {
  await getAdminUser()
  try {
    const image = formData.get('image') as File
    const productId = formData.get('id') as string
    const oldImageUrl = formData.get('url') as string

    const validatedFile = validateWithZodSchema(imageSchema, { image })
    const fullPath = await uploadImage(validatedFile.image)
    await deleteImage(oldImageUrl)
    await db.product.update({
      where: {
        id: productId,
      },
      data: {
        image: fullPath,
      },
    })
    revalidatePath(`/admin/products/${productId}/edit`)
    revalidatePath(`/products/${productId}`)
    return { message: 'Product image updated successfully' }
  } catch (error) {
    return renderError(error)
  }
}

export const toggleFavoriteAction = async (prevState: {
  productId: string
  favoriteId: string | null
  pathname: string
}) => {
  const user = await getAuthUser()
  const { productId, favoriteId, pathname } = prevState
  try {
    if (favoriteId) {
      await db.favorite.deleteMany({
        where: {
          id: favoriteId,
          clerkId: user.id,
        },
      })
    } else {
      await db.favorite.create({
        data: {
          productId,
          clerkId: user.id,
        },
      })
    }
    revalidatePath(pathname)
    return { message: favoriteId ? 'Removed from favorites' : 'Added to favorites' }
  } catch (error) {
    return renderError(error)
  }
}

export const createReviewAction = async (
  prevState: unknown,
  formData: FormData
) => {
  const user = await getAuthUser()
  try {
    const rawData = Object.fromEntries(formData)
    const validatedFields = validateWithZodSchema(reviewSchema, rawData)
    const authorName =
      [user.firstName, user.lastName].filter(Boolean).join(' ') ||
      user.username ||
      'Empire customer'

    await db.review.create({
      data: {
        ...validatedFields,
        clerkId: user.id,
        authorName,
        authorImageUrl: user.imageUrl,
      },
    })
    revalidatePath(`/products/${validatedFields.productId}`)
    return { message: 'Review submitted successfully' }
  } catch (error) {
    return renderError(error)
  }
}

export const deleteReviewAction = async (prevState: { reviewId: string }) => {
  const { reviewId } = prevState
  const user = await getAuthUser()

  try {
    await db.review.delete({
      where: {
        id: reviewId,
        clerkId: user.id,
      },
    })

    revalidatePath('/reviews')
    return { message: 'Review deleted successfully' }
  } catch (error) {
    return renderError(error)
  }
}

const fetchProduct = async (productId: string) => {
  const product = await db.product.findUnique({
    where: {
      id: productId,
    },
  })

  if (!product) {
    throw new Error('Product not found')
  }
  return product
}

const updateOrCreateCartItem = async ({
  productId,
  cartId,
  amount,
  size,
  stock,
}: {
  productId: string
  cartId: string
  amount: number
  size: string
  stock: number
}) => {
  const cartItem = await db.cartItem.findUnique({
    where: {
      cartId_productId_size: {
        cartId,
        productId,
        size,
      },
    },
  })

  const nextAmount = (cartItem?.amount || 0) + amount
  if (nextAmount > stock) {
    throw new Error('Not enough stock for that quantity')
  }
  if (nextAmount > MAX_CART_QUANTITY) {
    throw new Error(`You can add up to ${MAX_CART_QUANTITY} of this item`)
  }

  if (cartItem) {
    await db.cartItem.update({
      where: {
        id: cartItem.id,
      },
      data: {
        amount: nextAmount,
      },
    })
  } else {
    await db.cartItem.create({
      data: { amount, productId, cartId, size },
    })
  }
}

export const addToCartAction = async (prevState: unknown, formData: FormData) => {
  const user = await getAuthUser()
  try {
    const productId = formData.get('productId') as string
    const amount = validateWithZodSchema(
      cartAmountSchema,
      formData.get('amount')
    )
    const size = String(formData.get('size') || 'One Size')
    const product = await fetchProduct(productId)

    if (product.stock < 1) {
      throw new Error('This product is out of stock')
    }
    if (product.sizes.length > 0 && !product.sizes.includes(size)) {
      throw new Error('Please choose a valid size')
    }

    const cart = await fetchOrCreateCart({ userId: user.id })
    await updateOrCreateCartItem({
      productId,
      cartId: cart.id,
      amount,
      size,
      stock: product.stock,
    })
    await updateCart(cart)
  } catch (error) {
    return renderError(error)
  }
  redirect('/cart')
}

export const removeCartItemAction = async (
  prevState: unknown,
  formData: FormData
) => {
  const user = await getAuthUser()
  try {
    const cartItemId = formData.get('id') as string
    const cart = await fetchOrCreateCart({
      userId: user.id,
      errorOnFailure: true,
    })
    await db.cartItem.delete({
      where: {
        id: cartItemId,
        cartId: cart.id,
      },
    })

    await updateCart(cart)
    revalidatePath('/cart')
    return { message: 'Item removed from cart' }
  } catch (error) {
    return renderError(error)
  }
}

export const updateCartItemAction = async ({
  amount,
  cartItemId,
}: {
  amount: number
  cartItemId: string
}) => {
  const user = await getAuthUser()

  try {
    const validatedAmount = validateWithZodSchema(cartAmountSchema, amount)
    const cart = await fetchOrCreateCart({
      userId: user.id,
      errorOnFailure: true,
    })
    const cartItem = await db.cartItem.findFirst({
      where: {
        id: cartItemId,
        cartId: cart.id,
      },
      include: {
        product: true,
      },
    })
    if (!cartItem) {
      throw new Error('Cart item not found')
    }
    if (validatedAmount > cartItem.product.stock) {
      throw new Error('Not enough stock for that quantity')
    }

    await db.cartItem.update({
      where: {
        id: cartItemId,
        cartId: cart.id,
      },
      data: {
        amount: validatedAmount,
      },
    })
    await updateCart(cart)
    revalidatePath('/cart')
    return { message: 'Cart updated' }
  } catch (error) {
    return renderError(error)
  }
}

export const createOrderAction = async (
  prevState: unknown,
  formData: FormData
) => {
  const user = await getAuthUser()
  let orderId: null | string = null
  try {
    const cart = await fetchOrCreateCart({
      userId: user.id,
      errorOnFailure: true,
    })
    const { currentCart, cartItems } = await updateCart(cart)

    if (cartItems.length === 0) {
      throw new Error('Your cart is empty')
    }

    for (const item of cartItems) {
      if (item.amount > item.product.stock) {
        throw new Error(`${item.product.name} does not have enough stock`)
      }
    }

    await db.order.deleteMany({
      where: {
        clerkId: user.id,
        isPaid: false,
      },
    })

    const order = await db.order.create({
      data: {
        clerkId: user.id,
        products: currentCart.numItemsInCart,
        orderTotal: currentCart.orderTotal,
        tax: currentCart.tax,
        shipping: currentCart.shipping,
        email: user.emailAddresses[0].emailAddress,
        orderItems: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            name: item.product.name,
            company: item.product.company,
            image: item.product.image,
            price: item.product.price,
            amount: item.amount,
            size: item.size,
          })),
        },
      },
    })
    orderId = order.id
  } catch (error) {
    return renderError(error)
  }
  redirect(`/checkout?orderId=${orderId}`)
}
