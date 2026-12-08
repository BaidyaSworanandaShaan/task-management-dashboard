import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import type { Paginated, Task, TaskInput, TaskUpdateInput } from '../types'
import { taskKeys } from './task-keys'
import { tasksApi } from './tasks.api'

// Mutations keep the cache in sync; callers handle toasts and closing dialogs.

/** Refetch the list pages and the overview. */
function invalidateTaskCollections(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: taskKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: taskKeys.overview() }),
  ])
}

export function useCreateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: TaskInput) => tasksApi.create(input),
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(task.id), task)
      return invalidateTaskCollections(queryClient)
    },
  })
}

/** Optimistic update across detail, list and overview caches; rolled back on error. */
export function useUpdateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: TaskUpdateInput }) => tasksApi.update(id, input),
    onMutate: async ({ id, input }) => {
      // An in-flight fetch could land after this and overwrite the optimistic value.
      await queryClient.cancelQueries({ queryKey: taskKeys.all })
      const snapshot = queryClient.getQueriesData({ queryKey: taskKeys.all })

      const apply = (task: Task): Task => (task.id === id ? { ...task, ...input } : task)
      queryClient.setQueryData<Task>(taskKeys.detail(id), (task) => task && apply(task))
      queryClient.setQueriesData<Paginated<Task>>(
        { queryKey: taskKeys.lists() },
        (page) => page && { ...page, items: page.items.map(apply) },
      )
      queryClient.setQueryData<Task[]>(taskKeys.overview(), (tasks) => tasks?.map(apply))

      return { snapshot }
    },
    onError: (_error, _variables, context) => {
      for (const [key, data] of context?.snapshot ?? []) queryClient.setQueryData(key, data)
    },
    onSuccess: (task) => {
      // The server response is the source of truth.
      queryClient.setQueryData(taskKeys.detail(task.id), task)
    },
    // Refetch either way: an edit can change filters, pages and counts.
    onSettled: () => invalidateTaskCollections(queryClient),
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => tasksApi.remove(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: taskKeys.detail(id) })
      return invalidateTaskCollections(queryClient)
    },
  })
}
