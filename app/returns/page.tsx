import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Returns',
}

function ReturnsPage() {
  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl font-bold">Returns</h1>
      <p className="mt-6 text-lg leading-8 text-muted-foreground">
        Unworn items with tags attached can be returned within 30 days of
        delivery. Start a return from your order history or contact support with
        your order date and email.
      </p>
      <p className="mt-4 text-lg leading-8 text-muted-foreground">
        Sale items and accessories marked final sale are not eligible for return.
      </p>
    </section>
  )
}

export default ReturnsPage
