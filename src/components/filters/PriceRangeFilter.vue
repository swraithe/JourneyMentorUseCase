<script setup lang="ts">
import { computed, watch } from 'vue'

const props = defineProps<{
  min: number
  max: number
  modelValueMin: number | null
  modelValueMax: number | null
  currency?: string
}>()

const emit = defineEmits<{
  'update:modelValueMin': [value: number | null]
  'update:modelValueMax': [value: number | null]
}>()

const effectiveMin = computed(() => props.modelValueMin ?? props.min)
const effectiveMax = computed(() => props.modelValueMax ?? props.max)

watch(
  () => [props.min, props.max],
  ([min, max]) => {
    if (props.modelValueMin === null) emit('update:modelValueMin', min)
    if (props.modelValueMax === null) emit('update:modelValueMax', max)
  },
  { immediate: true },
)

function onMinInput(event: Event) {
  const value = Number((event.target as HTMLInputElement).value)
  emit('update:modelValueMin', Math.min(value, effectiveMax.value))
}

function onMaxInput(event: Event) {
  const value = Number((event.target as HTMLInputElement).value)
  emit('update:modelValueMax', Math.max(value, effectiveMin.value))
}
</script>

<template>
  <fieldset>
    <legend class="mb-2 text-sm font-medium text-slate-700">Price range</legend>
    <div class="space-y-3">
      <div class="flex items-center justify-between text-xs text-slate-600">
        <span>{{ effectiveMin }} {{ currency }}</span>
        <span>{{ effectiveMax }} {{ currency }}</span>
      </div>
      <input
        type="range"
        :min="min"
        :max="max"
        :value="effectiveMin"
        class="w-full accent-sky-600"
        @input="onMinInput"
      />
      <input
        type="range"
        :min="min"
        :max="max"
        :value="effectiveMax"
        class="w-full accent-sky-600"
        @input="onMaxInput"
      />
    </div>
  </fieldset>
</template>
