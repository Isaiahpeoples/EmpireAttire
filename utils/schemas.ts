import { z, ZodSchema } from 'zod'
import { PRODUCT_CATEGORIES } from './constants'

const categoryValues = PRODUCT_CATEGORIES.map((category) => category.value) as [
  string,
  ...string[],
]

export const productSchema = z.object({
  name: z
    .string()
    .min(2, {
      message: 'name must be at least 2 characters.',
    })
    .max(100, {
      message: 'name must be less than 100 characters.',
    }),
  company: z
    .string()
    .min(2, {
      message: 'company must be at least 2 characters.',
    })
    .max(100, {
      message: 'company must be less than 100 characters.',
    }),
  featured: z.coerce.boolean(),
  price: z.coerce.number().int().min(0, {
    message: 'price must be a positive number.',
  }),
  category: z.enum(categoryValues),
  stock: z.coerce.number().int().min(0, {
    message: 'stock must be 0 or greater.',
  }),
  sizes: z
    .string()
    .min(1, { message: 'add at least one size.' })
    .transform((value) =>
      value
        .split(',')
        .map((size) => size.trim())
        .filter(Boolean)
    )
    .refine((sizes) => sizes.length > 0, {
      message: 'add at least one size.',
    }),
  description: z.string().refine(
    (description) => {
      const wordCount = description.trim().split(/\s+/).length
      return wordCount >= 10 && wordCount <= 1000
    },
    {
      message: 'description must be between 10 and 1000 words.',
    }
  ),
})

export const imageSchema = z.object({
  image: validateImageFile(),
})

function validateImageFile() {
  const maxUploadSize = 1024 * 1024
  const acceptedFileTypes = ['image/jpeg', 'image/png', 'image/webp']
  return z
    .instanceof(File)
    .refine((file) => {
      return !file || file.size <= maxUploadSize
    }, `File size must be less than 1 MB`)
    .refine((file) => {
      return !file || acceptedFileTypes.includes(file.type)
    }, 'File must be a JPEG, PNG, or WebP image')
}

export function validateWithZodSchema<T>(
  schema: ZodSchema<T>,
  data: unknown
): T {
  const result = schema.safeParse(data)
  if (!result.success) {
    const errors = result.error.errors.map((error) => error.message)
    throw new Error(errors.join(', '))
  }
  return result.data
}

export function parseProductSchema(data: unknown) {
  const result = productSchema.safeParse(data)
  if (!result.success) {
    const errors = result.error.errors.map((error) => error.message)
    throw new Error(errors.join(', '))
  }
  return result.data
}

export const reviewSchema = z.object({
  productId: z.string().uuid({
    message: 'Product ID is invalid',
  }),
  rating: z.coerce
    .number()
    .int()
    .min(1, { message: 'Rating must be at least 1' })
    .max(5, { message: 'Rating must be at most 5' }),
  comment: z
    .string()
    .min(10, { message: 'Comment must be at least 10 characters long' })
    .max(1000, { message: 'Comment must be at most 1000 characters long' }),
})

export const cartAmountSchema = z.coerce
  .number()
  .int()
  .min(1, { message: 'Quantity must be at least 1' })
  .max(10, { message: 'Quantity must be 10 or fewer' })
