import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'

/** Section 5.10: 3.2s by default (errors pass 5s), 20px status icon, max 3 visible. */
const Toaster = (props: ToasterProps) => (
  <Sonner
    theme="light"
    className="toaster group"
    visibleToasts={3}
    duration={3200}
    offset={{ top: 24, right: 24 }}
    mobileOffset={{ top: 16, left: 16, right: 16 }}
    icons={{
      success: <CircleCheckIcon className="size-5 text-success" />,
      info: <InfoIcon className="size-5 text-info" />,
      warning: <TriangleAlertIcon className="size-5 text-warning" />,
      error: <OctagonXIcon className="size-5 text-destructive" />,
      loading: <Loader2Icon className="size-5 animate-spin" />,
    }}
    toastOptions={{
      classNames: {
        toast: 'gap-3! shadow-float! font-sans!',
        title: 'text-body! font-semibold!',
        description: 'text-caption! text-muted-foreground!',
      },
    }}
    style={
      {
        '--normal-bg': 'var(--popover)',
        '--normal-text': 'var(--popover-foreground)',
        '--normal-border': 'var(--border-subtle)',
        '--border-radius': '16px',
        '--width': '380px',
      } as CSSProperties
    }
    {...props}
  />
)

/** Errors stay up longer so they can be read (section 5.10). */
export const ERROR_TOAST_DURATION = 5000

export { Toaster }
