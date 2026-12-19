import { useState, type FormEvent } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import type { AccessConfig, AuthStatus } from '@/data/types'
import { useStore } from '@/store/store'

export type SheetState = { mode: 'create' } | { mode: 'view' | 'edit'; id: string }

export function StatusBadge({ status }: { status: AuthStatus }) {
  return status === 'authorized' ? (
    <Badge variant="secondary">Authorized</Badge>
  ) : (
    <Badge variant="outline" className="border-dashed border-foreground/40">Unauthorized</Badge>
  )
}

function CheckList({ legend, options, value, onChange }: {
  legend: string
  options: string[]
  value: string[]
  onChange: (next: string[]) => void
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      {options.map((option) => (
        <Label key={option} className="font-normal">
          <Checkbox
            checked={value.includes(option)}
            onCheckedChange={(checked) => onChange(checked ? [...value, option] : value.filter((v) => v !== option))}
          />
          {option}
        </Label>
      ))}
    </fieldset>
  )
}

function ConfigForm({ initial, onSave, onCancel }: {
  initial?: AccessConfig
  onSave: (config: AccessConfig) => void
  onCancel: () => void
}) {
  const { connectors: [connectors], members: [members] } = useStore()
  const [draft, setDraft] = useState<AccessConfig>(
    initial ?? {
      id: crypto.randomUUID(),
      name: '',
      description: '',
      services: [],
      users: [],
      application: '',
      status: 'unauthorized',
      created: new Date().toISOString().slice(0, 10),
    },
  )
  const set = <K extends keyof AccessConfig>(key: K, value: AccessConfig[K]) => setDraft((d) => ({ ...d, [key]: value }))

  // Keep already-selected entries listed even if they were since disconnected or removed.
  const unique = (values: string[]) => [...new Set(values)]
  const services = unique([...connectors.filter((c) => c.connected).map((c) => c.name), ...(initial?.services ?? [])])
  const users = unique([...members.filter((m) => m.status === 'active').map((m) => m.name), ...(initial?.users ?? [])])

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
      <CheckList legend="Services" options={services} value={draft.services} onChange={(v) => set('services', v)} />
      <CheckList legend="Users" options={users} value={draft.users} onChange={(v) => set('users', v)} />
      <SheetFooter className="flex-row justify-end p-0">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initial ? 'Save changes' : 'Create'}</Button>
      </SheetFooter>
    </form>
  )
}

export function AccessConfigSheet({ state, onChange }: { state: SheetState | null; onChange: (next: SheetState | null) => void }) {
  const { accessConfigs: [configs, setConfigs] } = useStore()
  const config = state && state.mode !== 'create' ? configs.find((c) => c.id === state.id) : undefined

  function save(next: AccessConfig) {
    setConfigs((all) => (all.some((c) => c.id === next.id) ? all.map((c) => (c.id === next.id ? next : c)) : [...all, next]))
    onChange({ mode: 'view', id: next.id })
  }

  return (
    <Sheet open={state !== null} onOpenChange={(open) => !open && onChange(null)}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {state?.mode === 'create' ? 'New access config' : state?.mode === 'edit' ? 'Edit access config' : config?.name}
          </SheetTitle>
          <SheetDescription>
            {state?.mode === 'view' ? config?.description : 'Define which services, users and application this key covers.'}
          </SheetDescription>
        </SheetHeader>

        {state?.mode === 'view' && config ? (
          <div className="px-4 pb-4">
            <dl className="divide-y border-y text-sm">
              {[
                ['Auth status', <StatusBadge status={config.status} />],
                ['Application', config.application],
                ['Services', config.services.join(', ') || 'None'],
                ['Users', config.users.join(', ') || 'None'],
                ['Created', <span className="font-mono text-xs">{config.created}</span>],
              ].map(([term, detail], i) => (
                <div key={i} className="flex justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">{term}</dt>
                  <dd className="text-right">{detail}</dd>
                </div>
              ))}
            </dl>
            <Button className="mt-4" onClick={() => onChange({ mode: 'edit', id: config.id })}>Edit</Button>
          </div>
        ) : (
          state && (
            <ConfigForm
              key={state.mode === 'create' ? 'create' : state.id}
              initial={config}
              onSave={save}
              onCancel={() => onChange(config ? { mode: 'view', id: config.id } : null)}
            />
          )
        )}
      </SheetContent>
    </Sheet>
  )
}
