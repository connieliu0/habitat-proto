import { Check, MoreHorizontal } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AppIcon } from '@/components/AppIcon'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { connectorUsage } from '@/data/mock'
import type { Connector, ConnectorKind, HabitatApp } from '@/data/types'
import { connectorStatus } from '@/lib/access'
import { useStore } from '@/store/store'

const tabs: { value: ConnectorKind | 'apps'; label: string }[] = [
  { value: 'mcp', label: 'MCP' },
  { value: 'apps', label: 'App' },
  { value: 'crawl', label: 'Crawl' },
]

/** Every tab uses these columns, at the same widths. */
function columns<T>({ name, usage, action }: Record<'name' | 'usage' | 'action', (row: T) => React.ReactNode>): Column<T>[] {
  return [
    { header: 'Name', className: 'w-3/5 whitespace-normal', cell: name },
    { header: 'Usage', className: 'w-1/5', cell: usage },
    { header: 'Action', className: 'w-1/5', cell: action },
  ]
}

function Name({ icon, title, detail }: { icon: React.ReactNode; title: React.ReactNode; detail: string }) {
  return (
    <div className="flex items-center gap-3">
      {icon}
      <div>
        <div className="font-medium">{title}</div>
        <p className="text-muted-foreground">{detail}</p>
      </div>
    </div>
  )
}

const none = <span className="text-muted-foreground">—</span>

/** The same in every table. */
const connectedLabel = (
  <span className="flex items-center gap-1.5 text-muted-foreground">
    <Check className="size-4" />
    Connected
  </span>
)

export function Connect() {
  const { connectors: [connectors, setConnectors], apps: [apps], members: [members] } = useStore()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const tab = tabs.find((t) => t.value === params.get('tab'))?.value ?? 'mcp'

  function setConnected(id: string, connected: boolean) {
    setConnectors((all) =>
      all.map((c) => (c.id === id ? { ...c, enabled: connected, steps: c.steps.map((s) => ({ ...s, done: connected, progress: undefined })) } : c)),
    )
  }

  const connectorColumns = columns<Connector>({
    name: (c) => (
      <Name
        icon={<ConnectorIcon id={c.id} />}
        title={c.crawl ? <Link to={`/connect/crawls/${c.id}`} className="underline-offset-4 hover:underline">{c.name}</Link> : c.name}
        detail={c.description}
      />
    ),
    usage: (c) =>
      connectorStatus(c) !== 'connected'
        ? none
        : c.crawl?.pages !== undefined
          ? `${c.crawl.pages.toLocaleString()} pages`
          : `${connectorUsage[c.id] ?? 0} calls this week`,
    action: (c) =>
      connectorStatus(c) === 'connected' ? (
        <div className="flex items-center gap-1">
          {connectedLabel}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={`Options for ${c.name}`}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setConnected(c.id, false)}>Disconnect</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setConnected(c.id, true)}>Connect</Button>
      ),
  })

  const appColumns = columns<HabitatApp>({
    name: (a) => (
      <Name
        icon={<AppIcon icon={a.icon} />}
        title={<Link to={`/connect/apps/${a.id}`} className="underline-offset-4 hover:underline">{a.name}</Link>}
        detail={`Built by ${a.developer}`}
      />
    ),
    usage: (a) =>
      a.approval === 'approved'
        ? `${members.filter((m) => a.userIds.includes(m.id)).length} members`
        : none,
    // Apps ask for data, so an admin reviews the request before connecting.
    action: (a) =>
      a.approval === 'approved' ? (
        connectedLabel
      ) : a.approval === 'pending' ? (
        <Button variant="outline" size="sm">Review</Button>
      ) : (
        <span className="text-muted-foreground">{a.approval === 'rejected' ? 'Rejected' : 'Revoked'}</span>
      ),
  })

  return (
    <>
      <PageHeader title="Connect" description="Bring data in with connectors, and approve the apps that use it." />
      <Tabs value={tab} onValueChange={(value) => setParams({ tab: value }, { replace: true })}>
        <TabsList className="mb-4">
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((t) => (
          <TabsContent key={t.value} value={t.value}>
            {t.value === 'apps' ? (
              <DataTable columns={appColumns} rows={apps} onRowClick={(a) => navigate(`/connect/apps/${a.id}`)} />
            ) : (
              <DataTable
                columns={connectorColumns}
                rows={connectors.filter((c) => c.kind === t.value)}
                onRowClick={t.value === 'crawl' ? (c) => navigate(`/connect/crawls/${c.id}`) : undefined}
              />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </>
  )
}
