import { useEffect, useMemo, useRef } from 'react'

/** Throttled callback with a stable identity: leading call plus one trailing call. */
export function useThrottledCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  wait: number,
): (...args: Args) => void {
  const callbackRef = useRef(callback)
  const lastRunRef = useRef(0)
  const trailingTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => () => clearTimeout(trailingTimerRef.current), [])

  return useMemo(
    () =>
      (...args: Args) => {
        const now = Date.now()
        const remaining = wait - (now - lastRunRef.current)
        clearTimeout(trailingTimerRef.current)

        if (remaining <= 0) {
          lastRunRef.current = now
          callbackRef.current(...args)
        } else {
          trailingTimerRef.current = setTimeout(() => {
            lastRunRef.current = Date.now()
            callbackRef.current(...args)
          }, remaining)
        }
      },
    [wait],
  )
}
