<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import AirportAutocomplete from '@/components/search/AirportAutocomplete.vue'
import PassengerCabinFields from '@/components/search/PassengerCabinFields.vue'
import { useFlightSearchStore } from '@/stores/flightSearch'

const store = useFlightSearchStore()
const { criteria, validationErrors, isLoading } = storeToRefs(store)

const returnDateModel = computed({
  get: () => criteria.value.returnDate ?? '',
  set: (value: string) => {
    criteria.value.returnDate = value || null
  },
})

async function onSubmit() {
  await store.runSearch()
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="onSubmit">
    <div class="grid gap-4 lg:grid-cols-2">
      <AirportAutocomplete
        v-model="criteria.origin"
        input-id="origin"
        label="From"
        placeholder="City or airport"
        :error="validationErrors.origin"
      />
      <AirportAutocomplete
        v-model="criteria.destination"
        input-id="destination"
        label="To"
        placeholder="City or airport"
        :error="validationErrors.destination"
      />
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label for="departure-date" class="mb-1 block text-sm font-medium text-slate-700">
          Departure
        </label>
        <input
          id="departure-date"
          v-model="criteria.departureDate"
          type="date"
          class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
          :class="{ 'border-rose-400': validationErrors.departureDate }"
        />
        <p v-if="validationErrors.departureDate" class="mt-1 text-xs text-rose-600">
          {{ validationErrors.departureDate }}
        </p>
      </div>

      <div>
        <label for="return-date" class="mb-1 block text-sm font-medium text-slate-700">
          Return <span class="font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id="return-date"
          v-model="returnDateModel"
          type="date"
          class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
          :class="{ 'border-rose-400': validationErrors.returnDate }"
        />
        <p v-if="validationErrors.returnDate" class="mt-1 text-xs text-rose-600">
          {{ validationErrors.returnDate }}
        </p>
      </div>
    </div>

    <PassengerCabinFields
      :passengers="criteria.passengers"
      :cabin-class="criteria.cabinClass"
      :passenger-error="validationErrors.passengers"
      @update:passengers="criteria.passengers = $event"
      @update:cabin-class="criteria.cabinClass = $event"
    />

    <button
      type="submit"
      class="w-full rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
      :disabled="isLoading"
    >
      {{ isLoading ? 'Searching flights…' : 'Search flights' }}
    </button>
  </form>
</template>
