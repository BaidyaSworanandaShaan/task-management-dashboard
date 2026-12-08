import { Outlet } from '@tanstack/react-router'
import { useMemo } from 'react'
import { ErrorState } from '@/components/feedback/error-state'
import { SlowLoadingHint } from '@/components/feedback/slow-loading-hint'
import { Card } from '@/components/ui/card'
import { useTaskOverview } from '@/features/tasks/api/task-queries'
import { TaskListSection } from '@/features/tasks/components/task-list-section'
import { getTaskStats } from '@/features/tasks/utils/task-stats'
import { useNow } from '@/hooks/use-now'
import { parseCalendarDate, toCalendarDate } from '@/lib/dates'
import { DashboardHeader } from '../components/dashboard-header'
import { TaskOverview } from '../components/task-overview'

/** /tasks dashboard: summary cards plus the paginated task list. */
export function DashboardPage() {
  const { data: tasks, error, isPending, isError, refetch, isRefetching } = useTaskOverview()

  const now = useNow()
  const today = toCalendarDate(now)

  // Recompute only when tasks or the day change.
  const stats = useMemo(() => tasks && getTaskStats(tasks, parseCalendarDate(today)), [tasks, today])

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <DashboardHeader now={now} />

      {isError && !stats ? (
        <Card>
          <ErrorState
            compact
            error={error}
            title="The summary couldn’t be loaded"
            onRetry={() => void refetch()}
            isRetrying={isRefetching}
          />
        </Card>
      ) : (
        <>
          {isPending && (
            <div className="overflow-hidden rounded-card">
              <SlowLoadingHint />
            </div>
          )}
          <TaskOverview stats={stats} />
        </>
      )}

      <div className="mt-4 lg:mt-6">
        <TaskListSection />
      </div>

      {/* Child routes render here: the task side panel and the create / edit dialogs. */}
      <Outlet />
    </div>
  )
}
