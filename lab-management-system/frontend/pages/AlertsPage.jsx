import { BellRing, Siren, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppContext'
import { SectionHeader } from '../components/SectionHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { PageLoader } from '../components/PageLoader'
import { EmptyState } from '../components/EmptyState'
import { StatusBadge } from '../components/StatusBadge'
import { useSimulatedLoad } from '../lib/useSimulatedLoad'
import { formatDate } from '../lib/utils'

export default function AlertsPage() {
  const loading = useSimulatedLoad()
  const { currentUser } = useAuth()
  const { alerts } = useAppData()
  const visibleAlerts = currentUser?.role === 'Lab In-Charge' ? alerts.filter((item) => item.labId === currentUser.labId) : alerts

  if (loading) return <PageLoader rows={5} />

  return (
    <div>
      <SectionHeader
        eyebrow="Alerts Center"
        title="Dynamic Notifications & Alerts"
        description="Monitor low-stock items, maintenance deadlines, overdue returns, and budget pressure events as they are calculated from current operational data."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 pt-5">
            <div className="rounded-2xl bg-red-500/15 p-3 text-red-300"><Siren className="h-5 w-5" /></div>
            <div><p className="text-sm text-slate-400">Critical</p><p className="text-2xl font-bold text-white">{visibleAlerts.filter((item) => item.severity === 'Critical').length}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-5">
            <div className="rounded-2xl bg-amber-500/15 p-3 text-amber-300"><BellRing className="h-5 w-5" /></div>
            <div><p className="text-sm text-slate-400">High / Medium</p><p className="text-2xl font-bold text-white">{visibleAlerts.filter((item) => item.severity !== 'Critical').length}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-5">
            <div className="rounded-2xl bg-cyan-500/15 p-3 text-cyan-300"><Sparkles className="h-5 w-5" /></div>
            <div><p className="text-sm text-slate-400">Automation</p><p className="text-2xl font-bold text-white">Live Rules Engine</p></div>
          </CardContent>
        </Card>
      </div>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Alert Feed</CardTitle>
          <CardDescription>Each alert is generated from current inventory, issue, maintenance, or budget rules.</CardDescription>
        </CardHeader>
        <CardContent>
          {visibleAlerts.length ? (
            <div className="space-y-3">
              {visibleAlerts.map((alert) => (
                <div key={alert.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="font-semibold text-white">{alert.title}</p>
                      <p className="mt-2 text-sm text-slate-400">{alert.description}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.3em] text-slate-500">{alert.type} · {formatDate(alert.createdAt)}</p>
                    </div>
                    <StatusBadge status={alert.severity} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No active alerts" description="All monitored lab conditions are within normal operating thresholds." />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
