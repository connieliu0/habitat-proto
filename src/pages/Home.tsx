import { ArrowRight, Check, ChevronDown, Copy, Lock } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AgentAccessDialog } from '@/components/AgentAccessDialog'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { StatCard } from '@/components/StatCard'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  agentIdentities as seedAgents,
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
      <p className="font-medium">{title}</p>
      <p className="mt-1 mb-3 flex-1 text-muted-foreground">{prompt}</p>
      <Button variant="outline" size="sm" className="self-start" onClick={copy}>
        {copied ? <Check /> : <Copy />}
        {copied ? 'Copied' : 'Copy prompt'}
      </Button>
    </div>
  )
}

function GettingStarted() {
  const { connectors: [connectors, setConnectors], agentIdentities: [agents], members: [members] } = useStore()
  const [accessSource, setAccessSource] = useState<string | null>(null)
  const recommended = connectors.filter((c) => c.recommended)

  function connect(id: string) {
    setConnectors((all) =>
      all.map((c) => (c.id === id ? { ...c, enabled: true, steps: c.steps.map((step) => ({ ...step, done: true })) } : c)),
    )
  }

  // A step is done once the store has moved past its seed data.
  const steps: { title: string; done: boolean; body: ReactNode }[] = [
    {
      title: 'Connect your MCPs',
      done: recommended.every((c) => connectorStatus(c) === 'connected'),
      body: (
        <div className="grid gap-4 lg:grid-cols-3">
          {recommended.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-3 rounded-lg border p-4">
              <div className="min-w-0">
                <p className="font-medium">{c.name}</p>
                <p className="text-muted-foreground">{c.description}</p>
              </div>
              {connectorStatus(c) === 'connected' ? (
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
      ),
    },
    {
      title: 'Set up agent identity',
      done: agents.length > seedAgents.length,
      body: (
        <>
          <p className="mb-3 text-muted-foreground">Pick a source to choose what your agent can read or write.</p>
          <div className="grid gap-4 lg:grid-cols-3">
            {recommended.map((c) => (
              <button
                key={c.id}
                type="button"
                className="group/card flex items-center gap-3 rounded-lg border p-4 text-left hover:bg-sidebar"
                onClick={() => setAccessSource(c.id)}
              >
                <ConnectorIcon id={c.id} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{c.name}</span>
                  <span className="block text-muted-foreground">{c.description}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/card:translate-x-0.5" />
              </button>
            ))}
          </div>
          <AgentAccessDialog target={accessSource ? { sourceId: accessSource } : null} onClose={() => setAccessSource(null)} />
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
          <div className="grid gap-4 lg:grid-cols-3">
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

  // Connecting comes first. Once it's done, the other steps unlock and open together.
  const ready = steps[0].done
  const [toggled, setToggled] = useState<Record<number, boolean>>({})

  return (
    <section>
      <h2 className={sectionTitle}>Action items</h2>
      <ol>
        {steps.map((step, i) => {
          const locked = i > 0 && !step.done && !ready
          const openByDefault = i === 0 ? !ready : ready
          return (
            <li key={step.title} className="border-b border-foreground/30">
              <Collapsible open={!locked && (toggled[i] ?? openByDefault)} onOpenChange={(open) => setToggled((all) => ({ ...all, [i]: open }))}>
                <CollapsibleTrigger
                  disabled={locked}
                  className="group flex w-full items-center gap-3 py-4 text-left text-base font-medium text-muted-foreground transition-colors enabled:hover:text-foreground disabled:opacity-50"
                >
                  <span
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs',
                      step.done && 'border-foreground bg-foreground text-background',
                    )}
                  >
                    {step.done ? <Check className="size-3.5" aria-label="Done" /> : i + 1}
                  </span>
                  <span className="flex-1">{step.title}</span>
                  {locked ? (
                    <Lock className="size-4" aria-label="Locked" />
                  ) : (
                    <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
                  )}
                </CollapsibleTrigger>
                <CollapsibleContent className="pb-5 pl-9">{step.body}</CollapsibleContent>
              </Collapsible>
            </li>
          )
        })}
      </ol>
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
