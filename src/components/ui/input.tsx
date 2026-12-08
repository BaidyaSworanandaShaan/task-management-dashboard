import * as React from "react"
import { cn } from "@/lib/utils"

/** Section 5.2: 52px tall, 16px radius, 15px/500 text, ink border on focus. */
const fieldClasses = cn(
  "w-full min-w-0 rounded-input border border-border bg-card px-4 text-body font-medium text-foreground transition-[border-color,box-shadow] outline-none placeholder:font-normal placeholder:text-subtle-foreground",
  "focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/15",
  "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15",
  "disabled:cursor-not-allowed disabled:opacity-40"
)

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(fieldClasses, "h-[52px]", className)}
      {...props}
    />
  )
}

export { Input, fieldClasses }
