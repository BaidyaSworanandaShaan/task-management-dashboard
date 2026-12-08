/** Mock REST API: json-server plus validation, unique titles, timestamps and a safe search param. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { NextFunction, Request, Response } from 'express'
import jsonServer from 'json-server'
import { z } from 'zod'
import { taskInputSchema, taskUpdateSchema, type TaskInput } from '../shared/task-schema.ts'

type StoredTask = TaskInput & { id: number; createdAt: string; updatedAt: string }
interface Database {
  tasks: StoredTask[]
  users: { id: number; name: string; email: string; role: string }[]
}

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url))
const SEED_FILE = path.join(SERVER_DIR, 'data', 'seed.json')
const DB_FILE = path.join(SERVER_DIR, 'data', 'db.json')

const PORT = Number(process.env.PORT ?? 3001)
const DELAY_MS = Number(process.env.MOCK_DELAY_MS ?? 400)
const ERROR_RATE = Number(process.env.MOCK_ERROR_RATE ?? 0)
const RESET_DB = process.env.RESET_DB === 'true' || process.argv.includes('--reset')

// Seed dates are relative to this day and get shifted to today on reset.
const SEED_ANCHOR = '2026-12-08'
const DAY_MS = 24 * 60 * 60 * 1000

function seedDatabase() {
  const seed = JSON.parse(readFileSync(SEED_FILE, 'utf8')) as Database
  const today = new Date()
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  const shiftDays = Math.round((todayUtc - Date.parse(SEED_ANCHOR)) / DAY_MS)
  const now = Date.now()

  // Timestamps never move past "now", which would read as "in 3 hours".
  const shiftInstant = (iso: string) => new Date(Math.min(Date.parse(iso) + shiftDays * DAY_MS, now)).toISOString()
  const shiftCalendar = (date: string) =>
    new Date(Date.parse(date) + shiftDays * DAY_MS).toISOString().slice(0, 10)

  seed.tasks = seed.tasks.map((task) => ({
    ...task,
    dueDate: shiftCalendar(task.dueDate),
    createdAt: shiftInstant(task.createdAt),
    updatedAt: shiftInstant(task.updatedAt),
  }))
  writeFileSync(DB_FILE, JSON.stringify(seed, null, 2))
  console.log(`[api] database initialised from seed.json (dates shifted by ${shiftDays} days)`)
}

// db.json is the working copy (git-ignored); seed.json stays untouched.
if (RESET_DB || !existsSync(DB_FILE)) seedDatabase()

const app = jsonServer.create()
const router = jsonServer.router<Database>(DB_FILE)

// Point static at a missing folder so json-server doesn't serve Vite's public/.
app.use(jsonServer.defaults({ static: path.join(SERVER_DIR, 'no-static') }))
app.use(jsonServer.bodyParser)

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// --- Simulated network conditions (dev / demo only) ----------------------
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') return next()
  setTimeout(() => {
    if (ERROR_RATE > 0 && Math.random() < ERROR_RATE) {
      res.status(500).json({ message: 'Simulated server error. Please try again.' })
      return
    }
    next()
  }, DELAY_MS)
})

// Escape `search` before json-server turns it into a RegExp (title_like).
const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

app.use('/tasks', (req, _res, next) => {
  const { search } = req.query
  if (req.method === 'GET' && typeof search === 'string') {
    delete req.query.search
    const term = search.trim()
    if (term) req.query.title_like = escapeRegExp(term)
  }
  next()
})

// --- Validation & business rules -------------------------------------------
const getTasks = () => router.db.getState().tasks

const isDuplicateTitle = (title: string, excludeId?: number) => {
  const normalized = title.trim().toLowerCase()
  return getTasks().some((t) => t.id !== excludeId && t.title.trim().toLowerCase() === normalized)
}

const sendValidationError = (res: Response, error: z.ZodError) => {
  res.status(400).json({
    message: 'Validation failed',
    fieldErrors: z.flattenError(error).fieldErrors,
  })
}

const sendDuplicateTitle = (res: Response) => {
  res.status(409).json({
    message: 'A task with this title already exists',
    fieldErrors: { title: ['A task with this title already exists'] },
  })
}

app.post('/tasks', (req: Request, res: Response, next: NextFunction) => {
  const result = taskInputSchema.safeParse(req.body)
  if (!result.success) return sendValidationError(res, result.error)
  if (isDuplicateTitle(result.data.title)) return sendDuplicateTitle(res)

  const now = new Date().toISOString()
  // Whitelist fields: clients cannot set id / timestamps themselves.
  req.body = { ...result.data, createdAt: now, updatedAt: now }
  next()
})

const updateTask = (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id)
  const existing = getTasks().find((t) => t.id === id)
  if (!existing) {
    res.status(404).json({ message: 'Task not found' })
    return
  }

  const result = taskUpdateSchema.safeParse(req.body)
  if (!result.success) return sendValidationError(res, result.error)
  if (result.data.title && isDuplicateTitle(result.data.title, id)) return sendDuplicateTitle(res)

  req.body = { ...result.data, updatedAt: new Date().toISOString() }
  next()
}
app.patch('/tasks/:id', updateTask)

app.use(router)

app.listen(PORT, () => {
  console.log(`[api] mock API running at http://localhost:${PORT}`)
  console.log(`[api] latency ${DELAY_MS}ms, error rate ${ERROR_RATE}`)
})
