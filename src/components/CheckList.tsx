import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

export type CheckOption = { value: string; label: string; hint?: string; disabled?: boolean }

export function CheckList({ legend, options, value, onChange }: {
  legend: string
  options: CheckOption[]
  value: string[]
  onChange: (next: string[]) => void
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      {options.map((option) => (
        <Label key={option.value} className="font-normal">
          <Checkbox
            disabled={option.disabled}
            checked={value.includes(option.value)}
            onCheckedChange={(checked) =>
              onChange(checked ? [...value, option.value] : value.filter((v) => v !== option.value))
            }
          />
          <span className={option.disabled ? 'text-muted-foreground' : undefined}>
            {option.label}
            {option.hint && <span className="text-muted-foreground"> · {option.hint}</span>}
          </span>
        </Label>
      ))}
    </fieldset>
  )
}
