<script setup lang="ts">
import type { Offer } from '@/types/duffel'
import { formatDuration, formatLayover, minutesBetween } from '@/utils/duration'
import { formatTime } from '@/utils/format'

defineProps<{
  offer: Offer
}>()

function formatCondition(
  label: string,
  condition?: { allowed: boolean; penalty_amount?: string | null; penalty_currency?: string | null } | null,
) {
  if (!condition) return `${label}: not available`
  if (!condition.allowed) return `${label}: not allowed`
  if (condition.penalty_amount && condition.penalty_currency) {
    return `${label}: allowed (fee ${condition.penalty_amount} ${condition.penalty_currency})`
  }
  return `${label}: allowed`
}
</script>

<template>
  <div class="space-y-4 border-t border-slate-100 bg-slate-50 px-4 py-4">
    <div
      v-for="(slice, sliceIndex) in offer.slices"
      :key="slice.id"
      class="space-y-3"
    >
      <h4 class="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {{ sliceIndex === 0 ? 'Outbound' : 'Return' }} · {{ slice.origin.iata_code }} →
        {{ slice.destination.iata_code }}
      </h4>

      <div
        v-for="(segment, segmentIndex) in slice.segments"
        :key="segment.id"
        class="rounded-lg border border-slate-200 bg-white p-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-sm font-semibold text-slate-900">
            {{ segment.operating_carrier?.name ?? 'Unknown airline' }}
            <span
              v-if="segment.marketing_carrier_flight_number"
              class="font-normal text-slate-500"
            >
              · Flight {{ segment.marketing_carrier_flight_number }}
            </span>
          </p>
          <p class="text-xs text-slate-500">{{ formatDuration(segment.duration) }}</p>
        </div>

        <div class="mt-2 grid gap-2 text-sm sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <div>
            <p class="font-medium text-slate-900">{{ formatTime(segment.departing_at) }}</p>
            <p class="text-slate-600">
              {{ segment.origin.iata_code }} · {{ segment.origin.name }}
            </p>
          </div>
          <div class="hidden text-center text-slate-400 sm:block">→</div>
          <div class="sm:text-right">
            <p class="font-medium text-slate-900">{{ formatTime(segment.arriving_at) }}</p>
            <p class="text-slate-600">
              {{ segment.destination.iata_code }} · {{ segment.destination.name }}
            </p>
          </div>
        </div>

        <p
          v-if="segmentIndex < slice.segments.length - 1"
          class="mt-3 rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-800"
        >
          {{
            formatLayover(
              minutesBetween(segment.arriving_at, slice.segments[segmentIndex + 1]!.departing_at),
            )
          }}
          in {{ segment.destination.iata_code }}
        </p>
      </div>
    </div>

    <div class="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700">
      <h4 class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Fare & baggage
      </h4>
      <ul class="space-y-1 text-sm">
        <li>{{ formatCondition('Changes', offer.conditions?.change_before_departure) }}</li>
        <li>{{ formatCondition('Refunds', offer.conditions?.refund_before_departure) }}</li>
        <li
          v-for="(baggage, index) in offer.slices[0]?.segments[0]?.passengers?.[0]?.baggages ?? []"
          :key="index"
        >
          Baggage: {{ baggage.quantity }} × {{ baggage.type }}
        </li>
        <li
          v-if="!(offer.slices[0]?.segments[0]?.passengers?.[0]?.baggages?.length)"
          class="text-slate-500"
        >
          Baggage details not provided for this offer.
        </li>
      </ul>
    </div>
  </div>
</template>
