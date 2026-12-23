import type { Metadata } from 'next'
import BreadCrumbs from '@/components/single-product/BreadCrumbs'
import { fetchSingleProduct, findExistingReview } from '@/utils/queries'
import { formatCurrency } from '@/utils/format'
import FavoriteToggleButton from '@/components/products/FavoriteToggleButton'
import ProductImage from '@/components/products/ProductImage'
import AddToCart from '@/components/single-product/AddToCart'
import ProductRating from '@/components/single-product/ProductRating'
import ShareButton from '@/components/single-product/ShareButton'
import SubmitReview from '@/components/reviews/SubmitReview'
import ProductReviews from '@/components/reviews/ProductReviews'
import { auth } from '@clerk/nextjs/server'

export async function generateMetadata({
  params,
}: {
  params: { id: string }
}): Promise<Metadata> {
  const product = await fetchSingleProduct(params.id)
  return {
    title: product.name,
    description: product.description,
  }
}

async function SingleProductPage({ params }: { params: { id: string } }) {
  const product = await fetchSingleProduct(params.id)
  const { name, image, company, description, price, sizes, stock, category } =
    product
  const dollarsAmount = formatCurrency(price)
  const { userId } = auth()
  const existingReview = userId ? await findExistingReview(product.id) : null

  return (
    <section>
      <BreadCrumbs name={product.name} />
      <div className="mt-6 grid gap-y-8 lg:grid-cols-2 lg:gap-x-16">
        <ProductImage
          src={image}
          alt={name}
          sizes="(max-width:768px) 100vw,(max-width:1200px) 50vw,33vw"
          priority
          className="rounded-md"
        />
        <div>
          <p className="text-sm uppercase tracking-wide text-muted-foreground">
            {category}
          </p>
          <div className="flex gap-x-8 items-center mt-2">
            <h1 className="capitalize text-3xl font-bold">{name}</h1>
            <div className="flex items-center gap-x-2">
              <FavoriteToggleButton productId={params.id} />
              <ShareButton name={product.name} productId={params.id} />
            </div>
          </div>
          <ProductRating productId={params.id} />
          <h2 className="text-xl mt-2">{company}</h2>
          <p className="mt-3 text-md bg-muted inline-block p-2 rounded-md">
            {dollarsAmount}
          </p>
          <p className="mt-6 leading-8 text-muted-foreground">{description}</p>
          <AddToCart productId={params.id} sizes={sizes} stock={stock} />
        </div>
      </div>
      <ProductReviews productId={params.id} />
      {userId && !existingReview ? <SubmitReview productId={params.id} /> : null}
    </section>
  )
}
export default SingleProductPage
