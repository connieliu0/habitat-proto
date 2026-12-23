import { X } from 'lucide-react'
import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Member } from '@/data/types'
import { createInvite } from '@/lib/members'
import { cn } from '@/lib/utils'
import { useStore } from '@/store/store'

const clean = (raw: string) => raw.trim().replace(/^@/, '').toLowerCase()

/**
 * Invites people to one agent by handle, several at once.
 * Handles already in the org are added straight away; new ones are invited to the org too.
 */
export function InviteMembersDialog({ open, onOpenChange, agentName, userIds, onAdd }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  agentName: string
  userIds: string[]
  onAdd: (ids: string[]) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && <Body agentName={agentName} userIds={userIds} onAdd={onAdd} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function Body({ agentName, userIds, onAdd, onClose }: { agentName: string; userIds: string[]; onAdd: (ids: string[]) => void; onClose: () => void }) {
  const { members: [members, setMembers] } = useStore()
  const [handles, setHandles] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const byHandle = (h: string) => members.find((m) => m.handle.toLowerCase() === h)
  /** Why a handle can't be invited, if it can't. */
  function problem(h: string) {
    const existing = byHandle(h)
    if (existing) return userIds.includes(existing.id) ? 'Already has access' : undefined
    const result = createInvite(h, 'Member', members)
    return 'error' in result ? 'Not a valid handle' : undefined
  }

  function commit(text: string) {
    const next = text.split(/[\s,;]+/).map(clean).filter(Boolean)
    if (next.length) setHandles((all) => [...all, ...next.filter((h) => !all.includes(h))])
    setDraft('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (['Enter', ',', ' ', 'Tab'].includes(e.key) && draft.trim()) {
      e.preventDefault()
      commit(draft)
    } else if (e.key === 'Backspace' && !draft && handles.length) {
      setHandles((all) => all.slice(0, -1))
    }
  }

  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault()
    commit(draft + e.clipboardData.getData('text'))
  }

  const pending = draft.trim() ? [...handles, clean(draft)] : handles
  const valid = pending.filter((h) => !problem(h))
  const invalid = pending.filter((h) => problem(h))
  const suggestions = members.filter((m) => !userIds.includes(m.id) && !handles.includes(m.handle.toLowerCase())).slice(0, 6)

  function submit() {
    if (invalid.length || valid.length === 0) return
    const fresh: Member[] = []
    const ids = valid.map((h) => {
      const existing = byHandle(h)
      if (existing) return existing.id
      const result = createInvite(h, 'Member', [...members, ...fresh])
      if ('error' in result) return ''
      fresh.push(result.member)
      return result.member.id
    }).filter(Boolean)
    if (fresh.length) setMembers((all) => [...all, ...fresh])
    onAdd(ids)
    onClose()
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Invite members</DialogTitle>
        <DialogDescription>Give people access to {agentName}. Paste or type several handles at once.</DialogDescription>
      </DialogHeader>

      <div
        className="flex min-h-24 cursor-text flex-wrap content-start items-start gap-1.5 rounded-md border bg-background p-2 focus-within:ring-2 focus-within:ring-ring/50"
        onClick={() => input.current?.focus()}
      >
        {handles.map((h) => {
          const why = problem(h)
          return (
            <span
              key={h}
              title={why}
              className={cn('inline-flex h-7 items-center gap-1 rounded-md bg-muted pr-1 pl-2', why && 'bg-destructive/10 text-destructive line-through decoration-destructive/40')}
            >
              @{h}
              <button
                type="button"
                aria-label={`Remove ${h}`}
                className="grid size-5 place-items-center rounded text-muted-foreground hover:bg-background hover:text-foreground"
                onClick={(e) => { e.stopPropagation(); setHandles((all) => all.filter((x) => x !== h)) }}
              >
                <X className="size-3" />
              </button>
            </span>
          )
        })}
        <input
          ref={input}
          autoFocus
          aria-label="Handles"
          value={draft}
          placeholder={handles.length ? '' : 'name.bsky.social, another.bsky.social'}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => draft.trim() && commit(draft)}
          className="h-7 min-w-40 flex-1 bg-transparent px-1 outline-none placeholder:text-muted-foreground"
        />
      </div>
      {invalid.length > 0 && (
        <p role="alert" className="-mt-2 text-sm text-destructive">
          Remove {invalid.length === 1 ? `@${invalid[0]}` : `${invalid.length} handles`} to continue: {problem(invalid[0])?.toLowerCase()}.
        </p>
      )}

      {suggestions.length > 0 && (
        <div>
          <p className="mb-2 text-xs text-muted-foreground">From your organization</p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((m) => (
              <Button key={m.id} type="button" variant="outline" size="sm" onClick={() => commit(m.handle)}>
                {m.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="button" disabled={invalid.length > 0 || valid.length === 0} onClick={submit}>
          {valid.length > 1 ? `Invite ${valid.length} people` : 'Invite'}
        </Button>
      </DialogFooter>
    </>
  )
}
