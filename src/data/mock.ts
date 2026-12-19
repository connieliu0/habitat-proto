import type { AgentIdentity, ApiKey, AuditEntry, Connector, Member, Org, SetupStep, SourceGrant } from './types'

export const orgs: Org[] = [
  { id: 'acme', name: 'Acme Co', description: 'Operations, billing and support data for Acme.' },
  { id: 'northwind', name: 'Northwind Labs', description: 'Research notes and experiment logs.' },
  { id: 'globex', name: 'Globex', description: 'Sales pipeline and customer records.' },
]

export const weeklyStats = {
  toolCalls: { value: 1842, change: 12 },
  dataWrites: { value: 6244, change: 40 },
}

export const dailyActivity = [
  { day: 'Sun', toolCalls: 118, dataWrites: 402 },
  { day: 'Mon', toolCalls: 312, dataWrites: 1104 },
  { day: 'Tue', toolCalls: 345, dataWrites: 1188 },
  { day: 'Wed', toolCalls: 298, dataWrites: 996 },
  { day: 'Thu', toolCalls: 331, dataWrites: 1072 },
  { day: 'Fri', toolCalls: 287, dataWrites: 1013 },
  { day: 'Sat', toolCalls: 151, dataWrites: 469 },
]

export const topAccessPoints = [
  { name: 'Support triage agent', usage: 642 },
  { name: 'Finance assistant', usage: 418 },
  { name: 'Team assistant', usage: 366 },
  { name: 'Nightly sync job', usage: 231 },
  { name: 'Sales research agent', usage: 185 },
]

const audit = (
  id: string, date: string, time: string, type: AuditEntry['type'], agentId: string,
  tool: string, source: string, data: string, result: AuditEntry['result'] = 'allowed',
): AuditEntry => ({ id, date, time, type, agentId, tool, source, data, result })

/** Newest first. */
export const auditLog: AuditEntry[] = [
  audit('a1', '2026-12-19', '14:12:40', 'tool_call', 'k5', 'list_notes', 'Habitat', '4 notes · 3 buckets'),
  audit('a2', '2026-12-19', '14:10:05', 'tool_call', 'k5', 'get_context', 'Habitat', '0 records'),
  audit('a3', '2026-12-19', '14:09:31', 'tool_call', 'k2', 'get_context', 'Habitat', 'invoicing.md'),
  audit('a4', '2026-12-19', '13:58:12', 'tool_call', 'k1', 'search_issues', 'Linear', '12 issues'),
  audit('a5', '2026-12-19', '13:51:47', 'data_write', 'k1', 'create_note', 'Habitat', 'refund-policy.md'),
  audit('a6', '2026-12-19', '13:44:20', 'tool_call', 'k3', 'query_table', 'Postgres', 'customers', 'denied'),
  audit('a7', '2026-12-19', '13:40:03', 'tool_call', 'k2', 'query_table', 'Postgres', '218 rows · invoices'),
  audit('a8', '2026-12-19', '11:26:54', 'data_write', 'k1', 'update_ticket', 'Habitat', '3 tickets'),
  audit('a9', '2026-12-19', '10:05:11', 'data_write', 'k5', 'update_note', 'Habitat', 'onboarding.md', 'denied'),
  audit('a10', '2026-12-19', '02:00:41', 'data_write', 'k4', 'upsert_pages', 'Help center', '146 articles'),
  audit('a11', '2026-12-18', '16:31:09', 'data_write', 'k1', 'create_note', 'Habitat', 'shipping-delays.md'),
  audit('a12', '2026-12-18', '15:02:37', 'tool_call', 'k5', 'search_pages', 'Notion', '8 pages'),
  audit('a13', '2026-12-18', '02:00:38', 'data_write', 'k4', 'upsert_pages', 'Help center', '143 articles'),
]

const admin = (label: string, done = false): SetupStep => ({ label, owner: 'admin', done })
const users = (label: string, done = false, progress?: string): SetupStep => ({ label, owner: 'users', done, progress })

export const connectors: Connector[] = [
  { id: 'notion', kind: 'mcp', name: 'Notion', description: 'Pages and databases', enabled: true, steps: [admin('Approve workspace access', true), users('Sign in to Notion', true)] },
  { id: 'linear', kind: 'mcp', name: 'Linear', description: 'Issues and projects', enabled: true, steps: [admin('Approve workspace access', true), users('Sign in to Linear', false, '2 of 4 done')] },
  { id: 'gdrive', kind: 'mcp', name: 'Google Drive', description: 'Documents and spreadsheets', enabled: false, recommended: true, steps: [admin('Allow Habitat in Google Admin'), users('Sign in to Google')] },
  { id: 'slack', kind: 'mcp', name: 'Slack', description: 'Channels and messages', enabled: false, recommended: true, steps: [admin('Install the Slack app'), users('Sign in to Slack')] },
  { id: 'github', kind: 'mcp', name: 'GitHub', description: 'Repositories and pull requests', enabled: false, steps: [admin('Choose repositories'), users('Sign in to GitHub')] },
  { id: 'helpcenter', kind: 'crawl', name: 'Help center crawl', description: 'help.acme.example · daily', enabled: true, steps: [admin('Verify the domain', true)] },
  { id: 'website', kind: 'crawl', name: 'Website crawl', description: 'Index public pages from a domain', enabled: false, steps: [admin('Verify the domain'), admin('Set a crawl schedule')] },
  { id: 'sitemap', kind: 'crawl', name: 'Sitemap import', description: 'Crawl the URLs listed in a sitemap', enabled: false, steps: [admin('Add the sitemap URL')] },
  { id: 'postgres', kind: 'api', name: 'Postgres', description: 'Read-only SQL over your warehouse', enabled: true, steps: [admin('Add a read-only database user', true), admin('Allow Habitat through your firewall')] },
  { id: 'stripe', kind: 'api', name: 'Stripe', description: 'Customers, invoices and payments', enabled: false, recommended: true, steps: [admin('Add a restricted API key')] },
  { id: 'salesforce', kind: 'api', name: 'Salesforce', description: 'Accounts and opportunities', enabled: true, steps: [admin('Create a connected app', true), users('Sign in to Salesforce', true)] },
  { id: 'gong', kind: 'api', name: 'Gong', description: 'Call recordings and transcripts', enabled: true, steps: [admin('Add an API key', true)] },
  { id: 'workday', kind: 'api', name: 'Workday', description: 'People, teams and pay', enabled: true, steps: [admin('Add an integration user', true)] },
  { id: 'rest', kind: 'api', name: 'Generic REST API', description: 'Any endpoint with an OpenAPI spec', enabled: false, steps: [admin('Upload an OpenAPI spec'), admin('Add an API key')] },
]

