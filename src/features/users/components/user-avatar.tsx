import { cn } from '@/lib/utils'
import type { User } from '../api/users'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

interface UserAvatarProps {
  user: User | undefined
  className?: string
}

/** Monochrome initials: the palette keeps colour for status. */
export function UserAvatar({ user, className }: UserAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-7 shrink-0 items-center justify-center rounded-full text-[10.5px] font-bold tracking-wide select-none',
        'bg-muted text-muted-foreground',
        className,
      )}
    >
      {user ? initials(user.name) : '?'}
    </span>
  )
}

/** Avatar + name. Shows a neutral placeholder while users are loading. */
export function UserChip({ user, className }: UserAvatarProps) {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2 text-caption font-medium', className)}>
      <UserAvatar user={user} className="size-6 text-[9.5px]" />
      <span className={cn('truncate', !user && 'text-muted-foreground')}>{user?.name ?? 'Unassigned'}</span>
    </span>
  )
}
