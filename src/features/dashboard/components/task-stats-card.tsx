import type { LucideIcon } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface TaskStatsCardProps {
  label: string
  value: number
  caption: string
  icon: LucideIcon
  /** Icon chip colour, e.g. `var(--info)`. */
  tone: string
  alert?: boolean
  active: boolean
  onSelect: () => void
  className?: string
}

/** A metric tile that also works as a quick filter for the task list. */
export function TaskStatsCard({
  label,
  value,
  caption,
  icon: Icon,
  tone,
  alert = false,
  active,
  onSelect,
  className,
}: TaskStatsCardProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      className={cn(
        'flex w-full cursor-pointer flex-col rounded-card border border-border-subtle bg-card p-4 text-left sm:p-5',
        'transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none',
        'aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary',
        className,
      )}
      style={{ '--tone': tone } as CSSProperties}
    >
      <span className="flex w-full items-start justify-between gap-3">
        <span className="text-overline text-muted-foreground uppercase">{label}</span>
        <span
          aria-hidden
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--tone)_10%,transparent)] text-(--tone)"
        >
          <Icon className="size-[15px]" />
        </span>
      </span>
      <span className={cn('mt-3 block text-title tabular-nums', alert && value > 0 && 'text-destructive')}>{value}</span>
      <span className="mt-1 block text-caption text-muted-foreground">{caption}</span>
    </button>
  )
}

export function TaskStatsCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-card border border-border-subtle bg-card p-4 sm:p-5', className)} aria-hidden>
      <div className="flex items-start justify-between">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="size-7 rounded-full" />
      </div>
      <Skeleton className="mt-3 h-7 w-14" />
      <Skeleton className="mt-2 h-3 w-28" />
    </div>
  )
}
