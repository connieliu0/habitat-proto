import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { DataTable, type Column } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { SectionLabel } from '@/components/SectionLabel'
import { StatusBadge } from '@/components/StatusBadge'
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { auditLog, dailyActivity } from '@/data/mock'
import type { AuditEntry } from '@/data/types'
import { useStore } from '@/store/store'

const chartConfig = {
  toolCalls: { label: 'Agent tool calls', color: 'oklch(0.3 0 0)' },
  dataWrites: { label: 'Data writes', color: 'oklch(0.75 0 0)' },
} satisfies ChartConfig

export function AuditLog() {
  const { agentScopes: [agents] } = useStore()
  const [type, setType] = useState('all')
  const [agentId, setAgentId] = useState('all')
  const rows = auditLog.filter((e) => (type === 'all' || e.type === type) && (agentId === 'all' || e.agentId === agentId))

  const columns: Column<AuditEntry>[] = [
    { header: 'Time', cell: (e) => <span className="font-mono text-xs">{e.time}<span className="block text-muted-foreground">{e.date}</span></span> },
    { header: 'Agent', className: 'whitespace-normal', cell: (e) => agents.find((a) => a.id === e.agentId)?.name },
    { header: 'Type', className: 'whitespace-normal', cell: (e) => (e.type === 'tool_call' ? 'Tool call' : 'Data write') },
    { header: 'MCP tool', cell: (e) => <span className="font-mono text-xs">{e.tool}</span> },
    { header: 'Data touched', className: 'whitespace-normal', cell: (e) => `${e.source} · ${e.data}` },
    { header: 'Result', className: 'pl-1', cell: (e) => <StatusBadge status={e.result} /> },
  ]

  return (
    <>
      <PageHeader title="Audit log" description="See what agents did with the data they can reach." />
      <SectionLabel>Past 7 days</SectionLabel>
      <ChartContainer config={chartConfig} className="mb-8 aspect-auto h-52 w-full">
        <BarChart data={dailyActivity}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} width={40} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="toolCalls" fill="var(--color-toolCalls)" radius={3} isAnimationActive={false} />
          <Bar dataKey="dataWrites" fill="var(--color-dataWrites)" radius={3} isAnimationActive={false} />
        </BarChart>
      </ChartContainer>
      <div className="mb-4 flex flex-wrap gap-2">
        <Select value={type} onValueChange={setType}>
          <SelectTrigger size="sm" className="w-40" aria-label="Filter by type"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="tool_call">Agent tool calls</SelectItem>
            <SelectItem value="data_write">Data writes</SelectItem>
          </SelectContent>
        </Select>
        <Select value={agentId} onValueChange={setAgentId}>
          <SelectTrigger size="sm" className="w-52" aria-label="Filter by agent"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All agents</SelectItem>
            {agents.map((a) => (
              <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <DataTable columns={columns} rows={rows} empty="No matching activity." />
    </>
  )
}
