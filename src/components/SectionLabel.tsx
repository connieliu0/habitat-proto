import type { ReactNode } from 'react'

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="mb-4 text-[13px] text-muted-foreground">{children}</h2>
}
