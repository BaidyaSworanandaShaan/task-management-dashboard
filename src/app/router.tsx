import type { QueryClient } from '@tanstack/react-query'
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  notFound,
  Outlet,
  redirect,
} from '@tanstack/react-router'
import { lazy, Suspense } from 'react'
import { z } from 'zod'
import { AppShell } from '@/components/layout/app-shell'
import { DashboardPage } from '@/features/dashboard/pages/dashboard-page'
import {
  seedTaskDetailFromLists,
  taskDetailQueryOptions,
  taskOverviewQueryOptions,
} from '@/features/tasks/api/task-queries'
import { EditTaskError, EditTaskPending } from '@/features/tasks/pages/edit-task-fallbacks'
import { TaskDetailPanel } from '@/features/tasks/pages/task-detail-panel'
import { taskSearchSchema } from '@/features/tasks/schemas/task-search.schema'
import { NotFoundPage, RouteErrorFallback } from './route-fallbacks'

/** Dependencies available to every route's loader / beforeLoad. */
export interface RouterContext {
  queryClient: QueryClient
}

// Devtools are dev-only: lazy + conditional, so they are not in the production bundle.
const RouterDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-router-devtools').then((m) => ({ default: m.TanStackRouterDevtools })),
    )
  : () => null

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <AppShell>
      <Outlet />
      <Suspense>
        <RouterDevtools position="bottom-right" />
      </Suspense>
    </AppShell>
  ),
  errorComponent: RouteErrorFallback,
  notFoundComponent: NotFoundPage,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/tasks', replace: true })
  },
})

/** /tasks dashboard. List state lives in the URL, validated by Zod. */
const tasksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'tasks',
  validateSearch: taskSearchSchema,
  // Prefetch the summary; not awaited so the page can show its own skeletons.
  loader: ({ context: { queryClient } }) => {
    void queryClient.prefetchQuery(taskOverviewQueryOptions)
  },
  component: DashboardPage,
})

/** Child routes render over the dashboard via <Outlet />. */
const newTaskRoute = createRoute({
  getParentRoute: () => tasksRoute,
  path: 'new',
  // Code-split: the form is only downloaded when the dialog is first opened.
  component: lazyRouteComponent(() => import('@/features/tasks/pages/new-task-dialog')),
})

const taskIdSchema = z.coerce.number().int().positive()

/** /tasks/abc or /tasks/-1 is a 404, not a request for a task that can't exist. */
const taskIdParams = {
  parse: ({ taskId }: { taskId: string }) => {
    const parsed = taskIdSchema.safeParse(taskId)
    if (!parsed.success) throw notFound()
    return { taskId: parsed.data }
  },
  stringify: ({ taskId }: { taskId: number }) => ({ taskId: String(taskId) }),
}

/** /tasks/:taskId side panel. The loader starts the fetch without awaiting it. */
const taskDetailRoute = createRoute({
  getParentRoute: () => tasksRoute,
  path: '$taskId',
  params: taskIdParams,
  loader: ({ context: { queryClient }, params: { taskId } }) => {
    seedTaskDetailFromLists(queryClient, taskId)
    void queryClient.prefetchQuery(taskDetailQueryOptions(taskId))
  },
  component: TaskDetailPanel,
})

/** /tasks/:taskId/edit: the full edit form in a dialog (from a row's menu). */
const editTaskRoute = createRoute({
  getParentRoute: () => tasksRoute,
  path: '$taskId/edit',
  params: taskIdParams,
  // Render-as-you-fetch; reuses a cached list row when there is one.
  loader: ({ context: { queryClient }, params: { taskId } }) => {
    seedTaskDetailFromLists(queryClient, taskId)
    return queryClient.ensureQueryData(taskDetailQueryOptions(taskId))
  },
  component: lazyRouteComponent(() => import('@/features/tasks/pages/edit-task-dialog')),
  pendingComponent: EditTaskPending,
  errorComponent: EditTaskError,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  tasksRoute.addChildren([newTaskRoute, taskDetailRoute, editTaskRoute]),
])

export function createAppRouter(queryClient: QueryClient) {
  return createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: 'intent',
    // Let React Query decide freshness.
    defaultPreloadStaleTime: 0,
    scrollRestoration: true,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
