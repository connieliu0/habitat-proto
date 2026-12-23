import { useState } from 'react'
import { AgentAccessDialog, type AccessTarget } from '@/components/AgentAccessDialog'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { AgentScopes } from './AgentScopes'

export function Access() {
  const [target, setTarget] = useState<AccessTarget | null>(null)

  return (
    <>
      <PageHeader
        title="Access & scopes"
        action={<Button onClick={() => setTarget({})}>Create agent scope</Button>}
      />
      <AgentScopes />
      <AgentAccessDialog target={target} onClose={() => setTarget(null)} />
    </>
  )
}
