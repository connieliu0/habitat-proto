import { Ban, Check, ChevronRight, Hand } from 'lucide-react'
import { useState, type Dispatch, type SetStateAction } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { CatalogItem, CatalogSource } from '@/data/catalog'
import type { Permission, ToolPolicy } from '@/data/types'
import { ALL, clearBelow, countPicks, coveringPick, excludeItem, itemKey, joinPath, policyLabels, type ItemAccess, type ScopeMode } from '@/lib/scope'
import { cn } from '@/lib/utils'

/** A small segmented control, for By type / Custom . */
export function Segmented<T extends string>({ label, value, options, onChange, className }: {
  label: string
  value: T
  options: { value: T; label: string; hint?: string | number }[]
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <div role="tablist" aria-label={label} className={cn('flex flex-wrap rounded-md border bg-background p-0.5', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn('flex items-center gap-1.5 rounded px-3 py-1 text-sm', value === o.value ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground')}
        >
          {o.label}
          {o.hint ? <span className={cn('text-xs tabular-nums', value === o.value ? 'opacity-70' : '')}>{o.hint}</span> : null}
        </button>
      ))}
    </div>
  )
}

export function ScopeModeToggle({ value, onChange }: { value: ScopeMode; onChange: (mode: ScopeMode) => void }) {
  return (
    <Segmented
      label="Scope mode"
      value={value}
      onChange={onChange}
      options={[{ value: 'type', label: 'By type' }, { value: 'custom', label: 'Custom' }]}
    />
  )
}

function PermissionSelect({ label, value, onChange }: { label: string; value: Permission; onChange: (p: Permission) => void }) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as Permission)}>
      <SelectTrigger aria-label={label} size="sm" className="w-32"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="read">Read</SelectItem>
        <SelectItem value="write">Read/Write</SelectItem>
      </SelectContent>
    </Select>
  )
}

const policyIcons = { allow: Check, ask: Hand, block: Ban } satisfies Record<ToolPolicy, unknown>

/**
 * Claude's tool permission control: three icon buttons. `mixed` (a group whose
 * tools differ) selects none of them.
 */
export function ToolPolicyControl({ label, value, onChange }: {
  label: string
  value: ToolPolicy | 'mixed'
  onChange: (policy: ToolPolicy) => void
}) {
  return (
    <TooltipProvider>
    <div role="radiogroup" aria-label={label} className="flex shrink-0 rounded-md border bg-background p-0.5">
      {(Object.keys(policyIcons) as ToolPolicy[]).map((policy) => {
        const Icon = policyIcons[policy]
        const on = value === policy
        return (
          <Tooltip key={policy}>
          <TooltipTrigger asChild>
          <button
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={policyLabels[policy]}
            onClick={() => onChange(policy)}
            className={cn(
              'grid size-7 place-items-center rounded text-muted-foreground hover:text-foreground',
              on && 'bg-muted text-foreground',
              on && policy === 'block' && 'text-destructive',
            )}
          >
            <Icon className="size-3.5" />
          </button>
          </TooltipTrigger>
          <TooltipContent>{policyLabels[policy]}</TooltipContent>
          </Tooltip>
        )
      })}
    </div>
    </TooltipProvider>
  )
}

const rowClass = 'flex h-10 items-center gap-2 rounded-md pr-1 hover:bg-muted/60'

/**
 * The channels, folders or pages in a source. Select all lives in `SelectAllItems`, beside the mode toggle.
 * Checking a folder covers everything in it; unchecking something inside a checked
 * folder keeps the rest of that folder.
 */
export function ItemTree({ sourceId, source, items, setItems }: {
  sourceId: string
  source: CatalogSource
  items: ItemAccess
  setItems: Dispatch<SetStateAction<ItemAccess>>
}) {
  const [expanded, setExpanded] = useState<string[]>([])
  const tree = source.items ?? []
  const key = (path: string) => itemKey(sourceId, path)

  const set = (path: string, permission: Permission) => setItems((i) => ({ ...i, [key(path)]: permission }))

  function toggle(path: string) {
    setItems((i) => {
      if (coveringPick(i, sourceId, path)) return excludeItem(i, sourceId, tree, path)
      if (i[key(path)]) return clearBelow(i, sourceId, path)
      return { ...clearBelow(i, sourceId, path), [key(path)]: 'write' }
    })
  }

  function render(nodes: CatalogItem[], parent: string | undefined, depth: number) {
    // Only reserve room for the chevron when a sibling has one.
    const hasChevron = nodes.some((n) => n.children)
    return nodes.map((node) => {
      const path = joinPath(parent, node.name)
      const own = items[key(path)]
      const cover = coveringPick(items, sourceId, path)
      const below = !own && !cover && Object.keys(items).some((k) => k.startsWith(key(path) + ' / '))
      const open = expanded.includes(path)
      return (
        <li key={path}>
          <div className={cn(rowClass, (own || cover) && 'bg-muted/40')} style={{ paddingLeft: 8 + depth * 20 }}>
            {node.children ? (
              <button
                type="button"
                aria-label={`${open ? 'Collapse' : 'Expand'} ${node.name}`}
                aria-expanded={open}
                className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted"
                onClick={() => setExpanded((e) => (open ? e.filter((p) => p !== path) : [...e, path]))}
              >
                <ChevronRight className={cn('size-3.5 transition-transform', open && 'rotate-90')} />
              </button>
            ) : (
              hasChevron && <span className="size-5" />
            )}
            <Checkbox
              aria-label={node.name}
              checked={own || cover ? true : below ? 'indeterminate' : false}
              onCheckedChange={() => toggle(path)}
            />
            <span className="min-w-0 flex-1 truncate">{node.name}</span>
            {own ? (
              <PermissionSelect label={`Access to ${node.name}`} value={own} onChange={(p) => set(path, p)} />
            ) : cover && cover !== ALL ? (
              <span className="pr-2 text-xs text-muted-foreground">Included in {cover.split(' / ').pop()}</span>
            ) : null}
          </div>
          {node.children && open && <ul>{render(node.children, path, depth + 1)}</ul>}
        </li>
      )
    })
  }

  return (
    <div>
      {tree.length > 0 && <ul className="pt-1">{render(tree, undefined, 0)}</ul>}
    </div>
  )
}

/** Select all for a source's items, with the access picker once it's on. Sits next to the By type / Custom toggle. */
export function SelectAllItems({ sourceId, source, items, setItems }: {
  sourceId: string
  source: CatalogSource
  items: ItemAccess
  setItems: Dispatch<SetStateAction<ItemAccess>>
}) {
  const key = itemKey(sourceId, ALL)
  const all = items[key]
  const picked = countPicks(items, sourceId)
  const label = source.items?.length ? `Select all ${source.noun}` : 'Select everything'
  return (
    <div className="flex items-center gap-3">
      <span className="flex items-center gap-1.5">
      <Checkbox
        id={`select-all-${sourceId}`}
        aria-label={label}
        checked={all ? true : picked ? 'indeterminate' : false}
        onCheckedChange={() => setItems((i) => (all || picked ? clearBelow(i, sourceId, ALL) : { ...i, [key]: 'write' }))}
      />
      <label htmlFor={`select-all-${sourceId}`} className="cursor-pointer text-xs text-muted-foreground">{label}</label>
      </span>
      {all && <PermissionSelect label={`Access to all ${source.noun}`} value={all} onChange={(p) => setItems((i) => ({ ...i, [key]: p }))} />}
    </div>
  )
}
