import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { createOfferRequest } from '@/api/duffel'
import { useOfferFilters } from '@/composables/useOfferFilters'
import { useOfferSort } from '@/composables/useOfferSort'
import type {
  Offer,
  OfferFilters,
  SearchCriteria,
  SortOption,
} from '@/types/duffel'
import { addDays, daysBetween } from '@/utils/format'
import type { ValidationErrors } from '@/utils/validation'
import { hasValidationErrors, validateSearchCriteria } from '@/utils/validation'
import { useSearchHistoryStore } from '@/stores/searchHistory'
import { isRenderableOffer } from '@/utils/offer'

function defaultCriteria(): SearchCriteria {
  const departureDate = addDays(new Date().toISOString().slice(0, 10), 14)
  return {
    origin: null,
    destination: null,
    departureDate,
    returnDate: null,
    passengers: 1,
    cabinClass: 'economy',
  }
}

function defaultFilters(): OfferFilters {
  return {
    stops: [],
    priceMin: null,
    priceMax: null,
    airlines: [],
    departureTimeBuckets: [],
  }
}

export const useFlightSearchStore = defineStore(
  'flightSearch',
  () => {
    const criteria = ref<SearchCriteria>(defaultCriteria())
    const offers = ref<Offer[]>([])
    const filters = ref<OfferFilters>(defaultFilters())
    const sortBy = ref<SortOption>('price')
    const expandedOfferId = ref<string | null>(null)

    const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
    const errorMessage = ref<string | null>(null)
    const validationErrors = ref<ValidationErrors>({} as ValidationErrors)
    const searchGeneration = ref(0)

    let abortController: AbortController | null = null

    const { filteredOffers, priceBounds, availableAirlines } = useOfferFilters(offers, filters)
    const { sortedOffers } = useOfferSort(filteredOffers, sortBy)

    const displayOffers = computed(() =>
      sortedOffers.value.filter((offer) => isRenderableOffer(offer)),
    )
    const hasSearched = computed(() => status.value !== 'idle' || offers.value.length > 0)
    const isLoading = computed(() => status.value === 'loading')
    const isRoundTrip = computed(() => Boolean(criteria.value.returnDate))

    const searchLabel = computed(() => {
      const origin = criteria.value.origin?.iata_code ?? '—'
      const destination = criteria.value.destination?.iata_code ?? '—'
      return `${origin} → ${destination}`
    })

    function resetFiltersForOffers() {
      const bounds = priceBounds.value
      filters.value = {
        stops: [],
        priceMin: bounds.min,
        priceMax: bounds.max,
        airlines: [],
        departureTimeBuckets: [],
      }
    }

    function toggleExpandedOffer(offerId: string) {
      expandedOfferId.value = expandedOfferId.value === offerId ? null : offerId
    }

    async function runSearch(nextCriteria?: SearchCriteria) {
      if (nextCriteria) {
        criteria.value = { ...nextCriteria }
      }

      const errors = validateSearchCriteria(criteria.value)
      validationErrors.value = errors
      if (hasValidationErrors(errors)) {
        return false
      }

      abortController?.abort()
      abortController = new AbortController()

      const generation = ++searchGeneration.value
      status.value = 'loading'
      errorMessage.value = null
      expandedOfferId.value = null

      try {
        const response = await createOfferRequest(criteria.value, abortController.signal)

        if (generation !== searchGeneration.value) return false

        offers.value = response.data.offers ?? []
        status.value = 'success'
        resetFiltersForOffers()

        try {
          const historyStore = useSearchHistoryStore()
          historyStore.addEntry(criteria.value, offers.value.length)
        } catch (historyError) {
          console.warn('Failed to save search history:', historyError)
        }

        return true
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return false
        }

        if (generation !== searchGeneration.value) return false

        offers.value = []
        status.value = 'error'
        errorMessage.value =
          error instanceof Error ? error.message : 'Something went wrong while searching flights'
        return false
      } finally {
        if (generation === searchGeneration.value && status.value === 'loading') {
          status.value = offers.value.length > 0 ? 'success' : 'idle'
        }
      }
    }

    async function shiftDepartureDate(targetDate: string) {
      const currentDeparture = criteria.value.departureDate
      const delta = daysBetween(currentDeparture, targetDate)

      const nextCriteria: SearchCriteria = {
        ...criteria.value,
        departureDate: targetDate,
        returnDate: criteria.value.returnDate
          ? addDays(criteria.value.returnDate, delta)
          : null,
      }

      return runSearch(nextCriteria)
    }

    function clearResults() {
      abortController?.abort()
      offers.value = []
      status.value = 'idle'
      errorMessage.value = null
      expandedOfferId.value = null
      filters.value = defaultFilters()
    }

    return {
      criteria,
      offers,
      filters,
      sortBy,
      expandedOfferId,
      status,
      errorMessage,
      validationErrors,
      displayOffers,
      hasSearched,
      isLoading,
      isRoundTrip,
      searchLabel,
      priceBounds,
      availableAirlines,
      runSearch,
      shiftDepartureDate,
      toggleExpandedOffer,
      clearResults,
    }
  },
  {
    persist: {
      pick: ['criteria', 'offers', 'filters', 'sortBy', 'expandedOfferId'],
      afterHydrate(ctx) {
        const store = ctx.store as unknown as {
          offers: Offer[]
          status: string
          errorMessage: string | null
        }
        store.errorMessage = null
        store.status = store.offers.length > 0 ? 'success' : 'idle'
      },
    },
  },
)
