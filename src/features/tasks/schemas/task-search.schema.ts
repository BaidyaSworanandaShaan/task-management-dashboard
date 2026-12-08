import { z } from 'zod'
import { TASK_PRIORITIES, TASK_STATUSES } from '@shared/task-schema'
import { PAGE_SIZES, SORT_FIELDS, SORT_ORDERS, type TaskListParams } from '../types'

/** /tasks search params. Bad values are dropped; defaults stay out of the URL. */
export const taskSearchSchema = z.object({
  search: z.string().optional().catch(undefined),
  status: z.array(z.enum(TASK_STATUSES)).optional().catch(undefined),
  priority: z.array(z.enum(TASK_PRIORITIES)).optional().catch(undefined),
  overdue: z.boolean().optional().catch(undefined),
  sort: z.enum(SORT_FIELDS).optional().catch(undefined),
  order: z.enum(SORT_ORDERS).optional().catch(undefined),
  page: z.number().int().min(1).optional().catch(undefined),
  pageSize: z
    .number()
    .refine((n): n is (typeof PAGE_SIZES)[number] => (PAGE_SIZES as readonly number[]).includes(n))
    .optional()
    .catch(undefined),
})

export type TaskSearch = z.infer<typeof taskSearchSchema>

const DEFAULT_LIST_PARAMS: TaskListParams = {
  search: '',
  status: [],
  priority: [],
  overdue: false,
  sort: 'createdAt',
  order: 'desc',
  page: 1,
  pageSize: 10,
}

/** URL search state → concrete API parameters (with defaults applied). */
export function toTaskListParams(search: TaskSearch): TaskListParams {
  return {
    search: search.search?.trim() ?? DEFAULT_LIST_PARAMS.search,
    // Sorted so equivalent filters share a cache entry.
    status: [...(search.status ?? [])].sort(),
    priority: [...(search.priority ?? [])].sort(),
    overdue: search.overdue ?? false,
    sort: search.sort ?? DEFAULT_LIST_PARAMS.sort,
    order: search.order ?? DEFAULT_LIST_PARAMS.order,
    page: search.page ?? DEFAULT_LIST_PARAMS.page,
    pageSize: search.pageSize ?? DEFAULT_LIST_PARAMS.pageSize,
  }
}

export const hasActiveFilters = (search: TaskSearch) =>
  Boolean(search.search?.trim() || search.status?.length || search.priority?.length || search.overdue)

/** Patch for "Clear filters": keeps sorting and page size. */
export const CLEARED_FILTERS = {
  search: undefined,
  status: undefined,
  priority: undefined,
  overdue: undefined,
} satisfies Partial<TaskSearch>
