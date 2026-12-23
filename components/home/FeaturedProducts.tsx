import { fetchFeaturedProducts } from '@/utils/queries'
import EmptyList from '../global/EmptyList'
import SectionTitle from '../global/SectionTitle'
import ProductsGrid from '../products/ProductsGrid'
import Link from 'next/link'
import { Button } from '../ui/button'

async function FeaturedProducts() {
  const products = await fetchFeaturedProducts()
  if (products.length === 0)
    return (
      <EmptyList
        heading="Featured products will appear here soon."
        href="/products"
        actionLabel="Browse the shop"
      />
    )
  return (
    <section className="pt-24">
      <div className="flex items-end justify-between gap-4">
        <SectionTitle text="featured products" />
        <Button asChild variant="link" className="mb-8">
          <Link href="/products">View all</Link>
        </Button>
      </div>
      <ProductsGrid products={products} />
    </section>
  )
}
export default FeaturedProducts
