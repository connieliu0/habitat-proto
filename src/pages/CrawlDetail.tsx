import { Navigate, useParams } from 'react-router-dom'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { connectorStatus } from '@/lib/access'
import { useStore } from '@/store/store'

export function CrawlDetail() {
  const { crawlId } = useParams()
  const { connectors: [connectors, setConnectors] } = useStore()
  const crawl = connectors.find((c) => c.id === crawlId && c.kind === 'crawl')
  if (!crawl?.crawl) return <Navigate to="/connect?tab=crawl" replace />

  const connected = connectorStatus(crawl) === 'connected'
  const setConnected = (value: boolean) =>
    setConnectors((all) =>
      all.map((c) => (c.id === crawl.id ? { ...c, enabled: value, steps: c.steps.map((s) => ({ ...s, done: value, progress: undefined })) } : c)),
    )

  const { domain, schedule, paths, pages, lastCrawl } = crawl.crawl
  const rows: [string, string][] = [
    ['Domain', domain],
    ['Schedule', schedule],
    ['Paths', paths ?? 'Everything'],
    ['Pages', connected && pages !== undefined ? pages.toLocaleString() : '—'],
    ['Last crawled', connected && lastCrawl ? lastCrawl : '—'],
  ]

  return (
    <>
      <PageHeader
        back={{ to: '/connect?tab=crawl', label: 'Back to Crawl' }}
        title={crawl.name}
        badge={<StatusBadge status={connectorStatus(crawl)} />}
        description={crawl.description}
        action={
          connected ? (
            <Button variant="outline" onClick={() => setConnected(false)}>Disconnect</Button>
          ) : (
            <Button onClick={() => setConnected(true)}>Connect</Button>
          )
        }
      />
      <section className="overflow-hidden rounded-[10px] border bg-background pb-1 shadow-xs">
        <div className="mb-1 flex items-center gap-3 border-b px-4 py-3">
          <ConnectorIcon id={crawl.id} className="size-7 rounded-lg" />
          <h3 className="font-semibold">Metadata</h3>
        </div>
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 px-4 py-2.5">
            <span className="font-medium">{label}</span>
            <span className="font-mono text-xs">{value}</span>
          </div>
        ))}
      </section>
    </>
  )
}
