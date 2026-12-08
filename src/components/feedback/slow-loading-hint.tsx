import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'

const SHOW_AFTER_MS = 5000

/** Hint for slow first loads (free API host waking up). */
export function SlowLoadingHint() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), SHOW_AFTER_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <p
      role="status"
      className="flex items-center justify-center gap-2 border-b bg-muted/50 px-4 py-2.5 text-sm text-muted-foreground"
    >
      <Loader2 className="size-4 animate-spin" aria-hidden />
      Waking up the server. The first load can take up to a minute.
    </p>
  )
}
