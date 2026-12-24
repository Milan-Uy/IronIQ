"use client"

import { cn } from "@/lib/utils"

/** Pick one of a few. Native radios underneath, so keyboard and forms work as expected. */
export function OptionGroup({
  legend,
  name,
  options,
  className,
  ...props
}: {
  legend: string
  name: string
  options: { value: string; label: string }[]
  className?: string
} & (
  | { value: string | null; onValueChange: (value: string) => void }
  | { defaultValue?: string }
)) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className={cn("grid gap-2", className)}>
        {options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-10 cursor-pointer items-center justify-center rounded-lg border border-input px-3 py-2 text-center text-sm text-muted-foreground transition-colors hover:text-foreground has-checked:border-primary has-checked:bg-primary/15 has-checked:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              className="sr-only"
              {...("onValueChange" in props
                ? { checked: props.value === o.value, onChange: () => props.onValueChange(o.value) }
                : { defaultChecked: props.defaultValue === o.value })}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
