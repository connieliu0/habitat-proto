import { Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ActionRow } from '@/components/ActionRow'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { SectionLabel } from '@/components/SectionLabel'
import { StatCard } from '@/components/StatCard'
import { Button } from '@/components/ui/button'
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { activity, buildPrompts, dailyActivity, topAccessPoints, weeklyStats } from '@/data/mock'
import type { ActivityEntry } from '@/data/types'
import { useStore } from '@/store/store'

const activityColumns: Column<ActivityEntry>[] = [
  { header: 'Time', cell: (row) => <span className="font-mono text-xs">{row.time}</span> },
  { header: 'MCP tool', cell: (row) => <span className="font-mono text-xs">{row.tool}</span> },
  { header: 'Source', cell: (row) => row.source },
  { header: 'Data touched', cell: (row) => row.data },
]

const chartConfig = {
  reads: { label: 'Reads', color: 'oklch(0.3 0 0)' },
  writes: { label: 'Writes', color: 'oklch(0.75 0 0)' },
} satisfies ChartConfig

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

export function Home() {
  const { connectors: [connectors, setConnectors] } = useStore()
  const [monitorOpen, setMonitorOpen] = useState(false)
  const recommended = connectors.filter((c) => c.recommended)

  function connect(id: string) {
    setConnectors((all) => all.map((c) => (c.id === id ? { ...c, connected: true } : c)))
  }

  return (
    <>
      <PageHeader title="Home" />

      <section className="mb-7">
        <SectionLabel>Recent activity</SectionLabel>
        <div className="grid gap-4 md:grid-cols-[minmax(150px,auto)_1fr] min-[72rem]:grid-cols-[168px_230px_1fr] min-[72rem]:gap-5">
          <div className="grid gap-4 min-[72rem]:gap-5">
            <StatCard label="Reads this week" {...weeklyStats.reads} />
            <StatCard label="Writes this week" {...weeklyStats.writes} />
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

          <DataTable
            columns={activityColumns}
            rows={activity.slice(0, 5)}
            className="self-start md:col-span-2 min-[72rem]:col-span-1"
          />
        </div>
      </section>

      <section>
        <SectionLabel>Action items</SectionLabel>
        <ActionRow label="Connect your MCPs" to="/connect" />
        <ActionRow label="Configure your data layer" to="/configure" />
        <ActionRow label="Invite members" to="/members" />
        <ActionRow label="Monitor your activity" onClick={() => setMonitorOpen(true)} />
      </section>

      <section className="mt-10">
        <SectionLabel>Recommended connections</SectionLabel>
        <div className="grid gap-4 lg:grid-cols-3">
          {recommended.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-3 rounded-lg border p-4">
              <div className="min-w-0">
                <p className="font-medium">{c.name}</p>
                <p className="text-muted-foreground">{c.description}</p>
              </div>
              {c.connected ? (
                <Button asChild variant="ghost" size="sm">
                  <Link to={`/connect?tab=${c.kind}`}>Connected</Link>
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={() => connect(c.id)}>Connect</Button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <SectionLabel>Build and connect prompts</SectionLabel>
        <div className="grid gap-4 lg:grid-cols-3">
          {buildPrompts.map((p) => (
            <PromptCard key={p.title} {...p} />
          ))}
        </div>
      </section>

      <Sheet open={monitorOpen} onOpenChange={setMonitorOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>Activity</SheetTitle>
            <SheetDescription>Reads and writes over the past 7 days, and recent tool calls.</SheetDescription>
          </SheetHeader>
          <div className="space-y-6 px-4 pb-6">
            <ChartContainer config={chartConfig} className="aspect-auto h-56 w-full">
              <BarChart data={dailyActivity}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={40} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="reads" fill="var(--color-reads)" radius={3} />
                <Bar dataKey="writes" fill="var(--color-writes)" radius={3} />
              </BarChart>
            </ChartContainer>
            <DataTable columns={activityColumns} rows={activity} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
