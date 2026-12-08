import { QueryCache, QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { isApiError } from '@/lib/api-client'
import { ERROR_TOAST_DURATION } from '@/components/ui/sonner'

const MAX_RETRIES = 2

export function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      // Toast only for background refetch errors; first-load errors render inline.
      onError: (error, query) => {
        if (query.state.data !== undefined) {
          toast.error('Could not refresh data', { description: error.message, duration: ERROR_TOAST_DURATION })
        }
      },
    }),
    defaultOptions: {
      queries: {
        // Cached data stays fresh for 30s.
        staleTime: 30_000,
        // Retry network/5xx errors, never 4xx.
        retry: (failureCount, error) => {
          if (isApiError(error) && error.isClientError) return false
          return failureCount < MAX_RETRIES
        },
      },
      mutations: {
        // Mutations are not idempotent (a retried POST could create twice).
        retry: false,
      },
    },
  })
}
