import { Check, Mail, MoreHorizontal, Plus } from 'lucide-react'
import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui'
import { useState, type FormEvent } from 'react'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { currentMemberId } from '@/data/mock'
import type { Member, Role } from '@/data/types'
import { createInvite } from '@/lib/members'
import { useStore } from '@/store/store'

const roles: { value: Role; description: string }[] = [
  { value: 'Admin', description: 'Manage members and settings' },
  { value: 'Member', description: 'Read and write in the space' },
]

const INVITE_DAYS = 7

function formatDate(iso: string, { addDays = 0, year = true } = {}) {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + addDays)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: year ? 'numeric' : undefined, timeZone: 'UTC' })
}

/** Today in the viewer's time zone, as YYYY-MM-DD. */
const today = () => new Date().toLocaleDateString('en-CA')

function AddMemberDialog() {
  const { members: [members, setMembers] } = useStore()
  const [open, setOpen] = useState(false)
  const [handle, setHandle] = useState('')
  const [role, setRole] = useState<Role>('Member')
  const [error, setError] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const invite = createInvite(handle, role, members)
    if ('error' in invite) {
      setError(invite.error)
      return
    }
    setMembers((all) => [...all, invite.member])
    setOpen(false)
  }

  function onOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      setHandle('')
      setRole('Member')
      setError('')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus />
          Add Member
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add member</DialogTitle>
          <DialogDescription>They will show as Invited. No invite is sent in this prototype.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="handle">Handle</Label>
            <Input id="handle" required placeholder="name.bsky.social" value={handle} onChange={(e) => { setHandle(e.target.value); setError('') }} />
            {error && <p role="alert" className="text-sm">{error}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select value={role} onValueChange={(v) => setRole(v as Role)}>
              <SelectTrigger id="role" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Member">Member</SelectItem>
                <SelectItem value="Admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit">Send invite</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function MemberMenu({ member }: { member: Member }) {
  const { members: [members, setMembers] } = useStore()
  const invited = member.status === 'invited'
  // The organization always needs one admin who can manage it.
  const lastAdmin = !invited && member.role === 'Admin' && members.filter((m) => m.role === 'Admin' && m.status === 'active').length === 1
  const update = (patch: Partial<Member>) => setMembers((all) => all.map((m) => (m.id === member.id ? { ...m, ...patch } : m)))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="data-[state=open]:border data-[state=open]:bg-muted" aria-label={`Actions for ${member.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-lg p-1.5">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Role</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={member.role} onValueChange={(v) => update({ role: v as Role })}>
          {roles.map((role) => (
            // Not the shadcn radio item, which puts its mark on the left.
            <DropdownMenuPrimitive.RadioItem
              key={role.value}
              value={role.value}
              disabled={lastAdmin && role.value !== 'Admin'}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-sm px-2 py-1.5 outline-hidden select-none focus:bg-muted data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
            >
              <span>
                <span className="block text-sm">{role.value}</span>
                <span className="block text-xs text-muted-foreground">{role.description}</span>
              </span>
              <DropdownMenuPrimitive.ItemIndicator>
                <Check className="size-4" />
              </DropdownMenuPrimitive.ItemIndicator>
            </DropdownMenuPrimitive.RadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        {invited && <DropdownMenuItem onSelect={() => update({ since: today() })}>Resend invite</DropdownMenuItem>}
        <DropdownMenuItem
          disabled={lastAdmin}
          className="text-red-700 focus:text-red-700"
          onSelect={() => setMembers((all) => all.filter((m) => m.id !== member.id))}
        >
          {invited ? 'Revoke invite' : 'Remove from organization'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const columns: Column<Member>[] = [
  {
    header: 'Member',
    className: 'w-full max-w-0 sm:pl-6',
    cell: (m) => {
      const invited = m.status === 'invited'
      return (
        <div className="flex items-center gap-3.5 py-1">
          <span
            aria-hidden
            className={
              invited
                ? 'flex size-10 shrink-0 items-center justify-center rounded-full border border-dashed border-foreground/30 text-muted-foreground'
                : 'flex size-10 shrink-0 items-center justify-center rounded-full border bg-muted text-sm'
            }
          >
            {invited ? <Mail className="size-4" /> : m.name[0].toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-base">
              <span className={invited ? 'truncate text-foreground/80' : 'truncate'}>{m.name}</span>
              {m.id === currentMemberId && <span className="-ml-1 text-muted-foreground">(you)</span>}
              {invited && <Badge variant="outline" className="font-normal text-muted-foreground">Invited</Badge>}
            </p>
            <p className="truncate text-muted-foreground">
              {invited
                ? `Invite sent ${formatDate(m.since, { year: false })} · expires ${formatDate(m.since, { addDays: INVITE_DAYS, year: false })}`
                : `@${m.handle}`}
            </p>
          </div>
        </div>
      )
    },
  },
  {
    header: 'Role',
    className: 'lg:min-w-36',
    cell: (m) => (
      <Badge variant={m.role === 'Admin' ? 'default' : 'secondary'} className="min-w-16 py-1">{m.role}</Badge>
    ),
  },
  {
    header: 'Since',
    className: 'hidden text-sm sm:table-cell lg:min-w-44',
    cell: (m) => <span className="text-muted-foreground">{m.status === 'invited' ? 'Pending' : formatDate(m.since)}</span>,
  },
  {
    header: <span className="sr-only">Actions</span>,
    className: 'text-right sm:pr-6',
    cell: (m) => <MemberMenu member={m} />,
  },
]

export function Members() {
  const { members: [members] } = useStore()

  return (
    <>
      <PageHeader title="Members" action={<AddMemberDialog />} />
      <DataTable
        columns={columns}
        rows={members}
        empty="No members yet."
        className="[&_th]:h-12 [&_th]:text-sm [&_th]:text-foreground [&_thead]:bg-muted/50"
      />
    </>
  )
}
