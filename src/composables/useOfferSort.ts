import { computed, type Ref } from 'vue'
import type { Offer, SortOption } from '@/types/duffel'
import { parseDurationToMinutes } from '@/utils/duration'

function getDepartureTimestamp(offer: Offer): number {
  const departingAt = offer.slices?.[0]?.segments?.[0]?.departing_at
  return departingAt ? new Date(departingAt).getTime() : 0
}

export function useOfferSort(offers: Ref<Offer[]>, sortBy: Ref<SortOption>) {
  const sortedOffers = computed(() => {
    const list = [...offers.value]

    list.sort((a, b) => {
      if (sortBy.value === 'price') {
        return Number(a.total_amount) - Number(b.total_amount)
      }

      if (sortBy.value === 'duration') {
        return (
          parseDurationToMinutes(a.total_duration) - parseDurationToMinutes(b.total_duration)
        )
      }

      return getDepartureTimestamp(a) - getDepartureTimestamp(b)
    })

    return list
  })

  return { sortedOffers }
}
