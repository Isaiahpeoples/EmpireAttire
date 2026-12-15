const http = require('http')
const { GetObjectCommand, S3Client } = require('@aws-sdk/client-s3')

const client = new S3Client({
  region: process.env.S3_REGION,
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: false,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
})

const port = Number(process.env.PORT) || 8080

function contentType(key) {
  const extension = key.split('.').pop()?.toLowerCase()
  if (extension === 'png') return 'image/png'
  if (extension === 'webp') return 'image/webp'
  if (extension === 'gif') return 'image/gif'
  return 'image/jpeg'
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost')
    if (url.pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'text/plain' })
      res.end('ok')
      return
    }

    if (!url.pathname.startsWith('/images/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' })
      res.end('not found')
      return
    }

    const key = decodeURIComponent(url.pathname.slice('/images/'.length))
    if (!key || key.includes('..') || key.includes('/') || key.includes('\\')) {
      res.writeHead(400, { 'Content-Type': 'text/plain' })
      res.end('bad request')
      return
    }

    const object = await client.send(
      new GetObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: key,
      })
    )
    const headers = {
      'Content-Type': object.ContentType || contentType(key),
      'Cache-Control': 'public, max-age=31536000, immutable',
    }
    if (object.ContentLength) headers['Content-Length'] = object.ContentLength

    res.writeHead(200, headers)
    if (object.Body && typeof object.Body.pipe === 'function') {
      object.Body.pipe(res)
      return
    }
    const bytes = await object.Body.transformToByteArray()
    res.end(Buffer.from(bytes))
  } catch (error) {
    const missing = error.name === 'NoSuchKey' || error.name === 'NotFound'
    res.writeHead(missing ? 404 : 500, { 'Content-Type': 'text/plain' })
    res.end(missing ? 'not found' : 'error')
  }
})

server.listen(port, '0.0.0.0')
