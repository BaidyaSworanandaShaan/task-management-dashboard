type PageItem = number | 'ellipsis-start' | 'ellipsis-end'

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

/** Page list with a fixed number of slots, e.g. [1, 'ellipsis-start', 5, 6, 7, 'ellipsis-end', 12]. */
export function getPageItems(current: number, pageCount: number, siblings = 1): PageItem[] {
  const totalSlots = 2 * siblings + 5 // first + last + current + siblings + 2 ellipses
  if (pageCount <= totalSlots) return range(1, pageCount)

  const left = Math.max(current - siblings, 1)
  const right = Math.min(current + siblings, pageCount)
  const edgeCount = totalSlots - 2 // pages shown on the side without an ellipsis
  // Only show an ellipsis when it hides at least 2 pages.
  const showStartEllipsis = right > edgeCount
  const showEndEllipsis = left < pageCount - edgeCount + 1

  if (!showStartEllipsis) return [...range(1, edgeCount), 'ellipsis-end', pageCount]
  if (!showEndEllipsis) return [1, 'ellipsis-start', ...range(pageCount - edgeCount + 1, pageCount)]
  return [1, 'ellipsis-start', ...range(left, right), 'ellipsis-end', pageCount]
}
