import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export const inputClass =
  'w-full rounded-xl border border-line bg-sunken px-4 py-3 text-base outline-none transition-colors ' +
  'placeholder:text-muted focus:border-accent aria-[invalid=true]:border-danger'

/** Label + control + error, wired with aria-invalid/aria-describedby. */
export function Field({
  label,
  error,
  children,
  className,
}: {
  label: string
  error?: string
  className?: string
  children: (props: {
    id: string
    'aria-invalid': boolean
    'aria-describedby'?: string
  }) => ReactNode
}) {
  const id = useId()
  const errId = `${id}-err`
  return (
    <div className={cn('grid gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errId : undefined,
      })}
      {error && (
        <p id={errId} className="text-danger text-sm">
          {error}
        </p>
      )}
    </div>
  )
}
