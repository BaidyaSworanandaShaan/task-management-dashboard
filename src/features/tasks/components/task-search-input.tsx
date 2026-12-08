import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useDebounce } from '@/hooks/use-debounce'
import { useTaskListSearch } from '../hooks/use-task-list-search'

const SEARCH_DEBOUNCE_MS = 350

/** Local state keeps typing instant; only the debounced value reaches the URL. */
export function TaskSearchInput() {
  const { search, updateSearch } = useTaskListSearch()
  const urlSearch = search.search ?? ''

  const [value, setValue] = useState(urlSearch)
  const debounced = useDebounce(value, SEARCH_DEBOUNCE_MS)

  // Sync from the URL (Back, Clear filters) without overwriting what's being typed.
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch)
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch)
    if (urlSearch !== debounced.trim()) setValue(urlSearch)
  }

  // Latest URL value, without adding it to the effect deps.
  const urlSearchRef = useRef(urlSearch)
  useEffect(() => {
    urlSearchRef.current = urlSearch
  })

  useEffect(() => {
    const next = debounced.trim()
    if (next === urlSearchRef.current) return
    // replace: don't create a history entry for every pause in typing.
    void updateSearch({ search: next }, { replace: true })
  }, [debounced, updateSearch])

  return (
    // Widens on focus and while it holds a term.
    <div
      className={cn(
        'relative w-full shrink-0 transition-[width] duration-200 ease-out sm:w-72 sm:focus-within:w-96 lg:w-80 lg:focus-within:w-[30rem]',
        value && 'sm:w-96 lg:w-[30rem]',
      )}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle-foreground" />
      <Input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) setValue('')
        }}
        placeholder="Search tasks"
        aria-label="Search tasks by title"
        className="h-10 rounded-md border-border-subtle pr-9 pl-10 text-caption font-medium [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue('')}
          className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  )
}
