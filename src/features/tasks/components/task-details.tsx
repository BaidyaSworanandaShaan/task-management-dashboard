import { useId, useState } from 'react'
import { toast } from 'sonner'
import { ERROR_TOAST_DURATION } from '@/components/ui/sonner'
import { useUsers } from '@/features/users/api/users'
import { UserAvatar, UserChip } from '@/features/users/components/user-avatar'
import { formatCalendarDate, formatTimestamp } from '@/lib/dates'
import { DESCRIPTION_MAX, taskUpdateSchema } from '@shared/task-schema'
import { useUpdateTask } from '../api/task-mutations'
import { PRIORITY_META, PRIORITY_OPTIONS, STATUS_META, STATUS_OPTIONS } from '../task-meta'
import type { Task, TaskUpdateInput } from '../types'
import { TaskDueDate } from './task-due-date'
import { PriorityIcon, PriorityLabel, StatusBadge, StatusIcon } from './task-icons'
import { ChoiceEditor, Editable, LongTextEditor, TextEditor } from './inline-field'

type Field = keyof TaskUpdateInput

const FIELD_LABELS: Record<Field, string> = {
  title: 'Title',
  description: 'Description',
  status: 'Status',
  priority: 'Priority',
  assigneeId: 'Assignee',
  dueDate: 'Due date',
}

const STATUS_CHOICES = STATUS_OPTIONS.map((o) => ({ ...o, icon: <StatusIcon status={o.value} /> }))
const PRIORITY_CHOICES = PRIORITY_OPTIONS.map((o) => ({ ...o, icon: <PriorityIcon priority={o.value} /> }))

/** Side panel body: click a field to edit it, one at a time; each save is a one-field PATCH. */
export function TaskDetails({ task }: { task: Task }) {
  const [editing, setEditing] = useState<Field | null>(null)
  const updateTask = useUpdateTask()
  const usersQuery = useUsers()
  const users = usersQuery.data
  const assignee = users?.find((u) => u.id === task.assigneeId)
  const id = useId()
  const hintId = `${id}-hint`

  const stopEditing = () => setEditing(null)

  // Returns an error message to keep the editor open.
  function save<F extends Field>(field: F, value: TaskUpdateInput[F]): string | undefined {
    const parsed = taskUpdateSchema.safeParse({ [field]: value })
    if (!parsed.success) return parsed.error.issues[0]?.message ?? 'Enter a valid value'

    setEditing(null)
    const next = (parsed.data as TaskUpdateInput)[field]
    if (next === task[field]) return // Nothing changed: no request.

    updateTask.mutate(
      { id: task.id, input: { [field]: next } },
      {
        onSuccess: (updated) => {
          toast.success(`${FIELD_LABELS[field]} updated`, { description: updated.title })
        },
        onError: (error) => {
          toast.error(`Couldn’t update the ${FIELD_LABELS[field].toLowerCase()}`, {
            description: error.message,
            duration: ERROR_TOAST_DURATION,
          })
        },
      },
    )
  }

  const editProps = (field: Field) => ({
    isEditing: editing === field,
    onEdit: () => setEditing(field),
    hintId,
  })

  return (
    <div className="flex flex-col gap-7">
      <div>
        <Editable
          {...editProps('title')}
          label={`Title: ${task.title}`}
          editor={
            <TextEditor
              id={`${id}-title`}
              label="Title"
              initialValue={task.title}
              onCommit={(value) => save('title', value)}
              onCancel={stopEditing}
              className="text-heading font-semibold"
            />
          }
        >
          <p className="text-heading break-words">{task.title}</p>
        </Editable>
        <p id={hintId} className="mt-1 text-caption text-subtle-foreground">
          Click a field to edit it.
        </p>
      </div>

      <section aria-labelledby={`${id}-description-heading`}>
        <h3 id={`${id}-description-heading`} className="mb-2 text-overline text-muted-foreground uppercase">
          Description
        </h3>
        <Editable
          {...editProps('description')}
          label={task.description ? 'Description' : 'Add a description'}
          editor={
            <LongTextEditor
              id={`${id}-description`}
              label="Description"
              initialValue={task.description}
              maxLength={DESCRIPTION_MAX}
              placeholder="Add context, acceptance criteria or links"
              onCommit={(value) => save('description', value)}
              onCancel={stopEditing}
            />
          }
        >
          {task.description ? (
            <p className="text-body break-words whitespace-pre-wrap">{task.description}</p>
          ) : (
            <p className="text-body text-subtle-foreground">Add a description…</p>
          )}
        </Editable>
      </section>

      <section aria-labelledby={`${id}-details-heading`}>
        <h3 id={`${id}-details-heading`} className="mb-2 text-overline text-muted-foreground uppercase">
          Details
        </h3>
        <dl className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1">
          <dt className="text-caption text-muted-foreground">Status</dt>
          <dd>
            <Editable
              {...editProps('status')}
              label={`Status: ${STATUS_META[task.status].label}`}
              editor={
                <ChoiceEditor
                  label="Status"
                  value={task.status}
                  options={STATUS_CHOICES}
                  onCommit={(value) => save('status', value)}
                  onCancel={stopEditing}
                />
              }
            >
              <StatusBadge status={task.status} />
            </Editable>
          </dd>

          <dt className="text-caption text-muted-foreground">Priority</dt>
          <dd>
            <Editable
              {...editProps('priority')}
              label={`Priority: ${PRIORITY_META[task.priority].label}`}
              editor={
                <ChoiceEditor
                  label="Priority"
                  value={task.priority}
                  options={PRIORITY_CHOICES}
                  onCommit={(value) => save('priority', value)}
                  onCancel={stopEditing}
                />
              }
            >
              <PriorityLabel priority={task.priority} />
            </Editable>
          </dd>

          <dt className="text-caption text-muted-foreground">Assignee</dt>
          <dd>
            <Editable
              {...editProps('assigneeId')}
              label={`Assignee: ${assignee?.name ?? 'Unassigned'}`}
              editor={
                <ChoiceEditor
                  label="Assignee"
                  // Radix Select works with strings; the task stores a number.
                  value={String(task.assigneeId)}
                  options={(users ?? []).map((user) => ({
                    value: String(user.id),
                    label: user.name,
                    icon: <UserAvatar user={user} className="size-6 text-[9.5px]" />,
                  }))}
                  placeholder={usersQuery.isPending ? 'Loading team…' : 'Select an assignee'}
                  onCommit={(value) => save('assigneeId', Number(value))}
                  onCancel={stopEditing}
                />
              }
            >
              <UserChip user={assignee} />
            </Editable>
          </dd>

          <dt className="text-caption text-muted-foreground">Due date</dt>
          <dd>
            <Editable
              {...editProps('dueDate')}
              label={`Due date: ${formatCalendarDate(task.dueDate)}`}
              editor={
                <TextEditor
                  type="date"
                  id={`${id}-due-date`}
                  label="Due date"
                  initialValue={task.dueDate}
                  onCommit={(value) => save('dueDate', value)}
                  onCancel={stopEditing}
                  className="h-9 text-caption"
                />
              }
            >
              <TaskDueDate dueDate={task.dueDate} status={task.status} className="flex-row items-baseline gap-2" />
            </Editable>
          </dd>
        </dl>
      </section>

      <p className="border-t border-border-subtle pt-4 text-caption text-muted-foreground">
        Created <time dateTime={task.createdAt}>{formatTimestamp(task.createdAt)}</time>
        <span aria-hidden> · </span>
        Updated <time dateTime={task.updatedAt}>{formatTimestamp(task.updatedAt)}</time>
      </p>
    </div>
  )
}
