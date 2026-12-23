import { fetchProductRating } from '@/utils/queries'
import { FaStar } from 'react-icons/fa'

async function ProductRating({ productId }: { productId: string }) {
  const { rating, count } = await fetchProductRating(productId)

  if (!count) {
    return (
      <p className="text-sm text-muted-foreground mt-1 mb-4">No reviews yet</p>
    )
  }

  return (
    <span className="flex gap-1 items-center text-md mt-1 mb-4">
      <FaStar className="w-3 h-3" />
      {rating} ({count}) {count === 1 ? 'review' : 'reviews'}
    </span>
  )
}

export default ProductRating
