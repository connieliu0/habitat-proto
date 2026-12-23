import { MoreHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { AgentAccessDialog, type AccessTarget } from '@/components/AgentAccessDialog'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { InviteMembersDialog } from '@/components/InviteMembersDialog'
import { PageHeader } from '@/components/PageHeader'
import { SourceEditDialog, type SourceEdit } from '@/components/SourceEditDialog'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { policyLabels, toolsOf } from '@/lib/scope'
import { useStore } from '@/store/store'

export function AgentScopeDetail() {
  const { agentId } = useParams()
  const { agentScopes: [agents, setAgents], members: [members] } = useStore()
  const [target, setTarget] = useState<AccessTarget | null>(null)
  const [edit, setEdit] = useState<SourceEdit | null>(null)
  const [inviting, setInviting] = useState(false)
  const agent = agents.find((a) => a.id === agentId)
  if (!agent) return <Navigate to="/access" replace />

  const setUsers = (fn: (ids: string[]) => string[]) =>
    setAgents((all) => all.map((a) => (a.id === agent.id ? { ...a, userIds: fn(a.userIds) } : a)))
  const agentMembers = members.filter((m) => agent.userIds.includes(m.id))

  const sources = [...new Map(agent.grants.map((g) => [g.sourceId, g.sourceName])).entries()].map(([id, name]) => ({ id, name }))
  const policies = agent.tools ?? {}
  const policyOf = (sourceId: string, tool: string) => policies[`${sourceId}:${tool}`] ?? 'block'

  const part = (sourceId: string) => {
    const mine = agent.grants.filter((g) => g.sourceId === sourceId)
    const custom = mine.some((g) => g.item)
    const n = mine.length
    const access = `${n} ${custom ? 'pick' : 'type'}${n === 1 ? '' : 's'}`
    const values = new Set(toolsOf(sourceId).map((t) => policyOf(sourceId, t.name)))
    const tools = !agent.tools ? 'Not set' : values.size === 1 ? policyLabels[[...values][0]] : 'Custom'
    return { access, tools }
  }

  return (
    <>
      <PageHeader
        back={{ to: '/access', label: 'Back to Access & scopes' }}
        title={agent.name}
        badge={<StatusBadge status={agent.status} />}
        description={agent.description}
        action={<Button onClick={() => setTarget({ agent })}>Add connector</Button>}
      />

      {sources.length > 0 ? (
        <div className="space-y-4">
          {sources.map((s) => {
            const summary = part(s.id)
            return (
              <section key={s.id} className="overflow-hidden rounded-[10px] border bg-background pb-1 shadow-xs">
                <div className="mb-1 flex items-center gap-3 border-b px-4 py-3">
                  <ConnectorIcon id={s.id} className="size-7 rounded-lg" />
                  <h3 className="font-semibold">{s.name}</h3>
                </div>
                {([['Access', summary.access, 'access'], ['Tools', summary.tools, 'tools']] as const).map(([label, value, kind]) => (
                  <div key={kind} className="flex items-center justify-between px-4 py-2.5">
                    <span className="w-20 font-medium">{label}</span>
                    <span className="flex-1 text-center font-medium">{value}</span>
                    <Button variant="ghost" className="h-auto w-[52px] rounded-lg bg-[#1b1b1b]/25 py-1 text-black hover:bg-[#1b1b1b]/35" aria-label={`Edit ${s.name} ${label.toLowerCase()}`} onClick={() => setEdit({ agent, source: s, part: kind })}>
                      Edit
                    </Button>
                  </div>
                ))}
              </section>
            )
          })}
        </div>
      ) : (
        <p className="rounded-lg border p-4 text-muted-foreground">No access granted.</p>
      )}

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-[15px] font-semibold">Members</h3>
          <Button onClick={() => setInviting(true)}>Add member</Button>
        </div>
        <div className="overflow-hidden rounded-[10px] border bg-background shadow-xs">
          <div className="border-b px-4 py-2 text-muted-foreground">Name</div>
          {agentMembers.length === 0 && <p className="px-4 py-3 text-muted-foreground">No members yet.</p>}
          {agentMembers.map((m) => (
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

      <AgentAccessDialog target={target} onClose={() => setTarget(null)} />
      <SourceEditDialog edit={edit} onClose={() => setEdit(null)} />
      <InviteMembersDialog
        open={inviting}
        onOpenChange={setInviting}
        agentName={agent.name}
        userIds={agent.userIds}
        onAdd={(ids) => setUsers((all) => [...all, ...ids.filter((id) => !all.includes(id))])}
      />
    </>
  )
}
