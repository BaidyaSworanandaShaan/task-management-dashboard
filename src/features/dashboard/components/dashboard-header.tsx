import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatLongDate, toCalendarDate } from '@/lib/dates'

/** Page title with today's date and the page's primary action. */
export function DashboardHeader({ now }: { now: Date }) {
  return (
    <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-overline text-muted-foreground uppercase">
          <time dateTime={toCalendarDate(now)}>{formatLongDate(now)}</time>
        </p>
        <h1 className="mt-2 text-title">Dashboard</h1>
        <p className="mt-2 text-body text-muted-foreground">
          Track the team’s tasks, progress and deadlines in one place.
        </p>
      </div>
      <Button asChild className="w-full shrink-0 sm:w-auto">
        <Link to="/tasks/new" search={true}>
          <Plus aria-hidden />
          Create task
        </Link>
      </Button>
    </section>
  )
}
