import { ChevronDown } from 'lucide-react'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { PermissionBadge } from '@/components/PermissionBadge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import type { ScopeGroup } from '@/data/types'

/** The closed row still summarizes its items, so nothing is hidden from the member before they approve. */
export function ScopeGroupRow({ group }: { group: ScopeGroup }) {
  const permissions = [...new Set(group.items.map((item) => item.permission))]

  return (
    <Collapsible className="group/scope border-b last:border-b-0">
      <CollapsibleTrigger className="flex w-full items-center gap-3 px-3 py-2.5 text-left outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset">
        <ConnectorIcon id={group.sourceId} />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{group.sourceName}</span>
          <span className="block text-muted-foreground group-data-[state=open]/scope:hidden">
            {group.items.map((item) => item.label).join(', ')}
          </span>
        </span>
        <span className="flex gap-1 group-data-[state=open]/scope:hidden">
          {permissions.map((permission) => (
            <PermissionBadge key={permission} permission={permission} />
          ))}
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]/scope:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="space-y-2 pt-2 pr-10 pb-3 pl-14">
          {group.items.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-3">
              {item.label}
              <PermissionBadge permission={item.permission} />
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}
