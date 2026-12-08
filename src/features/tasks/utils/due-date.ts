import { daysUntil } from '@/lib/dates'
import type { TaskStatus } from '../types'

export type DueTone = 'overdue' | 'soon' | 'normal'

interface DueDescription {
  /** Short relative phrase, e.g. "Overdue by 3 days", "Due tomorrow". */
  relative: string
  tone: DueTone
}

/** Done tasks are never overdue. */
export function describeDueDate(dueDate: string, status: TaskStatus, today: Date = new Date()): DueDescription {
  const days = daysUntil(dueDate, today)

  if (status === 'done') return { relative: 'Completed', tone: 'normal' }
  if (days < 0) {
    const n = Math.abs(days)
    return { relative: `Overdue by ${n} ${n === 1 ? 'day' : 'days'}`, tone: 'overdue' }
  }
  if (days === 0) return { relative: 'Due today', tone: 'soon' }
  if (days === 1) return { relative: 'Due tomorrow', tone: 'soon' }
  if (days <= 7) return { relative: `Due in ${days} days`, tone: 'normal' }
  const weeks = Math.round(days / 7)
  return { relative: `Due in ${weeks} ${weeks === 1 ? 'week' : 'weeks'}`, tone: 'normal' }
}
