import { toRaw } from 'vue'
import type { SearchCriteria } from '@/types/duffel'

export function cloneSearchCriteria(criteria: SearchCriteria): SearchCriteria {
  return JSON.parse(JSON.stringify(toRaw(criteria))) as SearchCriteria
}
