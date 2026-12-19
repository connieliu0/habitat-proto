import { ChevronRight, Lock, Pencil, Plus, Search, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { catalog, fallbackLocations } from '@/data/catalog'
import type { AgentIdentity, Permission, SourceGrant } from '@/data/types'
import { connectorStatus } from '@/lib/access'
import { cn } from '@/lib/utils'
import { useStore } from '@/store/store'

const expiryOptions = ['Never', '30 days', '90 days', '1 year']

const grantKey = (sourceId: string, location: string, type: string) => `${sourceId}/${location}/${type}`
const columnTitle = 'mb-2 px-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase'
const rowClass = 'flex items-center gap-2.5 rounded-md px-2 hover:bg-muted/60'

type Source = { id: string; name: string }

/** `agent` edits an existing identity; `sourceId` picks the source to start on. */
export type AccessTarget = { sourceId?: string; agent?: AgentIdentity }

function AgentAccessForm({ sourceId: initialSource, agent, onClose }: AccessTarget & { onClose: () => void }) {
  const { connectors: [connectors], members: [members], agentIdentities: [, setAgents] } = useStore()
  const owners = members.filter((m) => m.status === 'active')
  const connected = connectors.filter((c) => connectorStatus(c) === 'connected')
  // The sources from the getting started list come first.
  const sources: Source[] = [
    ...connected.filter((c) => c.recommended),
    { id: 'habitat', name: 'Habitat' },
    ...connected.filter((c) => !c.recommended),
  ]
  const locationsOf = (sourceId: string) => catalog[sourceId] ?? fallbackLocations

  const initialSourceId = initialSource ?? agent?.grants[0]?.sourceId ?? sources[0].id
  const [name, setName] = useState(agent?.name ?? '')
  const [ownerId, setOwnerId] = useState(agent?.userIds[0] ?? owners[0]?.id ?? '')
  const [expires, setExpires] = useState(agent?.expires ?? expiryOptions[0])
  const [access, setAccess] = useState<Record<string, Permission>>(() =>
    Object.fromEntries((agent?.grants ?? []).map((g) => [grantKey(g.sourceId, g.location, g.type), g.permission])),
  )
  const [sourceId, setSourceId] = useState(initialSourceId)
  const [locationName, setLocationName] = useState(locationsOf(initialSourceId)[0].name)
  const [query, setQuery] = useState('')

  const source = sources.find((s) => s.id === sourceId) ?? sources[0]
  const locations = locationsOf(source.id)
  const location = locations.find((l) => l.name === locationName) ?? locations[0]

  const grants: SourceGrant[] = sources.flatMap((s) =>
    locationsOf(s.id).flatMap((l) =>
      l.types.flatMap((t) => {
        const permission = access[grantKey(s.id, l.name, t.name)]
        return permission ? [{ sourceId: s.id, sourceName: s.name, location: l.name, type: t.name, permission }] : []
      }),
    ),
  )
  const grantedSources = sources.filter((s) => grants.some((g) => g.sourceId === s.id))
  const canWrite = grants.some((g) => g.permission === 'write')

  const keysOf = (id: string, only?: string) =>
    locationsOf(id)
      .filter((l) => !only || l.name === only)
      .flatMap((l) => l.types.map((t) => grantKey(id, l.name, t.name)))

  function update(keys: string[], permission?: Permission) {
    setAccess((all) => {
      const next = { ...all }
      for (const key of keys) {
        if (permission) next[key] = permission
        else delete next[key]
      }
      return next
    })
  }

  /** Checkbox state for a whole source or location. */
  function groupState(keys: string[]) {
    const count = keys.filter((k) => access[k]).length
    return count === 0 ? false : count === keys.length ? true : ('indeterminate' as const)
  }

  /** Clears a group that has any access, otherwise gives it read. */
  const toggleGroup = (keys: string[]) => update(keys, keys.some((k) => access[k]) ? undefined : 'read')

  function open(id: string, next?: string) {
    setSourceId(id)
    setLocationName(next ?? locationsOf(id)[0].name)
    setQuery('')
  }

  const term = query.trim().toLowerCase()
  const results = term
    ? sources.flatMap((s) =>
        locationsOf(s.id).flatMap((l) =>
          l.types
            .filter((t) => `${s.name} ${l.name} ${t.name}`.toLowerCase().includes(term))
            .map((t) => ({ source: s, location: l.name, type: t.name })),
        ),
      )
    : []

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim() || grants.length === 0) return
    // Sources disconnected since the identity was made aren't listed, so keep their access as it was.
    const unlisted = agent?.grants.filter((g) => !sources.some((s) => s.id === g.sourceId)) ?? []
    const summary = `${grants.length} ${grants.length === 1 ? 'type' : 'types'} across ${grantedSources.map((s) => s.name).join(', ')}`
    const next: AgentIdentity = {
      id: agent?.id ?? crypto.randomUUID(),
      name: name.trim(),
      description: agent?.description ?? summary,
      application: agent?.application ?? 'Access key',
      grants: [...grants, ...unlisted],
      expires,
      // Leaving the owner alone keeps everyone else who uses the agent.
      userIds: agent && ownerId === agent.userIds[0] ? agent.userIds : [ownerId],
      status: agent?.status ?? 'authorized',
      created: agent?.created ?? new Date().toISOString().slice(0, 10),
    }
    setAgents((all) => (agent ? all.map((a) => (a.id === next.id ? next : a)) : [...all, next]))
    onClose()
  }

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b px-5 py-3.5">
        <DialogTitle className="text-base">{agent ? 'Edit access' : 'New agent identity'}</DialogTitle>
        <Badge variant="secondary">
          {canWrite ? <Pencil /> : <Lock />}
          {canWrite ? 'Read & write' : 'Read-only'}
        </Badge>
        <DialogDescription className="sr-only">Name the agent and choose what it can read or write.</DialogDescription>
      </header>

      <div className="min-h-0 overflow-y-auto bg-sidebar p-5">
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
          <div className="space-y-1.5">
            <Label htmlFor="agent-name">Name</Label>
            <Input id="agent-name" autoFocus required pattern=".*\S.*" placeholder="Sales agent" className="bg-background" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="agent-owner">Owner</Label>
            <Select value={ownerId} onValueChange={setOwnerId}>
              <SelectTrigger id="agent-owner" className="w-full bg-background"><SelectValue /></SelectTrigger>
              <SelectContent>
                {owners.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="agent-expires">Expires</Label>
            <Select value={expires} onValueChange={setExpires}>
              <SelectTrigger id="agent-expires" className="w-full bg-background"><SelectValue /></SelectTrigger>
              <SelectContent>
                {expiryOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <h3 className="mt-6 text-base font-semibold">What can this agent access?</h3>
        <p className="mb-3 text-muted-foreground">Pick a source, a location, then what the agent can read or write for each type.</p>

        <div className="grid items-start gap-4 lg:grid-cols-[1fr_230px]">
          <div className="min-w-0 overflow-hidden rounded-lg border bg-background">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-3 py-2">
              <p className="flex items-center gap-1.5 px-1">
                <span className="text-muted-foreground">{source.name}</span>
                <ChevronRight className="size-3.5 text-muted-foreground" />
                <span className="font-medium">{location.name}</span>
              </p>
              <div className="relative w-full sm:w-56">
                <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search all sources"
                  placeholder="Search all sources"
                  className="h-8 pl-8"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  // Enter here shouldn't submit the form.
                  onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                />
              </div>
            </div>

            {term ? (
              <ul className="h-80 overflow-y-auto p-2">
                {results.map((r) => (
                  <li key={grantKey(r.source.id, r.location, r.type)}>
                    <button type="button" className={cn(rowClass, 'h-10 w-full text-left')} onClick={() => open(r.source.id, r.location)}>
                      <ConnectorIcon id={r.source.id} className="size-6" />
                      <span className="font-medium">{r.type}</span>
                      <span className="truncate text-muted-foreground">{r.source.name} › {r.location}</span>
                    </button>
                  </li>
                ))}
                {results.length === 0 && <li className="p-2 text-muted-foreground">Nothing matches “{query.trim()}”.</li>}
              </ul>
            ) : (
              <div className="grid md:h-80 md:grid-cols-[1fr_1fr_1.3fr] md:divide-x">
                <div className="min-h-0 overflow-y-auto p-2">
                  <h4 className={columnTitle}>Sources</h4>
                  {sources.map((s) => (
                    <div key={s.id} className={cn(rowClass, s.id === source.id && 'bg-muted')}>
                      <Checkbox aria-label={`All of ${s.name}`} checked={groupState(keysOf(s.id))} onCheckedChange={() => toggleGroup(keysOf(s.id))} />
                      <button type="button" className="flex h-10 min-w-0 flex-1 items-center gap-2 text-left" onClick={() => open(s.id)}>
                        <ConnectorIcon id={s.id} className="size-6" />
                        <span className="min-w-0 flex-1 truncate">{s.name}</span>
                        <span className="text-xs text-muted-foreground">{grants.filter((g) => g.sourceId === s.id).length || ''}</span>
                        <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                      </button>
                    </div>
                  ))}
                  <Button asChild variant="ghost" size="sm" className="mt-1">
                    <Link to="/connect"><Plus />Connect source</Link>
                  </Button>
                </div>

                <div className="min-h-0 overflow-y-auto border-t p-2 md:border-t-0">
                  <h4 className={columnTitle}>{source.name}</h4>
                  {locations.map((l) => (
                    <div key={l.name} className={cn(rowClass, l.name === location.name && 'bg-muted')}>
                      <Checkbox aria-label={`All of ${l.name}`} checked={groupState(keysOf(source.id, l.name))} onCheckedChange={() => toggleGroup(keysOf(source.id, l.name))} />
                      <button type="button" className="flex h-10 min-w-0 flex-1 items-center gap-2 text-left" onClick={() => setLocationName(l.name)}>
                        <span className="min-w-0 flex-1 truncate">{l.name}</span>
                        <span className="text-xs text-muted-foreground">{grants.filter((g) => g.sourceId === source.id && g.location === l.name).length || ''}</span>
                        <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="min-h-0 overflow-y-auto border-t p-2 md:border-t-0">
                  <div className={cn(columnTitle, 'grid grid-cols-[1fr_44px_44px]')}>
                    <span>Types</span>
                    <span className="text-center">Read</span>
                    <span className="text-center">Write</span>
                  </div>
                  {location.types.map((t) => {
                    const key = grantKey(source.id, location.name, t.name)
                    return (
                      <div key={t.name} className={cn('grid h-10 grid-cols-[1fr_44px_44px] items-center rounded-md px-2', access[key] && 'bg-muted/60')}>
                        <span className="flex min-w-0 items-center justify-between gap-2 pr-2">
                          <span className="truncate">{t.name}</span>
                          <span className="text-xs text-muted-foreground tabular-nums">{t.count.toLocaleString('en-US')}</span>
                        </span>
                        <Checkbox className="justify-self-center" aria-label={`Read ${t.name}`} checked={Boolean(access[key])} onCheckedChange={(on) => update([key], on ? 'read' : undefined)} />
                        <Checkbox className="justify-self-center" aria-label={`Write ${t.name}`} checked={access[key] === 'write'} onCheckedChange={(on) => update([key], on ? 'write' : 'read')} />
                      </div>
                    )
                  })}
                  <p className="px-2 pt-3 text-xs text-muted-foreground">
                    Write lets the agent create and edit that type, and includes read. Applies to everything in {location.name}, now and later.
                  </p>
                </div>
              </div>
            )}
          </div>

          <aside aria-label="Access summary" className="rounded-lg border bg-background p-4 lg:max-h-[22.8rem] lg:overflow-y-auto">
            <h4 className="text-sm font-semibold">Access summary</h4>
            <p className="text-muted-foreground">
              {grants.length === 0
                ? 'Nothing selected yet.'
                : `${grants.length} ${grants.length === 1 ? 'type' : 'types'} across ${grantedSources.length} ${grantedSources.length === 1 ? 'source' : 'sources'}`}
            </p>
            {grantedSources.map((s) => (
              <section key={s.id} className="mt-4">
                <h5 className="border-b pb-1 font-medium">{s.name}</h5>
                <ul>
                  {grants.filter((g) => g.sourceId === s.id).map((g) => {
                    const key = grantKey(g.sourceId, g.location, g.type)
                    return (
                      <li key={key} className="flex items-center gap-2 py-1.5">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{g.type}</span>
                          <span className="block truncate text-xs text-muted-foreground">{g.location}</span>
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">{g.permission === 'write' ? 'Read & write' : 'Read'}</span>
                        <Button type="button" variant="ghost" size="icon" className="size-6" aria-label={`Remove ${g.type} in ${g.location}`} onClick={() => update([key])}>
                          <X />
                        </Button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </aside>
        </div>
      </div>

      <footer className="flex justify-end gap-2 border-t px-5 py-3">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={!name.trim() || grants.length === 0}>{agent ? 'Save changes' : 'Create agent identity'}</Button>
      </footer>
    </form>
  )
}

/** Open while `target` is set. */
export function AgentAccessDialog({ target, onClose }: { target: AccessTarget | null; onClose: () => void }) {
  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[92svh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[min(1080px,calc(100%-2rem))]">
        {target && <AgentAccessForm {...target} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}
