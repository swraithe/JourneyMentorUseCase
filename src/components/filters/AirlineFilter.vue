<script setup lang="ts">
const props = defineProps<{
  airlines: string[]
  modelValue: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

function toggle(airline: string) {
  const next = props.modelValue.includes(airline)
    ? props.modelValue.filter((item) => item !== airline)
    : [...props.modelValue, airline]
  emit('update:modelValue', next)
}
</script>

<template>
  <fieldset v-if="airlines.length > 0">
    <legend class="mb-2 text-sm font-medium text-slate-700">Airline</legend>
    <div class="max-h-40 space-y-2 overflow-auto pr-1">
      <label
        v-for="airline in airlines"
        :key="airline"
        class="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
      >
        <input
          type="checkbox"
          class="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
          :checked="modelValue.includes(airline)"
          @change="toggle(airline)"
        />
        <span>{{ airline }}</span>
      </label>
    </div>
  </fieldset>
</template>
