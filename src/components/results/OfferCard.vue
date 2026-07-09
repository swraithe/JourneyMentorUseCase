<script setup lang="ts">
import { computed } from 'vue'
import OfferDetailPanel from '@/components/results/OfferDetailPanel.vue'
import type { Offer } from '@/types/duffel'
import { formatDuration } from '@/utils/duration'
import { getOfferStopLabel } from '@/utils/stops'
import { formatCurrency, formatTime } from '@/utils/format'

const props = defineProps<{
  offer: Offer
  expanded: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()

const primarySlice = computed(() => props.offer.slices[0])
const firstSegment = computed(() => primarySlice.value?.segments[0])
const lastSegment = computed(() => {
  const segments = primarySlice.value?.segments ?? []
  return segments[segments.length - 1]
})

const airlineName = computed(
  () =>
    firstSegment.value?.operating_carrier?.name ??
    props.offer.owner?.name ??
    'Airline',
)
</script>

<template>
  <article class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
    <button
      type="button"
      class="flex w-full flex-col gap-3 p-4 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
      @click="emit('toggle')"
    >
      <div class="min-w-0 flex-1">
        <p class="text-base font-semibold text-slate-900">{{ airlineName }}</p>
        <p class="mt-1 text-sm text-slate-600">
          {{ formatTime(firstSegment?.departing_at ?? '') }}
          <span class="text-slate-400">→</span>
          {{ formatTime(lastSegment?.arriving_at ?? '') }}
          <span class="mx-2 text-slate-300">·</span>
          {{ formatDuration(offer.total_duration) }}
          <span class="mx-2 text-slate-300">·</span>
          {{ getOfferStopLabel(offer) }}
        </p>
        <p class="mt-1 text-xs text-slate-500">
          {{ primarySlice?.origin.iata_code }} → {{ primarySlice?.destination.iata_code }}
          <span v-if="offer.slices.length > 1">
            · return {{ offer.slices[1]?.origin.iata_code }} →
            {{ offer.slices[1]?.destination.iata_code }}
          </span>
        </p>
      </div>

      <div class="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <p class="text-xl font-bold text-slate-900">
          {{ formatCurrency(offer.total_amount, offer.total_currency) }}
        </p>
        <span class="text-xs font-medium text-sky-700">
          {{ expanded ? 'Hide details' : 'View details' }}
        </span>
      </div>
    </button>

    <OfferDetailPanel v-if="expanded" :offer="offer" />
  </article>
</template>
