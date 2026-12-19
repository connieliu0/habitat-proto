import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/PageHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AgentIdentities } from './AgentIdentities'
import { AuditLog } from './AuditLog'

const tabs = [
  { value: 'agents', label: 'Agent identities', Content: AgentIdentities },
  { value: 'audit', label: 'Audit log', Content: AuditLog },
]

export function Access() {
  const [params, setParams] = useSearchParams()
  const tab = tabs.find((t) => t.value === params.get('tab'))?.value ?? 'agents'

  return (
    <>
      <PageHeader title="Access & identities" description="Decide what data agents can reach, and see what they did with it." />
      <Tabs value={tab} onValueChange={(value) => setParams({ tab: value }, { replace: true })}>
        <TabsList className="mb-4">
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>
          ))}
        </TabsList>
        {tabs.map(({ value, Content }) => (
          <TabsContent key={value} value={value}>
            <Content />
          </TabsContent>
        ))}
      </Tabs>
    </>
  )
}
