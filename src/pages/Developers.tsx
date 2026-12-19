import { ArrowUpRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AppsTable } from '@/components/AppsTable'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { SectionLabel } from '@/components/SectionLabel'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { apiKeys, docsLinks } from '@/data/mock'
import type { ApiKey } from '@/data/types'
import { useStore } from '@/store/store'

const keyColumns: Column<ApiKey>[] = [
  { header: 'Name', cell: (k) => <span className="font-medium">{k.name}</span> },
  { header: 'Key', cell: (k) => <span className="font-mono text-xs">{k.prefix}••••••••</span> },
  { header: 'Created', cell: (k) => <span className="font-mono text-xs">{k.created}</span> },
  { header: 'Last used', cell: (k) => <span className="font-mono text-xs">{k.lastUsed}</span> },
]

const snippet = `import { defineApp } from '@habitat/sdk'

export default defineApp({
  name: 'Customer 360',
  redirectUris: ['https://c360.acme.example/oauth/callback'],
  scopes: [
    { source: 'salesforce', data: 'accounts', permission: 'read' },
    { source: 'habitat', data: 'summaries', permission: 'write' },
  ],
  // Members opt into these separately.
  restricted: [
    { source: 'workday', data: 'compensation', permission: 'read' },
  ],
})`

const linkClass = 'underline underline-offset-4 hover:text-muted-foreground'

const steps: { title: string; body: ReactNode }[] = [
  { title: 'Register a client', body: 'Give your app a name and a redirect URI. You get a client ID to use when members sign in.' },
  {
    title: 'Declare scopes in code',
    body: (
      <>
        List the data your app needs. Admins and members see exactly what you declare.
        <pre className="mt-3 overflow-x-auto rounded-md border bg-sidebar p-3 font-mono text-xs leading-relaxed text-foreground">{snippet}</pre>
      </>
    ),
  },
  {
    title: 'Request admin approval',
    body: <>Deploying sends the scopes to an admin, who approves or rejects them under <Link to="/connect?tab=apps" className={linkClass}>Connect</Link>.</>,
  },
  {
    title: 'Send members to the consent screen',
    body: <>Each member approves the request before your app can use their data. <Link to="/authorize?app=customer-360" className={linkClass}>See the Customer 360 prompt</Link>.</>,
  },
]

export function Developers() {
  const { apps: [apps] } = useStore()
  const [doc, setDoc] = useState<(typeof docsLinks)[number] | null>(null)

  return (
    <>
      <PageHeader title="Developer API" description="Build apps on your organization's data." />

      <div className="space-y-10">
        <section>
          <SectionLabel>Connected apps</SectionLabel>
          <AppsTable apps={apps.filter((a) => a.approval === 'approved')} empty="No approved apps yet." />
        </section>

        <section>
          <SectionLabel>How to build</SectionLabel>
          <ol className="divide-y rounded-lg border">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4 p-4">
                <span className="font-mono text-xs leading-5 text-muted-foreground">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium">{step.title}</h3>
                  <div className="text-muted-foreground">{step.body}</div>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {docsLinks.map((link) => (
              <button key={link.title} type="button" onClick={() => setDoc(link)} className="rounded-lg border p-4 text-left hover:bg-sidebar">
                <span className="flex items-center justify-between font-medium">
                  {link.title}
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
                </span>
                <span className="text-muted-foreground">{link.description}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <SectionLabel>API keys</SectionLabel>
          <DataTable columns={keyColumns} rows={apiKeys} />
        </section>
      </div>

      <Dialog open={doc !== null} onOpenChange={(open) => !open && setDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{doc?.title}</DialogTitle>
            <DialogDescription>{doc?.description}. This page is a placeholder in the prototype.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  )
}
