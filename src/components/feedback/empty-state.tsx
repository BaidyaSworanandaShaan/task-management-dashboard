import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
  compact?: boolean
  className?: string
}

/** Empty state with an icon, message and optional action. */
export function EmptyState({ icon, title, description, action, compact, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-6 text-center',
        compact ? 'py-10' : 'py-20',
        className,
      )}
    >
      <div
        className={cn(
          'mb-4 flex items-center justify-center rounded-full bg-muted text-subtle-foreground [&_svg]:size-6',
          compact ? 'size-12 [&_svg]:size-5' : 'size-16',
        )}
        aria-hidden
      >
        {icon}
      </div>
      <h3 className="text-subheading">{title}</h3>
      <p className="mt-1.5 max-w-sm text-caption text-muted-foreground">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
