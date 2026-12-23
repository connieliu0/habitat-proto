import { ArrowLeft, Check, Plus } from 'lucide-react'
import { useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import { Link } from 'react-router-dom'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ItemTree, ScopeModeToggle, SelectAllItems, ToolPolicyControl } from '@/components/ScopeControls'
import type { AgentScope, Permission, SourceGrant, ToolPolicy } from '@/data/types'
import { connectorStatus } from '@/lib/access'
import {
  accessFromGrants, defaultTools, grantKey, initialModes, itemGrants, itemsFromGrants, sourceOf,
  policyLabels, toolKey, toolsOf, toolTitle, typeGrants,
  type ItemAccess, type ScopeMode,
} from '@/lib/scope'
import { cn } from '@/lib/utils'
import { useStore } from '@/store/store'
import type { AccessTarget } from './AgentAccessDialog'
const harnesses = ['Claude', 'ChatGPT', 'Codex', 'Cursor', 'Gemini', 'Goose', 'Copilot']
const steps = ['Define app', 'Set scope', 'Tools']
const columnTitle = 'px-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase'

/**
 * Version A of creating an agent scope, in steps.
 * 1. Define the app: name, owner, and which sources it can reach.
 * 2. Set the scope for each of those sources, either by type or custom.
 * 3. Choose the tools it can call in each source.
 */
