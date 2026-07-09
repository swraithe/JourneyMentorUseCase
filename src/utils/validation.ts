import type { SearchCriteria } from '@/types/duffel'

export interface ValidationErrors {
  origin?: string
  destination?: string
  departureDate?: string
  returnDate?: string
  passengers?: string
  cabinClass?: string
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function validateSearchCriteria(criteria: SearchCriteria): ValidationErrors {
  const errors: ValidationErrors = {}

  if (!criteria.origin?.iata_code) {
    errors.origin = 'Select a valid origin airport or city'
  }

  if (!criteria.destination?.iata_code) {
    errors.destination = 'Select a valid destination airport or city'
  }

  if (
    criteria.origin?.iata_code &&
    criteria.destination?.iata_code &&
    criteria.origin.iata_code === criteria.destination.iata_code
  ) {
    errors.destination = 'Destination must differ from origin'
  }

  if (!criteria.departureDate) {
    errors.departureDate = 'Departure date is required'
  } else if (criteria.departureDate < todayIso()) {
    errors.departureDate = 'Departure date cannot be in the past'
  }

  if (criteria.returnDate) {
    if (criteria.returnDate < criteria.departureDate) {
      errors.returnDate = 'Return date must be on or after departure'
    }
  }

  if (!Number.isInteger(criteria.passengers) || criteria.passengers < 1 || criteria.passengers > 9) {
    errors.passengers = 'Passengers must be between 1 and 9'
  }

  if (!criteria.cabinClass) {
    errors.cabinClass = 'Select a cabin class'
  }

  return errors
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0
}
