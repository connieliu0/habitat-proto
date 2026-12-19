import { ArrowDown, ArrowUp } from 'lucide-react'

export function StatCard({ label, value, change }: { label: string; value: number; change: number }) {
  const Arrow = change < 0 ? ArrowDown : ArrowUp
  return (
    <div className="flex flex-col justify-center rounded-lg border p-4">
      <p className="text-muted-foreground">{label}</p>
      <p className="mt-1 text-[26px] leading-tight font-semibold tracking-tight">{value.toLocaleString('en-US')}</p>
      <p className="mt-1 flex items-center gap-1 text-muted-foreground">
        <Arrow className="size-3 shrink-0" aria-label={change < 0 ? 'down' : 'up'} />
        {Math.abs(change)}% vs last week
      </p>
    </div>
  )
}
