import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { isApiError } from '@/lib/api-client'

/** Puts server field errors on their fields, anything else on the form root. */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields: readonly Path<T>[],
): void {
  let focused = false

  if (isApiError(error) && error.fieldErrors) {
    for (const [field, messages] of Object.entries(error.fieldErrors)) {
      const message = messages?.[0]
      if (message && (knownFields as readonly string[]).includes(field)) {
        setError(field as Path<T>, { type: 'server', message }, { shouldFocus: !focused })
        focused = true
      }
    }
  }

  if (!focused) {
    const message = error instanceof Error ? error.message : 'Something went wrong. Please try again.'
    setError('root.server', { type: 'server', message })
  }
}
