import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTaskListSearch } from '../hooks/use-task-list-search'
import { CLEARED_FILTERS, hasActiveFilters, toTaskListParams } from '../schemas/task-search.schema'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../task-meta'
import { FilterMenu } from './filter-menu'
import { SortMenu } from './sort-menu'
import { PriorityIcon, StatusIcon } from './task-icons'
import { TaskSearchInput } from './task-search-input'

export function TaskToolbar() {
  const { search, updateSearch } = useTaskListSearch()
  const { sort, order } = toTaskListParams(search)

  return (
    <search className="flex flex-col gap-3 sm:flex-row sm:items-center" aria-label="Filter tasks">
      <TaskSearchInput />
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <FilterMenu
          label="Status"
          options={STATUS_OPTIONS}
          selected={search.status ?? []}
          onChange={(status) => void updateSearch({ status })}
          renderIcon={(value) => <StatusIcon status={value} />}
        />
        <FilterMenu
          label="Priority"
          options={PRIORITY_OPTIONS}
          selected={search.priority ?? []}
          onChange={(priority) => void updateSearch({ priority })}
          renderIcon={(value) => <PriorityIcon priority={value} />}
        />
        {search.overdue && (
          <Button
            variant="outline"
            size="sm"
            className="rounded-full border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"
            onClick={() => void updateSearch({ overdue: undefined })}
            aria-label="Remove the overdue filter"
          >
            Overdue
            <X aria-hidden />
          </Button>
        )}
        {hasActiveFilters(search) && (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => void updateSearch(CLEARED_FILTERS)}
          >
            <X aria-hidden />
            Clear filters
          </Button>
        )}
        <div className="ml-auto">
          <SortMenu
            sort={sort}
            order={order}
            onChange={(nextSort, nextOrder) => void updateSearch({ sort: nextSort, order: nextOrder })}
          />
        </div>
      </div>
    </search>
  )
}
