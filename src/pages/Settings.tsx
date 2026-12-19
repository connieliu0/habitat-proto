import { useState, type FormEvent } from 'react'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { SectionLabel } from '@/components/SectionLabel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Org } from '@/data/types'
import { useStore } from '@/store/store'

function OrgForm({ org }: { org: Org }) {
  const { orgs: [, setOrgs] } = useStore()
  const [name, setName] = useState(org.name)
  const [description, setDescription] = useState(org.description)
  const [saved, setSaved] = useState(false)

  function submit(event: FormEvent) {
    event.preventDefault()
    setOrgs((all) => all.map((o) => (o.id === org.id ? { ...o, name: name.trim(), description } : o)))
    setName(name.trim())
    setSaved(true)
  }

  return (
    <form onSubmit={submit} onChange={() => setSaved(false)} className="max-w-lg space-y-4 rounded-lg border p-5">
      <div className="space-y-2">
        <Label htmlFor="org-name">Organization name</Label>
        <Input id="org-name" required pattern=".*\S.*" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="org-description">Description</Label>
        <Textarea id="org-description" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit">Save</Button>
        <span role="status" className="text-muted-foreground">{saved && 'Saved'}</span>
      </div>
    </form>
  )
}

export function Settings() {
  const { orgs: [orgs], currentOrgId: [currentId, setCurrentId] } = useStore()
  const current = orgs.find((o) => o.id === currentId) ?? orgs[0]

  const columns: Column<Org>[] = [
    { header: 'Name', cell: (o) => <span className="font-medium">{o.name}</span> },
    { header: 'Description', className: 'whitespace-normal', cell: (o) => <span className="text-muted-foreground">{o.description}</span> },
    {
      header: <span className="sr-only">Actions</span>,
      className: 'text-right',
      cell: (o) =>
        o.id === current.id ? (
          <Badge variant="secondary">Current</Badge>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setCurrentId(o.id)}>Switch</Button>
        ),
    },
  ]

  return (
    <>
      <PageHeader title="Org settings" />
      <section className="mb-10">
        <SectionLabel>Details</SectionLabel>
        <OrgForm key={current.id} org={current} />
      </section>
      <section>
        <SectionLabel>Your organizations</SectionLabel>
        <DataTable columns={columns} rows={orgs} />
      </section>
    </>
  )
}
