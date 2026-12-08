import { getRouteApi } from '@tanstack/react-router'
import { toast } from 'sonner'
import { formatTimestamp } from '@/lib/dates'
import { useUpdateTask } from '../api/task-mutations'
import { useTaskSuspense } from '../api/task-queries'
import { RouteDialog } from '../components/route-dialog'
import { TaskForm } from '../components/task-form'
import { toTaskFormValues } from '../components/task-form-values'

const editRouteApi = getRouteApi('/tasks/$taskId/edit')

/** /tasks/:taskId/edit. The loader already has the data, so there is no loading branch here. */
export default function EditTaskDialog() {
  const { taskId } = editRouteApi.useParams()
  const { data: task } = useTaskSuspense(taskId)
  const updateTask = useUpdateTask()

  return (
    <RouteDialog
      title="Edit task"
      description={`Created ${formatTimestamp(task.createdAt)}, last updated ${formatTimestamp(task.updatedAt)}.`}
      busy={updateTask.isPending}
    >
      {(close) => (
        <TaskForm
          // Remount with fresh defaults if a different task is opened.
          key={task.id}
          mode="edit"
          defaultValues={toTaskFormValues(task)}
          onCancel={close}
          onSubmit={async (values) => {
            const updated = await updateTask.mutateAsync({ id: task.id, input: values })
            toast.success('Changes saved', { description: updated.title })
            close()
          }}
        />
      )}
    </RouteDialog>
  )
}
