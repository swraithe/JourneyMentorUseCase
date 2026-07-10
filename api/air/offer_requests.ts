import type { VercelRequest, VercelResponse } from '@vercel/node'
import { proxyDuffelPost } from '../../lib/duffel-proxy'

export default function handler(req: VercelRequest, res: VercelResponse) {
  return proxyDuffelPost(req, res, 'air/offer_requests')
}
