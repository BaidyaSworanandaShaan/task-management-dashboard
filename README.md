# Taskboard

A task management dashboard built with React, TypeScript and TanStack. You can search, filter, sort, page through, create, edit and delete tasks against a mock REST API.

## Live demo

- **App:** https://task-management-dashboard-umber.vercel.app (Vercel)
- **API:** https://taskboard-api-g4zq.onrender.com/tasks (Render)

The API runs on Render's free plan, so it sleeps when idle and the first request can take up to a minute. Data resets to the seed whenever the API restarts.

## Tech stack

- **React 19** and **TypeScript** (strict), built with **Vite**
- **TanStack Router** for routing, with search params validated by Zod
- **TanStack Query** for server state
- **React Hook Form** and **Zod** for forms and validation
- **Tailwind CSS**, **shadcn/ui**, Lucide icons and Sonner toasts
- **json-server** with custom middleware as the mock API
- **oxlint** for linting

## Folder structure

```
├── server/            Mock REST API (json-server + middleware, seed data)
├── shared/            Zod task schema shared by the client and the server
└── src/
    ├── app/           Providers, query client, router
    ├── components/    UI primitives, layout and feedback components
    ├── features/
    │   ├── dashboard/ Dashboard page: header and summary cards
    │   ├── tasks/     API, hooks, components, schemas and task statistics
    │   └── users/     Users API and avatar component
    ├── hooks/         Generic hooks (debounce, throttle, current time)
    └── lib/           API client, env, dates, pagination, utilities
```

## Getting started

You need **Node.js 22.18 or newer**.

```bash
npm install
cp .env.example .env.local

npm run api   # API on http://localhost:3001
npm run dev   # app on http://localhost:5173
```

Run the two commands in separate terminals.

## Environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3001` | API base URL for the frontend |
| `PORT` | `3001` | Port the API listens on |
| `MOCK_DELAY_MS` | `400` | Delay added to each API response, in milliseconds |
| `MOCK_ERROR_RATE` | `0` | Share of requests (0–1) that fail with a 500 error |
| `RESET_DB` | `false` | Restore the seed data when the API starts |

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run api` | Start the mock API |
| `npm run api:reset` | Start the mock API with fresh seed data |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Run TypeScript checks |
| `npm run lint` | Run oxlint |

## API reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/tasks` | List tasks; the total is returned in the `X-Total-Count` header |
| `GET` | `/tasks/:id` | Get one task |
| `POST` | `/tasks` | Create a task |
| `PATCH` | `/tasks/:id` | Update a task |
| `DELETE` | `/tasks/:id` | Delete a task |
| `GET` | `/users` | List assignees |
| `GET` | `/health` | Health check |

`GET /tasks` accepts these query parameters:

- `search`: matches the title, ignoring case
- `status`, `priority`: repeat a parameter to match several values
- `_sort`, `_order`: sort field and direction
- `_page`, `_limit`: page number and page size

Errors come back as `{ "message": "...", "fieldErrors": { "title": ["..."] } }`, with `400` for invalid input, `404` for a missing task and `409` for a duplicate title.

## Technical decisions

- **URL as the list state.** Search, filters, sorting and the page live in the URL, validated with Zod by TanStack Router. Refreshing or sharing a link restores the same view, and the Back button works as expected.
- **React Query for server state.** No Redux or Zustand: everything shown comes from the API, so it lives in the query cache. Query keys are hierarchical, so one call refreshes every list page. Mutations invalidate exactly what they affect.
- **One validation schema.** `shared/task-schema.ts` is used by the form (React Hook Form + Zod) and the mock API. The rules can't drift apart, and server errors such as a duplicate title (409) are shown under the right field.
- **Side panel with inline editing.** Clicking a task opens it in a panel, like Jira's issue view. Clicking a field edits it in place. Each save is a one-field `PATCH`, applied optimistically and rolled back if the server rejects it.
- **Loading and errors at every level.** Skeletons match the real layout. `keepPreviousData` avoids flashing a skeleton between pages. Errors are handled by route error components, an app-level error boundary, inline retry states and toasts for background failures.
- **Debounce and throttle where they fit.** Search waits 350 ms after typing stops, so there is one request per pause. The back-to-top button's scroll handler is throttled to 150 ms, so it still updates during a scroll.
- **Performance.**
  - Routes and the task form are code-split, and vendor libraries get their own cached chunks.
  - Table rows are memoised, and dashboard numbers come from one memoised pure function.
  - The next page is prefetched.
  - Superseded requests are cancelled.
- **Mock API close to a real backend.** json-server adds validation, unique titles, server timestamps, a regex-safe search, and optional latency and failures to exercise loading and error states.
