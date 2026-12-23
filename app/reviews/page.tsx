import type { Metadata } from 'next'
import { fetchProductReviewsByUser } from '@/utils/queries'
import { deleteReviewAction } from '@/utils/actions'
import ReviewCard from '@/components/reviews/ReviewCard'
import SectionTitle from '@/components/global/SectionTitle'
import FormContainer from '@/components/form/FormContainer'
import { IconButton } from '@/components/form/Buttons'
import EmptyList from '@/components/global/EmptyList'

export const metadata: Metadata = {
  title: 'Reviews',
}

async function ReviewsPage() {
  const reviews = await fetchProductReviewsByUser()
  if (reviews.length === 0)
    return (
      <EmptyList
        heading="You have no reviews yet."
        href="/products"
        actionLabel="Find something to review"
      />
    )

  return (
    <>
      <SectionTitle text="Your Reviews" />
      <section className="grid md:grid-cols-2 gap-8 mt-4">
        {reviews.map((review) => {
          const { comment, rating } = review
          const { name, image } = review.product
          return (
            <ReviewCard
              key={review.id}
              reviewInfo={{
                comment,
                rating,
                name,
                image,
              }}
            >
              <DeleteReview reviewId={review.id} />
            </ReviewCard>
          )
        })}
      </section>
    </>
  )
}

const DeleteReview = ({ reviewId }: { reviewId: string }) => {
  const deleteReview = deleteReviewAction.bind(null, { reviewId })
  return (
    <FormContainer action={deleteReview}>
      <IconButton actionType="delete" />
    </FormContainer>
  )
}

export default ReviewsPage
