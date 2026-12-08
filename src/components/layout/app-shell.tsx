import type { ReactNode } from 'react'
import { BackToTopButton } from './back-to-top-button'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <main className="mx-auto max-w-360 px-5 pt-8 pb-16 md:px-6 lg:px-8 lg:pt-10">{children}</main>
      <BackToTopButton />
    </div>
  )
}
