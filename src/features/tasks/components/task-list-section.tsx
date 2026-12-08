import { Link } from '@tanstack/react-router'
import { ClipboardList, Plus, SearchX } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { SlowLoadingHint } from '@/components/feedback/slow-loading-hint'
import { Button } from '@/components/ui/button'
import { useUserMap } from '@/features/users/api/users'
import { cn } from '@/lib/utils'
import { useTasks } from '../api/task-queries'
import { useTaskListSearch } from '../hooks/use-task-list-search'
import { CLEARED_FILTERS, hasActiveFilters, toTaskListParams } from '../schemas/task-search.schema'
import type { SortField, SortOrder, Task } from '../types'
import { DeleteTaskDialog } from './delete-task-dialog'
import { TaskCardList } from './task-card-list'
import { TaskListSkeleton } from './task-list-skeleton'
import { TaskPagination } from './task-pagination'
import { TaskTable } from './task-table'
import { TaskToolbar } from './task-toolbar'

/** Paginated task list; all of its state is in the URL. */
export function TaskListSection() {
  const { search, updateSearch } = useTaskListSearch()

  // `search` is stable while the URL is unchanged.
  const params = useMemo(() => toTaskListParams(search), [search])

  const { data, error, isPending, isError, isFetching, isPlaceholderData, refetch, isRefetching } = useTasks(params)
  const { data: users } = useUserMap()

  // `setTaskToDelete` is stable, so it can be passed straight to memoised rows.
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)

  // Clamp the page after deletes or narrower filters.
  const pageCount = data?.pageCount
  useEffect(() => {
    if (pageCount === undefined || isPlaceholderData) return
    if (params.page > pageCount) {
      void updateSearch({ page: pageCount }, { resetPage: false, replace: true })
    }
  }, [pageCount, isPlaceholderData, params.page, updateSearch])

  const filtersActive = hasActiveFilters(search)
  const isOutOfRange = data !== undefined && data.items.length === 0 && data.total > 0

  const handleSortChange = (sort: SortField, order: SortOrder) => void updateSearch({ sort, order })

  let content
  if (isPending || isOutOfRange) {
    content = (
      <>
        {isPending && <SlowLoadingHint />}
        <TaskListSkeleton rows={Math.min(params.pageSize, 10)} />
      </>
    )
  } else if (isError && !data) {
    content = <ErrorState error={error} onRetry={() => void refetch()} isRetrying={isRefetching} />
  } else if (data.total === 0) {
    content = filtersActive ? (
      <EmptyState
        icon={<SearchX />}
        title="Nothing matches"
        description="Try a different search term, or clear the filters you have applied."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => void updateSearch(CLEARED_FILTERS)}
          >
            Clear filters
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={<ClipboardList />}
        title="Nothing here yet"
        description="Create a task to start tracking work for your team."
        action={
          <Button asChild size="sm">
            <Link to="/tasks/new" search={true}>
              <Plus aria-hidden />
              Create task
            </Link>
          </Button>
        }
      />
    )
  } else {
    content = (
      <>
        {/* Placeholder data = previous page shown while the next loads. */}
        <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')} aria-busy={isPlaceholderData}>
          <div className="hidden md:block">
            <TaskTable
              tasks={data.items}
              users={users}
              sort={params.sort}
              order={params.order}
              onSortChange={handleSortChange}
              onDelete={setTaskToDelete}
            />
          </div>
          <div className="md:hidden">
            <TaskCardList tasks={data.items} users={users} onDelete={setTaskToDelete} />
          </div>
        </div>
        <TaskPagination
          page={params.page}
          pageCount={data.pageCount}
          pageSize={params.pageSize}
          total={data.total}
          onPageChange={(page) => void updateSearch({ page }, { resetPage: false })}
          onPageSizeChange={(pageSize) => void updateSearch({ pageSize })}
        />
      </>
    )
  }

  return (
    <section aria-labelledby="all-tasks-heading" className="space-y-4">
      <div>
        <h2 id="all-tasks-heading" className="text-heading">
          All tasks
        </h2>
        <p className="mt-1 text-caption text-muted-foreground" aria-live="polite">
          {data
            ? `${data.total} ${filtersActive ? 'matching ' : ''}${data.total === 1 ? 'task' : 'tasks'}`
            : 'Search, filter and update every task on the team'}
        </p>
      </div>

      <TaskToolbar />

      <div className="relative overflow-hidden rounded-card border border-border-subtle bg-card">
        {/* Thin brand bar for background fetches (data already on screen). */}
        <div
          className={cn(
            'absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden transition-opacity',
            isFetching && !isPending ? 'opacity-100' : 'opacity-0',
          )}
          aria-hidden
        >
          <div className="h-full w-1/3 animate-[progress_1s_ease-in-out_infinite] bg-primary" />
        </div>
        {content}
      </div>

      <DeleteTaskDialog task={taskToDelete} onClose={() => setTaskToDelete(null)} />
    </section>
  )
}
