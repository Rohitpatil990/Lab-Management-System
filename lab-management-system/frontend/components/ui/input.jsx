import { cn } from '../../lib/utils'

export function Input({ className, error, ...props }) {
  return (
    <input
      className={cn(
        'flex h-11 w-full rounded-xl border bg-slate-950/40 px-3 py-2 text-sm text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/70',
        error ? 'border-red-500 ring-1 ring-red-500/30' : 'border-white/10',
        className
      )}
      {...props}
    />
  )
}
