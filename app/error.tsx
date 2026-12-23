'use client'

import { Button } from '@/components/ui/button'

function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <section className="text-center py-16">
      <h1 className="text-4xl font-bold">Something went wrong</h1>
      <p className="mt-4 text-muted-foreground">
        Please try again. If the problem continues, come back in a few minutes.
      </p>
      <Button className="mt-8" onClick={reset}>
        Try again
      </Button>
    </section>
  )
}

export default ErrorPage
