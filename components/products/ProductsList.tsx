import { formatCurrency } from '@/utils/format'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Product } from '@prisma/client'
import FavoriteToggleButton from './FavoriteToggleButton'
import ProductImage from './ProductImage'

function ProductsList({ products }: { products: Product[] }) {
  return (
    <div className="mt-12 grid gap-y-8">
      {products.map((product, index) => {
        const { name, price, image, company, stock } = product
        const dollarsAmount = formatCurrency(price)
        const productId = product.id
        return (
          <article key={productId} className="group relative">
            <Link href={`/products/${productId}`}>
              <Card className="transform group-hover:shadow-xl transition-shadow duration-500">
                <CardContent className="p-8 gap-y-4 grid md:grid-cols-3">
                  <ProductImage
                    src={image}
                    alt={name}
                    sizes="(max-width:768px) 100vw,192px"
                    priority={index < 3}
                    className="rounded-md md:w-48"
                  />

                  <div>
                    <h2 className="text-xl font-semibold capitalize">{name}</h2>
                    <h4 className="text-muted-foreground">{company}</h4>
                    {stock < 1 ? (
                      <p className="text-sm text-destructive mt-2">Out of stock</p>
                    ) : null}
                  </div>
                  <p className="text-muted-foreground text-lg md:ml-auto">
                    {dollarsAmount}
                  </p>
                </CardContent>
              </Card>
            </Link>
            <div className="absolute bottom-8 right-8 z-5">
              <FavoriteToggleButton productId={productId} />
            </div>
          </article>
        )
      })}
    </div>
  )
}
export default ProductsList
