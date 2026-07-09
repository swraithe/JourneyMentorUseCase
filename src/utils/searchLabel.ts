import type { SearchCriteria } from '@/types/duffel'
import { formatPlaceLabel } from '@/utils/format'

export function buildCriteriaLabel(criteria: SearchCriteria): string {
  const origin = criteria.origin
    ? formatPlaceLabel(criteria.origin.name, criteria.origin.iata_code, criteria.origin.city_name)
    : '—'
  const destination = criteria.destination
    ? formatPlaceLabel(
        criteria.destination.name,
        criteria.destination.iata_code,
        criteria.destination.city_name,
      )
    : '—'

  const trip = criteria.returnDate
    ? `${criteria.departureDate} – ${criteria.returnDate}`
    : criteria.departureDate

  return `${origin} → ${destination} · ${trip} · ${criteria.passengers} pax`
}
