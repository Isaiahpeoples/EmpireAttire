import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { randomUUID } from 'crypto'

const client = new S3Client({
  region: process.env.S3_REGION,
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: false,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
  },
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
})

function publicBaseUrl() {
  const base = process.env.IMAGE_PUBLIC_BASE_URL?.replace(/\/$/, '')
  if (!base) throw new Error('IMAGE_PUBLIC_BASE_URL is not set')
  return base
}

const extensionForType = (type: string) => {
  if (type === 'image/png') return 'png'
  if (type === 'image/webp') return 'webp'
  return 'jpg'
}

export const uploadImage = async (image: File) => {
  const extension = extensionForType(image.type)
  const key = `${Date.now()}-${randomUUID()}.${extension}`
  const bytes = Buffer.from(await image.arrayBuffer())

  await client.send(
    new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: bytes,
      ContentType: image.type || 'image/jpeg',
      CacheControl: 'public, max-age=31536000, immutable',
    })
  )

  return `${publicBaseUrl()}/${encodeURIComponent(key)}`
}

export const deleteImage = async (url: string) => {
  const base = process.env.IMAGE_PUBLIC_BASE_URL?.replace(/\/$/, '')
  if (!base || !url.startsWith(`${base}/`)) return

  const key = decodeURIComponent(url.slice(base.length + 1))
  if (!key) throw new Error('Invalid URL')

  try {
    await client.send(
      new DeleteObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: key,
      })
    )
  } catch (error) {
    const name = error instanceof Error ? error.name : ''
    if (name === 'NoSuchKey' || name === 'NotFound') return
    throw error
  }
}
