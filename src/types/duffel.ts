export type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first'

export type SortOption = 'price' | 'duration' | 'departure'

export type StopFilter = 'nonstop' | 'one' | 'two_plus'

export type DepartureTimeBucket = 'morning' | 'afternoon' | 'evening'

export interface Place {
  id: string
  type: 'airport' | 'city'
  name: string
  iata_code: string
  iata_country_code: string
  city_name?: string | null
}

export interface SearchCriteria {
  origin: Place | null
  destination: Place | null
  departureDate: string
  returnDate: string | null
  passengers: number
  cabinClass: CabinClass
}

export interface OfferFilters {
  stops: StopFilter[]
  priceMin: number | null
  priceMax: number | null
  airlines: string[]
  departureTimeBuckets: DepartureTimeBucket[]
}

export interface SearchHistoryEntry {
  id: string
  criteria: SearchCriteria
  timestamp: number
  resultCount: number
  label: string
}

export interface Carrier {
  name: string
  iata_code?: string
  logo_symbol_url?: string | null
}

export interface Airport {
  iata_code: string
  name: string
  city_name?: string | null
  time_zone?: string
}

export interface Segment {
  id: string
  departing_at: string
  arriving_at: string
  duration: string
  origin: Airport
  destination: Airport
  operating_carrier: Carrier
  marketing_carrier: Carrier
  marketing_carrier_flight_number?: string
  passengers?: Array<{
    baggages?: Array<{
      quantity: number
      type: string
    }>
  }>
}

export interface OfferSlice {
  id: string
  origin: Airport
  destination: Airport
  duration: string
  segments: Segment[]
}

export interface OfferConditions {
  change_before_departure?: {
    allowed: boolean
    penalty_amount?: string | null
    penalty_currency?: string | null
  } | null
  refund_before_departure?: {
    allowed: boolean
    penalty_amount?: string | null
    penalty_currency?: string | null
  } | null
}

export interface Offer {
  id: string
  total_amount: string
  total_currency: string
  total_duration: string
  slices: OfferSlice[]
  conditions?: OfferConditions
  owner?: Carrier
}

export interface OfferRequestResponse {
  data: {
    id: string
    offers: Offer[]
  }
}

export interface PlaceSuggestionsResponse {
  data: Place[]
}

export interface DuffelErrorResponse {
  errors?: Array<{
    title?: string
    message?: string
    code?: string
  }>
}