export function AgentAccessWizard({ sourceId: initialSource, agent, onClose }: AccessTarget & { onClose: () => void }) {
  const { connectors: [connectors], members: [members], agentScopes: [, setAgents] } = useStore()
  const owners = members.filter((m) => m.status === 'active')
  const connected = connectors.filter((c) => connectorStatus(c) === 'connected')
  const sources = [
    ...connected.filter((c) => c.recommended),
    ...connected.filter((c) => !c.recommended),
  ].map(({ id, name }) => ({ id, name }))
  const typesOf = (sourceId: string) => sourceOf(sourceId).types.map((t) => t.name)
  const keysOf = (sourceId: string, type?: string) =>
    sourceOf(sourceId).types.filter((t) => !type || t.name === type).map((t) => grantKey(sourceId, t.name))

  const [step, setStep] = useState(0)
  const [name, setName] = useState(agent?.name ?? harnesses[0])
  const [ownerId, setOwnerId] = useState(agent?.userIds[0] ?? owners[0]?.id ?? '')
  const [chosen, setChosen] = useState<string[]>(() => {
    const ids = agent ? agent.grants.map((g) => g.sourceId) : initialSource ? [initialSource] : []
    return sources.filter((s) => ids.includes(s.id)).map((s) => s.id)
  })
  const [access, setAccess] = useState<Record<string, Permission>>(() =>
    agent ? accessFromGrants(agent.grants) : Object.fromEntries(chosen.flatMap((id) => keysOf(id).map((k) => [k, 'write' as const]))),
  )
  const [items, setItems] = useState<ItemAccess>(() => itemsFromGrants(agent?.grants ?? []))
  const [activeId, setActiveId] = useState(chosen[0] ?? '')
  const [modes, setModes] = useState<Record<string, ScopeMode>>(() => initialModes(agent?.grants ?? []))
  const [toolPolicy, setToolPolicy] = useState<Record<string, ToolPolicy>>(
    () => agent?.tools ?? Object.assign({}, ...chosen.map(defaultTools)),
  )

  const chosenSources = sources.filter((s) => chosen.includes(s.id))
  const active = chosenSources.find((s) => s.id === activeId) ?? chosenSources[0]

  const modeOf = (sourceId: string): ScopeMode => modes[sourceId] ?? 'type'
  // Custom replaces By type, so each source contributes only its active mode's picks.
  const grants: SourceGrant[] = chosenSources.flatMap((s) => (modeOf(s.id) === 'custom' ? itemGrants(s, items) : typeGrants(s, access)))
  const countFor = (sourceId: string) => grants.filter((g) => g.sourceId === sourceId).length
  const unitFor = (sourceId: string) => (modeOf(sourceId) === 'custom' ? 'pick' : 'type')

  const typePermission = (sourceId: string, type: string): Permission | 'none' =>
    access[grantKey(sourceId, type)] ?? 'none'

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

  function toggleSource(id: string, on: boolean) {
    setChosen((all) => (on ? [...all, id] : all.filter((s) => s !== id)))
    setToolPolicy((all) => ({
      ...Object.fromEntries(Object.entries(all).filter(([t]) => !t.startsWith(`${id}:`))),
      ...(on ? defaultTools(id) : {}),
    }))
    // A newly picked app starts with read & write on every type; narrow it in Set scope.
    if (on) update(keysOf(id), 'write')
    if (!on) {
      update(keysOf(id))
      setItems((all) => Object.fromEntries(Object.entries(all).filter(([k]) => !k.startsWith(`${id}|`))))
    }
  }

  const policyOf = (sourceId: string, tool: string): ToolPolicy => toolPolicy[toolKey(sourceId, tool)] ?? 'block'
  const chosenTools: Record<string, ToolPolicy> = Object.fromEntries(
    chosenSources.flatMap((s) => toolsOf(s.id).map((t) => [toolKey(s.id, t.name), policyOf(s.id, t.name)])),
  )
  /** Tools the agent can call at all, with or without approval. */
  const usable = Object.values(chosenTools).filter((p) => p !== 'block').length
  function setPolicy(sourceId: string, names: string[], policy: ToolPolicy) {
    setToolPolicy((all) => ({ ...all, ...Object.fromEntries(names.map((n) => [toolKey(sourceId, n), policy])) }))
  }
  /** One line under each source in the side list on the Tools step. */
  function toolSummary(sourceId: string) {
    const counts = { allow: 0, ask: 0, block: 0 }
    for (const t of toolsOf(sourceId)) counts[policyOf(sourceId, t.name)]++
    if (counts.allow + counts.ask === 0) return { text: 'All tools blocked', warn: true }
    return { text: [counts.allow && `${counts.allow} allowed`, counts.ask && `${counts.ask} need approval`].filter(Boolean).join(' · '), warn: false }
  }
  /** Source picker shared by the Set scope and Tools steps. */
  const sourceNav = (summary: (id: string) => { text: string; warn: boolean }) => (
    <nav aria-label="Apps" className="rounded-xl border bg-background p-2 shadow-xs">
      <h4 className={cn(columnTitle, 'pb-2')}>Apps</h4>
      {chosenSources.map((s) => {
        const { text, warn } = summary(s.id)
        return (
          <button
            key={s.id}
            type="button"
            aria-current={s.id === active?.id}
            onClick={() => setActiveId(s.id)}
            className={cn('flex h-11 w-full items-center gap-2.5 rounded-md px-2 text-left hover:bg-muted/60', s.id === active?.id && 'bg-muted')}
          >
            <ConnectorIcon id={s.id} className="size-6" />
            <span className="min-w-0 flex-1">
              <span className="block truncate">{s.name}</span>
              <span className={cn('block truncate text-xs', warn ? 'text-amber-600' : 'text-muted-foreground')}>{text}</span>
            </span>
          </button>
        )
      })}
    </nav>
  )
  /** Whether every step before `i` is complete. */
  const canReach = (i: number) => i === 0 || (canAdvance() && (i === 1 || grants.length > 0))

  function goTo(i: number) {
    if (!canReach(i)) return
    if (i > 0) setActiveId((id) => (chosen.includes(id) ? id : chosen[0]))
    setStep(i)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (step < steps.length - 1) return goTo(step + 1)
    if (!name.trim() || grants.length === 0 || usable === 0) return
    const unlisted = agent?.grants.filter((g) => !sources.some((s) => s.id === g.sourceId)) ?? []
    const names = [...new Set(grants.map((g) => g.sourceName))]
    const summary = `Access to ${names.join(', ')}`
    const scope: AgentScope = {
      id: agent?.id ?? crypto.randomUUID(),
      name: name.trim(),
      description: agent?.description ?? summary,
      application: agent?.application ?? 'Access key',
      grants: [...grants, ...unlisted],
      tools: chosenTools,
      userIds: agent && ownerId === agent.userIds[0] ? agent.userIds : [ownerId],
      status: agent?.status ?? 'authorized',
      created: agent?.created ?? new Date().toISOString().slice(0, 10),
    }
    setAgents((all) => (agent ? all.map((a) => (a.id === scope.id ? scope : a)) : [...all, scope]))
    onClose()
  }

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <header className="border-b px-6 pt-5 pb-4">
        <DialogTitle className="text-lg">{agent ? 'Edit access' : 'New agent scope'}</DialogTitle>
        <ol className="mt-4 grid grid-cols-3 gap-2">
          {steps.map((label, i) => (
            <li key={label}>
              <button
                type="button"
                disabled={!canReach(i)}
                onClick={() => goTo(i)}
                className={cn('group w-full text-left disabled:cursor-default', i === step ? 'text-foreground' : 'text-muted-foreground')}
              >
                <span className={cn('block h-1 rounded-full transition-colors', i <= step ? 'bg-foreground' : 'bg-border')} />
                <span className="mt-2 flex items-center gap-2 text-sm font-medium">
                  <span className={cn('grid size-5 place-items-center rounded-full border text-xs', i === step && 'border-foreground bg-foreground text-background', i < step && 'bg-muted')}>
                    {i < step ? <Check className="size-3" /> : i + 1}
                  </span>
                  {label}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto bg-sidebar p-6">
        {step === 0 ? (
          <div className="grid items-start gap-6 md:grid-cols-[220px_1fr]">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="agent-name">Agent Harness</Label>
                <Select value={name} onValueChange={setName}>
                  <SelectTrigger id="agent-name" className="w-full bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(harnesses.includes(name) ? harnesses : [name, ...harnesses]).map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                  </SelectContent>
                </Select>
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
            </div>

            <fieldset>
              <Label className="mb-3 text-foreground">What can the apps access?</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {sources.map((s) => (
                  <Label key={s.id} className={cn('h-14 cursor-pointer gap-3 rounded-xl border bg-background px-3.5 font-normal shadow-xs transition-colors hover:bg-muted/60', chosen.includes(s.id) && 'border-foreground ring-1 ring-foreground')}>
                    <Checkbox checked={chosen.includes(s.id)} onCheckedChange={(on) => toggleSource(s.id, Boolean(on))} />
                    <ConnectorIcon id={s.id} className="size-6" />
                    <span className="min-w-0 flex-1 truncate font-medium">{s.name}</span>
                  </Label>
                ))}
              </div>
              <Button asChild variant="ghost" size="sm" className="mt-2">
                <Link to="/connect"><Plus />Connect source</Link>
              </Button>
            </fieldset>
          </div>
        ) : step === 2 ? (
          active && (
            <div className="grid items-start gap-4 md:h-full md:grid-cols-[220px_1fr]">
              {sourceNav(toolSummary)}
              <section className="min-w-0 overflow-hidden rounded-xl border bg-background shadow-xs">
                <div className="flex items-center gap-3 border-b px-4 py-3">
                  <ConnectorIcon id={active.id} className="size-7" />
                  <div>
                    <h3 className="font-semibold">{active.name}</h3>
                    <p className="text-muted-foreground">Choose when {name.trim() || 'this agent'} can use each {active.name} tool.</p>
                  </div>
                </div>
                {(['read', 'write'] as const).map((kind) => {
                  const group = toolsOf(active.id).filter((t) => t.kind === kind)
                  if (group.length === 0) return null
                  const values = new Set(group.map((t) => policyOf(active.id, t.name)))
                  const groupValue = values.size === 1 ? [...values][0] : 'mixed'
                  const title = kind === 'read' ? 'Read-only tools' : 'Write/delete tools'
                  return (
                    <div key={kind} className="border-b last:border-b-0">
                      <div className="flex items-center gap-3 bg-muted/40 px-4 py-2">
                        <h4 className="flex-1 font-medium">
                          {title}
                          <span className="ml-2 text-xs font-normal text-muted-foreground">
                            {group.length} · {groupValue === 'mixed' ? 'Custom' : policyLabels[groupValue]}
                          </span>
                        </h4>
                        <ToolPolicyControl
                          label={`All ${title.toLowerCase()}`}
                          value={groupValue}
                          onChange={(p) => setPolicy(active.id, group.map((t) => t.name), p)}
                        />
                      </div>
                      <ul className="divide-y">
                        {group.map((t) => (
                          <li key={t.name} className="flex items-center gap-3 px-4 py-2.5">
                            <span className="min-w-0 flex-1">
                              <span className="block font-medium">{toolTitle(t.name)}</span>
                              <span className="block truncate text-muted-foreground">{t.description}</span>
                            </span>
                            <ToolPolicyControl label={toolTitle(t.name)} value={policyOf(active.id, t.name)} onChange={(p) => setPolicy(active.id, [t.name], p)} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                })}
                {toolsOf(active.id).some((t) => t.kind === 'write' && policyOf(active.id, t.name) !== 'block') &&
                  !grants.some((g) => g.sourceId === active.id && g.permission === 'write') && (
                    <p className="flex flex-wrap items-center gap-x-2 bg-amber-50 px-4 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                      Write tools won’t do anything yet: nothing in {active.name} has Read/Write in Set scope.
                      <button type="button" className="underline" onClick={() => setStep(1)}>Change scope</button>
                    </p>
                  )}
              </section>
            </div>
          )
        ) : (
          active && (
            <div className="grid items-start gap-4 md:h-full md:grid-cols-[220px_1fr]">
              {sourceNav((id) => ({
                text: countFor(id)
                  ? `${modeOf(id) === 'custom' ? 'Custom' : 'By type'} · ${countFor(id)} ${unitFor(id)}${countFor(id) === 1 ? '' : 's'}`
                  : 'No access yet',
                warn: !countFor(id),
              }))}

              <section className="min-w-0 overflow-hidden rounded-xl border bg-background shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
                  <ScopeModeToggle value={modeOf(active.id)} onChange={(mode) => setModes((m) => ({ ...m, [active.id]: mode }))} />
                  {modeOf(active.id) === 'custom' && <SelectAllItems sourceId={active.id} source={sourceOf(active.id)} items={items} setItems={setItems} />}
                </div>

                {modeOf(active.id) === 'type' ? (
                  <div className="p-2">
                    <div className={cn(columnTitle, 'grid grid-cols-[1fr_160px] py-2')}>
                      <span>Type</span>
                      <span>Access</span>
                    </div>
                    {typesOf(active.id).map((type) => {
                      const value = typePermission(active.id, type)
                      return (
                        <div key={type} className="grid h-10 grid-cols-[1fr_160px] items-center rounded-md px-2 hover:bg-muted/60">
                          <span>{type}</span>
                          <Select
                            value={value}
                            onValueChange={(v) => update(keysOf(active.id, type), v === 'none' ? undefined : (v as Permission))}
                          >
                            <SelectTrigger aria-label={`Access to ${type}`} className="w-full"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">No access</SelectItem>
                              <SelectItem value="read">Read</SelectItem>
                              <SelectItem value="write">Read/Write</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )
                    })}
                    <p className="px-2 pt-3 text-xs text-muted-foreground">
                      Applies to everything in the source, now and later. To pick specific channels, folders or pages, use Custom.
                    </p>
                  </div>
                ) : (
                  <CustomScope sourceId={active.id} items={items} setItems={setItems} />
                )}
              </section>
            </div>
          )
        )}
      </div>

      <footer className="flex items-center justify-between gap-2 border-t px-6 py-3.5">
        <p className="text-muted-foreground">
          {step === 1 && `${new Set(grants.map((g) => g.sourceId)).size} of ${chosen.length} sources have access`}
          {step === 2 && `${usable} of ${Object.keys(chosenTools).length} tools usable across ${chosen.length} ${chosen.length === 1 ? 'source' : 'sources'}`}
        </p>
        <div className="flex gap-2">
          {step === 0 ? (
            <>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={!canAdvance()}>Next: set scope</Button>
            </>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={() => setStep(step - 1)}><ArrowLeft />Back</Button>
              {step === 1 ? (
                <Button type="submit" disabled={grants.length === 0}>Next: tools</Button>
              ) : (
                <Button type="submit" disabled={usable === 0}>{agent ? 'Save changes' : 'Create agent scope'}</Button>
              )}
            </>
          )}
        </div>
      </footer>
    </form>
  )

  function canAdvance() {
    return Boolean(name.trim()) && chosen.length > 0
  }
}

/** The tree of channels, folders or pages in a source. */
export function CustomScope({ sourceId, items, setItems }: {
  sourceId: string
  items: ItemAccess
  setItems: Dispatch<SetStateAction<ItemAccess>>
}) {
  return (
    <div className="p-3">
      <ItemTree key={sourceId} sourceId={sourceId} source={sourceOf(sourceId)} items={items} setItems={setItems} />
      <p className="px-2 pt-3 text-xs text-muted-foreground">
        Checking a folder covers everything in it. Uncheck one item inside it to leave just that one out.
      </p>
    </div>
  )
}
