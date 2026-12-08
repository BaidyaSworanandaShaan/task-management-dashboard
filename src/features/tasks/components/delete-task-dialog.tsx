import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { ERROR_TOAST_DURATION } from '@/components/ui/sonner'
import { useDeleteTask } from '../api/task-mutations'
import type { Task } from '../types'

interface DeleteTaskDialogProps {
  /** The task pending confirmation; `null` closes the dialog. */
  task: Task | null
  onClose: () => void
  /** Called after the server confirms the delete (before `onClose`). */
  onDeleted?: () => void
}

export function DeleteTaskDialog({ task, onClose, onDeleted }: DeleteTaskDialogProps) {
  const deleteTask = useDeleteTask()
  const isDeleting = deleteTask.isPending

  // Keep the text while the dialog animates closed.
  const [shownTask, setShownTask] = useState(task)
  if (task && task !== shownTask) setShownTask(task)

  const confirm = () => {
    if (!task || isDeleting) return
    deleteTask.mutate(task.id, {
      onSuccess: () => {
        toast.success('Task deleted', { description: task.title })
        onDeleted?.()
        onClose()
      },
      onError: (error) => {
        toast.error('Couldn’t delete the task', { description: error.message, duration: ERROR_TOAST_DURATION })
      },
    })
  }

  return (
    <AlertDialog
      open={task !== null}
      onOpenChange={(open) => {
        // Don't allow dismissing while the request is in flight.
        if (!open && !isDeleting) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this task?</AlertDialogTitle>
          <AlertDialogDescription>
            “{shownTask?.title}” will be permanently deleted. This can’t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              // Keep the dialog open until the server confirms.
              e.preventDefault()
              confirm()
            }}
            disabled={isDeleting}
            variant="destructive"
          >
            {isDeleting && <Loader2 className="animate-spin" aria-hidden />}
            {isDeleting ? 'Deleting…' : 'Delete task'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
