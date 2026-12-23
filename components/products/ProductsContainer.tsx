import ProductsGrid from './ProductsGrid'
import ProductsList from './ProductsList'
import { LuLayoutGrid, LuList } from 'react-icons/lu'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { fetchAllProducts } from '@/utils/queries'
import Link from 'next/link'
import { PRODUCT_CATEGORIES } from '@/utils/constants'

async function ProductsContainer({
  layout,
  search,
  category,
  sort,
}: {
  layout: string
  search: string
  category: string
  sort: string
}) {
  const products = await fetchAllProducts({ search, category, sort })
  const totalProducts = products.length
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (category) params.set('category', category)
  if (sort) params.set('sort', sort)
  const query = params.toString()
  const suffix = query ? `&${query}` : ''

  return (
    <>
      <section>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="font-medium text-lg">
            {totalProducts} {totalProducts === 1 ? 'product' : 'products'}
          </h1>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant={!category ? 'default' : 'outline'} size="sm">
              <Link href={`/products?layout=${layout}${search ? `&search=${search}` : ''}${sort ? `&sort=${sort}` : ''}`}>
                All
              </Link>
            </Button>
            {PRODUCT_CATEGORIES.map((item) => (
              <Button
                key={item.value}
                asChild
                variant={category === item.value ? 'default' : 'outline'}
                size="sm"
              >
                <Link
                  href={`/products?layout=${layout}&category=${item.value}${search ? `&search=${search}` : ''}${sort ? `&sort=${sort}` : ''}`}
                >
                  {item.label}
                </Link>
              </Button>
            ))}
          </div>
          <div className="flex gap-x-4">
            <Button
              variant={layout === 'grid' ? 'default' : 'ghost'}
              size="icon"
              asChild
            >
              <Link href={`/products?layout=grid${suffix}`} aria-label="Grid layout">
                <LuLayoutGrid />
              </Link>
            </Button>
            <Button
              variant={layout === 'list' ? 'default' : 'ghost'}
              size="icon"
              asChild
            >
              <Link href={`/products?layout=list${suffix}`} aria-label="List layout">
                <LuList />
              </Link>
            </Button>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { value: 'newest', label: 'Newest' },
            { value: 'price-asc', label: 'Price: low to high' },
            { value: 'price-desc', label: 'Price: high to low' },
          ].map((item) => (
            <Button
              key={item.value}
              asChild
              size="sm"
              variant={sort === item.value ? 'secondary' : 'ghost'}
            >
              <Link
                href={`/products?layout=${layout}&sort=${item.value}${search ? `&search=${search}` : ''}${category ? `&category=${category}` : ''}`}
              >
                {item.label}
              </Link>
            </Button>
          ))}
        </div>
        <Separator className="mt-4" />
      </section>
      <div>
        {totalProducts === 0 ? (
          <h2 className="text-2xl mt-16">
            Sorry, no products matched your search.
          </h2>
        ) : layout === 'grid' ? (
          <ProductsGrid products={products} />
        ) : (
          <ProductsList products={products} />
        )}
      </div>
    </>
  )
}
export default ProductsContainer
