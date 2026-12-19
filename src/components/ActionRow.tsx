import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ActionRow({ label, detail, to }: { label: string; detail?: string; to: string }) {
  return (
    <Link
      to={to}
      className="group flex w-full items-center justify-between gap-4 border-b border-foreground/30 py-4 text-base font-medium text-muted-foreground transition-colors hover:text-foreground"
    >
      <span>
        {label}
        {detail && <span className="block text-[13px] font-normal text-muted-foreground">{detail}</span>}
      </span>
      <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}
