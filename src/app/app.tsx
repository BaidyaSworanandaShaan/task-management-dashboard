import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { lazy, Suspense, useState } from 'react'
import { ErrorBoundary } from '@/components/feedback/error-boundary'
import { FullPageError } from '@/components/feedback/full-page-error'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { createQueryClient } from './query-client'
import { createAppRouter } from './router'

const QueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
    )
  : () => null

/** App root: providers, router and a last-resort error boundary. */
export function App() {
  // One query client per app instance.
  const [queryClient] = useState(createQueryClient)
  const [router] = useState(() => createAppRouter(queryClient))

  return (
    <ErrorBoundary
      fallback={() => (
        <FullPageError
          title="The app ran into a problem"
          description="An unexpected error stopped the page from loading. Reloading usually fixes it."
          actions={<Button onClick={() => window.location.reload()}>Reload page</Button>}
        />
      )}
    >
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster position="top-right" closeButton />
        <Suspense>
          <QueryDevtools buttonPosition="bottom-left" />
        </Suspense>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
