import type { Metadata } from 'next'
import ProductsContainer from '@/components/products/ProductsContainer'

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Browse Empire Attire clothing, shoes, and accessories.',
}

async function ProductsPage({
  searchParams,
}: {
  searchParams: {
    layout?: string
    search?: string
    category?: string
    sort?: string
  }
}) {
  const layout = searchParams.layout || 'grid'
  const search = searchParams.search || ''
  const category = searchParams.category || ''
  const sort = searchParams.sort || 'newest'
  return (
    <ProductsContainer
      layout={layout}
      search={search}
      category={category}
      sort={sort}
    />
  )
}
export default ProductsPage
