import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

// Style carries meaning without color: filled = fine, dashed = needs someone, plain = inactive.
const statuses = {
  authorized: ['Authorized', 'filled'],
  unauthorized: ['Unauthorized', 'dashed'],
  not_authorized_yet: ['Not authorized yet', 'plain'],
  approved: ['Approved', 'filled'],
  pending: ['Pending approval', 'dashed'],
  rejected: ['Rejected', 'plain'],
  revoked: ['Revoked', 'plain'],
  connected: ['Connected', 'filled'],
  needs_admin: ['Needs admin setup', 'dashed'],
  needs_users: ['Waiting on users', 'dashed'],
  not_connected: ['Not connected', 'plain'],
  allowed: ['Allowed', 'filled'],
  denied: ['Denied', 'dashed'],
  sensitive: ['Sensitive', 'dashed'],
} as const

export function StatusBadge({ status }: { status: keyof typeof statuses }) {
  const [label, style] = statuses[status]
  return (
    <Badge variant={style === 'filled' ? 'secondary' : 'outline'} className={cn(style === 'dashed' && 'border-dashed border-foreground/50')}>
      {label}
    </Badge>
  )
}
