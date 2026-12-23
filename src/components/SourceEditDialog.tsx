import { useState } from 'react'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { ItemTree, ScopeModeToggle, SelectAllItems, ToolPolicyControl } from '@/components/ScopeControls'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { AgentScope, Permission, ToolPolicy } from '@/data/types'
import {
  accessFromGrants, grantKey, initialModes, itemGrants, itemsFromGrants, sourceOf, toolKey, toolsOf, toolTitle, typeGrants,
  type ScopeMode,
} from '@/lib/scope'
import { useStore } from '@/store/store'

export type SourceEdit = { agent: AgentScope; source: { id: string; name: string }; part: 'access' | 'tools' }

/** Edits one part (access or tools) of one source on an existing agent scope. */
export function SourceEditDialog({ edit, onClose }: { edit: SourceEdit | null; onClose: () => void }) {
  return (
    <Dialog open={edit !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[85svh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        {edit && <EditBody key={`${edit.source.id}:${edit.part}`} {...edit} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function EditBody({ agent, source, part, onClose }: SourceEdit & { onClose: () => void }) {
  const { agentScopes: [, setAgents] } = useStore()
  const mine = agent.grants.filter((g) => g.sourceId === source.id)
  const [mode, setMode] = useState<ScopeMode>(() => initialModes(mine)[source.id] ?? 'type')
  const [access, setAccess] = useState<Record<string, Permission>>(() => accessFromGrants(mine))
  const [items, setItems] = useState(() => itemsFromGrants(mine))
  const [policy, setPolicy] = useState<Record<string, ToolPolicy>>(agent.tools ?? {})
  const policyOf = (tool: string): ToolPolicy => policy[toolKey(source.id, tool)] ?? 'block'
  const cat = sourceOf(source.id)

  function save() {
    setAgents((all) =>
      all.map((a) => {
        if (a.id !== agent.id) return a
        if (part === 'tools') return { ...a, tools: policy }
        const next = mode === 'custom' ? itemGrants(source, items) : typeGrants(source, access)
        return { ...a, grants: [...a.grants.filter((g) => g.sourceId !== source.id), ...next] }
      }),
    )
    onClose()
  }

  return (
    <>
      <DialogHeader className="border-b px-6 py-4">
        <DialogTitle className="flex items-center gap-2.5">
          <ConnectorIcon id={source.id} className="size-6" />
          {part === 'access' ? `Edit ${source.name} access` : `Edit ${source.name} tools`}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {part === 'access' ? `Set what ${agent.name} can read and write in ${source.name}.` : `Choose when ${agent.name} can use each ${source.name} tool.`}
        </DialogDescription>
      </DialogHeader>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {part === 'tools' ? (
          (['read', 'write'] as const).map((kind) => {
            const group = toolsOf(source.id).filter((t) => t.kind === kind)
            if (group.length === 0) return null
            return (
              <div key={kind} className="border-b last:border-b-0">
                <h4 className="bg-muted/40 px-6 py-2 font-medium">{kind === 'read' ? 'Read-only tools' : 'Write/delete tools'}</h4>
                <ul className="divide-y">
                  {group.map((t) => (
                    <li key={t.name} className="flex items-center gap-3 px-6 py-2.5">
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{toolTitle(t.name)}</span>
                        <span className="block truncate text-muted-foreground">{t.description}</span>
                      </span>
                      <ToolPolicyControl
                        label={toolTitle(t.name)}
                        value={policyOf(t.name)}
                        onChange={(p) => setPolicy((all) => ({ ...all, [toolKey(source.id, t.name)]: p }))}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )
          })
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3">
              <ScopeModeToggle value={mode} onChange={setMode} />
              {mode === 'custom' && <SelectAllItems sourceId={source.id} source={cat} items={items} setItems={setItems} />}
            </div>
            {mode === 'type' ? (
              <ul className="divide-y">
                {cat.types.map((t) => (
                  <li key={t.name} className="flex items-center justify-between gap-3 px-6 py-2">
                    <span>{t.name}</span>
                    <Select
                      value={access[grantKey(source.id, t.name)] ?? 'none'}
                      onValueChange={(v) =>
                        setAccess((all) => {
                          const next = { ...all }
                          if (v === 'none') delete next[grantKey(source.id, t.name)]
                          else next[grantKey(source.id, t.name)] = v as Permission
                          return next
                        })
                      }
                    >
                      <SelectTrigger aria-label={`Access to ${t.name}`} className="w-40"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No access</SelectItem>
                        <SelectItem value="read">Read</SelectItem>
                        <SelectItem value="write">Read/Write</SelectItem>
                      </SelectContent>
                    </Select>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-2">
                <ItemTree key={source.id} sourceId={source.id} source={cat} items={items} setItems={setItems} />
              </div>
            )}
          </>
        )}
      </div>

      <DialogFooter className="border-t px-6 py-3.5">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="button" onClick={save}>Save changes</Button>
      </DialogFooter>
    </>
  )
}
