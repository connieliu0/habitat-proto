import type { Member, Role } from '@/data/types'

/** Today in the viewer's time zone, as YYYY-MM-DD. */
const today = () => new Date().toLocaleDateString('en-CA')

/** Builds an invited member from a typed handle, or says why it can't. */
export function createInvite(handle: string, role: Role, members: Member[]): { member: Member } | { error: string } {
  const value = handle.trim().replace(/^@/, '').toLowerCase()
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(value)) return { error: 'Enter a handle like name.bsky.social.' }
  if (members.some((m) => m.handle.toLowerCase() === value)) return { error: 'That handle is already a member or has an invite.' }
  return { member: { id: crypto.randomUUID(), name: value, handle: value, role, status: 'invited', since: today() } }
}
