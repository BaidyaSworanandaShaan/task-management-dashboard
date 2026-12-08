import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { FullPageError } from '@/components/feedback/full-page-error'
import { Button } from '@/components/ui/button'

/** Route-level error UI (loader or render errors, incl. suspense queries). */
export function RouteErrorFallback({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  const queryErrorReset = useQueryErrorResetBoundary()

  const retry = () => {
    // Reset query errors, then re-run the loaders.
    queryErrorReset.reset()
    reset()
    void router.invalidate()
  }

  return (
    <FullPageError
      title="This page ran into a problem"
      description="Something unexpected went wrong while showing this page. Try again, or go back to your tasks."
      details={error instanceof Error ? (error.stack ?? error.message) : String(error)}
      actions={
        <>
          <Button variant="outline" asChild>
            <Link to="/tasks">Go to tasks</Link>
          </Button>
          <Button onClick={retry}>Try again</Button>
        </>
      }
    />
  )
}

export function NotFoundPage() {
  return (
    <FullPageError
      title="Page not found"
      description="The address may be mistyped, or the page may have moved."
      actions={
        <Button asChild>
          <Link to="/tasks">Go to tasks</Link>
        </Button>
      }
    />
  )
}
