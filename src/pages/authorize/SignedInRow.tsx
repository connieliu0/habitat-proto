import { Check } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { Member } from '@/data/types'

function initials(name: string) {
  return name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
}

/** There is no real sign-in here, so "Not you?" switches between the org's active members. */
export function SignedInRow({ member, members, onSwitch }: { member: Member; members: Member[]; onSwitch: (id: string) => void }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border px-3 py-2.5">
      <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
        {initials(member.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium"><span className="sr-only">Signed in as </span>{member.name}</p>
        <p className="truncate text-muted-foreground">@{member.handle}</p>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger className="shrink-0 rounded-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Not you?
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {members.map((m) => (
            <DropdownMenuItem key={m.id} onSelect={() => onSwitch(m.id)} className="justify-between">
              <span className="min-w-0">
                <span className="block truncate">{m.name}</span>
                <span className="block truncate text-xs text-muted-foreground">@{m.handle}</span>
              </span>
              {m.id === member.id && <Check />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
