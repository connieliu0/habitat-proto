import type { LucideIcon } from 'lucide-react'

export type Org = { id: string; name: string; description: string }

export type AuthStatus = 'authorized' | 'unauthorized'

/**
 * Access within a source. `write` includes read.
 * A grant made by type names `type`: that kind of record, everywhere in the source.
 * A custom grant names `item` instead: a channel, folder or page path like "Q4 Planning / Budgets",
 * or '*' for the whole source, including what's added later.
 */
export type SourceGrant = { sourceId: string; sourceName: string; type?: string; item?: string; permission: Permission }

export type AgentScope = {
  id: string
  name: string
  description: string
  application: string
  grants: SourceGrant[]
  /** When the agent can call each tool, keyed `sourceId:toolName`. Left out on scopes made before tools existed. */
  tools?: Record<string, ToolPolicy>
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
  /** Crawl sources only. */
  crawl?: { domain: string; schedule: string; pages?: number; lastCrawl?: string; paths?: string }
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
/** As in Claude's connector settings: always allow, needs approval each time, or never allow. */
export type ToolPolicy = 'allow' | 'ask' | 'block'
/** `sourceId` picks the logo in ConnectorIcon. */
export type ScopeGroup = {
  sourceId: string
  sourceName: string
  items: { label: string; permission: Permission }[]
  lastSync?: string
}
/** Sensitive access, called out for the admin before approving. */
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
  /** Members an admin gave the app to, as with agent scopes. */
  userIds: string[]
}
