import db from '@/utils/db'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getAdminUser, getAuthUser } from '@/utils/auth'

export const fetchFeaturedProducts = async () => {
  return db.product.findMany({
    where: {
      featured: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}

export const fetchAllProducts = ({
  search = '',
  category = '',
  sort = 'newest',
}: {
  search?: string
  category?: string
  sort?: string
}) => {
  const orderBy =
    sort === 'price-asc'
      ? { price: 'asc' as const }
      : sort === 'price-desc'
        ? { price: 'desc' as const }
        : { createdAt: 'desc' as const }

  return db.product.findMany({
    where: {
      AND: [
        category ? { category } : {},
        search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { company: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {},
      ],
    },
    orderBy,
  })
}

export const fetchSingleProduct = async (productId: string) => {
  const product = await db.product.findUnique({
    where: {
      id: productId,
    },
  })
  if (!product) {
    redirect('/products')
  }
  return product
}

export const fetchAdminProducts = async () => {
  await getAdminUser()
  return db.product.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  })
}

export const fetchAdminProductDetails = async (productId: string) => {
  await getAdminUser()
  const product = await db.product.findUnique({
    where: {
      id: productId,
    },
  })
  if (!product) redirect('/admin/products')
  return product
}

export const fetchFavoriteId = async ({ productId }: { productId: string }) => {
  const user = await getAuthUser()
  const favorite = await db.favorite.findUnique({
    where: {
      clerkId_productId: {
        clerkId: user.id,
        productId,
      },
    },
    select: {
      id: true,
    },
  })
  return favorite?.id || null
}

export const fetchUserFavorites = async () => {
  const user = await getAuthUser()
  return db.favorite.findMany({
    where: {
      clerkId: user.id,
    },
    include: {
      product: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}

export const fetchProductReviews = async (productId: string) => {
  return db.review.findMany({
    where: {
      productId,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}

export const fetchProductRating = async (productId: string) => {
  const result = await db.review.groupBy({
    by: ['productId'],
    _avg: {
      rating: true,
    },
    _count: {
      rating: true,
    },
    where: {
      productId,
    },
  })

  return {
    rating: result[0]?._avg.rating?.toFixed(1) ?? 0,
    count: result[0]?._count.rating ?? 0,
  }
}

export const fetchProductReviewsByUser = async () => {
  const user = await getAuthUser()
  return db.review.findMany({
    where: {
      clerkId: user.id,
    },
    select: {
      id: true,
      rating: true,
      comment: true,
      product: {
        select: {
          image: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}

export const findExistingReview = async (productId: string) => {
  const { userId } = auth()
  if (!userId) return null
  return db.review.findUnique({
    where: {
      clerkId_productId: {
        clerkId: userId,
        productId,
      },
    },
  })
}

export const fetchCartItems = async () => {
  const { userId } = auth()
  if (!userId) return 0

  const cart = await db.cart.findUnique({
    where: {
      clerkId: userId,
    },
    select: {
      numItemsInCart: true,
    },
  })
  return cart?.numItemsInCart || 0
}

export const fetchUserOrders = async () => {
  const user = await getAuthUser()
  return db.order.findMany({
    where: {
      clerkId: user.id,
      isPaid: true,
    },
    include: {
      orderItems: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}

export const fetchAdminOrders = async () => {
  await getAdminUser()
  return db.order.findMany({
    where: {
      isPaid: true,
    },
    include: {
      orderItems: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}

export const fetchAdminSalesSummary = async () => {
  await getAdminUser()
  const orders = await db.order.findMany({
    where: { isPaid: true },
    select: { orderTotal: true, products: true },
  })
  const products = await db.product.count()
  const revenue = orders.reduce((sum, order) => sum + order.orderTotal, 0)
  const itemsSold = orders.reduce((sum, order) => sum + order.products, 0)

  return {
    orders: orders.length,
    revenue,
    itemsSold,
    products,
  }
}
