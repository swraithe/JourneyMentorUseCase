<script setup lang="ts">
defineProps<{
  loading?: boolean
  error?: string | null
  empty?: boolean
  totalCount?: number
  filteredCount?: number
}>()

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div>
    <div v-if="loading" class="space-y-3">
      <div
        v-for="index in 4"
        :key="index"
        class="animate-pulse rounded-xl border border-slate-200 bg-white p-4"
      >
        <div class="mb-3 h-4 w-1/3 rounded bg-slate-200" />
        <div class="mb-2 h-3 w-2/3 rounded bg-slate-200" />
        <div class="h-3 w-1/4 rounded bg-slate-200" />
      </div>
      <p class="text-center text-sm text-slate-500">Searching airlines — this can take up to 20 seconds…</p>
    </div>

    <div
      v-else-if="error"
      class="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
    >
      <h3 class="text-base font-semibold text-rose-800">Search failed</h3>
      <p class="mt-2 text-sm text-rose-700">{{ error }}</p>
      <button
        type="button"
        class="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
        @click="emit('retry')"
      >
        Try again
      </button>
    </div>

    <div
      v-else-if="empty"
      class="rounded-xl border border-slate-200 bg-white p-8 text-center"
    >
      <h3 class="text-base font-semibold text-slate-800">No flights found</h3>
      <p class="mt-2 text-sm text-slate-600">
        Try different dates, nearby airports, or fewer filters.
      </p>
    </div>

    <p
      v-else-if="totalCount !== undefined && filteredCount !== undefined"
      class="mb-3 text-sm text-slate-600"
    >
      Showing {{ filteredCount }} of {{ totalCount }} offers
    </p>
  </div>
</template>
