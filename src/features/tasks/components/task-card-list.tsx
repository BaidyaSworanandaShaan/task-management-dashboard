import { Link, useParams } from '@tanstack/react-router'
import { memo } from 'react'
import type { User } from '@/features/users/api/users'
import { UserChip } from '@/features/users/components/user-avatar'
import { cn } from '@/lib/utils'
import type { Task } from '../types'
import { TaskDueDate } from './task-due-date'
import { PriorityLabel, StatusBadge } from './task-icons'
import { TaskRowActions } from './task-row-actions'

interface TaskCardListProps {
  tasks: Task[]
  users: Map<number, User> | undefined
  onDelete: (task: Task) => void
}

/** Mobile layout: a table with 7 columns doesn't fit a phone screen. */
export function TaskCardList({ tasks, users, onDelete }: TaskCardListProps) {
  const { taskId: openTaskId } = useParams({ strict: false })

  return (
    <ul className="divide-y divide-border-subtle">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          assignee={users?.get(task.assigneeId)}
          selected={task.id === openTaskId}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

const TaskCard = memo(function TaskCard({
  task,
  assignee,
  selected,
  onDelete,
}: {
  task: Task
  assignee: User | undefined
  selected: boolean
  onDelete: (task: Task) => void
}) {
  return (
    // Stretched link makes the whole card clickable.
    <li data-task-row className={cn('relative px-4 py-4 transition-colors', selected && 'bg-muted')}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Link
            to="/tasks/$taskId"
            params={{ taskId: task.id }}
            search={true}
            data-task-link={task.id}
            aria-current={selected ? 'true' : undefined}
            className="font-semibold underline-offset-2 after:absolute after:inset-0 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {task.title}
          </Link>
          {task.description && (
            <p className="mt-0.5 line-clamp-2 text-caption text-muted-foreground">{task.description}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <StatusBadge status={task.status} />
            <PriorityLabel priority={task.priority} />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <UserChip user={assignee} />
            <TaskDueDate dueDate={task.dueDate} status={task.status} className="flex-row items-baseline gap-2" />
          </div>
        </div>
        <div className="relative -mt-1.5 -mr-2">
          <TaskRowActions task={task} onDelete={onDelete} />
        </div>
      </div>
    </li>
  )
})
