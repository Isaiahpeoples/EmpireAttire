import type { Metadata } from 'next'
import CartItemsList from '@/components/cart/CartItemsList'
import CartTotals from '@/components/cart/CartTotals'
import SectionTitle from '@/components/global/SectionTitle'
import EmptyList from '@/components/global/EmptyList'
import { fetchOrCreateCart, updateCart } from '@/utils/cart'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export const metadata: Metadata = {
  title: 'Cart',
}

async function CartPage() {
  const { userId } = auth()
  if (!userId) redirect('/')
  const previousCart = await fetchOrCreateCart({ userId })
  const { cartItems, currentCart } = await updateCart(previousCart)

  if (cartItems.length === 0) {
    return (
      <EmptyList
        heading="Your cart is empty."
        href="/products"
        actionLabel="Continue shopping"
      />
    )
  }
  return (
    <>
      <SectionTitle text="Shopping Cart" />
      <div className="mt-8 grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <CartItemsList cartItems={cartItems} />
        </div>
        <div className="lg:col-span-4 lg:pl-4">
          <CartTotals cart={currentCart} />
        </div>
      </div>
    </>
  )
}
export default CartPage
