import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Controller, useForm, useWatch, type Control, type DefaultValues } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useUsers } from '@/features/users/api/users'
import { UserAvatar } from '@/features/users/components/user-avatar'
import { cn } from '@/lib/utils'
import { DESCRIPTION_MAX, taskInputSchema } from '@shared/task-schema'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../task-meta'
import type { TaskInput } from '../types'
import { applyServerErrors } from '../utils/apply-server-errors'
import { FormField } from './form-field'
import { fieldDescribedBy } from './form-field.utils'
import { TASK_FORM_FIELDS, type TaskFormValues } from './task-form-values'
import { PriorityIcon, StatusIcon } from './task-icons'

interface TaskFormProps {
  mode: 'create' | 'edit'
  defaultValues: DefaultValues<TaskFormValues>
  /** Should throw (reject) on failure; errors are mapped onto the form. */
  onSubmit: (values: TaskInput) => Promise<void>
  onCancel: () => void
  /** After a successful submit, clear the form for the next entry. */
  resetOnSuccess?: boolean
  footerStart?: ReactNode
}

/** One form for create and edit, validated by the shared Zod schema. */
export function TaskForm({ mode, defaultValues, onSubmit, onCancel, resetOnSuccess, footerStart }: TaskFormProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<TaskFormValues, unknown, TaskInput>({
    resolver: zodResolver(taskInputSchema),
    defaultValues,
    // Validate a field when it loses focus, then live as the user fixes it.
    mode: 'onTouched',
  })

  const usersQuery = useUsers()

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values)
      if (resetOnSuccess) {
        reset()
        setFocus('title')
      }
    } catch (error) {
      applyServerErrors(error, setError, TASK_FORM_FIELDS)
    }
  })

  const submitLabel = mode === 'create' ? 'Create task' : 'Save changes'
  const pendingLabel = mode === 'create' ? 'Creating…' : 'Saving…'

  return (
    <form
      noValidate
      onSubmit={(e) => {
        // Guard against double submission (e.g. pressing Enter twice).
        if (isSubmitting) {
          e.preventDefault()
          return
        }
        void submit(e)
      }}
      className="grid gap-5"
    >
      <FormField id="title" label="Title" required error={errors.title?.message}>
        <Input
          id="title"
          autoComplete="off"
          placeholder="e.g. Fix date picker timezone offset"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={fieldDescribedBy('title', errors.title?.message)}
          {...register('title')}
        />
      </FormField>

      <FormField
        id="description"
        label="Description"
        error={errors.description?.message}
        hint={<DescriptionCounter control={control} />}
      >
        <Textarea
          id="description"
          rows={4}
          placeholder="Add context, acceptance criteria or links"
          aria-invalid={Boolean(errors.description)}
          aria-describedby={fieldDescribedBy('description', errors.description?.message)}
          className="resize-y"
          {...register('description')}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="status" label="Status" required error={errors.status?.message}>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="status"
                  ref={field.ref}
                  onBlur={field.onBlur}
                  className="w-full"
                  aria-invalid={Boolean(errors.status)}
                  aria-describedby={fieldDescribedBy('status', errors.status?.message)}
                >
                  <SelectValue placeholder="Select a status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <StatusIcon status={option.value} />
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField id="priority" label="Priority" required error={errors.priority?.message}>
          <Controller
            control={control}
            name="priority"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="priority"
                  ref={field.ref}
                  onBlur={field.onBlur}
                  className="w-full"
                  aria-invalid={Boolean(errors.priority)}
                  aria-describedby={fieldDescribedBy('priority', errors.priority?.message)}
                >
                  <SelectValue placeholder="Select a priority" />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <PriorityIcon priority={option.value} />
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField id="dueDate" label="Due date" required error={errors.dueDate?.message}>
          <Input
            id="dueDate"
            type="date"
            aria-invalid={Boolean(errors.dueDate)}
            aria-describedby={fieldDescribedBy('dueDate', errors.dueDate?.message)}
            {...register('dueDate')}
          />
        </FormField>

        <FormField
          id="assigneeId"
          label="Assignee"
          required
          error={
            errors.assigneeId?.message ?? (usersQuery.isError ? 'Team members couldn’t be loaded.' : undefined)
          }
        >
          <Controller
            control={control}
            name="assigneeId"
            render={({ field }) => (
              <Select
                // Radix Select works with strings; the form stores a number.
                value={field.value ? String(field.value) : ''}
                onValueChange={(value) => field.onChange(Number(value))}
                disabled={!usersQuery.data}
              >
                <SelectTrigger
                  id="assigneeId"
                  ref={field.ref}
                  onBlur={field.onBlur}
                  className="w-full"
                  aria-invalid={Boolean(errors.assigneeId)}
                  aria-describedby={fieldDescribedBy('assigneeId', errors.assigneeId?.message)}
                >
                  <SelectValue placeholder={usersQuery.isPending ? 'Loading team…' : 'Select an assignee'} />
                </SelectTrigger>
                <SelectContent>
                  {usersQuery.data?.map((user) => (
                    <SelectItem key={user.id} value={String(user.id)}>
                      <UserAvatar user={user} className="size-6 text-[9.5px]" />
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
      </div>

      {errors.root?.server && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md bg-destructive/8 px-4 py-3 text-caption font-medium text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>{errors.root.server.message}</p>
        </div>
      )}

      <div className="-mx-5 mt-1 flex flex-col-reverse gap-3 border-t border-border-subtle px-5 pt-5 sm:-mx-6 sm:flex-row sm:items-center sm:px-6">
        <div className="sm:mr-auto">{footerStart}</div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            // Editing with no changes would send a pointless request.
            disabled={isSubmitting || (mode === 'edit' && !isDirty)}
          >
            {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
            {isSubmitting ? pendingLabel : submitLabel}
          </Button>
        </div>
      </div>
    </form>
  )
}

/** useWatch here so typing only re-renders the counter. */
function DescriptionCounter({ control }: { control: Control<TaskFormValues, unknown, TaskInput> }) {
  const description = useWatch({ control, name: 'description' })
  const length = description?.length ?? 0
  return (
    <span className={cn('block text-right tabular-nums', length > DESCRIPTION_MAX && 'text-destructive')}>
      {length}/{DESCRIPTION_MAX}
    </span>
  )
}
