import { MoreHorizontal } from 'lucide-react'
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Member, Role } from '@/data/types'
import { useStore } from '@/store/store'

const filters = {
  All: () => true,
  Admin: (m: Member) => m.role === 'Admin' && m.status === 'active',
  Members: (m: Member) => m.role === 'Member' && m.status === 'active',
  Invited: (m: Member) => m.status === 'invited',
}
type Filter = keyof typeof filters

function InviteDialog() {
  const { members: [members, setMembers] } = useStore()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('Member')
  const [error, setError] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const address = email.trim().toLowerCase()
    if (members.some((m) => m.email.toLowerCase() === address)) {
      setError('That email is already a member or has an invite.')
      return
    }
    setMembers((all) => [...all, { id: crypto.randomUUID(), name: address.split('@')[0], email: address, role, status: 'invited', lastActive: '—' }])
    setOpen(false)
  }

  function onOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      setEmail('')
      setRole('Member')
      setError('')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>Invite members</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite members</DialogTitle>
          <DialogDescription>They will appear under Invited. No email is sent in this prototype.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required placeholder="name@company.com" value={email} onChange={(e) => { setEmail(e.target.value); setError('') }} />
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

export function Members() {
  const { members: [members, setMembers] } = useStore()
  const [filter, setFilter] = useState<Filter>('All')
  const [resent, setResent] = useState<string[]>([])

  const columns: Column<Member>[] = [
    {
      header: 'Name',
      cell: (m) => (
        <>
          <p className="font-medium">{m.name}</p>
          <p className="text-muted-foreground">{m.email}</p>
        </>
      ),
    },
    { header: 'Role', cell: (m) => m.role },
    {
      header: 'Status',
      cell: (m) =>
        m.status === 'active' ? (
          <Badge variant="secondary">Active</Badge>
        ) : (
          <Badge variant="outline">{resent.includes(m.id) ? 'Invite resent' : 'Invited'}</Badge>
        ),
    },
    { header: 'Last active', cell: (m) => m.lastActive },
    {
      header: <span className="sr-only">Actions</span>,
      className: 'text-right',
      cell: (m) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Actions for ${m.name}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() => setMembers((all) => all.map((x) => (x.id === m.id ? { ...x, role: x.role === 'Admin' ? 'Member' : 'Admin' } : x)))}
            >
              Change role to {m.role === 'Admin' ? 'Member' : 'Admin'}
            </DropdownMenuItem>
            <DropdownMenuItem disabled={m.status !== 'invited'} onSelect={() => setResent((ids) => [...ids, m.id])}>
              Resend invite
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setMembers((all) => all.filter((x) => x.id !== m.id))}>Remove</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Members" action={<InviteDialog />} />
      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)} className="mb-4">
        <TabsList>
          {(Object.keys(filters) as Filter[]).map((key) => (
            <TabsTrigger key={key} value={key}>
              {key} <span className="text-muted-foreground">{members.filter(filters[key]).length}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <DataTable columns={columns} rows={members.filter(filters[filter])} empty="No one in this list." />
    </>
  )
}
