import { Braces, Cloud, Globe, Hash, LifeBuoy, ListTree, Phone, Plug, Users, type LucideIcon } from 'lucide-react'
import { siGithub, siGoogledrive, siLinear, siNotion, siPostgresql, siStripe, type SimpleIcon } from 'simple-icons'
import { cn } from '@/lib/utils'

const brands: Record<string, SimpleIcon> = {
  notion: siNotion,
  linear: siLinear,
  gdrive: siGoogledrive,
  github: siGithub,
  postgres: siPostgresql,
  stripe: siStripe,
}

// Generic sources, plus Slack, Salesforce, Gong and Workday, which simple-icons does not include.
const generic: Record<string, LucideIcon> = {
  slack: Hash,
  salesforce: Cloud,
  gong: Phone,
  workday: Users,
  rest: Braces,
  helpcenter: LifeBuoy,
  website: Globe,
  sitemap: ListTree,
}

export function ConnectorIcon({ id, className }: { id: string; className?: string }) {
  if (id === 'habitat') {
    return (
      <span aria-hidden className={cn('flex size-8 shrink-0 items-center justify-center rounded-md bg-primary font-semibold text-primary-foreground', className)}>
        H
      </span>
    )
  }
  const brand = brands[id]
  const Icon = generic[id] ?? Plug
  return (
    <span aria-hidden className={cn('flex size-8 shrink-0 items-center justify-center rounded-md border text-foreground/70', className)}>
      {brand ? (
        <svg viewBox="0 0 24 24" className="size-4 fill-current">
          <path d={brand.path} />
        </svg>
      ) : (
        <Icon className="size-4" />
      )}
    </span>
  )
}
