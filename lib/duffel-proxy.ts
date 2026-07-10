import type { VercelRequest, VercelResponse } from '@vercel/node'

const DUFFEL_BASE = 'https://api.duffel.com'

function getToken(res: VercelResponse): string | null {
  const token = process.env.DUFFEL_ACCESS_TOKEN
  if (!token) {
    res.status(500).json({ error: 'DUFFEL_ACCESS_TOKEN is not configured' })
    return null
  }
  return token
}

function buildDuffelUrl(req: VercelRequest, upstreamPath: string): URL {
  const requestUrl = new URL(req.url ?? '/', 'http://localhost')
  const url = new URL(`${DUFFEL_BASE}/${upstreamPath}`)

  requestUrl.searchParams.forEach((value, key) => {
    url.searchParams.set(key, value)
  })

  return url
}

export async function proxyDuffelGet(
  req: VercelRequest,
  res: VercelResponse,
  upstreamPath: string,
) {
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const token = getToken(res)
  if (!token) return

  try {
    const upstream = await fetch(buildDuffelUrl(req, upstreamPath).toString(), {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Duffel-Version': 'v2',
        Accept: 'application/json',
        'Accept-Encoding': 'gzip',
      },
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

export async function proxyDuffelPost(
  req: VercelRequest,
  res: VercelResponse,
  upstreamPath: string,
) {
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const token = getToken(res)
  if (!token) return

  try {
    const upstream = await fetch(buildDuffelUrl(req, upstreamPath).toString(), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Duffel-Version': 'v2',
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'Accept-Encoding': 'gzip',
      },
      body: JSON.stringify(req.body),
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
