import { ArrowLeft, TriangleAlert } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { PermissionBadge } from '@/components/PermissionBadge'
import { SectionLabel } from '@/components/SectionLabel'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import type { AppApproval, HabitatApp, Member, ScopeGroup } from '@/data/types'
import { connectorStatus } from '@/lib/access'
import { useStore } from '@/store/store'

type ScopeRow = ScopeGroup & { id: string }

const columns: Column<ScopeRow>[] = [
  {
    header: 'Source',
    cell: (row) => (
      <span className="flex items-center gap-3 font-medium">
        <ConnectorIcon id={row.sourceId} />
        {row.sourceName}
      </span>
    ),
  },
  {
    header: 'Access',
    className: 'whitespace-normal',
    cell: (row) => (
      <ul className="space-y-1.5">
        {row.items.map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <PermissionBadge permission={item.permission} />
            {item.label}
          </li>
        ))}
      </ul>
    ),
  },
]

export function AppDetail() {
  const { appId } = useParams()
  const { apps: [apps, setApps], members: [members], connectors: [connectors] } = useStore()
  const app = apps.find((a) => a.id === appId)
  if (!app) return <Navigate to="/connect?tab=apps" replace />

  const update = (patch: Partial<HabitatApp>) => setApps((all) => all.map((a) => (a.id === app.id ? { ...a, ...patch } : a)))
  // Withdrawing admin approval also clears what members agreed to.
  const decide = (approval: AppApproval) => update(approval === 'approved' ? { approval } : { approval, authorizations: [] })
  const scopeRows = app.scopes.map((group) => ({ ...group, id: group.sourceId }))

  const syncColumns: Column<ScopeRow>[] = [
    { header: 'Source', cell: (row) => <span className="font-medium">{row.sourceName}</span> },
    { header: 'Data', className: 'whitespace-normal', cell: (row) => row.items.map((item) => item.label).join(', ') },
    {
      header: 'Last synced',
      className: 'whitespace-normal',
      cell: (row) => {
        const connector = connectors.find((c) => c.id === row.sourceId)
        if (connector && connectorStatus(connector) !== 'connected') {
          return <Link to="/connect" className="underline underline-offset-4">Finish connecting {row.sourceName}</Link>
        }
        return row.lastSync ? <span className="font-mono text-xs">{row.lastSync}</span> : 'Not synced yet'
      },
    },
  ]

  const authorizationOf = (m: Member) => app.authorizations.find((x) => x.memberId === m.id)
  const memberColumns: Column<Member>[] = [
    {
      header: 'Name',
      cell: (m) => (
        <>
          <p className="font-medium">{m.name}</p>
          <p className="text-muted-foreground">@{m.handle}</p>
        </>
      ),
    },
    { header: 'Status', cell: (m) => <StatusBadge status={authorizationOf(m) ? 'authorized' : 'not_authorized_yet'} /> },
    ...(app.restricted.length > 0
      ? [{
          header: 'Sensitive access',
          className: 'whitespace-normal',
          cell: (m: Member) => app.restricted.filter((r) => authorizationOf(m)?.restrictedIds.includes(r.id)).map((r) => r.label).join(', ') || '—',
        }]
      : []),
    {
      header: <span className="sr-only">Actions</span>,
      className: 'text-right',
      cell: (m) =>
        authorizationOf(m) && (
          <Button variant="ghost" size="sm" aria-label={`Revoke access for ${m.name}`} onClick={() => update({ authorizations: app.authorizations.filter((x) => x.memberId !== m.id) })}>
            Revoke
          </Button>
        ),
    },
  ]

  return (
    <>
      <Link to="/connect?tab=apps" className="mb-4 inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" />
        Apps
      </Link>
      <PageHeader
        title={app.name}
        description={`${app.description} Built by ${app.developer}.`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={app.approval} />
            <Button asChild variant="ghost">
              <Link to={`/authorize?app=${app.id}`}>Preview consent screen</Link>
            </Button>
            {app.approval === 'approved' ? (
              <Button variant="outline" onClick={() => decide('revoked')}>Revoke approval</Button>
            ) : (
              <>
                {app.approval === 'pending' && <Button variant="outline" onClick={() => decide('rejected')}>Reject</Button>}
                <Button onClick={() => decide('approved')}>Approve</Button>
              </>
            )}
          </div>
        }
      />
      <SectionLabel>Requested access</SectionLabel>
      <DataTable columns={columns} rows={scopeRows} />
      <p className="mt-2 text-muted-foreground">Declared in the app's code, version {app.client.version}. Only the developer can change it.</p>
      {app.restricted.length > 0 && (
        <section className="mt-8">
          <SectionLabel>Sensitive access, approved separately by each member</SectionLabel>
          <div className="space-y-2">
            {app.restricted.map((scope) => (
              <div key={scope.id} className="flex gap-3 rounded-lg border border-amber-500 p-3">
                <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-medium">{scope.sourceName}: {scope.label}</p>
                  <p className="mt-0.5 text-muted-foreground">{scope.note}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <SectionLabel>Data it syncs</SectionLabel>
        {app.approval === 'approved' ? (
          <DataTable columns={syncColumns} rows={scopeRows} />
        ) : (
          <p className="rounded-lg border p-4 text-muted-foreground">Nothing syncs until an admin approves this app.</p>
        )}
      </section>

      <section className="mt-8">
        <SectionLabel>Members</SectionLabel>
        <DataTable columns={memberColumns} rows={members.filter((m) => m.status === 'active')} />
      </section>

      <section className="mt-8">
        <SectionLabel>Client metadata</SectionLabel>
        <dl className="divide-y rounded-lg border">
          {[
            ['Client ID', app.client.id],
            ['Homepage', app.client.homepage],
            ['Redirect URIs', app.client.redirectUris.join(', ')],
            ['Version', app.client.version],
          ].map(([term, detail]) => (
            <div key={term} className="flex flex-wrap justify-between gap-x-4 px-3 py-2.5">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="font-mono text-xs break-all">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}
