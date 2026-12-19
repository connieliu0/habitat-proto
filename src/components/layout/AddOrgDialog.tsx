import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useStore } from '@/store/store'

/** The form mounts with the dialog content, so it starts empty each time. */
function AddOrgForm({ onDone }: { onDone: () => void }) {
  const { orgs: [, setOrgs], currentOrgId: [, setCurrentId] } = useStore()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const id = crypto.randomUUID()
    setOrgs((all) => [...all, { id, name: name.trim(), description: description.trim() }])
    setCurrentId(id)
    onDone()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="new-org-name">Organization name</Label>
        <Input id="new-org-name" required pattern=".*\S.*" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="new-org-description">Description (optional)</Label>
        <Textarea id="new-org-description" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <DialogFooter>
        <Button type="submit">Add organization</Button>
      </DialogFooter>
    </form>
  )
}

export function AddOrgDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add organization</DialogTitle>
          <DialogDescription>You will be switched to the new organization.</DialogDescription>
        </DialogHeader>
        <AddOrgForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
