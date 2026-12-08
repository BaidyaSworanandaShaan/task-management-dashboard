import type { DefaultValues } from 'react-hook-form'
import type { z } from 'zod'
import type { taskInputSchema } from '@shared/task-schema'
import type { Task } from '../types'

/** Values while editing (before Zod's transforms, e.g. trimming). */
export type TaskFormValues = z.input<typeof taskInputSchema>

export const TASK_FORM_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate', 'assigneeId'] as const

export const EMPTY_TASK_FORM: DefaultValues<TaskFormValues> = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
  assigneeId: undefined,
}

export const toTaskFormValues = (task: Task): TaskFormValues => ({
  title: task.title,
  description: task.description,
  status: task.status,
  priority: task.priority,
  dueDate: task.dueDate,
  assigneeId: task.assigneeId,
})