export const buildPrompts = [
  { title: 'Build a support agent', prompt: 'Using the Habitat MCP server, build an agent that drafts replies to support tickets from our help center and past notes.' },
  { title: 'Connect your own API', prompt: 'Read our OpenAPI spec and set it up as a read-only Habitat API connector. List the endpoints before enabling them.' },
  { title: 'Summarize weekly activity', prompt: 'Use Habitat to summarize which data our agents read and wrote this week, grouped by connector.' },
]

const grant = (sourceId: string, sourceName: string, location: string, type: string, permission: SourceGrant['permission'] = 'read'): SourceGrant =>
  ({ sourceId, sourceName, location, type, permission })

export const agentIdentities: AgentIdentity[] = [
  { id: 'k1', name: 'Support triage agent', description: 'Sorts tickets and drafts replies', application: 'Zendesk bot', grants: [grant('habitat', 'Habitat', 'Workspace', 'Tickets', 'write'), grant('habitat', 'Habitat', 'Workspace', 'Notes', 'write'), grant('helpcenter', 'Help center crawl', 'help.acme.example', 'Articles')], userIds: ['m2', 'm3'], status: 'authorized', created: '2026-10-02' },
  { id: 'k2', name: 'Finance assistant', description: 'Invoice lookups for the finance team', application: 'Claude Desktop', grants: [grant('postgres', 'Postgres', 'Warehouse', 'Invoices'), grant('habitat', 'Habitat', 'Workspace', 'Notes')], userIds: ['m1'], status: 'authorized', created: '2026-10-19' },
  { id: 'k3', name: 'Sales research agent', description: 'Account research before calls', application: 'Internal web app', grants: [grant('salesforce', 'Salesforce', 'CRM', 'Accounts'), grant('salesforce', 'Salesforce', 'CRM', 'Opportunities'), grant('postgres', 'Postgres', 'Warehouse', 'Customers')], userIds: ['m4'], status: 'unauthorized', created: '2026-11-08' },
  { id: 'k4', name: 'Nightly sync job', description: 'Writes crawl results into Habitat', application: 'Cron worker', grants: [grant('helpcenter', 'Help center crawl', 'help.acme.example', 'Articles', 'write')], userIds: ['m3'], status: 'authorized', created: '2026-11-27' },
  { id: 'k5', name: 'Team assistant', description: 'General questions from anyone', application: 'Claude Desktop', grants: [grant('habitat', 'Habitat', 'Workspace', 'Notes'), grant('notion', 'Notion', 'Teamspaces', 'Pages')], userIds: ['m1', 'm2', 'm3', 'm4'], status: 'authorized', created: '2026-12-01' },
]

export const apiKeys: ApiKey[] = [
  { id: 'key1', name: 'Production', prefix: 'hab_live_8f2a', created: '2026-09-14', lastUsed: '2026-12-19' },
  { id: 'key2', name: 'Staging', prefix: 'hab_test_31cd', created: '2026-10-30', lastUsed: '2026-12-11' },
]

export const docsLinks = [
  { title: 'Quickstart', description: 'Make your first request' },
  { title: 'MCP server reference', description: 'Tools, inputs and responses' },
  { title: 'REST API reference', description: 'Endpoints and authentication' },
]

export const members: Member[] = [
  { id: 'm1', name: 'arushi', handle: 'offline.arushibandi.com', role: 'Admin', status: 'active', since: '2026-12-02' },
  { id: 'm2', name: 'CL', handle: 'corny.bsky.social', role: 'Member', status: 'active', since: '2026-12-09' },
  { id: 'm3', name: 'habitatalice.spaces-alpha.bsky.network', handle: 'habitatalice.spaces-alpha.bsky.network', role: 'Member', status: 'active', since: '2026-12-07' },
  { id: 'm4', name: 'sashankg.bsky.social', handle: 'sashankg.bsky.social', role: 'Admin', status: 'active', since: '2026-12-03' },
  { id: 'm5', name: 'sashankg-gmail.id.habitat.network', handle: 'sashankg-gmail.id.habitat.network', role: 'Member', status: 'active', since: '2026-12-05' },
  { id: 'm6', name: 'maya.bsky.social', handle: 'maya.bsky.social', role: 'Member', status: 'invited', since: '2026-12-14' },
]

/** Who is signed in on the consent screen. */
export const currentMemberId = 'm2'

/** Tool calls this week, by connector id. */
export const connectorUsage: Record<string, number> = {
  notion: 214, linear: 388, helpcenter: 96, postgres: 140, salesforce: 172, gong: 41, workday: 23,
}
