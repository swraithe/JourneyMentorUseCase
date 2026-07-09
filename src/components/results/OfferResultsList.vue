<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import OfferCard from '@/components/results/OfferCard.vue'
import { useFlightSearchStore } from '@/stores/flightSearch'

const PAGE_SIZE = 25

const store = useFlightSearchStore()
const { displayOffers, expandedOfferId } = storeToRefs(store)

const visibleCount = ref(PAGE_SIZE)

const visibleOffers = computed(() => displayOffers.value.slice(0, visibleCount.value))
const hasMore = computed(() => visibleCount.value < displayOffers.value.length)

function loadMore() {
  visibleCount.value = Math.min(visibleCount.value + PAGE_SIZE, displayOffers.value.length)
}

watch(
  () => displayOffers.value.length,
  () => {
    visibleCount.value = PAGE_SIZE
  },
)
</script>

<template>
  <div class="space-y-3">
    <OfferCard
      v-for="offer in visibleOffers"
      :key="offer.id"
      :offer="offer"
      :expanded="expandedOfferId === offer.id"
      @toggle="store.toggleExpandedOffer(offer.id)"
    />

    <div v-if="hasMore" class="flex justify-center pt-2">
      <button
        type="button"
        class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
        @click="loadMore"
      >
        Show more ({{ displayOffers.length - visibleCount }} remaining)
      </button>
    </div>
  </div>
</template>
