import type { VercelRequest, VercelResponse } from '@vercel/node'
import { proxyDuffelGet } from '../../lib/duffel-proxy'

export default function handler(req: VercelRequest, res: VercelResponse) {
  return proxyDuffelGet(req, res, 'places/suggestions')
}
