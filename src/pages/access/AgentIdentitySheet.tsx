import { useState, type FormEvent } from 'react'
import { CheckList } from '@/components/CheckList'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import type { AgentIdentity, AuthStatus } from '@/data/types'
import { useStore } from '@/store/store'
import type { SheetState } from './sheetState'

function AgentForm({ initial, onSave, onCancel }: {
  initial: AgentIdentity
  onSave: (agent: AgentIdentity) => void
  onCancel: () => void
}) {
  const { members: [members] } = useStore()
  const [draft, setDraft] = useState(initial)
  const set = <K extends keyof AgentIdentity>(key: K, value: AgentIdentity[K]) => setDraft((d) => ({ ...d, [key]: value }))

  function submit(event: FormEvent) {
    event.preventDefault()
    onSave({ ...draft, name: draft.name.trim() })
  }

  return (
    <form onSubmit={submit} className="space-y-5 px-4 pb-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" required pattern=".*\S.*" value={draft.name} onChange={(e) => set('name', e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={draft.description} onChange={(e) => set('description', e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="application">Application</Label>
        <Input id="application" required placeholder="Claude Desktop" value={draft.application} onChange={(e) => set('application', e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="status">Auth status</Label>
        <Select value={draft.status} onValueChange={(v) => set('status', v as AuthStatus)}>
          <SelectTrigger id="status" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="authorized">Authorized</SelectItem>
            <SelectItem value="unauthorized">Unauthorized</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <CheckList
        legend="Users"
        options={members.filter((m) => m.status === 'active').map((m) => ({ value: m.id, label: m.name }))}
        value={draft.userIds}
        onChange={(v) => set('userIds', v)}
      />
      <SheetFooter className="flex-row justify-end p-0">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save changes</Button>
      </SheetFooter>
    </form>
  )
}

export function AgentIdentitySheet({ state, onChange, onEditAccess }: {
  state: SheetState | null
  onChange: (next: SheetState | null) => void
  onEditAccess: (agent: AgentIdentity) => void
}) {
  const { agentIdentities: [agents, setAgents], members: [members] } = useStore()
  const agent = agents.find((a) => a.id === state?.id)

  function save(next: AgentIdentity) {
    setAgents((all) => all.map((a) => (a.id === next.id ? next : a)))
    onChange({ mode: 'view', id: next.id })
  }

  return (
    <Sheet open={state !== null} onOpenChange={(open) => !open && onChange(null)}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{state?.mode === 'edit' ? 'Edit agent identity' : agent?.name}</SheetTitle>
          <SheetDescription>
            {state?.mode === 'edit' ? 'Change the details of this agent and who can use it.' : agent?.description}
          </SheetDescription>
        </SheetHeader>

        {state?.mode === 'view' && agent ? (
          <div className="space-y-5 px-4 pb-4">
            <dl className="divide-y border-y text-sm">
              {[
                ['Auth status', <StatusBadge status={agent.status} />],
                ['Application', agent.application],
                ['Users', members.filter((m) => agent.userIds.includes(m.id)).map((m) => m.name).join(', ') || 'None'],
                ['Created', <span className="font-mono text-xs">{agent.created}</span>],
              ].map(([term, detail], i) => (
                <div key={i} className="flex justify-between gap-4 py-3">
                  <dt className="shrink-0 text-muted-foreground">{term}</dt>
                  <dd className="text-right">{detail}</dd>
                </div>
              ))}
            </dl>
            <section>
              <h3 className="mb-2 text-sm font-medium">Access</h3>
              <ul className="divide-y border-y text-sm">
                {agent.grants.map((g) => (
                  <li key={`${g.sourceId}/${g.location}/${g.type}`} className="flex justify-between gap-4 py-2">
                    <span>
                      {g.type}
                      <span className="block text-xs text-muted-foreground">{g.sourceName} · {g.location}</span>
                    </span>
                    <span className="text-muted-foreground">{g.permission === 'write' ? 'Read & write' : 'Read'}</span>
                  </li>
                ))}
              </ul>
            </section>
            <div className="flex gap-2">
              <Button onClick={() => onEditAccess(agent)}>Edit access</Button>
              <Button variant="outline" onClick={() => onChange({ mode: 'edit', id: agent.id })}>Edit details</Button>
            </div>
          </div>
        ) : (
          agent && (
            <AgentForm key={agent.id} initial={agent} onSave={save} onCancel={() => onChange({ mode: 'view', id: agent.id })} />
          )
        )}
      </SheetContent>
    </Sheet>
  )
}
