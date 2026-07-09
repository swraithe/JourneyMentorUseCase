import type { Offer } from '@/types/duffel'

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    try {
      return crypto.randomUUID()
    } catch {
      // randomUUID requires a secure context (HTTPS / localhost)
    }
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

export function isRenderableOffer(offer: Offer): boolean {
  return Boolean(
    offer?.id &&
      offer.slices?.length &&
      offer.slices[0]?.segments?.length &&
      offer.total_amount &&
      offer.total_currency,
  )
}
