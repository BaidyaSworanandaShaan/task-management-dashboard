/** Shared by the form and the API so both validate the same way. No path aliases: Node runs it directly. */
import { z } from 'zod'

export const TASK_STATUSES = ['todo', 'in_progress', 'in_review', 'done'] as const
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

const TITLE_MIN = 3
const TITLE_MAX = 120
export const DESCRIPTION_MAX = 1000

const description = z
  .string()
  .trim()
  .max(DESCRIPTION_MAX, `Description must be at most ${DESCRIPTION_MAX} characters`)

/** Field rules, defined once and composed into the create / update schemas. */
const taskFields = {
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .min(TITLE_MIN, `Title must be at least ${TITLE_MIN} characters`)
    .max(TITLE_MAX, `Title must be at most ${TITLE_MAX} characters`),
  description,
  status: z.enum(TASK_STATUSES, { error: 'Select a status' }),
  priority: z.enum(TASK_PRIORITIES, { error: 'Select a priority' }),
  dueDate: z.iso.date({
    error: (issue) => (issue.input ? 'Enter a valid date' : 'Due date is required'),
  }),
  assigneeId: z
    .number({ error: 'Select an assignee' })
    .int()
    .positive('Select an assignee'),
}

/** Full task payload: used by the form and by POST /tasks. */
export const taskInputSchema = z.object({
  ...taskFields,
  description: description.default(''),
})

/** PATCH schema. Not taskInputSchema.partial(): Zod 4 would still apply the description default. */
export const taskUpdateSchema = z.object(taskFields).partial()

/** Shape the API accepts for create (POST). */
export type TaskInput = z.infer<typeof taskInputSchema>
export type TaskUpdateInput = z.infer<typeof taskUpdateSchema>
