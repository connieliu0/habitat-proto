import { Check, ChevronsUpDown, Plus, Settings } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useStore } from '@/store/store'
import { AddOrgDialog } from './AddOrgDialog'

export function OrgSwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const { orgs: [orgs], currentOrgId: [currentId, setCurrentId] } = useStore()
  const current = orgs.find((org) => org.id === currentId) ?? orgs[0]

  const [addOpen, setAddOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm font-semibold hover:bg-muted">
          <span className="truncate">{current.name}</span>
          <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-52">
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Your organizations</DropdownMenuLabel>
          {orgs.map((org) => (
            <DropdownMenuItem key={org.id} onSelect={() => setCurrentId(org.id)} className="justify-between">
              <span className="truncate">{org.name}</span>
              {org.id === current.id && <Check />}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/settings" onClick={onNavigate}>
              <Settings />
              Org settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setAddOpen(true)}>
            <Plus />
            Add organization
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AddOrgDialog open={addOpen} onOpenChange={setAddOpen} />
    </>
  )
}
