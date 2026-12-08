import { ArrowDownUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { SortField, SortOrder } from '../types'

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'dueDate:asc', label: 'Due date, soonest' },
  { value: 'dueDate:desc', label: 'Due date, latest' },
] as const

type SortValue = (typeof SORT_OPTIONS)[number]['value']

interface SortMenuProps {
  sort: SortField
  order: SortOrder
  onChange: (sort: SortField, order: SortOrder) => void
}

export function SortMenu({ sort, order, onChange }: SortMenuProps) {
  const value: SortValue = `${sort}:${order}`
  const current = SORT_OPTIONS.find((o) => o.value === value) ?? SORT_OPTIONS[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-full border-border-subtle" aria-label={`Sort: ${current.label}`}>
          <ArrowDownUp className="text-muted-foreground" aria-hidden />
          <span className="hidden sm:inline">{current.label}</span>
          <span className="sm:hidden">Sort</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Sort tasks by</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            const [field, dir] = next.split(':') as [SortField, SortOrder]
            onChange(field, dir)
          }}
        >
          {SORT_OPTIONS.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
