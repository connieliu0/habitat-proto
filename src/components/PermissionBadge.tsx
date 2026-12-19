import { Badge } from '@/components/ui/badge'
import type { Permission } from '@/data/types'

export function PermissionBadge({ permission }: { permission: Permission }) {
  return permission === 'write' ? <Badge variant="outline">Write</Badge> : <Badge variant="secondary">Read</Badge>
}
