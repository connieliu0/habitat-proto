import { ArrowRight, Check, Copy, Lock } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AgentAccessDialog } from '@/components/AgentAccessDialog'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { StatCard } from '@/components/StatCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  agentScopes as seedAgents,
  auditLog,
  buildPrompts,
  members as seedMembers,
  topAccessPoints,
  weeklyStats,
} from '@/data/mock'
import type { AuditEntry } from '@/data/types'
import { connectorStatus } from '@/lib/access'
import { createInvite } from '@/lib/members'
import { cn } from '@/lib/utils'
import { useStore } from '@/store/store'

const activityColumns: Column<AuditEntry>[] = [
  { header: 'Time', cell: (row) => <span className="font-mono text-xs">{row.time}</span> },
  { header: 'MCP tool', cell: (row) => <span className="font-mono text-xs">{row.tool}</span> },
  { header: 'Source', cell: (row) => row.source },
  { header: 'Data touched', cell: (row) => row.data },
]

const activityTabs = [
  { value: 'tool_call', label: 'Agent tool calls' },
  { value: 'data_write', label: 'Data writes' },
] as const

const sectionTitle = 'mb-5 text-xl text-muted-foreground'

function RecentActivity() {
  return (
    <section>
      <h2 className={sectionTitle}>Recent activity</h2>
      <div className="grid gap-4 md:grid-cols-[minmax(150px,auto)_1fr] min-[72rem]:grid-cols-[168px_230px_1fr] min-[72rem]:gap-5">
        <div className="grid gap-4 min-[72rem]:gap-5">
          <StatCard label="Agent tool calls" {...weeklyStats.toolCalls} />
          <StatCard label="Data writes" {...weeklyStats.dataWrites} />
        </div>

        <div className="rounded-lg border p-4">
          <h3 className="mb-3 text-base font-medium">Top used access points</h3>
          <div className="flex justify-between border-b border-foreground/30 pb-2 text-muted-foreground">
            <span>Name</span>
            <span>Usage</span>
          </div>
          <ul className="pt-1 text-muted-foreground">
            {topAccessPoints.map((point) => (
              <li key={point.name} className="flex justify-between gap-3 py-1.5">
                <span className="truncate">{point.name}</span>
                <span className="tabular-nums">{point.usage}</span>
              </li>
            ))}
          </ul>
        </div>

        <Tabs defaultValue="tool_call" className="min-w-0 self-start md:col-span-2 min-[72rem]:col-span-1">
          <TabsList>
            {activityTabs.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>
            ))}
          </TabsList>
          {activityTabs.map((t) => (
            <TabsContent key={t.value} value={t.value}>
              <DataTable columns={activityColumns} rows={auditLog.filter((e) => e.type === t.value).slice(0, 5)} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}

function InviteForm() {
  const { members: [members, setMembers] } = useStore()
  const [handle, setHandle] = useState('')
  const [error, setError] = useState('')
  const invited = members.slice(seedMembers.length)

  function submit(event: FormEvent) {
    event.preventDefault()
    const invite = createInvite(handle, 'Member', members)
    if ('error' in invite) return setError(invite.error)
    setMembers((all) => [...all, invite.member])
    setHandle('')
  }

  return (
    <form onSubmit={submit} className="max-w-md">
      <Label htmlFor="invite-handle" className="mb-2">Handle</Label>
      <div className="flex gap-2">
        <Input id="invite-handle" required placeholder="name.bsky.social" value={handle} onChange={(e) => { setHandle(e.target.value); setError('') }} />
        <Button type="submit" variant="outline">Invite</Button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
      {invited.length > 0 && <p className="mt-2 text-muted-foreground">Invited {invited.map((m) => m.handle).join(', ')}</p>}
    </form>
  )
}

function PromptCard({ title, prompt }: { title: string; prompt: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="flex flex-col rounded-lg border p-4">
      <p className="mb-3 font-medium">{title}</p>
      <Button variant="outline" size="sm" className="self-start" onClick={copy}>
        {copied ? <Check /> : <Copy />}
        {copied ? 'Copied' : 'Copy prompt'}
      </Button>
    </div>
  )
}

// The onboarding demo starts with every suggested source unconnected, even though the
// seed store has them enabled. Kept at module level so it survives view switches.
const onboardingConnected = new Set<string>()

function GettingStarted() {
  const { connectors: [connectors, setConnectors], agentScopes: [agents], members: [members] } = useStore()
  const [accessOpen, setAccessOpen] = useState(false)
  const recommended = connectors.filter((c) => c.recommended)
  const [, rerender] = useState(0)
  const isConnected = (c: (typeof connectors)[number]) => onboardingConnected.has(c.id) && connectorStatus(c) === 'connected'

  function connect(id: string) {
    onboardingConnected.add(id)
    rerender((n) => n + 1)
    setConnectors((all) =>
      all.map((c) => (c.id === id ? { ...c, enabled: true, steps: c.steps.map((step) => ({ ...step, done: true })) } : c)),
    )
  }

  // A step is done once the store has moved past its seed data.
  const connectDone = recommended.every(isConnected)
  // One connected source is enough to unlock the remaining steps.
  const unlocked = recommended.some(isConnected)
  const steps: { title: string; done: boolean; body: ReactNode }[] = [
    {
      title: 'Set up agent scope',
      done: agents.length > seedAgents.length,
      body: (
        <>
          <p className="mb-3 text-muted-foreground">Choose what your agent can read or write across your connected sources.</p>
          <Button variant="outline" onClick={() => setAccessOpen(true)}>
            Set up agent scope
            <ArrowRight />
          </Button>
          <AgentAccessDialog target={accessOpen ? {} : null} onClose={() => setAccessOpen(false)} />
        </>
      ),
    },
    {
      title: 'Invite members',
      done: members.length > seedMembers.length,
      body: <InviteForm />,
    },
    {
      title: 'Create your apps',
      done: false,
      body: (
        <>
          <div className="grid gap-3">
            {buildPrompts.map((p) => (
              <PromptCard key={p.title} {...p} />
            ))}
          </div>
          <Button asChild variant="link" size="sm" className="mt-3 px-0">
            <Link to="/developers">
              Go to Developer API
              <ArrowRight />
            </Link>
          </Button>
        </>
      ),
    },
  ]

  function Badge({ n, done }: { n: number; done: boolean }) {
    return (
      <span
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs',
          done && 'border-foreground bg-foreground text-background',
        )}
      >
        {done ? <Check className="size-3.5" aria-label="Done" /> : n}
      </span>
    )
  }

  return (
    <section className="grid gap-6">
      <div className="rounded-lg border p-5">
        <div className="mb-4 flex items-center gap-3 text-base font-medium">
          <Badge n={1} done={connectDone} />
          Connect your MCPs
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((c) => (
            <div key={c.id} className="flex items-center gap-3 rounded-lg border p-4">
              <ConnectorIcon id={c.id} />
              <p className="min-w-0 flex-1 truncate font-medium">{c.name}</p>
              {isConnected(c) ? (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Check className="size-4" />
                  Connected
                </span>
              ) : (
                <Button variant="outline" size="sm" onClick={() => connect(c.id)}>Connect</Button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {steps.map((step, i) => (
          <div key={step.title} className={cn('rounded-lg border p-5', !unlocked && 'opacity-50')}>
            <div className="mb-4 flex items-center gap-3 text-base font-medium">
              <Badge n={i + 2} done={step.done} />
              <span className="flex-1">{step.title}</span>
              {!unlocked && <Lock className="size-4" aria-label="Locked" />}
            </div>
            <div inert={!unlocked} className={cn(!unlocked && 'pointer-events-none select-none')}>{step.body}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

// "/" is the landing page; "/?view=activity" shows recent activity instead.
export function Home() {
  const [params] = useSearchParams()

  return (
    <>
      <PageHeader title="Get started" />
      {params.get('view') === 'activity' ? <RecentActivity /> : <GettingStarted />}
    </>
  )
}
