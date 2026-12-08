import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getPageItems } from '@/lib/pagination'
import { cn } from '@/lib/utils'
import { PAGE_SIZES, type PageSize } from '../types'

interface TaskPaginationProps {
  page: number
  pageCount: number
  pageSize: PageSize
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: PageSize) => void
}

export function TaskPagination({
  page,
  pageCount,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: TaskPaginationProps) {
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-border-subtle px-4 py-3 sm:flex-row lg:px-5">
      <div className="flex items-center gap-4 text-caption text-muted-foreground">
        <p aria-live="polite">
          <span className="tabular-nums">
            {first}–{last}
          </span>{' '}
          of <span className="tabular-nums">{total}</span>
        </p>
        <div className="flex items-center gap-2">
          <span id="page-size-label" className="hidden sm:inline">
            Rows per page
          </span>
          <Select value={String(pageSize)} onValueChange={(v) => onPageSizeChange(Number(v) as PageSize)}>
            <SelectTrigger size="sm" className="w-18" aria-labelledby="page-size-label">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <nav aria-label="Pagination" className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>
        {getPageItems(page, pageCount).map((item) =>
          typeof item === 'number' ? (
            <Button
              key={item}
              variant="ghost"
              size="icon-sm"
              onClick={() => onPageChange(item)}
              aria-label={`Page ${item}`}
              aria-current={item === page ? 'page' : undefined}
              className={cn('text-caption tabular-nums', item === page && 'bg-foreground text-background hover:bg-foreground')}
            >
              {item}
            </Button>
          ) : (
            <span key={item} className="w-8 text-center text-caption text-muted-foreground" aria-hidden>
              …
            </span>
          ),
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
        >
          <ChevronRight />
        </Button>
      </nav>
    </div>
  )
}
