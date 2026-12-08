import { formatCalendarDate } from '@/lib/dates'
import { cn } from '@/lib/utils'
import type { TaskStatus } from '../types'
import { describeDueDate, type DueTone } from '../utils/due-date'

/** Only "overdue" gets a hue; "due soon" is emphasised with weight, not colour. */
const TONE_CLASS: Record<DueTone, string> = {
  overdue: 'text-destructive font-semibold',
  soon: 'text-foreground font-semibold',
  normal: 'text-muted-foreground',
}

interface TaskDueDateProps {
  dueDate: string
  status: TaskStatus
  className?: string
}

/** Date with the relative phrase underneath, for the task table and cards. */
export function TaskDueDate({ dueDate, status, className }: TaskDueDateProps) {
  const { relative, tone } = describeDueDate(dueDate, status)

  return (
    <div className={cn('flex flex-col leading-tight', className)}>
      <time dateTime={dueDate} className="text-caption font-medium whitespace-nowrap tabular-nums">
        {formatCalendarDate(dueDate)}
      </time>
      <span className={cn('mt-0.5 text-caption whitespace-nowrap', TONE_CLASS[tone])}>{relative}</span>
    </div>
  )
}
