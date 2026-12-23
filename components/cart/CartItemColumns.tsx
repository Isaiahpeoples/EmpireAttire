import { formatCurrency } from '@/utils/format'
import Image from 'next/image'
import Link from 'next/link'

export const FirstColumn = ({
  name,
  image,
}: {
  image: string
  name: string
}) => {
  return (
    <div className="relative h-24 w-24 sm:h-32 sm:w-32">
      <Image
        src={image}
        alt={name}
        fill
        sizes="128px"
        className="w-full rounded-md object-cover"
      />
    </div>
  )
}

export const SecondColumn = ({
  name,
  company,
  productId,
  size,
}: {
  name: string
  company: string
  productId: string
  size: string
}) => {
  return (
    <div className="sm:w-48">
      <Link href={`/products/${productId}`}>
        <h3 className="capitalize font-medium hover:underline">{name}</h3>
      </Link>
      <h4 className="mt-2 capitalize text-xs">{company}</h4>
      <p className="mt-2 text-sm text-muted-foreground">Size: {size}</p>
    </div>
  )
}

export const FourthColumn = ({ price }: { price: number }) => {
  return <p className="font-medium md:ml-auto">{formatCurrency(price)}</p>
}
