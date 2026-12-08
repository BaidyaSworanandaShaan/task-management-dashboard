import { getRouteApi, useNavigate, useRouter } from '@tanstack/react-router'
import { FileQuestion, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { isApiError } from '@/lib/api-client'
import { useTask } from '../api/task-queries'
import { DeleteTaskDialog } from '../components/delete-task-dialog'
import { INLINE_EDITOR_ATTR } from '../components/inline-field'
import { TaskDetails } from '../components/task-details'
import type { Task } from '../types'

const detailRouteApi = getRouteApi('/tasks/$taskId')

/** Puts focus back on the task's link in the list (the visible table or card). */
function focusTaskLink(taskId: number) {
  const links = document.querySelectorAll<HTMLElement>(`[data-task-link="${taskId}"]`)
  for (const link of links) {
    if (link.offsetParent !== null) return link.focus()
  }
}

/** /tasks/:taskId: task details in a non-modal side panel. */
export function TaskDetailPanel() {
  const { taskId } = detailRouteApi.useParams()
  const navigate = useNavigate()
  const router = useRouter()
  const contentRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(true)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [deleted, setDeleted] = useState(false)

  // Don't refetch a deleted task while the panel closes.
  const query = useTask(taskId, { enabled: !deleted })
  const [lastTask, setLastTask] = useState(query.data)
  if (query.data && query.data !== lastTask) setLastTask(query.data)
  const task = query.data ?? (deleted ? lastTask : undefined)

  const notFound = isApiError(query.error) && query.error.isNotFoundError

  let body
  if (task) {
    // Keyed so a half-finished edit never carries over to another task.
    body = <TaskDetails key={task.id} task={task} />
  } else if (notFound) {
    body = (
      <EmptyState
        compact
        icon={<FileQuestion />}
        title="Task not found"
        description="It may have been deleted, or the link is incorrect."
        action={
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            Close
          </Button>
        }
      />
    )
  } else if (query.isError) {
    body = (
      <ErrorState
        compact
        error={query.error}
        title="Couldn’t load this task"
        onRetry={() => void query.refetch()}
        isRetrying={query.isRefetching}
      />
    )
  } else {
    body = <TaskDetailsSkeleton />
  }

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen} modal={false}>
        <SheetContent
          ref={contentRef}
          aria-describedby={undefined}
          aria-busy={!task && !query.isError}
          // Focus the panel itself rather than its first button.
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            contentRef.current?.focus()
          }}
          // Close on outside click, except on a task row, a toast or an unsaved description.
          onPointerDownOutside={(e) => {
            const target = e.target as Element | null
            const editingText = contentRef.current?.querySelector(`[${INLINE_EDITOR_ATTR}] textarea`)
            if (editingText || target?.closest('[data-task-row], [data-sonner-toaster]')) e.preventDefault()
          }}
          // Focus moving out (e.g. into the delete dialog) is not a reason to close.
          onFocusOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => {
            // Escape in an editor or the search box shouldn't close the panel.
            const target = e.target
            if (target instanceof Element && target.closest(`[${INLINE_EDITOR_ATTR}], input, textarea, select`)) {
              e.preventDefault()
            }
          }}
          // After the close animation; skip if the user already navigated elsewhere.
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            if (open || router.state.location.pathname !== `/tasks/${taskId}`) return
            void navigate({ to: '/tasks', search: true }).then(() => focusTaskLink(taskId))
          }}
        >
          <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border-subtle px-5 sm:px-6">
            <span className="text-overline text-muted-foreground uppercase tabular-nums">Task-{taskId}</span>
            <div className="ml-auto flex items-center gap-1">
              {task && !deleted && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Delete task"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => setTaskToDelete(task)}
                >
                  <Trash2 />
                </Button>
              )}
              <SheetClose asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Close task details">
                  <X />
                </Button>
              </SheetClose>
            </div>
          </header>

          <SheetTitle className="sr-only">{task?.title ?? 'Task details'}</SheetTitle>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-6">{body}</div>
        </SheetContent>
      </Sheet>

      <DeleteTaskDialog
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onDeleted={() => {
          setDeleted(true)
          setOpen(false)
        }}
      />
    </>
  )
}

function TaskDetailsSkeleton() {
  return (
    <div className="flex flex-col gap-7" role="status" aria-label="Loading task">
      <div className="grid gap-2">
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="h-3 w-40" />
      </div>
      <div className="grid gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="grid gap-3">
        <Skeleton className="h-3 w-16" />
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="grid grid-cols-[6.5rem_1fr] items-center gap-4">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-32" />
          </div>
        ))}
      </div>
    </div>
  )
}
