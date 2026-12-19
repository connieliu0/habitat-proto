import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const rowClass =
  'group flex w-full items-center justify-between gap-4 border-b border-foreground/30 py-4 text-left text-base font-medium text-muted-foreground transition-colors hover:text-foreground'

/** Pass `to` to navigate, or `onClick` to open something in place. */
export function ActionRow({ label, to, onClick }: { label: string; to?: string; onClick?: () => void }) {
  const content = (
    <>
      {label}
      <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </>
  )
  return to ? (
    <Link to={to} className={rowClass}>{content}</Link>
  ) : (
    <button type="button" onClick={onClick} className={rowClass}>{content}</button>
  )
}
