<script setup lang="ts">
import type { DepartureTimeBucket } from '@/types/duffel'

const props = defineProps<{
  modelValue: DepartureTimeBucket[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: DepartureTimeBucket[]]
}>()

const options: Array<{ value: DepartureTimeBucket; label: string; hint: string }> = [
  { value: 'morning', label: 'Morning', hint: '05:00 – 12:00' },
  { value: 'afternoon', label: 'Afternoon', hint: '12:00 – 17:00' },
  { value: 'evening', label: 'Evening', hint: '17:00 – 05:00' },
]

function toggle(value: DepartureTimeBucket) {
  const next = props.modelValue.includes(value)
    ? props.modelValue.filter((item) => item !== value)
    : [...props.modelValue, value]
  emit('update:modelValue', next)
}
</script>

<template>
  <fieldset>
    <legend class="mb-2 text-sm font-medium text-slate-700">Departure time</legend>
    <div class="space-y-2">
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        class="flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition"
        :class="
          modelValue.includes(option.value)
            ? 'border-sky-600 bg-sky-50 text-sky-700'
            : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
        "
        @click="toggle(option.value)"
      >
        <span class="font-medium">{{ option.label }}</span>
        <span class="text-xs text-slate-500">{{ option.hint }}</span>
      </button>
    </div>
  </fieldset>
</template>
