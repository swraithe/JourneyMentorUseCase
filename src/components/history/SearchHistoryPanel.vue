<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useFlightSearchStore } from '@/stores/flightSearch'
import { useSearchHistoryStore } from '@/stores/searchHistory'
import { formatDate } from '@/utils/format'
import { cloneSearchCriteria } from '@/utils/clone'

const searchStore = useFlightSearchStore()
const historyStore = useSearchHistoryStore()
const { entries } = storeToRefs(historyStore)

async function restoreSearch(criteria: (typeof entries.value)[number]['criteria']) {
  await searchStore.runSearch(cloneSearchCriteria(criteria))
}
</script>

<template>
  <section class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div class="mb-3 flex items-center justify-between">
      <h2 class="text-sm font-semibold text-slate-800">Recent searches</h2>
      <button
        v-if="entries.length > 0"
        type="button"
        class="text-xs text-slate-500 hover:text-slate-700"
        @click="historyStore.clearHistory()"
      >
        Clear
      </button>
    </div>

    <p v-if="entries.length === 0" class="text-sm text-slate-500">
      Your recent searches will appear here.
    </p>

    <ul v-else class="space-y-2">
      <li
        v-for="entry in entries"
        :key="entry.id"
        class="rounded-lg border border-slate-200 bg-slate-50"
      >
        <button
          type="button"
          class="w-full px-3 py-2 text-left text-sm hover:bg-slate-100"
          @click="restoreSearch(entry.criteria)"
        >
          <p class="font-medium text-slate-800">{{ entry.label }}</p>
          <p class="mt-1 text-xs text-slate-500">
            {{ formatDate(entry.criteria.departureDate) }} · {{ entry.resultCount }} results
          </p>
        </button>
      </li>
    </ul>
  </section>
</template>
