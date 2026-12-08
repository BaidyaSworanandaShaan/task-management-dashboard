import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useThrottledCallback } from '@/hooks/use-throttled-callback'
import { cn } from '@/lib/utils'

const SHOW_AFTER_PX = 600
const SCROLL_THROTTLE_MS = 150

/** Shows after scrolling; the scroll handler is throttled to 150ms. */
export function BackToTopButton() {
  const [visible, setVisible] = useState(false)

  const handleScroll = useThrottledCallback(() => {
    setVisible(window.scrollY > SHOW_AFTER_PX)
  }, SCROLL_THROTTLE_MS)

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={cn(
        'fixed right-4 bottom-4 z-40 rounded-full shadow-md transition-all duration-200 sm:right-6 sm:bottom-6',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0',
      )}
    >
      <ArrowUp />
    </Button>
  )
}
