import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { fieldErrorId } from './form-field.utils'

interface FormFieldProps {
  id: string
  label: string
  required?: boolean
  error?: string
  hint?: ReactNode
  className?: string
  children: ReactNode
}

/** Label, control and one message line; an error replaces the hint. */
export function FormField({ id, label, required, error, hint, className, children }: FormFieldProps) {
  return (
    <div className={cn('grid content-start gap-2', className)}>
      <Label htmlFor={id}>
        {label}
        {required && (
          <span className="text-destructive" aria-hidden>
            *
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p id={fieldErrorId(id)} className="-mt-0.5 text-caption text-destructive" role="alert">
          {error}
        </p>
      ) : (
        hint && <div className="-mt-0.5 text-caption text-subtle-foreground">{hint}</div>
      )}
    </div>
  )
}
