import { cn } from '../../lib/utils'

const variants = {
  default: 'bg-primary/20 text-sky-200 border-sky-400/20',
  success: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/20',
  warning: 'bg-amber-500/20 text-amber-200 border-amber-400/20',
  danger: 'bg-red-500/20 text-red-200 border-red-400/20',
  neutral: 'bg-white/5 text-slate-200 border-white/10',
}

export function Badge({ children, variant = 'default', className }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  )
}
