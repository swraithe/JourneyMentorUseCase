import { defineStore } from 'pinia'
import { ref } from 'vue'
import { buildCriteriaLabel } from '@/utils/searchLabel'
import { cloneSearchCriteria } from '@/utils/clone'
import { createId } from '@/utils/offer'
import type { SearchCriteria, SearchHistoryEntry } from '@/types/duffel'

const MAX_HISTORY = 10

export const useSearchHistoryStore = defineStore(
  'searchHistory',
  () => {
    const entries = ref<SearchHistoryEntry[]>([])

    function addEntry(criteria: SearchCriteria, resultCount: number) {
      const label = buildCriteriaLabel(criteria)
      const duplicateIndex = entries.value.findIndex((entry) => entry.label === label)

      if (duplicateIndex !== -1) {
        entries.value.splice(duplicateIndex, 1)
      }

      entries.value.unshift({
        id: createId(),
        criteria: cloneSearchCriteria(criteria),
        timestamp: Date.now(),
        resultCount,
        label,
      })

      if (entries.value.length > MAX_HISTORY) {
        entries.value = entries.value.slice(0, MAX_HISTORY)
      }
    }

    function removeEntry(id: string) {
      entries.value = entries.value.filter((entry) => entry.id !== id)
    }

    function clearHistory() {
      entries.value = []
    }

    return {
      entries,
      addEntry,
      removeEntry,
      clearHistory,
    }
  },
  {
    persist: true,
  },
)
