export const PRODUCT_CATEGORIES = [
  { value: 'women', label: 'Women' },
  { value: 'men', label: 'Men' },
  { value: 'shoes', label: 'Shoes' },
  { value: 'accessories', label: 'Accessories' },
] as const

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]['value']

export const DEFAULT_SHIPPING = 5
export const TAX_RATE = 0.1
export const MAX_CART_QUANTITY = 10

export const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL']
export const SHOE_SIZES = ['7', '8', '9', '10', '11', '12']
export const ONE_SIZE = ['One Size']
