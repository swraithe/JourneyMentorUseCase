<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useFlightSearchStore } from '@/stores/flightSearch'
import { addDays, formatDateShort } from '@/utils/format'

const store = useFlightSearchStore()
const { criteria, isLoading } = storeToRefs(store)

const dates = computed(() => {
  const center = criteria.value.departureDate
  return Array.from({ length: 7 }, (_, index) => addDays(center, index - 3))
})

async function selectDate(date: string) {
  if (date === criteria.value.departureDate || isLoading.value) return
  await store.shiftDepartureDate(date)
}

async function shiftWindow(delta: number) {
  if (isLoading.value) return
  await store.shiftDepartureDate(addDays(criteria.value.departureDate, delta))
}
</script>

<template>
  <div class="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
    <div class="mb-2 flex items-center justify-between">
      <h2 class="text-sm font-semibold text-slate-800">Departure dates</h2>
      <div class="flex gap-1">
        <button
          type="button"
          class="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          :disabled="isLoading"
          @click="shiftWindow(-1)"
        >
          ← Prev
        </button>
        <button
          type="button"
          class="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          :disabled="isLoading"
          @click="shiftWindow(1)"
        >
          Next →
        </button>
      </div>
    </div>

    <div class="flex gap-2 overflow-x-auto pb-1">
      <button
        v-for="date in dates"
        :key="date"
        type="button"
        class="min-w-[4.5rem] shrink-0 rounded-lg border px-3 py-2 text-center text-xs transition"
        :class="
          date === criteria.departureDate
            ? 'border-sky-600 bg-sky-600 text-white'
            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50'
        "
        :disabled="isLoading"
        @click="selectDate(date)"
      >
        <div class="font-semibold">{{ formatDateShort(date) }}</div>
      </button>
    </div>
  </div>
</template>
