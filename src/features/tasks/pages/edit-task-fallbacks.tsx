import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { useNavigate, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { FileQuestion, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { isApiError } from '@/lib/api-client'

function useCloseToList() {
  const navigate = useNavigate()
  return () => void navigate({ to: '/tasks', search: true })
}

/** Shown by the router while the edit route's code chunk / data is loading. */
export function EditTaskPending() {
  const close = useCloseToList()
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-[520px]" aria-busy>
        <DialogHeader>
          <DialogTitle>Edit task</DialogTitle>
          <DialogDescription>Loading task details…</DialogDescription>
        </DialogHeader>
        <div className="grid gap-5" role="status" aria-label="Loading task">
          <div className="grid gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-[52px] w-full rounded-input" />
          </div>
          <div className="grid gap-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-[104px] w-full rounded-input" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="grid gap-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-[52px] w-full rounded-input" />
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Error boundary UI for the edit route (loader or suspense query failed). */
export function EditTaskError({ error, reset }: ErrorComponentProps) {
  const close = useCloseToList()
  const router = useRouter()
  const queryErrorReset = useQueryErrorResetBoundary()
  const notFound = isApiError(error) && error.isNotFoundError

  const retry = () => {
    queryErrorReset.reset()
    reset()
    void router.invalidate()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-muted text-subtle-foreground">
            <FileQuestion className="size-5" aria-hidden />
          </div>
          <DialogTitle>{notFound ? 'Task not found' : 'Couldn’t load this task'}</DialogTitle>
          <DialogDescription>
            {notFound
              ? 'This task may have been deleted, or the link is incorrect.'
              : error instanceof Error
                ? error.message
                : 'Something went wrong.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={close}>
            Back to tasks
          </Button>
          {!notFound && (
            <Button onClick={retry}>
              <RotateCw aria-hidden />
              Try again
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
