import { Link } from 'react-router-dom'
import { DataTable, type Column } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import type { AgentScope } from '@/data/types'
import { useStore } from '@/store/store'

export function AgentScopes() {
  const { agentScopes: [agents], members: [members] } = useStore()

  const columns: Column<AgentScope>[] = [
    {
      header: 'Name',
      className: 'whitespace-normal min-w-40',
      cell: (a) => <Link to={`/access/agents/${a.id}`} className="font-medium underline-offset-4 hover:underline">{a.name}</Link>,
    },
    { header: 'Can access', className: 'whitespace-normal', cell: (a) => [...new Set(a.grants.map((g) => g.sourceName))].join(', ') || '—' },
    { header: 'Users', className: 'whitespace-normal', cell: (a) => members.filter((m) => a.userIds.includes(m.id)).length },
    { header: 'Auth status', cell: (a) => <StatusBadge status={a.status} /> },
  ]

  return <DataTable columns={columns} rows={agents} />
}
