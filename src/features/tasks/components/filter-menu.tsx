import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface FilterMenuProps<T extends string> {
  label: string
  options: readonly { value: T; label: string }[]
  selected: readonly T[]
  onChange: (next: T[]) => void
  renderIcon?: (value: T) => ReactNode
}

/** Generic multi-select filter. Used for both status and priority. */
export function FilterMenu<T extends string>({ label, options, selected, onChange, renderIcon }: FilterMenuProps<T>) {
  const toggle = (value: T, checked: boolean) => {
    // Preserve the option order regardless of click order.
    onChange(options.map((o) => o.value).filter((v) => (v === value ? checked : selected.includes(v))))
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {/* A chip (design doc 5.8): brand-filled while the filter is active. */}
        <Button
          variant="outline"
          size="sm"
          className={cn(
            'rounded-full border-border-subtle',
            selected.length > 0 &&
              'border-transparent bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_94%,black)]',
          )}
        >
          {label}
          {selected.length > 0 && (
            <span className="min-w-5 rounded-full bg-white/20 px-1.5 text-center leading-5 tabular-nums">
              <span className="sr-only">: </span>
              {selected.length}
              <span className="sr-only"> selected</span>
            </span>
          )}
          <ChevronDown className={cn(selected.length > 0 ? 'opacity-80' : 'text-muted-foreground')} aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        {options.map((option) => (
          <DropdownMenuCheckboxItem
            key={option.value}
            checked={selected.includes(option.value)}
            onCheckedChange={(checked) => toggle(option.value, checked === true)}
            // Keep the menu open so several values can be picked in a row.
            onSelect={(e) => e.preventDefault()}
          >
            {renderIcon?.(option.value)}
            {option.label}
          </DropdownMenuCheckboxItem>
        ))}
        {selected.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onChange([])}>Clear {label.toLowerCase()}</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
