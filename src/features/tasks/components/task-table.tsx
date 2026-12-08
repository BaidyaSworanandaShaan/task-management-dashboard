import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { memo, type MouseEvent } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { User } from '@/features/users/api/users'
import { UserChip } from '@/features/users/components/user-avatar'
import { formatTimestamp } from '@/lib/dates'
import { cn } from '@/lib/utils'
import type { SortField, SortOrder, Task } from '../types'
import { TaskDueDate } from './task-due-date'
import { PriorityLabel, StatusBadge } from './task-icons'
import { TaskRowActions } from './task-row-actions'

interface TaskTableProps {
  tasks: Task[]
  users: Map<number, User> | undefined
  sort: SortField
  order: SortOrder
  onSortChange: (sort: SortField, order: SortOrder) => void
  onDelete: (task: Task) => void
}

/** Default direction when switching to a column: soonest deadline / newest task. */
const DEFAULT_ORDER: Record<SortField, SortOrder> = { dueDate: 'asc', createdAt: 'desc' }

export function TaskTable({ tasks, users, sort, order, onSortChange, onDelete }: TaskTableProps) {
  // The task open in the side panel (undefined on /tasks).
  const { taskId: openTaskId } = useParams({ strict: false })

  const sortHeader = (field: SortField, label: string) => {
    const active = sort === field
    const Icon = !active ? ArrowUpDown : order === 'asc' ? ArrowUp : ArrowDown
    return (
      <TableHead aria-sort={active ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}>
        <button
          type="button"
          onClick={() => onSortChange(field, active ? (order === 'asc' ? 'desc' : 'asc') : DEFAULT_ORDER[field])}
          className={cn(
            '-ml-2 inline-flex items-center gap-1.5 rounded-sm px-2 py-1 uppercase hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            active && 'text-foreground',
          )}
        >
          {label}
          <Icon className={cn('size-3.5', !active && 'opacity-40')} aria-hidden />
        </button>
      </TableHead>
    )
  }

  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-[36%] pl-5">Task</TableHead>
          <TableHead className="w-[14%]">Status</TableHead>
          <TableHead className="w-[11%]">Priority</TableHead>
          <TableHead className="w-[16%]">Assignee</TableHead>
          {sortHeader('dueDate', 'Due date')}
          {sortHeader('createdAt', 'Created')}
          <TableHead className="w-14">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tasks.map((task) => (
          // Key by id, not index.
          <TaskTableRow
            key={task.id}
            task={task}
            assignee={users?.get(task.assigneeId)}
            selected={task.id === openTaskId}
            onDelete={onDelete}
          />
        ))}
      </TableBody>
    </Table>
  )
}

interface TaskTableRowProps {
  task: Task
  assignee: User | undefined
  selected: boolean
  onDelete: (task: Task) => void
}

/** Row click opens the task, unless it was on a control or selecting text. */
function isRowBackgroundClick(e: MouseEvent) {
  const target = e.target as Element
  if (target.closest('a, button, [role="menuitem"]')) return false
  return !window.getSelection()?.toString()
}

/** Memoised; structural sharing keeps unchanged rows from re-rendering. */
const TaskTableRow = memo(function TaskTableRow({ task, assignee, selected, onDelete }: TaskTableRowProps) {
  const navigate = useNavigate()

  return (
    <TableRow
      className="group cursor-pointer"
      data-task-row
      data-state={selected ? 'selected' : undefined}
      onClick={(e) => {
        if (isRowBackgroundClick(e)) void navigate({ to: '/tasks/$taskId', params: { taskId: task.id }, search: true })
      }}
    >
      <TableCell className="h-16 py-3 pl-5">
        <div className="min-w-0">
          <Link
            to="/tasks/$taskId"
            params={{ taskId: task.id }}
            search={true}
            data-task-link={task.id}
            aria-current={selected ? 'true' : undefined}
            className="block truncate font-semibold underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {task.title}
          </Link>
          {task.description && <p className="truncate text-caption text-muted-foreground">{task.description}</p>}
        </div>
      </TableCell>
      <TableCell>
        <StatusBadge status={task.status} />
      </TableCell>
      <TableCell>
        <PriorityLabel priority={task.priority} />
      </TableCell>
      <TableCell>
        <UserChip user={assignee} />
      </TableCell>
      <TableCell>
        <TaskDueDate dueDate={task.dueDate} status={task.status} />
      </TableCell>
      <TableCell className="text-caption text-muted-foreground tabular-nums">
        <time dateTime={task.createdAt}>{formatTimestamp(task.createdAt)}</time>
      </TableCell>
      <TableCell className="pr-4 text-right">
        <TaskRowActions task={task} onDelete={onDelete} />
      </TableCell>
    </TableRow>
  )
})
