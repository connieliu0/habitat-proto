import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function AppIcon({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span aria-hidden className={cn('flex size-8 shrink-0 items-center justify-center rounded-md border bg-background text-foreground/70', className)}>
      <Icon className="size-1/2" />
    </span>
  )
}
