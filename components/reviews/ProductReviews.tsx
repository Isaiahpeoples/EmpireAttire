import { fetchProductReviews } from '@/utils/queries'
import ReviewCard from './ReviewCard'
import SectionTitle from '../global/SectionTitle'

async function ProductReviews({ productId }: { productId: string }) {
  const reviews = await fetchProductReviews(productId)

  return (
    <div className="mt-16">
      <SectionTitle text="product reviews" />
      {reviews.length === 0 ? (
        <p className="mt-8 text-muted-foreground">
          Be the first to review this piece.
        </p>
      ) : (
        <div className="grid md:grid-cols-2 gap-8 my-8">
          {reviews.map((review) => {
            const { comment, rating, authorImageUrl, authorName } = review
            return (
              <ReviewCard
                key={review.id}
                reviewInfo={{
                  comment,
                  rating,
                  image: authorImageUrl,
                  name: authorName,
                }}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
export default ProductReviews
