import { Skeleton } from '@/components/ui/skeleton'

/** Same layout as the real rows to avoid layout shift. */
export function TaskListSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading tasks">
      <span className="sr-only">Loading tasks…</span>
      {/* Desktop */}
      <div className="hidden md:block">
        <div className="flex h-12 items-center gap-6 border-b border-border-subtle bg-muted px-5">
          {[36, 14, 11, 16, 12, 11].map((w, i) => (
            <Skeleton key={i} className="h-2.5 bg-border" style={{ width: `${w * 0.5}%` }} />
          ))}
        </div>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex h-16 items-center gap-6 border-b border-border-subtle px-5 last:border-0">
            <div className="flex w-[36%] items-start gap-2.5">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-6 w-[10%] rounded-full" />
            <Skeleton className="h-3.5 w-[7%]" />
            <div className="flex w-[14%] items-center gap-2">
              <Skeleton className="size-6 rounded-full" />
              <Skeleton className="h-3.5 flex-1" />
            </div>
            <Skeleton className="h-3.5 w-[9%]" />
            <Skeleton className="h-3.5 w-[8%]" />
          </div>
        ))}
      </div>
      {/* Mobile */}
      <div className="divide-y divide-border-subtle md:hidden">
        {Array.from({ length: Math.min(rows, 5) }, (_, i) => (
          <div key={i} className="space-y-3 px-4 py-4">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-3/5" />
            <div className="flex gap-4">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
