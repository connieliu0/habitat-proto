export type Org = { id: string; name: string; description: string }

export type ActivityEntry = { id: string; time: string; tool: string; source: string; data: string }

export type ConnectorKind = 'mcp' | 'api' | 'custom'
export type Connector = {
  id: string
  kind: ConnectorKind
  name: string
  description: string
  connected: boolean
  recommended?: boolean
}

export type AuthStatus = 'authorized' | 'unauthorized'
export type AccessConfig = {
  id: string
  name: string
  description: string
  services: string[]
  users: string[]
  application: string
  status: AuthStatus
  created: string
}

export type ApiKey = { id: string; name: string; prefix: string; created: string; lastUsed: string }

export type Role = 'Admin' | 'Member'
export type Member = {
  id: string
  name: string
  email: string
  role: Role
  status: 'active' | 'invited'
  lastActive: string
}
