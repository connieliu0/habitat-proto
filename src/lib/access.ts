import type { Connector } from '@/data/types'

export function connectorStatus({ enabled, steps }: Connector) {
  if (!enabled) return 'not_connected'
  if (steps.some((s) => s.owner === 'admin' && !s.done)) return 'needs_admin'
  if (steps.some((s) => !s.done)) return 'needs_users'
  return 'connected'
}
