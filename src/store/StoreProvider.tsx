import { useState, type ReactNode } from 'react'
import { apps } from '@/data/apps'
import * as mock from '@/data/mock'
import { StoreContext } from './store'

/** In-memory state so prototype edits survive navigation. Resets on reload. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const store = {
    orgs: useState(mock.orgs),
    currentOrgId: useState(mock.orgs[0].id),
    connectors: useState(mock.connectors),
    apps: useState(apps),
    agentIdentities: useState(mock.agentIdentities),
    members: useState(mock.members),
  }
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}
