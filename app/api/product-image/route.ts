import { readFile } from 'fs/promises'
import path from 'path'
import { type NextRequest } from 'next/server'
import sharp, { type OverlayOptions } from 'sharp'

const OUTPUT_SIZE = 800
const EDGE_STRIP = 12
const UNIFORM_RANGE = 28
const LETTERBOX_RANGE = 40
const LETTERBOX_MAX_RATIO = 0.12

type Rgb = { r: number; g: number; b: number }

const allowedHosts = () => {
  const hosts = new Set([
    'images-production-715bfb05.up.railway.app',
    'images.pexels.com',
  ])
  const base = process.env.IMAGE_PUBLIC_BASE_URL
  if (base) {
    try {
      hosts.add(new URL(base).hostname)
    } catch {
      // Ignore an invalid public image host.
    }
  }
  return hosts
}

const isAllowedRemoteUrl = (src: string) => {
  try {
    const url = new URL(src)
    return url.protocol === 'https:' && allowedHosts().has(url.hostname)
  } catch {
    return false
  }
}

const loadImageBytes = async (src: string) => {
  if (src.startsWith('/images/')) {
    const filePath = path.join(process.cwd(), 'public', src)
    return readFile(filePath)
  }

  if (!isAllowedRemoteUrl(src)) {
    throw new Error('Image URL is not allowed')
  }

  const response = await fetch(src)
  if (!response.ok) {
    throw new Error('Unable to load image')
  }
  return Buffer.from(await response.arrayBuffer())
}

const averageRegion = async (
  input: Buffer,
  box: { left: number; top: number; width: number; height: number }
): Promise<Rgb> => {
  const { data, info } = await sharp(input)
    .extract(box)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  let r = 0
  let g = 0
  let b = 0
  let count = 0
  for (let i = 0; i < data.length; i += info.channels) {
    r += data[i] ?? 255
    g += data[i + 1] ?? 255
    b += data[i + 2] ?? 255
    count += 1
  }

  return {
    r: Math.round(r / Math.max(count, 1)),
    g: Math.round(g / Math.max(count, 1)),
    b: Math.round(b / Math.max(count, 1)),
  }
}

const regionRange = async (
  input: Buffer,
  box: { left: number; top: number; width: number; height: number }
) => {
  const { data, info } = await sharp(input)
    .extract(box)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  let min = 255
  let max = 0
  for (let i = 0; i < data.length; i += info.channels) {
    const value = ((data[i] ?? 0) + (data[i + 1] ?? 0) + (data[i + 2] ?? 0)) / 3
    if (value < min) min = value
    if (value > max) max = value
  }
  return max - min
}

const rowRange = async (input: Buffer, y: number, width: number) =>
  regionRange(input, { left: 0, top: y, width, height: 1 })

const trimLetterbox = async (input: Buffer) => {
  const image = sharp(input).rotate()
  const { width = 1, height = 1 } = await image.metadata()
  const pixels = await image.toBuffer()
  const maxTrim = Math.floor(height * LETTERBOX_MAX_RATIO)

  let top = 0
  while (top < maxTrim && (await rowRange(pixels, top, width)) < LETTERBOX_RANGE) {
    top += 1
  }

  let bottom = 0
  while (
    bottom < maxTrim &&
    (await rowRange(pixels, height - 1 - bottom, width)) < LETTERBOX_RANGE
  ) {
    bottom += 1
  }

  if (top < 8) top = 0
  if (bottom < 8) bottom = 0
  if (top + bottom >= height - 8) {
    return pixels
  }

  return sharp(pixels)
    .extract({
      left: 0,
      top,
      width,
      height: height - top - bottom,
    })
    .toBuffer()
}

const solid = (width: number, height: number, color: Rgb) =>
  sharp({
    create: {
      width,
      height,
      channels: 3,
      background: color,
    },
  })
    .png()
    .toBuffer()

