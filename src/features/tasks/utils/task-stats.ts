import { daysUntil } from '@/lib/dates'
import type { Task } from '../types'

// Every dashboard number comes from this one pure function.

/** Not completed yet: to do, in progress or in review. */
const isOpen = (task: Task) => task.status !== 'done'

/** Open and the due date is before today. Completed tasks are never overdue. */
const isOverdue = (task: Task, today: Date) => isOpen(task) && daysUntil(task.dueDate, today) < 0

const DUE_SOON_DAYS = 7

/** Open and due between today and a week from today, inclusive. */
const isDueThisWeek = (task: Task, today: Date) => {
  const days = daysUntil(task.dueDate, today)
  return isOpen(task) && days >= 0 && days <= DUE_SOON_DAYS
}

export interface TaskStats {
  total: number
  /** Everything not completed (to do + in progress + in review). */
  pending: number
  inProgress: number
  inReview: number
  completed: number
  overdue: number
  dueThisWeek: number
  /** Completed share of all tasks, 0–100, rounded. */
  completionRate: number
  assigneeCount: number
}

export function getTaskStats(tasks: readonly Task[], today: Date): TaskStats {
  const stats: TaskStats = {
    total: tasks.length,
    pending: 0,
    inProgress: 0,
    inReview: 0,
    completed: 0,
    overdue: 0,
    dueThisWeek: 0,
    completionRate: 0,
    assigneeCount: new Set(tasks.map((t) => t.assigneeId)).size,
  }

  for (const task of tasks) {
    if (task.status === 'done') stats.completed++
    else stats.pending++
    if (task.status === 'in_progress') stats.inProgress++
    if (task.status === 'in_review') stats.inReview++
    if (isOverdue(task, today)) stats.overdue++
    if (isDueThisWeek(task, today)) stats.dueThisWeek++
  }

  stats.completionRate = stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100)
  return stats
}
