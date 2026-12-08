import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Tinted pill with a dot; `--badge` sets the colour. */
function Badge({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-overline whitespace-nowrap uppercase",
        "bg-[color-mix(in_oklab,var(--badge,var(--smoke))_10%,transparent)] text-[color-mix(in_oklab,var(--badge,var(--smoke))_72%,black)]",
        className
      )}
      {...props}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-[var(--badge,var(--smoke))]" />
      {children}
    </span>
  )
}

export { Badge }
