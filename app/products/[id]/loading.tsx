import { Skeleton } from '@/components/ui/skeleton'

function loading() {
  return (
    <section className="grid gap-8 lg:grid-cols-2">
      <Skeleton className="aspect-square w-full" />
      <div>
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/3 mt-4" />
        <Skeleton className="h-24 w-full mt-8" />
      </div>
    </section>
  )
}

export default loading
