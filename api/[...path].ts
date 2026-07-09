import type { VercelRequest, VercelResponse } from '@vercel/node'

const DUFFEL_BASE = 'https://api.duffel.com'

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

  const pathParam = req.query.path
  const pathSegments = Array.isArray(pathParam)
    ? pathParam
    : pathParam
      ? [pathParam]
      : []

  const upstreamPath = pathSegments.join('/')
  const url = new URL(`${DUFFEL_BASE}/${upstreamPath}`)

  for (const [key, value] of Object.entries(req.query)) {
    if (key === 'path') continue
    if (typeof value === 'string') {
      url.searchParams.set(key, value)
    } else if (Array.isArray(value)) {
      value.forEach((v) => url.searchParams.append(key, v))
    }
  }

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
