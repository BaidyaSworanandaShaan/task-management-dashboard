import { AlarmClock, CircleCheck, CirclePlay, Hourglass, Layers, type LucideIcon } from 'lucide-react'
import { useTaskListSearch } from '@/features/tasks/hooks/use-task-list-search'
import { toTaskListParams } from '@/features/tasks/schemas/task-search.schema'
import type { TaskStatus } from '@/features/tasks/types'
import type { TaskStats } from '@/features/tasks/utils/task-stats'
import { TaskStatsCard, TaskStatsCardSkeleton } from './task-stats-card'

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

interface CardDef {
  label: string
  icon: LucideIcon
  tone: string
  value: (s: TaskStats) => number
  caption: (s: TaskStats) => string
  /** List filter applied on click (statuses kept sorted to match the URL). */
  filter: { status?: TaskStatus[]; overdue?: true }
  alert?: boolean
}

const CARDS: CardDef[] = [
  {
    label: 'Total tasks',
    icon: Layers,
    tone: 'var(--brand)',
    value: (s) => s.total,
    caption: (s) => `Across ${plural(s.assigneeCount, 'team member')}`,
    filter: {},
  },
  {
    label: 'Pending',
    icon: Hourglass,
    tone: 'var(--status-todo)',
    value: (s) => s.pending,
    caption: (s) => `${s.dueThisWeek} due in the next 7 days`,
    filter: { status: ['in_progress', 'in_review', 'todo'] },
  },
  {
    label: 'In progress',
    icon: CirclePlay,
    tone: 'var(--status-progress)',
    value: (s) => s.inProgress,
    caption: (s) => `${s.inReview} more in review`,
    filter: { status: ['in_progress'] },
  },
  {
    label: 'Completed',
    icon: CircleCheck,
    tone: 'var(--status-done)',
    value: (s) => s.completed,
    caption: (s) => `${s.completionRate}% of all tasks`,
    filter: { status: ['done'] },
  },
  {
    label: 'Overdue',
    icon: AlarmClock,
    tone: 'var(--danger)',
    value: (s) => s.overdue,
    caption: (s) => (s.overdue > 0 ? 'Past due and still open' : 'Everything is on schedule'),
    filter: { overdue: true },
    alert: true,
  },
]

// Total spans both columns on phones so the other four pair up.
const TOTAL_CLASS = 'col-span-2 lg:col-span-1'

/** The five headline numbers; each one filters the list below. */
export function TaskOverview({ stats }: { stats: TaskStats | undefined }) {
  const { search, updateSearch } = useTaskListSearch()
  const { status, overdue } = toTaskListParams(search)

  const isActive = ({ filter }: CardDef) =>
    (filter.status ?? []).join() === status.join() && Boolean(filter.overdue) === overdue

  const select = (card: CardDef) => {
    // Clicking the active card again goes back to all tasks.
    const filter = isActive(card) ? {} : card.filter
    void updateSearch({ status: filter.status, overdue: filter.overdue })
    // Bring the list into view when it's mostly below the fold (phones).
    const heading = document.getElementById('all-tasks-heading')
    if (heading && heading.getBoundingClientRect().top > window.innerHeight / 2) {
      heading.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  if (!stats) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5" role="status" aria-label="Loading task summary">
        {CARDS.map((card, i) => (
          <TaskStatsCardSkeleton key={card.label} className={i === 0 ? TOTAL_CLASS : undefined} />
        ))}
      </div>
    )
  }

  return (
    <section aria-label="Task overview">
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {CARDS.map((card, i) => (
          <li key={card.label} className={i === 0 ? TOTAL_CLASS : undefined}>
            <TaskStatsCard
              label={card.label}
              value={card.value(stats)}
              caption={card.caption(stats)}
              icon={card.icon}
              tone={card.tone}
              alert={card.alert}
              active={isActive(card)}
              onSelect={() => select(card)}
              className="h-full"
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
