import Link from 'next/link'
import { Button } from '@/components/ui/button'

function NotFound() {
  return (
    <section className="text-center py-16">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="mt-4 text-muted-foreground">
        The page you are looking for is not in the collection.
      </p>
      <Button asChild className="mt-8">
        <Link href="/products">Back to shop</Link>
      </Button>
    </section>
  )
}

export default NotFound
