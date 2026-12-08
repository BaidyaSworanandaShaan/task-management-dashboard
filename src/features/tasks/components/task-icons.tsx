import type { CSSProperties } from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { PRIORITY_META, STATUS_META } from '../task-meta'
import type { TaskPriority, TaskStatus } from '../types'

const RING_RADIUS = 3
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

/** Status ring that fills with progress. */
export function StatusIcon({ status, className }: { status: TaskStatus; className?: string }) {
  const { progress, textClass } = STATUS_META[status]

  return (
    <svg viewBox="0 0 16 16" className={cn('size-4 shrink-0', textClass, className)} aria-hidden>
      {progress === 1 ? (
        <>
          <circle cx="8" cy="8" r="7" className="fill-current" />
          <path
            d="M5 8.2l2 2 4-4.2"
            fill="none"
            stroke="white"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <circle
            cx="8"
            cy="8"
            r="6.25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray={progress === 0 ? '2.2 1.8' : undefined}
          />
          {progress > 0 && (
            // A circle stroked as wide as its diameter draws a pie slice.
            <circle
              cx="8"
              cy="8"
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth={RING_RADIUS * 2}
              strokeDasharray={`${progress * RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
              transform="rotate(-90 8 8)"
            />
          )}
        </>
      )}
    </svg>
  )
}

/** Priority as signal bars (1–3 filled); urgent gets a distinct alert glyph. */
export function PriorityIcon({ priority, className }: { priority: TaskPriority; className?: string }) {
  const { level, textClass } = PRIORITY_META[priority]

  if (priority === 'urgent') {
    return (
      <svg viewBox="0 0 16 16" className={cn('size-4 shrink-0', textClass, className)} aria-hidden>
        <rect x="1.5" y="1.5" width="13" height="13" rx="3" className="fill-current" />
        <path d="M8 4.5v4.25" stroke="white" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="8" cy="11.25" r="1" fill="white" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 16 16" className={cn('size-4 shrink-0', textClass, className)} aria-hidden>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={2 + i * 4.5}
          y={10 - i * 3.5}
          width="3"
          height={4 + i * 3.5}
          rx="1"
          className={i < level ? 'fill-current' : 'fill-[var(--mist)]'}
        />
      ))}
    </svg>
  )
}

/** Tinted status pill with a dot (design doc, section 5.8). */
export function StatusBadge({ status, className }: { status: TaskStatus; className?: string }) {
  const { label, color } = STATUS_META[status]
  return (
    <Badge className={className} style={{ '--badge': color } as CSSProperties}>
      {label}
    </Badge>
  )
}

export function PriorityLabel({ priority, className }: { priority: TaskPriority; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-caption font-medium whitespace-nowrap', className)}>
      <PriorityIcon priority={priority} />
      {PRIORITY_META[priority].label}
    </span>
  )
}
