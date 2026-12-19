import type { AccessConfig, ActivityEntry, ApiKey, Connector, Member, Org } from './types'

export const orgs: Org[] = [
  { id: 'acme', name: 'Acme Co', description: 'Operations, billing and support data for Acme.' },
  { id: 'northwind', name: 'Northwind Labs', description: 'Research notes and experiment logs.' },
  { id: 'globex', name: 'Globex', description: 'Sales pipeline and customer records.' },
]

export const weeklyStats = {
  reads: { value: 1842, change: 12 },
  writes: { value: 6244, change: 40 },
}

export const dailyActivity = [
  { day: 'Sun', reads: 118, writes: 402 },
  { day: 'Mon', reads: 312, writes: 1104 },
  { day: 'Tue', reads: 345, writes: 1188 },
  { day: 'Wed', reads: 298, writes: 996 },
  { day: 'Thu', reads: 331, writes: 1072 },
  { day: 'Fri', reads: 287, writes: 1013 },
  { day: 'Sat', reads: 151, writes: 469 },
]

export const topAccessPoints = [
  { name: 'Support triage agent', usage: 642 },
  { name: 'Finance assistant', usage: 418 },
  { name: 'Claude Desktop', usage: 366 },
  { name: 'Nightly sync job', usage: 231 },
  { name: 'Sales research agent', usage: 185 },
]

export const activity: ActivityEntry[] = [
  { id: 'a1', time: '14:12:40', tool: 'list_notes', source: 'Habitat', data: '4 notes · 3 buckets' },
  { id: 'a2', time: '14:10:05', tool: 'get_context', source: 'Habitat', data: '0 records' },
  { id: 'a3', time: '14:10:05', tool: 'get_context', source: 'Habitat', data: '0 records' },
  { id: 'a4', time: '14:10:05', tool: 'get_context', source: 'Habitat', data: '0 records' },
  { id: 'a5', time: '14:09:31', tool: 'get_context', source: 'Habitat', data: 'invoicing.md' },
  { id: 'a6', time: '13:58:12', tool: 'search_issues', source: 'Linear', data: '12 issues' },
  { id: 'a7', time: '13:51:47', tool: 'create_note', source: 'Habitat', data: 'refund-policy.md' },
  { id: 'a8', time: '13:40:03', tool: 'query_table', source: 'Postgres', data: '218 rows · invoices' },
  { id: 'a9', time: '13:22:19', tool: 'read_file', source: 'Google Drive', data: 'Q4-forecast.xlsx' },
]

export const connectors: Connector[] = [
  { id: 'notion', kind: 'mcp', name: 'Notion', description: 'Pages and databases', connected: true },
  { id: 'linear', kind: 'mcp', name: 'Linear', description: 'Issues and projects', connected: true },
  { id: 'gdrive', kind: 'mcp', name: 'Google Drive', description: 'Documents and spreadsheets', connected: false, recommended: true },
  { id: 'slack', kind: 'mcp', name: 'Slack', description: 'Channels and messages', connected: false, recommended: true },
  { id: 'github', kind: 'mcp', name: 'GitHub', description: 'Repositories and pull requests', connected: false },
  { id: 'postgres', kind: 'api', name: 'Postgres', description: 'Read-only SQL over your warehouse', connected: true },
  { id: 'stripe', kind: 'api', name: 'Stripe', description: 'Customers, invoices and payments', connected: false, recommended: true },
  { id: 'salesforce', kind: 'api', name: 'Salesforce', description: 'Accounts and opportunities', connected: false },
  { id: 'rest', kind: 'api', name: 'Generic REST API', description: 'Any endpoint with an OpenAPI spec', connected: false },
  { id: 'helpcenter', kind: 'custom', name: 'Help center crawl', description: 'help.acme.example · daily', connected: true },
  { id: 'website', kind: 'custom', name: 'Website crawl', description: 'Index public pages from a domain', connected: false },
  { id: 'sitemap', kind: 'custom', name: 'Sitemap import', description: 'Crawl the URLs listed in a sitemap', connected: false },
]

export const buildPrompts = [
  { title: 'Build a support agent', prompt: 'Using the Habitat MCP server, build an agent that drafts replies to support tickets from our help center and past notes.' },
  { title: 'Connect your own API', prompt: 'Read our OpenAPI spec and set it up as a read-only Habitat API connector. List the endpoints before enabling them.' },
  { title: 'Summarize weekly activity', prompt: 'Use Habitat to summarize which data our agents read and wrote this week, grouped by connector.' },
]

export const accessConfigs: AccessConfig[] = [
  { id: 'k1', name: 'Support triage agent', description: 'Reads tickets and help articles', services: ['Notion', 'Help center crawl'], users: ['Priya Shah', 'Marcus Lee'], application: 'Zendesk bot', status: 'authorized', created: '2026-10-02' },
  { id: 'k2', name: 'Finance assistant', description: 'Invoice lookups for the finance team', services: ['Postgres'], users: ['Dana Okafor'], application: 'Claude Desktop', status: 'authorized', created: '2026-10-19' },
  { id: 'k3', name: 'Sales research agent', description: 'Account research before calls', services: ['Notion', 'Linear'], users: ['Jonas Weber'], application: 'Internal web app', status: 'unauthorized', created: '2026-11-08' },
  { id: 'k4', name: 'Nightly sync job', description: 'Writes crawl results into Habitat', services: ['Help center crawl'], users: ['Marcus Lee'], application: 'Cron worker', status: 'authorized', created: '2026-11-27' },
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
  { id: 'm1', name: 'Dana Okafor', email: 'dana@acme.example', role: 'Admin', status: 'active', lastActive: 'Today' },
  { id: 'm2', name: 'Priya Shah', email: 'priya@acme.example', role: 'Admin', status: 'active', lastActive: 'Today' },
  { id: 'm3', name: 'Marcus Lee', email: 'marcus@acme.example', role: 'Member', status: 'active', lastActive: 'Yesterday' },
  { id: 'm4', name: 'Jonas Weber', email: 'jonas@acme.example', role: 'Member', status: 'active', lastActive: 'Dec 14' },
  { id: 'm5', name: 'Sofia Ruiz', email: 'sofia@acme.example', role: 'Member', status: 'invited', lastActive: '—' },
  { id: 'm6', name: 'Tom Becker', email: 'tom@acme.example', role: 'Member', status: 'invited', lastActive: '—' },
]
