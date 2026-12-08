import type { TaskInput, TaskPriority, TaskStatus, TaskUpdateInput } from '@shared/task-schema'

export type { TaskInput, TaskPriority, TaskStatus, TaskUpdateInput }

/** A task as returned by the API (input fields + server-managed fields). */
export interface Task extends TaskInput {
  id: number
  createdAt: string
  updatedAt: string
}

export const SORT_FIELDS = ['createdAt', 'dueDate'] as const
export type SortField = (typeof SORT_FIELDS)[number]

export const SORT_ORDERS = ['asc', 'desc'] as const
export type SortOrder = (typeof SORT_ORDERS)[number]

export const PAGE_SIZES = [10, 20, 50] as const
export type PageSize = (typeof PAGE_SIZES)[number]

/** Resolved list params; equal requests give equal query keys. */
export interface TaskListParams {
  search: string
  status: TaskStatus[]
  priority: TaskPriority[]
  overdue: boolean
  sort: SortField
  order: SortOrder
  page: number
  pageSize: PageSize
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}
