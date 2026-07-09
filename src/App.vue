<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import SearchHistoryPanel from '@/components/history/SearchHistoryPanel.vue'
import ResultsToolbar from '@/components/results/ResultsToolbar.vue'
import DateWindowBar from '@/components/results/DateWindowBar.vue'
import OfferCard from '@/components/results/OfferCard.vue'
import ResultsStates from '@/components/results/ResultsStates.vue'
import SearchForm from '@/components/search/SearchForm.vue'
import { useFlightSearchStore } from '@/stores/flightSearch'

const store = useFlightSearchStore()
const {
  displayOffers,
  offers,
  hasSearched,
  isLoading,
  errorMessage,
  expandedOfferId,
} = storeToRefs(store)

const showMobileFilters = ref(false)
</script>

<template>
  <div class="min-h-screen bg-slate-50">
    <header class="border-b border-slate-200 bg-white">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-sky-600">Journey Mentor</p>
          <h1 class="text-xl font-bold text-slate-900 sm:text-2xl">Flight Search</h1>
        </div>
      </div>
    </header>

    <main class="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[320px_1fr] lg:px-6">
      <aside class="space-y-4">
        <section class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 class="mb-4 text-sm font-semibold text-slate-800">Search</h2>
          <SearchForm />
        </section>

        <section
          v-if="hasSearched && offers.length > 0"
          class="hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:block"
        >
          <h2 class="mb-4 text-sm font-semibold text-slate-800">Filters & sort</h2>
          <ResultsToolbar />
        </section>

        <div class="hidden lg:block">
          <SearchHistoryPanel />
        </div>
      </aside>

      <section class="space-y-4">
        <DateWindowBar v-if="hasSearched" />

        <div v-if="hasSearched && offers.length > 0" class="lg:hidden">
          <button
            type="button"
            class="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700"
            @click="showMobileFilters = !showMobileFilters"
          >
            {{ showMobileFilters ? 'Hide filters' : 'Show filters & sort' }}
          </button>
          <div
            v-if="showMobileFilters"
            class="mt-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <ResultsToolbar />
          </div>
        </div>

        <ResultsStates
          :loading="isLoading"
          :error="errorMessage"
          :empty="hasSearched && !isLoading && !errorMessage && displayOffers.length === 0"
          :total-count="offers.length"
          :filtered-count="displayOffers.length"
          @retry="store.runSearch()"
        />

        <div v-if="!isLoading && !errorMessage && displayOffers.length > 0" class="space-y-3">
          <OfferCard
            v-for="offer in displayOffers"
            :key="offer.id"
            :offer="offer"
            :expanded="expandedOfferId === offer.id"
            @toggle="store.toggleExpandedOffer(offer.id)"
          />
        </div>

        <div v-if="!hasSearched" class="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 class="text-lg font-semibold text-slate-800">Search for flights</h2>
          <p class="mt-2 text-sm text-slate-600">
            Enter your route and dates to compare offers from the Duffel sandbox.
          </p>
          <p class="mt-4 text-xs text-slate-500">
            Try LHR → JFK about two weeks from today for reliable sandbox results.
          </p>
        </div>

        <div class="lg:hidden">
          <SearchHistoryPanel />
        </div>
      </section>
    </main>
  </div>
</template>
