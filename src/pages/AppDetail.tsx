import { MoreHorizontal, TriangleAlert } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { InviteMembersDialog } from '@/components/InviteMembersDialog'
import { PageHeader } from '@/components/PageHeader'
import { PermissionBadge } from '@/components/PermissionBadge'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { AppApproval, HabitatApp } from '@/data/types'
import { connectorStatus } from '@/lib/access'
import { toolTitle, toolsOf } from '@/lib/scope'
import { useStore } from '@/store/store'

type Source = { id: string; name: string }
type Part = 'access' | 'tools'

const viewButton = 'h-auto w-[52px] rounded-lg bg-[#1b1b1b]/25 py-1 text-black hover:bg-[#1b1b1b]/35'

export function AppDetail() {
  const { appId } = useParams()
  const { apps: [apps, setApps], members: [members], connectors: [connectors] } = useStore()
  const [viewing, setViewing] = useState<{ source: Source; part: Part } | null>(null)
  const [inviting, setInviting] = useState(false)
  const app = apps.find((a) => a.id === appId)
  if (!app) return <Navigate to="/connect?tab=apps" replace />

  const update = (patch: Partial<HabitatApp>) => setApps((all) => all.map((a) => (a.id === app.id ? { ...a, ...patch } : a)))
  const decide = (approval: AppApproval) => update({ approval })
  const setUsers = (fn: (ids: string[]) => string[]) => update({ userIds: fn(app.userIds) })
  const appMembers = members.filter((m) => app.userIds.includes(m.id))

  // One card per source, covering both declared and sensitive scopes.
  const sources: Source[] = [...new Map([...app.scopes, ...app.restricted].map((s) => [s.sourceId, s.sourceName])).entries()].map(([id, name]) => ({ id, name }))
  const itemsOf = (sourceId: string) => app.scopes.find((g) => g.sourceId === sourceId)?.items ?? []
  // Write tools only exist where the app asks to write.
  const toolsFor = (sourceId: string) => {
    const canWrite = itemsOf(sourceId).some((i) => i.permission === 'write')
    return toolsOf(sourceId).filter((t) => t.kind === 'read' || canWrite)
  }
  const sensitiveOf = (sourceId: string) => app.restricted.filter((r) => r.sourceId === sourceId)

  const synced = (s: Source): string => {
    if (app.approval !== 'approved') return 'Not approved'
    const connector = connectors.find((c) => c.id === s.id)
    if (connector && connectorStatus(connector) !== 'connected') return 'Not connected'
    return app.scopes.find((g) => g.sourceId === s.id)?.lastSync ?? 'Not synced yet'
  }

  const summary = (s: Source) => {
    const items = itemsOf(s.id)
    const sensitive = sensitiveOf(s.id)
    const permissions = new Set(items.map((i) => i.permission))
    const access = items.length === 0 ? '—' : `${items.length} type${items.length === 1 ? '' : 's'} · ${permissions.size === 1 ? [...permissions][0] : 'read & write'}`
    const n = toolsFor(s.id).length
    return { access, tools: `${n} tool${n === 1 ? '' : 's'}`, sensitive, synced: synced(s) }
  }

  return (
    <>
      <PageHeader
        back={{ to: '/connect?tab=apps', label: 'Back to Apps' }}
        title={app.name}
        badge={<StatusBadge status={app.approval} />}
        description={`${app.description} Built by ${app.developer}.`}
        action={
          app.approval === 'approved' ? (
            <Button variant="outline" onClick={() => decide('revoked')}>Revoke approval</Button>
          ) : (
            <div className="flex items-center gap-2">
              {app.approval === 'pending' && <Button variant="outline" onClick={() => decide('rejected')}>Reject</Button>}
              <Button onClick={() => decide('approved')}>Approve</Button>
            </div>
          )
        }
      />

      <div className="space-y-4">
        {sources.map((s) => {
          const { access, tools, sensitive, synced } = summary(s)
          const rows: [string, ReactNode, Part][] = [
            ['Access', access, 'access'],
            ...(sensitive.length > 0
              ? [['Sensitive', (
                  <span className="inline-flex items-center gap-1.5">
                    <TriangleAlert aria-hidden className="size-4 text-amber-600" />
                    {sensitive.map((r) => r.label).join(', ')}
                  </span>
                ), 'access'] as [string, ReactNode, Part]]
              : []),
            ['Tools', tools, 'tools'],
          ]
          return (
            <section key={s.id} className="overflow-hidden rounded-[10px] border bg-background pb-1 shadow-xs">
              <div className="mb-1 flex items-center gap-3 border-b px-4 py-3">
                <ConnectorIcon id={s.id} className="size-7 rounded-lg" />
                <h3 className="font-semibold">{s.name}</h3>
                <span className="ml-auto text-xs text-muted-foreground">
                  {synced.startsWith('20') ? `Synced ${synced}` : synced}
                </span>
              </div>
              {rows.map(([label, value, part]) => (
                <div key={label} className="flex items-center justify-between px-4 py-2.5">
                  <span className="w-20 font-medium">{label}</span>
                  <span className="flex-1 text-center font-medium">{value}</span>
                  <Button variant="ghost" className={viewButton} aria-label={`View ${s.name} ${label.toLowerCase()}`} onClick={() => setViewing({ source: s, part })}>
                    View
                  </Button>
                </div>
              ))}
            </section>
          )
        })}
      </div>
      <p className="mt-2 text-muted-foreground">Declared in the app's code, version {app.client.version}. Only the developer can change it.</p>

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-[15px] font-semibold">Members</h3>
          <Button onClick={() => setInviting(true)}>Add member</Button>
        </div>
        <div className="overflow-hidden rounded-[10px] border bg-background shadow-xs">
          <div className="border-b px-4 py-2 text-muted-foreground">Name</div>
          {appMembers.length === 0 && <p className="px-4 py-3 text-muted-foreground">No members yet.</p>}
          {appMembers.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-3 border-b px-4 py-2 last:border-b-0">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate font-medium">{m.name}</span>
                {m.status === 'invited' && <span className="text-xs text-muted-foreground">Invited</span>}
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" aria-label={`More actions for ${m.name}`}><MoreHorizontal /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem variant="destructive" onSelect={() => setUsers((ids) => ids.filter((id) => id !== m.id))}>Remove member</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
      </section>

      <Dialog open={viewing !== null} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent>
          {viewing && (
            <>
              <DialogHeader>
                <DialogTitle>{viewing.source.name} {viewing.part}</DialogTitle>
                <DialogDescription>What {app.name} asks for. Only the developer can change it.</DialogDescription>
              </DialogHeader>
              <div className="overflow-hidden rounded-[10px] border">
                <div className="flex items-center justify-between border-b px-4 py-2 text-muted-foreground">
                  <span>{viewing.part === 'tools' ? 'Tool' : 'Type'}</span>
                  <span>Action</span>
                </div>
                {(viewing.part === 'tools'
                  ? toolsFor(viewing.source.id).map((t) => ({ label: toolTitle(t.name), permission: t.kind }))
                  : itemsOf(viewing.source.id)
                ).map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3 border-b px-4 py-2 last:border-b-0">
                    <span className="min-w-0 font-medium">{item.label}</span>
                    <PermissionBadge permission={item.permission} />
                  </div>
                ))}
              </div>
              {viewing.part === 'access' && sensitiveOf(viewing.source.id).map((r) => (
                <div key={r.id} className="flex items-start gap-2 rounded-lg border border-amber-500 p-3">
                  <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  <span>
                    <span className="font-medium">{r.label}</span>
                    <span className="block text-muted-foreground">{r.note}</span>
                  </span>
                </div>
              ))}
              {synced(viewing.source) === 'Not connected' && (
                <Link to="/connect" className="underline underline-offset-4">Finish connecting {viewing.source.name}</Link>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
      <InviteMembersDialog
        open={inviting}
        onOpenChange={setInviting}
        agentName={app.name}
        userIds={app.userIds}
        onAdd={(ids) => setUsers((all) => [...all, ...ids.filter((id) => !all.includes(id))])}
      />
    </>
  )
}
