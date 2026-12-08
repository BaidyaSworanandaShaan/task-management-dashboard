import { cn } from "@/lib/utils"

/** Section 7.1: a pulse from 45% to full opacity; a static fill under reduced motion. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-sm bg-skeleton", className)}
      {...props}
    />
  )
}

export { Skeleton }
