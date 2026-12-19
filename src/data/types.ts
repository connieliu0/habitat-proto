import type { LucideIcon } from 'lucide-react'

export type Org = { id: string; name: string; description: string }

export type AuthStatus = 'authorized' | 'unauthorized'

/** Access to one type of record in one location of a source. `write` includes read. */
export type SourceGrant = { sourceId: string; sourceName: string; location: string; type: string; permission: Permission }

export type AgentIdentity = {
  id: string
  name: string
  description: string
  application: string
  grants: SourceGrant[]
  expires?: string
  userIds: string[]
  status: AuthStatus
  created: string
}

export type AuditEntry = {
  id: string
  date: string
  time: string
  type: 'tool_call' | 'data_write'
  agentId: string
  tool: string
  source: string
  data: string
  result: 'allowed' | 'denied'
}

export type ConnectorKind = 'mcp' | 'crawl' | 'api'
export type SetupStep = { label: string; owner: 'admin' | 'users'; done: boolean; progress?: string }
export type Connector = {
  id: string
  kind: ConnectorKind
  name: string
  description: string
  enabled: boolean
  steps: SetupStep[]
  recommended?: boolean
}

export type ApiKey = { id: string; name: string; prefix: string; created: string; lastUsed: string }

export type Role = 'Admin' | 'Member'
export type Member = {
  id: string
  name: string
  /** Network handle, without the leading @. */
  handle: string
  role: Role
  status: 'active' | 'invited'
  /** ISO date the member joined, or the invite was sent. */
  since: string
}

export type Permission = 'read' | 'write'
/** `sourceId` picks the logo in ConnectorIcon. */
export type ScopeGroup = {
  sourceId: string
  sourceName: string
  items: { label: string; permission: Permission }[]
  lastSync?: string
}
/** Access the member has to opt into separately. */
export type RestrictedScope = {
  id: string
  sourceId: string
  sourceName: string
  label: string
  note: string
}
export type AppApproval = 'pending' | 'approved' | 'rejected' | 'revoked'
/** The developer declares scopes in code, so admins can only approve or reject them. */
export type HabitatApp = {
  id: string
  name: string
  description: string
  developer: string
  icon: LucideIcon
  scopes: ScopeGroup[]
  restricted: RestrictedScope[]
  client: { id: string; homepage: string; redirectUris: string[]; version: string }
  approval: AppApproval
  /** Members who approved the app, and which restricted scopes each one opted into. */
  authorizations: { memberId: string; restrictedIds: string[] }[]
}
