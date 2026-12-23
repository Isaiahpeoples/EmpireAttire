import type { Metadata } from 'next'
import { fetchUserFavorites } from '@/utils/queries'
import SectionTitle from '@/components/global/SectionTitle'
import ProductsGrid from '@/components/products/ProductsGrid'
import EmptyList from '@/components/global/EmptyList'

export const metadata: Metadata = {
  title: 'Favorites',
}

async function FavoritesPage() {
  const favorites = await fetchUserFavorites()
  if (favorites.length === 0)
    return (
      <EmptyList
        heading="You have no favorites yet."
        href="/products"
        actionLabel="Browse products"
      />
    )
  return (
    <div>
      <SectionTitle text="Favorites" />
      <ProductsGrid products={favorites.map((favorite) => favorite.product)} />
    </div>
  )
}

export default FavoritesPage
