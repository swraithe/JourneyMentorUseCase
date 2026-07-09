import { apiClient } from '@/api/client'
import type {
  CabinClass,
  OfferRequestResponse,
  PlaceSuggestionsResponse,
  SearchCriteria,
} from '@/types/duffel'

function buildPassengers(count: number) {
  return Array.from({ length: count }, () => ({ type: 'adult' as const }))
}

function buildSlices(criteria: SearchCriteria) {
  const outbound = {
    origin: criteria.origin!.iata_code,
    destination: criteria.destination!.iata_code,
    departure_date: criteria.departureDate,
  }

  if (!criteria.returnDate) {
    return [outbound]
  }

  return [
    outbound,
    {
      origin: criteria.destination!.iata_code,
      destination: criteria.origin!.iata_code,
      departure_date: criteria.returnDate,
    },
  ]
}

export async function createOfferRequest(
  criteria: SearchCriteria,
  signal?: AbortSignal,
): Promise<OfferRequestResponse> {
  const body = {
    data: {
      slices: buildSlices(criteria),
      passengers: buildPassengers(criteria.passengers),
      cabin_class: criteria.cabinClass as CabinClass,
    },
  }

  return apiClient<OfferRequestResponse>(
    '/air/offer_requests?return_offers=true&supplier_timeout=20000',
    {
      method: 'POST',
      body: JSON.stringify(body),
      signal,
    },
  )
}

export async function getPlaceSuggestions(
  query: string,
  signal?: AbortSignal,
): Promise<PlaceSuggestionsResponse> {
  const params = new URLSearchParams({ query })
  return apiClient<PlaceSuggestionsResponse>(
    `/places/suggestions?${params.toString()}`,
    { signal },
  )
}
