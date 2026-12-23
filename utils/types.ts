import { Prisma } from '@prisma/client'

export type CartItemWithProduct = Prisma.CartItemGetPayload<{
  include: { product: true }
}>

export type actionFunction = (
  prevState: unknown,
  formData: FormData
) => Promise<{ message: string }>
