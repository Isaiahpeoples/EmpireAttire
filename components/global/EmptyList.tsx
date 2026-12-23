import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

function EmptyList({
  heading = 'No items found.',
  className,
  href,
  actionLabel,
}: {
  heading?: string
  className?: string
  href?: string
  actionLabel?: string
}) {
  return (
    <div className={cn('mt-8', className)}>
      <h2 className="text-xl">{heading}</h2>
      {href && actionLabel ? (
        <Button asChild className="mt-6">
          <Link href={href}>{actionLabel}</Link>
        </Button>
      ) : null}
    </div>
  )
}

export default EmptyList
