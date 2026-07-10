import type { VercelRequest, VercelResponse } from '@vercel/node'

const DUFFEL_BASE = 'https://api.duffel.com'

function resolveUpstreamPath(req: VercelRequest): string {
  const requestUrl = new URL(req.url ?? '/', 'http://localhost')
  const fromUrl = requestUrl.pathname.replace(/^\/api\/?/, '')
  if (fromUrl) return fromUrl

  const pathParam = req.query.path
  if (Array.isArray(pathParam)) return pathParam.join('/')
  if (typeof pathParam === 'string') return pathParam

  return ''
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  const token = process.env.DUFFEL_ACCESS_TOKEN
  if (!token) {
    res.status(500).json({ error: 'DUFFEL_ACCESS_TOKEN is not configured' })
    return
  }

  const upstreamPath = resolveUpstreamPath(req)
  if (!upstreamPath) {
    res.status(400).json({ error: 'Missing API path' })
    return
  }

  const requestUrl = new URL(req.url ?? '/', 'http://localhost')
  const url = new URL(`${DUFFEL_BASE}/${upstreamPath}`)

  requestUrl.searchParams.forEach((value, key) => {
    if (key !== 'path') {
      url.searchParams.set(key, value)
    }
  })

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    'Duffel-Version': 'v2',
    Accept: 'application/json',
    'Accept-Encoding': 'gzip',
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    headers['Content-Type'] = 'application/json'
  }

  try {
    const upstream = await fetch(url.toString(), {
      method: req.method,
      headers,
      body:
        req.method !== 'GET' && req.method !== 'HEAD'
          ? JSON.stringify(req.body)
          : undefined,
    })

    const contentType = upstream.headers.get('content-type') ?? 'application/json'
    const body = await upstream.text()

    res.status(upstream.status)
    res.setHeader('Content-Type', contentType)
    res.send(body)
  } catch (error) {
    res.status(502).json({
      error: 'Failed to reach Duffel API',
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }
}
