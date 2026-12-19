import { useState } from 'react'
import { AgentAccessDialog, type AccessTarget } from '@/components/AgentAccessDialog'
import { DataTable, type Column } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import type { AgentIdentity } from '@/data/types'
import { useStore } from '@/store/store'
import { AgentIdentitySheet } from './AgentIdentitySheet'
import type { SheetState } from './sheetState'

export function AgentIdentities() {
  const { agentIdentities: [agents], members: [members] } = useStore()
  const [sheet, setSheet] = useState<SheetState | null>(null)
  const [target, setTarget] = useState<AccessTarget | null>(null)

  const columns: Column<AgentIdentity>[] = [
    {
      header: 'Name',
      className: 'whitespace-normal min-w-40',
      cell: (a) => (
        <>
          <button type="button" className="text-left font-medium hover:underline" onClick={() => setSheet({ mode: 'view', id: a.id })}>
            {a.name}
          </button>
          <p className="text-muted-foreground">{a.description}</p>
        </>
      ),
    },
    { header: 'Can access', className: 'whitespace-normal', cell: (a) => [...new Set(a.grants.map((g) => g.sourceName))].join(', ') || '—' },
    { header: 'Users', className: 'whitespace-normal', cell: (a) => members.filter((m) => a.userIds.includes(m.id)).map((m) => m.name).join(', ') || '—' },
    { header: 'Application', className: 'whitespace-normal', cell: (a) => a.application },
    { header: 'Auth status', cell: (a) => <StatusBadge status={a.status} /> },
  ]

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-lg text-muted-foreground">
          Each agent has its own identity and can reach only the data you give it.
        </p>
        <Button onClick={() => setTarget({})}>Create agent identity</Button>
      </div>
      <DataTable columns={columns} rows={agents} />
      <AgentIdentitySheet state={sheet} onChange={setSheet} onEditAccess={(agent) => { setSheet(null); setTarget({ agent }) }} />
      <AgentAccessDialog target={target} onClose={() => setTarget(null)} />
    </>
  )
}
