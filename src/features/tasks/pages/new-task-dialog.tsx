import { useId, useState } from 'react'
import { toast } from 'sonner'
import { useCreateTask } from '../api/task-mutations'
import { RouteDialog } from '../components/route-dialog'
import { TaskForm } from '../components/task-form'
import { EMPTY_TASK_FORM } from '../components/task-form-values'

/** /tasks/new — code-split; loaded only when the dialog is first opened. */
export default function NewTaskDialog() {
  const createTask = useCreateTask()
  const [createAnother, setCreateAnother] = useState(false)
  const checkboxId = useId()

  return (
    <RouteDialog
      title="New task"
      description="Add a task and assign it to someone on the team."
      busy={createTask.isPending}
    >
      {(close) => (
        <TaskForm
          mode="create"
          defaultValues={EMPTY_TASK_FORM}
          resetOnSuccess={createAnother}
          onCancel={close}
          onSubmit={async (values) => {
            // mutateAsync rejects on error; TaskForm catches and maps it.
            const task = await createTask.mutateAsync(values)
            toast.success('Task created', { description: task.title })
            if (!createAnother) close()
          }}
          footerStart={
            <label htmlFor={checkboxId} className="flex items-center gap-2.5 text-caption font-medium text-muted-foreground select-none">
              <input
                id={checkboxId}
                type="checkbox"
                checked={createAnother}
                onChange={(e) => setCreateAnother(e.target.checked)}
                className="size-4 rounded accent-primary"
              />
              Create another
            </label>
          }
        />
      )}
    </RouteDialog>
  )
}