const sideSample = async (
  input: Buffer,
  width: number,
  height: number,
  edge: 'top' | 'bottom'
) => {
  const strip = Math.max(1, Math.min(EDGE_STRIP, height))
  const top = edge === 'top' ? 0 : height - strip
  const side = Math.max(1, Math.floor(width * 0.22))
  const left = await averageRegion(input, {
    left: 0,
    top,
    width: Math.min(side, width),
    height: strip,
  })
  const right = await averageRegion(input, {
    left: Math.max(width - side, 0),
    top,
    width: Math.min(side, width),
    height: strip,
  })
  return {
    r: Math.round((left.r + right.r) / 2),
    g: Math.round((left.g + right.g) / 2),
    b: Math.round((left.b + right.b) / 2),
  }
}

const makePad = async (
  fitted: Buffer,
  width: number,
  height: number,
  edge: 'top' | 'bottom' | 'left' | 'right',
  padWidth: number,
  padHeight: number
) => {
  const strip = Math.max(
    1,
    Math.min(EDGE_STRIP, edge === 'top' || edge === 'bottom' ? height : width)
  )

  if (edge === 'left' || edge === 'right') {
    const left = edge === 'left' ? 0 : width - strip
    return sharp(fitted)
      .extract({ left, top: 0, width: strip, height })
      .blur(8)
      .resize(padWidth, padHeight, { fit: 'fill' })
      .toBuffer()
  }

  const top = edge === 'top' ? 0 : height - strip
  const box = { left: 0, top, width, height: strip }
  const range = await regionRange(fitted, box)
  if (range < UNIFORM_RANGE) {
    return sharp(fitted)
      .extract(box)
      .blur(8)
      .resize(padWidth, padHeight, { fit: 'fill' })
      .toBuffer()
  }

  return solid(padWidth, padHeight, await sideSample(fitted, width, height, edge))
}

const padToSquare = async (input: Buffer) => {
  const trimmed = await trimLetterbox(input)
  const fitted = await sharp(trimmed)
    .resize(OUTPUT_SIZE, OUTPUT_SIZE, { fit: 'inside' })
    .toBuffer()
  const { width = OUTPUT_SIZE, height = OUTPUT_SIZE } =
    await sharp(fitted).metadata()

  if (width === OUTPUT_SIZE && height === OUTPUT_SIZE) {
    return sharp(fitted).jpeg({ quality: 86 }).toBuffer()
  }

  const padLeft = Math.floor((OUTPUT_SIZE - width) / 2)
  const padRight = OUTPUT_SIZE - width - padLeft
  const padTop = Math.floor((OUTPUT_SIZE - height) / 2)
  const padBottom = OUTPUT_SIZE - height - padTop
  const overlays: OverlayOptions[] = []

  if (padTop > 0) {
    overlays.push({
      input: await makePad(fitted, width, height, 'top', OUTPUT_SIZE, padTop),
      top: 0,
      left: 0,
    })
  }
  if (padBottom > 0) {
    overlays.push({
      input: await makePad(
        fitted,
        width,
        height,
        'bottom',
        OUTPUT_SIZE,
        padBottom
      ),
      top: OUTPUT_SIZE - padBottom,
      left: 0,
    })
  }
  if (padLeft > 0) {
    overlays.push({
      input: await makePad(fitted, width, height, 'left', padLeft, OUTPUT_SIZE),
      top: 0,
      left: 0,
    })
  }
  if (padRight > 0) {
    overlays.push({
      input: await makePad(
        fitted,
        width,
        height,
        'right',
        padRight,
        OUTPUT_SIZE
      ),
      top: 0,
      left: OUTPUT_SIZE - padRight,
    })
  }

  overlays.push({ input: fitted, top: padTop, left: padLeft })

  return sharp({
    create: {
      width: OUTPUT_SIZE,
      height: OUTPUT_SIZE,
      channels: 3,
      background: { r: 255, g: 255, b: 255 },
    },
  })
    .composite(overlays)
    .jpeg({ quality: 86 })
    .toBuffer()
}

export const GET = async (req: NextRequest) => {
  const src = req.nextUrl.searchParams.get('src')
  if (!src) {
    return new Response('Image is required', { status: 400 })
  }

  try {
    const input = await loadImageBytes(src)
    const output = await padToSquare(input)

    return new Response(output, {
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    })
  } catch (error) {
    console.log(error)
    return new Response('Unable to prepare image', { status: 400 })
  }
}
