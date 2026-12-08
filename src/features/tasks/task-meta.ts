import { TASK_PRIORITIES, TASK_STATUSES } from '@shared/task-schema'
import type { TaskPriority, TaskStatus } from './types'

/** Labels and colours for statuses and priorities. */
export const STATUS_META: Record<TaskStatus, { label: string; textClass: string; color: string; progress: number }> = {
  todo: { label: 'To do', textClass: 'text-status-todo', color: 'var(--status-todo)', progress: 0 },
  in_progress: {
    label: 'In progress',
    textClass: 'text-status-progress',
    color: 'var(--status-progress)',
    progress: 0.5,
  },
  in_review: { label: 'In review', textClass: 'text-status-review', color: 'var(--status-review)', progress: 0.75 },
  done: { label: 'Done', textClass: 'text-status-done', color: 'var(--status-done)', progress: 1 },
}

export const PRIORITY_META: Record<TaskPriority, { label: string; textClass: string; color: string; level: number }> = {
  low: { label: 'Low', textClass: 'text-priority-low', color: 'var(--priority-low)', level: 1 },
  medium: { label: 'Medium', textClass: 'text-priority-medium', color: 'var(--priority-medium)', level: 2 },
  high: { label: 'High', textClass: 'text-priority-high', color: 'var(--priority-high)', level: 3 },
  urgent: { label: 'Urgent', textClass: 'text-priority-urgent', color: 'var(--priority-urgent)', level: 4 },
}

export const STATUS_OPTIONS = TASK_STATUSES.map((value) => ({ value, label: STATUS_META[value].label }))

// Highest priority first reads more naturally in menus.
export const PRIORITY_OPTIONS = [...TASK_PRIORITIES]
  .reverse()
  .map((value) => ({ value, label: PRIORITY_META[value].label }))
