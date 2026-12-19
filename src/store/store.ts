import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { AccessConfig, Connector, Member, Org } from '@/data/types'

type State<T> = [T, Dispatch<SetStateAction<T>>]

export type Store = {
  orgs: State<Org[]>
  currentOrgId: State<string>
  connectors: State<Connector[]>
  accessConfigs: State<AccessConfig[]>
  members: State<Member[]>
}

export const StoreContext = createContext<Store | null>(null)

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore must be used inside StoreProvider')
  return store
}
