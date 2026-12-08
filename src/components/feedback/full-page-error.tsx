import { AlertTriangle } from 'lucide-react'
import type { ReactNode } from 'react'

interface FullPageErrorProps {
  title: string
  description: string
  actions: ReactNode
  /** Technical details, shown only in development builds. */
  details?: string
}

/** Fallback UI used by error boundaries and the not-found page. */
export function FullPageError({ title, description, actions, details }: FullPageErrorProps) {
  return (
    <div role="alert" className="flex min-h-[60vh] items-center justify-center px-6">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-4 flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="size-5" aria-hidden />
        </div>
        <h1 className="text-lg font-semibold">{title}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        {import.meta.env.DEV && details && (
          <pre className="mt-4 max-h-40 overflow-auto rounded-md bg-muted p-3 text-left text-xs text-muted-foreground">
            {details}
          </pre>
        )}
        <div className="mt-6 flex justify-center gap-2">{actions}</div>
      </div>
    </div>
  )
}
