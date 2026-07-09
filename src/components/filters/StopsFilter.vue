<script setup lang="ts">
import type { StopFilter } from '@/types/duffel'

const props = defineProps<{
  modelValue: StopFilter[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: StopFilter[]]
}>()

const options: Array<{ value: StopFilter; label: string }> = [
  { value: 'nonstop', label: 'Nonstop' },
  { value: 'one', label: '1 stop' },
  { value: 'two_plus', label: '2+ stops' },
]

function toggle(value: StopFilter) {
  const next = props.modelValue.includes(value)
    ? props.modelValue.filter((item) => item !== value)
    : [...props.modelValue, value]
  emit('update:modelValue', next)
}
</script>

<template>
  <fieldset>
    <legend class="mb-2 text-sm font-medium text-slate-700">Stops</legend>
    <div class="flex flex-wrap gap-2">
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        class="rounded-full border px-3 py-1 text-xs font-medium transition"
        :class="
          modelValue.includes(option.value)
            ? 'border-sky-600 bg-sky-50 text-sky-700'
            : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400'
        "
        @click="toggle(option.value)"
      >
        {{ option.label }}
      </button>
    </div>
  </fieldset>
</template>
