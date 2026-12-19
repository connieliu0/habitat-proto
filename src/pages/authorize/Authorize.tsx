import { Check, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AppIcon } from '@/components/AppIcon'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { currentMemberId } from '@/data/mock'
import type { HabitatApp, RestrictedScope } from '@/data/types'
import { useStore } from '@/store/store'
import { ScopeGroupRow } from './ScopeGroupRow'
import { SignedInRow } from './SignedInRow'

function scopeName(scope: RestrictedScope) {
  return `${scope.sourceName}: ${scope.label}`
}

function RestrictedCard({ scope, checked, onCheckedChange }: { scope: RestrictedScope; checked: boolean; onCheckedChange: (checked: boolean) => void }) {
  const id = `restricted-${scope.id}`
  return (
    <div className="rounded-lg border border-amber-500 p-3">
      <div className="flex gap-3">
        <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-600" />
        <div>
          <p className="font-medium">{scopeName(scope)}</p>
          <p id={`${id}-note`} className="mt-0.5 text-muted-foreground">{scope.note}</p>
        </div>
      </div>
      <label htmlFor={id} className="mt-3 flex cursor-pointer items-center gap-3 border-t pt-3">
        <Checkbox id={id} aria-describedby={`${id}-note`} checked={checked} onCheckedChange={(value) => onCheckedChange(value === true)} />
        Also allow access to {scope.label.toLowerCase()}
      </label>
    </div>
  )
}

/** Replaces the request once the member decides. Takes focus, since the button they pressed is gone. */
function Result({ icon: Icon, title, children, actions }: { icon: LucideIcon; title: string; children: ReactNode; actions: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  return (
    <div className="flex flex-col items-center py-6 text-center">
      <span aria-hidden className="flex size-12 items-center justify-center rounded-full border">
        <Icon className="size-5" />
      </span>
      <h1 ref={heading} tabIndex={-1} className="mt-5 text-lg font-semibold tracking-tight text-balance outline-none">{title}</h1>
      <div className="mt-2 space-y-1 text-balance text-muted-foreground">{children}</div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">{actions}</div>
    </div>
  )
}

function ConsentRequest({ app }: { app: HabitatApp }) {
  const { orgs: [orgs], currentOrgId: [orgId], members: [members], apps: [, setApps] } = useStore()
  const orgName = (orgs.find((org) => org.id === orgId) ?? orgs[0]).name
  const activeMembers = members.filter((m) => m.status === 'active')

  const [status, setStatus] = useState<'pending' | 'approved' | 'denied'>('pending')
  const [memberId, setMemberId] = useState(currentMemberId)
  const [allowed, setAllowed] = useState<string[]>([])
  const member = activeMembers.find((m) => m.id === memberId) ?? activeMembers[0]

  function switchMember(id: string) {
    setMemberId(id)
    setAllowed([]) // Sensitive access is each member's own choice.
  }

  function approve() {
    if (!member) return
    setApps((all) =>
      all.map((a) =>
        a.id === app.id
          ? { ...a, authorizations: [...a.authorizations.filter((x) => x.memberId !== member.id), { memberId: member.id, restrictedIds: allowed }] }
          : a,
      ),
    )
    setStatus('approved')
  }

  const detailsLink = (
    <Button asChild variant="outline">
      <Link to={`/connect/apps/${app.id}`}>View app in Habitat</Link>
    </Button>
  )

  if (status === 'approved') {
    return (
      <Result icon={Check} title={`Access granted, returning to ${app.name}…`} actions={detailsLink}>
        {app.restricted.map((scope) => (
          <p key={scope.id}>{scopeName(scope)} {allowed.includes(scope.id) ? 'is included.' : 'was not included.'}</p>
        ))}
      </Result>
    )
  }

  if (status === 'denied') {
    return (
      <Result
        icon={X}
        title="Access denied"
        actions={
          <>
            {detailsLink}
            <Button onClick={() => { setAllowed([]); setStatus('pending') }}>Review request again</Button>
          </>
        }
      >
        <p>{app.name} did not get access to your {orgName} data.</p>
      </Result>
    )
  }

  return (
    <div className="space-y-6">
      <header className="text-center">
        <div className="flex items-center justify-center">
          <AppIcon icon={app.icon} className="size-12 rounded-lg" />
          <span aria-hidden className="w-10 border-t" />
          <ConnectorIcon id="habitat" className="size-12 rounded-lg text-xl" />
        </div>
        <h1 className="mt-5 text-lg font-semibold tracking-tight text-balance">{app.name} wants to access your {orgName} data.</h1>
        <p className="mt-2 text-balance text-muted-foreground">{app.description}</p>
        <p className="mt-1 text-muted-foreground">Built by {app.developer}</p>
      </header>

      {member && <SignedInRow member={member} members={activeMembers} onSwitch={switchMember} />}

      <section>
        <h2 className="mb-2 text-muted-foreground">Requested access</h2>
        <div className="overflow-hidden rounded-lg border">
          {app.scopes.map((group) => (
            <ScopeGroupRow key={group.sourceId} group={group} />
          ))}
        </div>
      </section>

      {app.restricted.length > 0 && (
        <section>
          <h2 className="mb-2 text-muted-foreground">Sensitive access (optional)</h2>
          <div className="space-y-2">
            {app.restricted.map((scope) => (
              <RestrictedCard
                key={scope.id}
                scope={scope}
                checked={allowed.includes(scope.id)}
                onCheckedChange={(checked) => setAllowed((ids) => (checked ? [...ids, scope.id] : ids.filter((id) => id !== scope.id)))}
              />
            ))}
          </div>
        </section>
      )}

      <footer>
        {app.approval !== 'approved' && (
          <p className="mb-4 text-center text-balance">
            {app.approval === 'pending'
              ? `An admin at ${orgName} needs to approve this app before you can.`
              : `An admin at ${orgName} has not allowed this app.`}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => setStatus('denied')}>Deny</Button>
          <Button disabled={app.approval !== 'approved' || !member} onClick={approve}>Approve</Button>
        </div>
        <p className="mt-4 text-center text-xs text-balance text-muted-foreground">
          You can revoke access anytime in Habitat &gt; Connect &gt; Apps.
        </p>
      </footer>
    </div>
  )
}

export function Authorize() {
  const [params] = useSearchParams()
  const { apps: [apps] } = useStore()
  const app = apps.find((a) => a.id === params.get('app'))

  return (
    <main className="flex min-h-svh items-center justify-center bg-sidebar px-4 py-8">
      <div className="w-full max-w-[480px] rounded-lg border bg-background p-5 sm:p-6">
        {app ? (
          <ConsentRequest key={app.id} app={app} />
        ) : (
          <Result
            icon={X}
            title="App not found"
            actions={<Button asChild variant="outline"><Link to="/connect?tab=apps">View apps in Habitat</Link></Button>}
          >
            <p>This link does not match an app in your organization.</p>
          </Result>
        )}
      </div>
    </main>
  )
}
