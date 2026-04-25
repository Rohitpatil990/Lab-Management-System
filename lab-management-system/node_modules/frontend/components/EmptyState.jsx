import { Inbox } from 'lucide-react'
import { Card } from './ui/card'

export function EmptyState({ title = 'No records found', description = 'Try adjusting filters or adding new records.' }) {
  return (
    <Card className="border-dashed text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-slate-300">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </Card>
  )
}
