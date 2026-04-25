import { Badge } from './ui/badge'

export function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase()
  const variant = normalized.includes('available') || normalized.includes('closed') || normalized.includes('returned')
    ? 'success'
    : normalized.includes('maintenance') || normalized.includes('critical') || normalized.includes('overdue')
    ? 'danger'
    : normalized.includes('use') || normalized.includes('pending') || normalized.includes('high')
    ? 'warning'
    : 'neutral'

  return <Badge variant={variant}>{status}</Badge>
}
