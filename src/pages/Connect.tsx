import { useSearchParams } from 'react-router-dom'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Connector, ConnectorKind } from '@/data/types'
import { useStore } from '@/store/store'

const tabs: { value: ConnectorKind; label: string }[] = [
  { value: 'mcp', label: 'MCP' },
  { value: 'api', label: 'API' },
  { value: 'custom', label: 'Custom' },
]

export function Connect() {
  const { connectors: [connectors, setConnectors] } = useStore()
  const [params, setParams] = useSearchParams()
  const tab = tabs.find((t) => t.value === params.get('tab'))?.value ?? 'mcp'

  function toggle(id: string) {
    setConnectors((all) => all.map((c) => (c.id === id ? { ...c, connected: !c.connected } : c)))
  }

  const columns: Column<Connector>[] = [
    {
      header: 'Name',
      cell: (c) => (
        <span className="flex items-center gap-3 font-medium">
          <ConnectorIcon id={c.id} />
          {c.name}
        </span>
      ),
    },
    { header: 'Description', className: 'whitespace-normal', cell: (c) => <span className="text-muted-foreground">{c.description}</span> },
    { header: 'Status', cell: (c) => (c.connected ? <Badge variant="secondary">Connected</Badge> : <Badge variant="outline">Available</Badge>) },
    {
      header: <span className="sr-only">Actions</span>,
      className: 'text-right',
      cell: (c) => (
        <Button variant={c.connected ? 'ghost' : 'outline'} size="sm" onClick={() => toggle(c.id)}>
          {c.connected ? 'Disconnect' : 'Connect'}
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Connect" description="Choose what your agents can reach. Custom sources are crawled and indexed." />
      <Tabs value={tab} onValueChange={(value) => setParams({ tab: value }, { replace: true })}>
        <TabsList className="mb-2">
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((t) => (
          <TabsContent key={t.value} value={t.value}>
            <DataTable columns={columns} rows={connectors.filter((c) => c.kind === t.value)} />
          </TabsContent>
        ))}
      </Tabs>
    </>
  )
}
