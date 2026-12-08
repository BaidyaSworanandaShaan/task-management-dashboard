import {
  keepPreviousData,
  queryOptions,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
  type QueryClient,
} from '@tanstack/react-query'
import { useEffect } from 'react'
import type { Paginated, Task, TaskListParams } from '../types'
import { taskKeys } from './task-keys'
import { tasksApi } from './tasks.api'

/** Shared by hooks and route loaders. */
const taskListQueryOptions = (params: TaskListParams) =>
  queryOptions({
    queryKey: taskKeys.list(params),
    queryFn: ({ signal }) => tasksApi.list(params, signal),
  })

export const taskDetailQueryOptions = (id: number) =>
  queryOptions({
    queryKey: taskKeys.detail(id),
    queryFn: ({ signal }) => tasksApi.get(id, signal),
  })

/** Every task, for the dashboard summaries. */
export const taskOverviewQueryOptions = queryOptions({
  queryKey: taskKeys.overview(),
  queryFn: ({ signal }) => tasksApi.listAll(signal),
})

export function useTaskOverview() {
  return useQuery(taskOverviewQueryOptions)
}

/** Paginated list; keepPreviousData avoids a skeleton on every page change. */
export function useTasks(params: TaskListParams) {
  const queryClient = useQueryClient()
  const query = useQuery({ ...taskListQueryOptions(params), placeholderData: keepPreviousData })

  // Prefetch the next page once the current one has loaded, so "Next" is instant.
  const pageCount = query.data?.pageCount
  const isPlaceholder = query.isPlaceholderData
  useEffect(() => {
    if (pageCount === undefined || isPlaceholder || params.page >= pageCount) return
    void queryClient.prefetchQuery(taskListQueryOptions({ ...params, page: params.page + 1 }))
  }, [queryClient, params, pageCount, isPlaceholder])

  return query
}

/** Non-suspense so the panel can show its own loading and error states. */
export function useTask(id: number, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ ...taskDetailQueryOptions(id), enabled })
}

/** Single task — suspends until data is available (used by the edit route). */
export function useTaskSuspense(id: number) {
  return useSuspenseQuery(taskDetailQueryOptions(id))
}

/** Copy the task from a cached list into the detail cache so it opens instantly. */
export function seedTaskDetailFromLists(queryClient: QueryClient, id: number) {
  if (queryClient.getQueryData(taskKeys.detail(id))) return

  const seed = (task: Task, key: readonly unknown[]) => {
    const updatedAt = queryClient.getQueryState(key)?.dataUpdatedAt
    queryClient.setQueryData(taskKeys.detail(id), task, { updatedAt })
  }

  const lists = queryClient.getQueriesData<Paginated<Task>>({ queryKey: taskKeys.lists() })
  for (const [key, page] of lists) {
    const task = page?.items.find((t) => t.id === id)
    if (task) return seed(task, key)
  }

  const task = queryClient.getQueryData<Task[]>(taskKeys.overview())?.find((t) => t.id === id)
  if (task) seed(task, taskKeys.overview())
}
