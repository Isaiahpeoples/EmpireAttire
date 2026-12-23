import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shipping',
}

function ShippingPage() {
  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl font-bold">Shipping</h1>
      <p className="mt-6 text-lg leading-8 text-muted-foreground">
        Orders ship within two business days. Standard shipping is a flat $5 on
        every order, and delivery typically arrives in 3 to 6 business days.
      </p>
      <p className="mt-4 text-lg leading-8 text-muted-foreground">
        You will see shipping and tax in the cart before checkout, and the same
        totals are charged at payment.
      </p>
    </section>
  )
}

export default ShippingPage
