import { useNavigate } from '@tanstack/react-router'
import { useCallback, useState, type ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface RouteDialogProps {
  title: string
  description?: string
  /** While true (e.g. a save is in flight) the dialog can't be dismissed. */
  busy?: boolean
  children: (close: () => void) => ReactNode
}

/** Dialog opened by the URL; navigates back after the close animation. */
export function RouteDialog({ title, description, busy = false, children }: RouteDialogProps) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(true)
  const close = useCallback(() => setOpen(false), [])

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) setOpen(false)
      }}
    >
      <DialogContent
        className="sm:max-w-[520px]"
        // Fires after the exit animation, when the content unmounts.
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          void navigate({ to: '/tasks', search: true })
        }}
        onInteractOutside={(e) => {
          // Avoid losing a half-filled form to an accidental outside click.
          e.preventDefault()
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children(close)}
      </DialogContent>
    </Dialog>
  )
}
