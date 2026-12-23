import type { AgentScope, ApiKey, AuditEntry, Connector, Member, Org, SetupStep, SourceGrant } from './types'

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
  { name: 'Devin', usage: 873 },
  { name: 'Claude', usage: 569 },
]

const audit = (
  id: string, date: string, time: string, type: AuditEntry['type'], agentId: string,
  tool: string, source: string, data: string, result: AuditEntry['result'] = 'allowed',
): AuditEntry => ({ id, date, time, type, agentId, tool, source, data, result })

/** Newest first. */
export const auditLog: AuditEntry[] = [
  audit('a1', '2026-12-19', '14:12:40', 'tool_call', 'k2', 'search_files', 'Google Drive', '4 files'),
  audit('a2', '2026-12-19', '14:10:05', 'tool_call', 'k2', 'read_page', 'Notion', '0 pages'),
  audit('a3', '2026-12-19', '14:09:31', 'tool_call', 'k2', 'read_file', 'Google Drive', 'Invoicing process'),
  audit('a4', '2026-12-19', '13:58:12', 'tool_call', 'k1', 'search_messages', 'Slack', '12 messages'),
  audit('a5', '2026-12-19', '13:51:47', 'data_write', 'k1', 'create_doc', 'Google Drive', 'Refund policy'),
  audit('a6', '2026-12-19', '13:44:20', 'tool_call', 'k2', 'search_files', 'Figma', 'Brand', 'denied'),
  audit('a7', '2026-12-19', '13:40:03', 'tool_call', 'k2', 'get_design', 'Figma', 'Design system'),
  audit('a8', '2026-12-19', '11:26:54', 'data_write', 'k1', 'post_message', 'Slack', '#support'),
  audit('a9', '2026-12-19', '10:05:11', 'data_write', 'k2', 'edit_file', 'Google Drive', 'Onboarding', 'denied'),
  audit('a10', '2026-12-19', '02:00:41', 'data_write', 'k1', 'update_page', 'Notion', '146 pages'),
  audit('a11', '2026-12-18', '16:31:09', 'data_write', 'k1', 'create_doc', 'Google Drive', 'Shipping delays'),
  audit('a12', '2026-12-18', '15:02:37', 'tool_call', 'k2', 'search_pages', 'Notion', '8 pages'),
  audit('a13', '2026-12-18', '02:00:38', 'data_write', 'k1', 'update_page', 'Notion', '143 pages'),
]

const admin = (label: string, done = false): SetupStep => ({ label, owner: 'admin', done })
const users = (label: string, done = false, progress?: string): SetupStep => ({ label, owner: 'users', done, progress })

export const connectors: Connector[] = [
  { id: 'gdrive', kind: 'mcp', name: 'Google Drive', description: 'Documents and spreadsheets', enabled: true, recommended: true, steps: [admin('Allow Habitat in Google Admin', true), users('Sign in to Google', true)] },
  { id: 'slack', kind: 'mcp', name: 'Slack', description: 'Channels and messages', enabled: true, recommended: true, steps: [admin('Install the Slack app', true), users('Sign in to Slack', true)] },
  { id: 'notion', kind: 'mcp', name: 'Notion', description: 'Pages and databases', enabled: true, recommended: true, steps: [admin('Approve access', true), users('Sign in to Notion', true)] },
  { id: 'figma', kind: 'mcp', name: 'Figma', description: 'Design files and FigJam boards', enabled: true, recommended: true, steps: [admin('Approve the Figma app', true), users('Sign in to Figma', true)] },
  { id: 'helpcenter', kind: 'crawl', name: 'Help center crawl', description: 'Public help articles', enabled: true, steps: [admin('Verify the domain', true)], crawl: { domain: 'help.acme.example', schedule: 'Daily at 02:00', pages: 1284, lastCrawl: '2026-12-23 02:00', paths: '/articles/*, /faq/*' } },
  { id: 'website', kind: 'crawl', name: 'Website crawl', description: 'Index public pages from a domain', enabled: false, steps: [admin('Verify the domain'), admin('Set a crawl schedule')], crawl: { domain: 'www.acme.example', schedule: 'Weekly on Sunday', pages: 342, lastCrawl: '2026-12-20 03:15', paths: '/blog/*, /docs/*' } },
  { id: 'sitemap', kind: 'crawl', name: 'Sitemap import', description: 'Crawl the URLs listed in a sitemap', enabled: false, steps: [admin('Add the sitemap URL')], crawl: { domain: 'docs.acme.example/sitemap.xml', schedule: 'Every 6 hours', pages: 517, lastCrawl: '2026-12-22 18:00' } },
]

export const buildPrompts = [
  { title: 'Build a support agent', prompt: 'Using the Habitat MCP server, build an agent that drafts replies to support tickets from our help center and past notes.' },
  { title: 'Connect your own API', prompt: 'Read our OpenAPI spec and set it up as a read-only Habitat API connector. List the endpoints before enabling them.' },
  { title: 'Summarize weekly activity', prompt: 'Use Habitat to summarize which data our agents read and wrote this week, grouped by connector.' },
]

const grant = (sourceId: string, sourceName: string, type: string, permission: SourceGrant['permission'] = 'read'): SourceGrant =>
  ({ sourceId, sourceName, type, permission })

export const agentScopes: AgentScope[] = [
  { id: 'k1', name: 'Devin', description: 'Triages questions in Slack and keeps docs current', application: 'Devin', grants: [grant('slack', 'Slack', 'Messages', 'write'), grant('gdrive', 'Google Drive', 'Docs', 'write')], userIds: ['m2', 'm3'], status: 'authorized', created: '2026-10-02' },
  { id: 'k2', name: 'Claude', description: 'Answers questions across docs, pages and designs', application: 'Claude Code', grants: [grant('gdrive', 'Google Drive', 'Docs'), grant('notion', 'Notion', 'Pages'), grant('figma', 'Figma', 'Design files')], userIds: ['m1', 'm2', 'm3', 'm4'], status: 'authorized', created: '2026-10-19' },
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
