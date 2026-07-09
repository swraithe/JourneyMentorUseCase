<script setup lang="ts">
import type { CabinClass } from '@/types/duffel'

defineProps<{
  passengers: number
  cabinClass: CabinClass
  passengerError?: string
}>()

const emit = defineEmits<{
  'update:passengers': [value: number]
  'update:cabinClass': [value: CabinClass]
}>()

const cabinOptions: Array<{ value: CabinClass; label: string }> = [
  { value: 'economy', label: 'Economy' },
  { value: 'premium_economy', label: 'Premium Economy' },
  { value: 'business', label: 'Business' },
  { value: 'first', label: 'First' },
]
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2">
    <div>
      <label for="passengers" class="mb-1 block text-sm font-medium text-slate-700">
        Passengers
      </label>
      <input
        id="passengers"
        type="number"
        min="1"
        max="9"
        :value="passengers"
        class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
        :class="{ 'border-rose-400': passengerError }"
        @input="emit('update:passengers', Number(($event.target as HTMLInputElement).value))"
      />
      <p v-if="passengerError" class="mt-1 text-xs text-rose-600">{{ passengerError }}</p>
    </div>

    <div>
      <label for="cabin-class" class="mb-1 block text-sm font-medium text-slate-700">
        Cabin class
      </label>
      <select
        id="cabin-class"
        :value="cabinClass"
        class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
        @change="emit('update:cabinClass', ($event.target as HTMLSelectElement).value as CabinClass)"
      >
        <option v-for="option in cabinOptions" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
    </div>
  </div>
</template>
