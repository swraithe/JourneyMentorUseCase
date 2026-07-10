import type { VercelRequest, VercelResponse } from '@vercel/node'

const DUFFEL_BASE = 'https://api.duffel.com'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const token = process.env.DUFFEL_ACCESS_TOKEN
  if (!token) {
    res.status(500).json({ error: 'DUFFEL_ACCESS_TOKEN is not configured' })
    return
  }

  try {
    const requestUrl = new URL(req.url ?? '/', 'http://localhost')
    const url = new URL(`${DUFFEL_BASE}/air/offer_requests`)
    requestUrl.searchParams.forEach((value, key) => url.searchParams.set(key, value))

    const upstream = await fetch(url.toString(), {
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
