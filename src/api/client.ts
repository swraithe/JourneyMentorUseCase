import type { DuffelErrorResponse } from '@/types/duffel'

export class ApiError extends Error {
  status: number
  details: DuffelErrorResponse

  constructor(status: number, details: DuffelErrorResponse) {
    const message =
      details.errors?.[0]?.message ??
      details.errors?.[0]?.title ??
      `Request failed with status ${status}`
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export async function apiClient<T>(
  path: string,
  options: RequestInit & { signal?: AbortSignal } = {},
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
  }

  const response = await fetch(`/api${normalizedPath}`, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers as Record<string, string> | undefined),
    },
  })

  const contentType = response.headers.get('content-type') ?? ''
  const payload = contentType.includes('application/json')
    ? await response.json()
    : null

  if (!response.ok) {
    throw new ApiError(response.status, (payload as DuffelErrorResponse) ?? {})
  }

  if (!payload) {
    throw new ApiError(response.status, {
      errors: [{ message: 'Invalid API response (expected JSON)' }],
    })
  }

  return payload as T
}
