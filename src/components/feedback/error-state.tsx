import { AlertTriangle, RotateCw, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isApiError } from '@/lib/api-client'
import { cn } from '@/lib/utils'

interface ErrorStateProps {
  error: unknown
  title?: string
  onRetry?: () => void
  isRetrying?: boolean
  compact?: boolean
  className?: string
}

/** Inline, recoverable error panel for failed requests (section 7.3). */
export function ErrorState({ error, title, onRetry, isRetrying, compact, className }: ErrorStateProps) {
  const isNetwork = isApiError(error) && error.isNetworkError
  const Icon = isNetwork ? WifiOff : AlertTriangle
  const message = error instanceof Error ? error.message : 'Something went wrong.'

  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center justify-center px-6 text-center', compact ? 'py-10' : 'py-20', className)}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <Icon className="size-5" aria-hidden />
      </div>
      <h3 className="text-subheading">
        {title ?? (isNetwork ? 'Can’t reach the server' : 'Something went wrong')}
      </h3>
      <p className="mt-1.5 max-w-sm text-caption text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry} disabled={isRetrying}>
          <RotateCw className={cn(isRetrying && 'animate-spin')} aria-hidden />
          {isRetrying ? 'Retrying…' : 'Try again'}
        </Button>
      )}
    </div>
  )
}
