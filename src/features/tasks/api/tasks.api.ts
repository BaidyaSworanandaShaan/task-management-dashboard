import { apiClient } from '@/lib/api-client'
import { toCalendarDate } from '@/lib/dates'
import type { Paginated, Task, TaskInput, TaskListParams, TaskUpdateInput } from '../types'

/** The only place that knows the endpoints and json-server's query format. */
const yesterday = () => {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return toCalendarDate(date)
}

export const tasksApi = {
  async list(params: TaskListParams, signal?: AbortSignal): Promise<Paginated<Task>> {
    // Secondary sort keeps ties stable across pages.
    const sortFields = params.sort === 'dueDate' ? 'dueDate,createdAt' : 'createdAt,id'
    const sortOrders = `${params.order},${params.order}`

    const { data, headers } = await apiClient.get<Task[]>('/tasks', {
      signal,
      params: {
        search: params.search || undefined,
        status: params.status,
        priority: params.priority,
        // json-server 0.17 has _lte but no _lt, so "before today" is "up to yesterday".
        ...(params.overdue && { dueDate_lte: yesterday(), status_ne: 'done' }),
        _sort: sortFields,
        _order: sortOrders,
        _page: params.page,
        _limit: params.pageSize,
      },
    })

    const total = Number(headers.get('X-Total-Count') ?? data.length)
    return {
      items: data,
      total,
      page: params.page,
      pageSize: params.pageSize,
      pageCount: Math.max(1, Math.ceil(total / params.pageSize)),
    }
  },

  /** Every task, for the summary cards (the mock API has no aggregate endpoint). */
  async listAll(signal?: AbortSignal): Promise<Task[]> {
    const { data } = await apiClient.get<Task[]>('/tasks', { signal })
    return data
  },

  async get(id: number, signal?: AbortSignal): Promise<Task> {
    const { data } = await apiClient.get<Task>(`/tasks/${id}`, { signal })
    return data
  },

  async create(input: TaskInput): Promise<Task> {
    const { data } = await apiClient.post<Task>('/tasks', input)
    return data
  },

  async update(id: number, input: TaskUpdateInput): Promise<Task> {
    const { data } = await apiClient.patch<Task>(`/tasks/${id}`, input)
    return data
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(`/tasks/${id}`)
  },
}
