import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Flat card: subtle border, 20px radius. */
function Card({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      data-slot="card"
      className={cn("flex flex-col rounded-card border border-border-subtle bg-card", className)}
      {...props}
    />
  )
}

/** Title row: title and description on the left, an optional action on the right. */
export { Card }
