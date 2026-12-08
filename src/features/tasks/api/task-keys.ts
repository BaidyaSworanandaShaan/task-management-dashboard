import type { TaskListParams } from '../types'

/** Hierarchical keys: invalidating lists() refreshes every cached page. */
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (params: TaskListParams) => [...taskKeys.lists(), params] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: number) => [...taskKeys.details(), id] as const,
  overview: () => [...taskKeys.all, 'overview'] as const,
}
