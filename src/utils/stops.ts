import type { Offer, StopFilter } from '@/types/duffel'

export function getMaxConnectionsForSlice(segmentCount: number): number {
  return Math.max(0, segmentCount - 1)
}

export function getOfferMaxConnections(offer: Offer): number {
  if (!offer.slices?.length) return 0
  return offer.slices.reduce(
    (max, slice) => Math.max(max, getMaxConnectionsForSlice(slice.segments.length)),
    0,
  )
}

export function getStopLabel(connections: number): string {
  if (connections === 0) return 'Nonstop'
  if (connections === 1) return '1 stop'
  return `${connections} stops`
}

export function getOfferStopLabel(offer: Offer): string {
  return getStopLabel(getOfferMaxConnections(offer))
}

export function matchesStopFilter(offer: Offer, filters: StopFilter[]): boolean {
  if (filters.length === 0) return true

  const connections = getOfferMaxConnections(offer)
  const bucket: StopFilter =
    connections === 0 ? 'nonstop' : connections === 1 ? 'one' : 'two_plus'

  return filters.includes(bucket)
}
