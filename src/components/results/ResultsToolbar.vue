<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import AirlineFilter from '@/components/filters/AirlineFilter.vue'
import DepartureTimeFilter from '@/components/filters/DepartureTimeFilter.vue'
import PriceRangeFilter from '@/components/filters/PriceRangeFilter.vue'
import StopsFilter from '@/components/filters/StopsFilter.vue'
import { useFlightSearchStore } from '@/stores/flightSearch'
import type { SortOption } from '@/types/duffel'

const store = useFlightSearchStore()
const { filters, sortBy, priceBounds, availableAirlines, offers } = storeToRefs(store)

const currency = computed(() => offers.value[0]?.total_currency ?? 'USD')

const sortOptions: Array<{ value: SortOption; label: string }> = [
  { value: 'price', label: 'Price' },
  { value: 'duration', label: 'Duration' },
  { value: 'departure', label: 'Departure time' },
]
</script>

<template>
  <div class="space-y-5">
    <div>
      <label for="sort-by" class="mb-1 block text-sm font-medium text-slate-700">Sort by</label>
      <select
        id="sort-by"
        v-model="sortBy"
        class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
      >
        <option v-for="option in sortOptions" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
    </div>

    <StopsFilter v-model="filters.stops" />

    <PriceRangeFilter
      :min="priceBounds.min"
      :max="priceBounds.max"
      :currency="currency"
      :model-value-min="filters.priceMin"
      :model-value-max="filters.priceMax"
      @update:model-value-min="filters.priceMin = $event"
      @update:model-value-max="filters.priceMax = $event"
    />

    <AirlineFilter v-model="filters.airlines" :airlines="availableAirlines" />

    <DepartureTimeFilter v-model="filters.departureTimeBuckets" />
  </div>
</template>
