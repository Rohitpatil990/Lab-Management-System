import { cn } from '../../lib/utils'

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-white/10 bg-card/85 p-5 text-card-foreground shadow-glow backdrop-blur-xl',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className, children }) {
  return <div className={cn('mb-4 flex flex-col gap-1', className)}>{children}</div>
}

export function CardTitle({ className, children }) {
  return <h3 className={cn('text-lg font-semibold tracking-tight', className)}>{children}</h3>
}

export function CardDescription({ className, children }) {
  return <p className={cn('text-sm text-slate-400', className)}>{children}</p>
}

export function CardContent({ className, children }) {
  return <div className={cn('', className)}>{children}</div>
}
