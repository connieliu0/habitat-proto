import { Braces, Cloud, Globe, Hash, LifeBuoy, ListTree, Plug, type LucideIcon } from 'lucide-react'
import { siGithub, siGoogledrive, siLinear, siNotion, siPostgresql, siStripe, type SimpleIcon } from 'simple-icons'

const brands: Record<string, SimpleIcon> = {
  notion: siNotion,
  linear: siLinear,
  gdrive: siGoogledrive,
  github: siGithub,
  postgres: siPostgresql,
  stripe: siStripe,
}

// Generic sources, plus Slack and Salesforce, which simple-icons does not include.
const generic: Record<string, LucideIcon> = {
  slack: Hash,
  salesforce: Cloud,
  rest: Braces,
  helpcenter: LifeBuoy,
  website: Globe,
  sitemap: ListTree,
}

export function ConnectorIcon({ id }: { id: string }) {
  const brand = brands[id]
  const Icon = generic[id] ?? Plug
  return (
    <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-md border text-foreground/70">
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
