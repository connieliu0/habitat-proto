import { Link } from 'react-router-dom'
import { AppIcon } from '@/components/AppIcon'
import { DataTable, type Column } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import type { HabitatApp } from '@/data/types'
import { useStore } from '@/store/store'

export function AppsTable({ apps, empty }: { apps: HabitatApp[]; empty?: string }) {
  const { members: [members] } = useStore()
  const active = members.filter((m) => m.status === 'active')

  const columns: Column<HabitatApp>[] = [
    {
      header: 'App',
      className: 'whitespace-normal',
      cell: (a) => (
        <div className="flex items-center gap-3">
          <AppIcon icon={a.icon} />
          <div>
            <Link to={`/connect/apps/${a.id}`} className="font-medium underline-offset-4 hover:underline">{a.name}</Link>
            <p className="text-muted-foreground">Built by {a.developer}</p>
          </div>
        </div>
      ),
    },
    { header: 'Requested data from', className: 'whitespace-normal', cell: (a) => [...new Set([...a.scopes, ...a.restricted].map((s) => s.sourceName))].join(', ') },
    { header: 'Admin approval', cell: (a) => <StatusBadge status={a.approval} /> },
    {
      header: 'Members',
      cell: (a) => `${active.filter((m) => a.authorizations.some((x) => x.memberId === m.id)).length} of ${active.length}`,
    },
  ]
  return <DataTable columns={columns} rows={apps} empty={empty} />
}
