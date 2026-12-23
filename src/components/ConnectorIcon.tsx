import { Globe, Hash, LifeBuoy, ListTree, Plug, type LucideIcon } from 'lucide-react'
import { siFigma, siGoogledrive, siNotion, type SimpleIcon } from 'simple-icons'
import { cn } from '@/lib/utils'

const brands: Record<string, SimpleIcon> = {
  notion: siNotion,
  gdrive: siGoogledrive,
  figma: siFigma,
}

// Slack is not in simple-icons; crawl sources use generic icons.
const generic: Record<string, LucideIcon> = {
  slack: Hash,
  helpcenter: LifeBuoy,
  website: Globe,
  sitemap: ListTree,
}

export function ConnectorIcon({ id, className }: { id: string; className?: string }) {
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
