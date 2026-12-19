import { ChartNoAxesColumn, ContactRound, ScrollText } from 'lucide-react'
import type { HabitatApp } from './types'

/**
 * Apps built on Habitat and the access each one requests.
 * Add an entry to get a consent screen at /authorize?app=<id>.
 * Leave `restricted` empty to hide the sensitive access section.
 */
export const apps: HabitatApp[] = [
  {
    id: 'customer-360',
    name: 'Customer 360',
    description: 'One view of every customer account, from pipeline to support.',
    developer: 'Sales Ops',
    icon: ContactRound,
    scopes: [
      {
        sourceId: 'salesforce',
        sourceName: 'Salesforce',
        items: [
          { label: 'Accounts', permission: 'read' },
          { label: 'Contacts', permission: 'read' },
          { label: 'Opportunities', permission: 'read' },
        ],
        lastSync: '2026-12-19 14:00',
      },
      { sourceId: 'gong', sourceName: 'Gong', items: [{ label: 'Call recordings and transcripts', permission: 'read' }], lastSync: '2026-12-19 12:00' },
      { sourceId: 'slack', sourceName: 'Slack', items: [{ label: 'Messages in #cust-* channels', permission: 'read' }] },
      { sourceId: 'habitat', sourceName: 'Habitat', items: [{ label: 'Write account summaries', permission: 'write' }], lastSync: '2026-12-19 14:05' },
    ],
    restricted: [
      {
        id: 'workday-compensation',
        sourceId: 'workday',
        sourceName: 'Workday',
        label: 'Compensation data',
        note: 'This is restricted, so each member opts in separately.',
      },
    ],
    client: { id: 'hab_app_c360_7d1e', homepage: 'c360.acme.example', redirectUris: ['https://c360.acme.example/oauth/callback'], version: '2.4.0' },
    approval: 'approved',
    authorizations: [
      { memberId: 'm1', restrictedIds: ['workday-compensation'] },
      { memberId: 'm2', restrictedIds: [] },
    ],
  },
  {
    id: 'payroll-insights',
    name: 'Payroll insights',
    description: 'Compares pay across teams.',
    developer: 'Northbeam Analytics',
    icon: ChartNoAxesColumn,
    scopes: [{ sourceId: 'workday', sourceName: 'Workday', items: [{ label: 'Names, job titles and teams', permission: 'read' }] }],
    restricted: [
      {
        id: 'workday-compensation',
        sourceId: 'workday',
        sourceName: 'Workday',
        label: 'Compensation data',
        note: 'This is restricted, so each member opts in separately.',
      },
    ],
    client: { id: 'hab_app_payr_29bc', homepage: 'northbeam.example', redirectUris: ['https://app.northbeam.example/habitat/callback'], version: '1.0.2' },
    approval: 'pending',
    authorizations: [],
  },
  {
    id: 'ticket-summarizer',
    name: 'Ticket summarizer',
    description: 'Adds a short summary to long support tickets.',
    developer: 'Support Engineering',
    icon: ScrollText,
    scopes: [
      { sourceId: 'linear', sourceName: 'Linear', items: [{ label: 'Issues and comments', permission: 'read' }] },
      { sourceId: 'habitat', sourceName: 'Habitat', items: [{ label: 'Write ticket summaries', permission: 'write' }] },
    ],
    restricted: [],
    client: { id: 'hab_app_tsum_50fa', homepage: 'summaries.acme.example', redirectUris: ['https://summaries.acme.example/callback'], version: '0.9.0' },
    approval: 'pending',
    authorizations: [],
  },
]
