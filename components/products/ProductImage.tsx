import Image from 'next/image'

function ProductImage({
  src,
  alt,
  sizes,
  priority = false,
  className = '',
}: {
  src: string
  alt: string
  sizes: string
  priority?: boolean
  className?: string
}) {
  const paddedSrc = `/api/product-image?v=9&src=${encodeURIComponent(src)}`

  return (
    <div
      className={`relative aspect-square w-full overflow-hidden rounded bg-muted ${className}`}
    >
      <Image
        src={paddedSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized
        className="object-cover object-center"
      />
    </div>
  )
}

export default ProductImage
