import { getRouteApi } from '@tanstack/react-router'
import { useCallback } from 'react'
import type { TaskSearch } from '../schemas/task-search.schema'

/** Typed access to the /tasks search params without importing the route. */
const tasksRouteApi = getRouteApi('/tasks')

/** Drop empty values so the URL only contains what the user actually set. */
function clean(search: TaskSearch): TaskSearch {
  return {
    ...search,
    search: search.search?.trim() || undefined,
    status: search.status?.length ? search.status : undefined,
    priority: search.priority?.length ? search.priority : undefined,
    overdue: search.overdue || undefined,
    page: search.page && search.page > 1 ? search.page : undefined,
  }
}

/** Updates the URL; goes back to page 1 unless told otherwise. */
export function useTaskListSearch() {
  const search = tasksRouteApi.useSearch()
  const navigate = tasksRouteApi.useNavigate()

  const updateSearch = useCallback(
    (patch: Partial<TaskSearch>, options: { resetPage?: boolean; replace?: boolean } = {}) => {
      const { resetPage = true, replace = false } = options
      return navigate({
        search: (prev) => clean({ ...prev, ...patch, ...(resetPage ? { page: undefined } : {}) }),
        replace,
      })
    },
    [navigate],
  )

  return { search, updateSearch }
}
