import { Check, Circle } from 'lucide-react'
import { useState } from 'react'
import { ConnectorIcon } from '@/components/ConnectorIcon'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import type { Connector, SetupStep } from '@/data/types'
import { connectorStatus } from '@/lib/access'
import { useStore } from '@/store/store'

export function ConnectorCard({ connector }: { connector: Connector }) {
  const { connectors: [, setConnectors] } = useStore()
  const [reminded, setReminded] = useState(false)
  const { id, name, description, enabled, steps } = connector

  const update = (patch: Partial<Connector>) => setConnectors((all) => all.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  const complete = (step: SetupStep) => update({ steps: steps.map((s) => (s === step ? { ...s, done: true } : s)) })

  function disconnect() {
    // Reconnecting starts setup over.
    update({ enabled: false, steps: steps.map(({ label, owner }) => ({ label, owner, done: false })) })
    setReminded(false)
  }

  return (
    <article aria-label={name} className="flex flex-col rounded-lg border p-4">
      <div className="flex items-start gap-3">
        <ConnectorIcon id={id} />
        <div className="min-w-0 flex-1">
          <h3 className="font-medium">{name}</h3>
          <p className="text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="mt-3">
        <StatusBadge status={connectorStatus(connector)} />
      </div>
      <ul className="my-4 flex-1 space-y-2 border-t pt-3">
        {steps.map((step) => (
          <li key={step.label} className="flex min-h-8 items-center gap-2">
            {step.done ? <Check className="size-3.5 shrink-0" aria-label="Done" /> : <Circle className="size-3.5 shrink-0 text-muted-foreground" aria-label="To do" />}
            <span className="min-w-0 flex-1">
              {step.label}
              <span className="block text-xs text-muted-foreground">
                {step.owner === 'admin' ? 'Admin' : 'Users'}
                {step.progress && ` · ${step.progress}`}
              </span>
            </span>
            {enabled && !step.done && (step.owner === 'admin' ? (
              <Button variant="outline" size="sm" onClick={() => complete(step)}>Complete</Button>
            ) : (
              <Button variant="outline" size="sm" disabled={reminded} onClick={() => setReminded(true)}>
                {reminded ? 'Reminded' : 'Remind'}
              </Button>
            ))}
          </li>
        ))}
      </ul>
      <Button variant={enabled ? 'ghost' : 'outline'} size="sm" className="self-start" onClick={() => (enabled ? disconnect() : update({ enabled: true }))}>
        {enabled ? 'Disconnect' : 'Connect'}
      </Button>
    </article>
  )
}
