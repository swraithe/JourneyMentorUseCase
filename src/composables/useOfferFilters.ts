import { computed, type Ref } from 'vue'
import type { DepartureTimeBucket, Offer, OfferFilters } from '@/types/duffel'
import { getDepartureHour } from '@/utils/format'
import { getOfferMaxConnections, matchesStopFilter } from '@/utils/stops'

function getPrimaryAirline(offer: Offer): string {
  return offer.slices?.[0]?.segments?.[0]?.operating_carrier?.name ?? 'Unknown airline'
}

function getPrimaryDepartureAt(offer: Offer): string {
  return offer.slices?.[0]?.segments?.[0]?.departing_at ?? ''
}

function matchesDepartureTimeBucket(hour: number, bucket: DepartureTimeBucket): boolean {
  if (bucket === 'morning') return hour >= 5 && hour < 12
  if (bucket === 'afternoon') return hour >= 12 && hour < 17
  return hour >= 17 || hour < 5
}

export function useOfferFilters(offers: Ref<Offer[]>, filters: Ref<OfferFilters>) {
  const priceBounds = computed(() => {
    if (offers.value.length === 0) {
      return { min: 0, max: 0 }
    }

    const prices = offers.value.map((offer) => Number(offer.total_amount))
    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    }
  })

  const availableAirlines = computed(() => {
    const names = new Set<string>()
    for (const offer of offers.value) {
      names.add(getPrimaryAirline(offer))
    }
    return Array.from(names).sort()
  })

  const filteredOffers = computed(() => {
    return offers.value.filter((offer) => {
      if (!offer.slices?.length) return false
      if (!matchesStopFilter(offer, filters.value.stops)) return false

      const price = Number(offer.total_amount)
      if (filters.value.priceMin !== null && price < filters.value.priceMin) return false
      if (filters.value.priceMax !== null && price > filters.value.priceMax) return false

      if (filters.value.airlines.length > 0) {
        const airline = getPrimaryAirline(offer)
        if (!filters.value.airlines.includes(airline)) return false
      }

      if (filters.value.departureTimeBuckets.length > 0) {
        const hour = getDepartureHour(getPrimaryDepartureAt(offer))
        const matches = filters.value.departureTimeBuckets.some((bucket) =>
          matchesDepartureTimeBucket(hour, bucket),
        )
        if (!matches) return false
      }

      return true
    })
  })

  return {
    filteredOffers,
    priceBounds,
    availableAirlines,
    getPrimaryAirline,
    getOfferMaxConnections,
  }
}
