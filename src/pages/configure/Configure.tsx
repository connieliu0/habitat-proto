import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { SectionLabel } from '@/components/SectionLabel'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { apiKeys, docsLinks } from '@/data/mock'
import type { AccessConfig, ApiKey } from '@/data/types'
import { useStore } from '@/store/store'
import { AccessConfigSheet, StatusBadge, type SheetState } from './AccessConfigSheet'

const keyColumns: Column<ApiKey>[] = [
  { header: 'Name', cell: (k) => <span className="font-medium">{k.name}</span> },
  { header: 'Key', cell: (k) => <span className="font-mono text-xs">{k.prefix}••••••••</span> },
  { header: 'Created', cell: (k) => <span className="font-mono text-xs">{k.created}</span> },
  { header: 'Last used', cell: (k) => <span className="font-mono text-xs">{k.lastUsed}</span> },
]

export function Configure() {
  const { accessConfigs: [configs] } = useStore()
  const [sheet, setSheet] = useState<SheetState | null>(null)
  const [doc, setDoc] = useState<(typeof docsLinks)[number] | null>(null)

  const columns: Column<AccessConfig>[] = [
    {
      header: 'Name',
      className: 'whitespace-normal min-w-40',
      cell: (c) => (
        <>
          <button type="button" className="text-left font-medium hover:underline" onClick={() => setSheet({ mode: 'view', id: c.id })}>
            {c.name}
          </button>
          <p className="text-muted-foreground">{c.description}</p>
        </>
      ),
    },
    { header: 'Services', className: 'whitespace-normal', cell: (c) => c.services.join(', ') || '—' },
    { header: 'Users', className: 'whitespace-normal', cell: (c) => c.users.join(', ') || '—' },
    { header: 'Application', cell: (c) => c.application },
    { header: 'Auth status', cell: (c) => <StatusBadge status={c.status} /> },
    {
      header: <span className="sr-only">Actions</span>,
      // Below laptop width the name opens the sheet, which has its own Edit button.
      className: 'hidden text-right lg:table-cell',
      cell: (c) => (
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => setSheet({ mode: 'view', id: c.id })}>View</Button>
          <Button variant="ghost" size="sm" onClick={() => setSheet({ mode: 'edit', id: c.id })}>Edit</Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Configure"
        description="Control which applications and people can reach your data."
        action={<Button onClick={() => setSheet({ mode: 'create' })}>Create access config</Button>}
      />

      <section className="mb-10">
        <SectionLabel>Access config</SectionLabel>
        <DataTable columns={columns} rows={configs} />
      </section>

      <section>
        <SectionLabel>Developer API</SectionLabel>
        <DataTable columns={keyColumns} rows={apiKeys} />
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {docsLinks.map((link) => (
            <button key={link.title} type="button" onClick={() => setDoc(link)} className="rounded-lg border p-4 text-left hover:bg-sidebar">
              <span className="flex items-center justify-between font-medium">
                {link.title}
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </span>
              <span className="text-muted-foreground">{link.description}</span>
            </button>
          ))}
        </div>
      </section>

      <AccessConfigSheet state={sheet} onChange={setSheet} />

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
