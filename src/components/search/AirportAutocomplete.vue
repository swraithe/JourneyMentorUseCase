<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getPlaceSuggestions } from '@/api/duffel'
import { useDebouncedFn } from '@/composables/useDebouncedFn'
import type { Place } from '@/types/duffel'
import { formatPlaceLabel } from '@/utils/format'

const props = defineProps<{
  modelValue: Place | null
  label: string
  placeholder?: string
  error?: string
  inputId: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: Place | null]
}>()

const query = ref('')
const suggestions = ref<Place[]>([])
const isOpen = ref(false)
const isLoading = ref(false)
const activeIndex = ref(-1)
const fetchError = ref<string | null>(null)

let abortController: AbortController | null = null

const displayValue = computed(() => {
  if (props.modelValue) {
    return formatPlaceLabel(
      props.modelValue.name,
      props.modelValue.iata_code,
      props.modelValue.city_name,
    )
  }
  return query.value
})

watch(
  () => props.modelValue,
  (place) => {
    if (place) {
      query.value = formatPlaceLabel(place.name, place.iata_code, place.city_name)
    }
  },
  { immediate: true },
)

async function fetchSuggestions(value: string) {
  if (value.trim().length < 2) {
    suggestions.value = []
    isOpen.value = false
    return
  }

  abortController?.abort()
  abortController = new AbortController()
  isLoading.value = true
  fetchError.value = null

  try {
    const response = await getPlaceSuggestions(value.trim(), abortController.signal)
    suggestions.value = response.data
    isOpen.value = response.data.length > 0
    activeIndex.value = response.data.length > 0 ? 0 : -1
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return
    fetchError.value = 'Could not load suggestions'
    suggestions.value = []
    isOpen.value = false
  } finally {
    isLoading.value = false
  }
}

const debouncedFetch = useDebouncedFn(fetchSuggestions, 300)

function onInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  query.value = value
  emit('update:modelValue', null)
  debouncedFetch(value)
}

function selectPlace(place: Place) {
  emit('update:modelValue', place)
  query.value = formatPlaceLabel(place.name, place.iata_code, place.city_name)
  isOpen.value = false
  activeIndex.value = -1
}

function onKeydown(event: KeyboardEvent) {
  if (!isOpen.value || suggestions.value.length === 0) return

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % suggestions.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value =
      activeIndex.value <= 0 ? suggestions.value.length - 1 : activeIndex.value - 1
  } else if (event.key === 'Enter' && activeIndex.value >= 0) {
    event.preventDefault()
    const place = suggestions.value[activeIndex.value]
    if (place) selectPlace(place)
  } else if (event.key === 'Escape') {
    isOpen.value = false
  }
}

function onBlur() {
  window.setTimeout(() => {
    isOpen.value = false
  }, 150)
}
</script>

<template>
  <div class="relative">
    <label :for="inputId" class="mb-1 block text-sm font-medium text-slate-700">
      {{ label }}
    </label>
    <input
      :id="inputId"
      type="text"
      autocomplete="off"
      :value="displayValue"
      :placeholder="placeholder"
      class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
      :class="{ 'border-rose-400 focus:border-rose-400 focus:ring-rose-100': error }"
      @input="onInput"
      @keydown="onKeydown"
      @focus="isOpen = suggestions.length > 0"
      @blur="onBlur"
    />
    <p v-if="error" class="mt-1 text-xs text-rose-600">{{ error }}</p>
    <p v-else-if="fetchError" class="mt-1 text-xs text-amber-600">{{ fetchError }}</p>

    <div
      v-if="isOpen"
      class="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-slate-200 bg-white shadow-lg"
    >
      <button
        v-for="(place, index) in suggestions"
        :key="place.id"
        type="button"
        class="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50"
        :class="{ 'bg-sky-50': index === activeIndex }"
        @mousedown.prevent="selectPlace(place)"
      >
        <span class="font-medium text-slate-900">{{ place.iata_code }}</span>
        <span class="text-slate-600">
          {{ formatPlaceLabel(place.name, place.iata_code, place.city_name) }}
        </span>
      </button>
    </div>

    <p v-if="isLoading" class="mt-1 text-xs text-slate-500">Searching airports…</p>
  </div>
</template>
