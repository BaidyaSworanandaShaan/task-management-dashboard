import { Pencil } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

/** Marks an open editor so Escape cancels it instead of closing the panel. */
export const INLINE_EDITOR_ATTR = 'data-inline-editor'

/** Returns an error message to keep the editor open. */
type CommitFn<T> = (value: T) => string | undefined

/** Focus the editor as soon as it mounts. */
const focusOnMount = (element: HTMLElement | null) => element?.focus()

interface EditableProps {
  /** Accessible name of the read-only view, e.g. "Status: In progress". */
  label: string
  isEditing: boolean
  onEdit: () => void
  children: ReactNode
  editor: ReactNode
  hintId?: string
  className?: string
}

/** Jira-style inline editing: click (or Enter / F2) swaps the value for an editor in place. */
export function Editable({ label, isEditing, onEdit, children, editor, hintId, className }: EditableProps) {
  const viewRef = useRef<HTMLDivElement>(null)
  const wasEditing = useRef(false)

  // Return focus to the field after editing.
  useEffect(() => {
    if (wasEditing.current && !isEditing) {
      const active = document.activeElement
      if (!active || active === document.body) viewRef.current?.focus()
    }
    wasEditing.current = isEditing
  }, [isEditing])

  if (isEditing) {
    return (
      <div {...{ [INLINE_EDITOR_ATTR]: '' }} className={className}>
        {editor}
      </div>
    )
  }

  return (
    <div
      ref={viewRef}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-describedby={hintId}
      title="Click to edit"
      onClick={onEdit}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === 'F2') {
          e.preventDefault()
          onEdit()
        }
      }}
      className={cn(
        'group/editable relative -mx-3 min-w-0 cursor-pointer rounded-md px-3 py-2 pr-9 transition-colors outline-none',
        'hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
    >
      {children}
      <Pencil
        aria-hidden
        className="absolute top-3 right-3 size-3.5 text-subtle-foreground opacity-0 transition-opacity group-hover/editable:opacity-100 group-focus-visible/editable:opacity-100"
      />
    </div>
  )
}

/** Draft state; `settled` stops the blur after Enter/Escape from saving again. */
function useDraft(initialValue: string, onCommit: CommitFn<string>, onCancel: () => void) {
  const [value, setValue] = useState(initialValue)
  const [error, setError] = useState<string>()
  const settled = useRef(false)

  return {
    value,
    error,
    change: (next: string) => {
      setValue(next)
      setError(undefined)
    },
    commit: () => {
      if (settled.current) return
      const message = onCommit(value)
      if (message) setError(message)
      else settled.current = true
    },
    cancel: () => {
      settled.current = true
      onCancel()
    },
  }
}

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1.5 text-caption font-medium text-destructive">
      {message}
    </p>
  )
}

interface TextEditorProps {
  id: string
  label: string
  initialValue: string
  onCommit: CommitFn<string>
  onCancel: () => void
  type?: 'text' | 'date'
  className?: string
}

// Single-line text or date. Enter or clicking away saves, Escape cancels.
export function TextEditor({ id, label, initialValue, onCommit, onCancel, type = 'text', className }: TextEditorProps) {
  const { value, error, change, commit, cancel } = useDraft(initialValue, onCommit, onCancel)
  const errorId = `${id}-error`

  return (
    <>
      <Input
        id={id}
        type={type}
        aria-label={label}
        ref={focusOnMount}
        onFocus={(e) => type === 'text' && e.currentTarget.select()}
        value={value}
        onChange={(e) => change(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            commit()
          } else if (e.key === 'Escape') {
            e.preventDefault()
            cancel()
          }
        }}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn('-mx-3 h-auto w-[calc(100%+1.5rem)] px-3 py-2', className)}
      />
      <FieldError id={errorId} message={error} />
    </>
  )
}

interface LongTextEditorProps extends Omit<TextEditorProps, 'type' | 'className'> {
  maxLength: number
  placeholder?: string
}

/** Description editor with Save/Cancel. Ctrl/Cmd+Enter saves, Escape cancels. */
export function LongTextEditor({
  id,
  label,
  initialValue,
  onCommit,
  onCancel,
  maxLength,
  placeholder,
}: LongTextEditorProps) {
  const { value, error, change, commit, cancel } = useDraft(initialValue, onCommit, onCancel)
  const errorId = `${id}-error`

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      commit()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      cancel()
    }
  }

  return (
    <div className="grid gap-2">
      <Textarea
        id={id}
        aria-label={label}
        ref={focusOnMount}
        // Caret at the end, not the start, of the existing text.
        onFocus={(e) => e.currentTarget.setSelectionRange(value.length, value.length)}
        rows={6}
        placeholder={placeholder}
        value={value}
        onChange={(e) => change(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="resize-y"
      />
      <FieldError id={errorId} message={error} />
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={commit}>
          Save
        </Button>
        <Button size="sm" variant="ghost" onClick={cancel}>
          Cancel
        </Button>
        <span
          className={cn(
            'ml-auto text-caption text-muted-foreground tabular-nums',
            value.length > maxLength && 'font-semibold text-destructive',
          )}
        >
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  )
}

interface ChoiceEditorProps<T extends string> {
  label: string
  value: T | undefined
  options: readonly { value: T; label: string; icon?: ReactNode }[]
  onCommit: CommitFn<T>
  /** Closing the list without picking anything. */
  onCancel: () => void
  placeholder?: string
}

/** A select that opens as soon as the field enters edit mode. */
export function ChoiceEditor<T extends string>({
  label,
  value,
  options,
  onCommit,
  onCancel,
  placeholder,
}: ChoiceEditorProps<T>) {
  return (
    <Select
      defaultOpen
      value={value}
      onValueChange={(next) => onCommit(next as T)}
      onOpenChange={(open) => {
        if (!open) onCancel()
      }}
    >
      <SelectTrigger size="sm" aria-label={label} className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      {/* Popper: the list opens below the field instead of on top of it. */}
      <SelectContent position="popper" sideOffset={4} className="max-h-72">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.icon}
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
