import { queryOptions, useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'

export interface User {
  id: number
  name: string
  email: string
  role: string
}

const userKeys = {
  all: ['users'] as const,
}

const usersApi = {
  async list(signal?: AbortSignal): Promise<User[]> {
    const { data } = await apiClient.get<User[]>('/users', { signal, params: { _sort: 'name' } })
    return data
  },
}

const usersQueryOptions = queryOptions({
  queryKey: userKeys.all,
  queryFn: ({ signal }) => usersApi.list(signal),
  // Team members rarely change during a session.
  staleTime: 10 * 60 * 1000,
})

/** Defined at module scope so the `select` reference is stable and its result memoised. */
const toUserMap = (users: User[]) => new Map(users.map((u) => [u.id, u]))

export function useUsers() {
  return useQuery(usersQueryOptions)
}

/** id → user lookup for rendering assignees in the task list. */
export function useUserMap() {
  return useQuery({ ...usersQueryOptions, select: toUserMap })
}
