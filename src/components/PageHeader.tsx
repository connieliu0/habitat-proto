import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function PageHeader({
  title,
  description,
  action,
  back,
  badge,
}: {
  title: string
  description?: string
  action?: ReactNode
  back?: { to: string; label: string }
  badge?: ReactNode
}) {
  return (
    <header className={back ? 'mb-6' : 'mb-4'}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          {back && (
            <Link to={back.to} aria-label={back.label} className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-3.5" />
            </Link>
          )}
          <h1 className="text-[22px] font-semibold tracking-tight">{title}</h1>
          {badge}
        </div>
        {action}
      </div>
      {description && <p className="mt-1 text-muted-foreground">{description}</p>}
    </header>
  )
}
