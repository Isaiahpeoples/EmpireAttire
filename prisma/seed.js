const { PrismaClient } = require('@prisma/client')
const products = require('./products.json')
const prisma = new PrismaClient()

async function main() {
  const clerkId = process.env.ADMIN_USER_ID || 'seed-admin'

  await prisma.orderItem.deleteMany()
  await prisma.cartItem.deleteMany()
  await prisma.favorite.deleteMany()
  await prisma.review.deleteMany()
  await prisma.product.deleteMany()

  for (const product of products) {
    await prisma.product.create({
      data: {
        ...product,
        clerkId,
      },
    })
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
