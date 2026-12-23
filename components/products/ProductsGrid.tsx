import { Product } from '@prisma/client'
import { formatCurrency } from '@/utils/format'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import FavoriteToggleButton from './FavoriteToggleButton'
import ProductImage from './ProductImage'

function ProductsGrid({ products }: { products: Product[] }) {
  return (
    <div className="pt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {products.map((product, index) => {
        const { name, price, image, company, stock } = product
        const productId = product.id
        const dollarsAmount = formatCurrency(price)
        return (
          <article key={productId} className="group relative">
            <Link href={`/products/${productId}`}>
              <Card className="transform group-hover:shadow-xl transition-shadow duration-500">
                <CardContent className="p-4">
                  <ProductImage
                    src={image}
                    alt={name}
                    sizes="(max-width:768px) 100vw,(max-width:1200px) 50vw,33vw"
                    priority={index < 3}
                  />
                  <div className="mt-4 text-center">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      {company}
                    </p>
                    <h2 className="text-lg capitalize mt-1">{name}</h2>
                    <p className="text-muted-foreground mt-2">{dollarsAmount}</p>
                    {stock < 1 ? (
                      <p className="text-sm text-destructive mt-1">Out of stock</p>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            </Link>
            <div className="absolute top-7 right-7 z-5">
              <FavoriteToggleButton productId={productId} />
            </div>
          </article>
        )
      })}
    </div>
  )
}
export default ProductsGrid
