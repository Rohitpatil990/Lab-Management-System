import { AlertTriangle, Boxes, ClipboardList, IndianRupee } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppContext'
import { SectionHeader } from '../components/SectionHeader'
import { StatCard } from '../components/StatCard'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { PageLoader } from '../components/PageLoader'
import { StatusBadge } from '../components/StatusBadge'
import { useSimulatedLoad } from '../lib/useSimulatedLoad'
import { formatCurrency, formatDate } from '../lib/utils'

export default function LabDashboard() {
  const loading = useSimulatedLoad()
  const { currentUser } = useAuth()
  const { scopedData, alerts, equipmentRisk, restockSuggestions } = useAppData()
  const scope = scopedData(currentUser)
  const lab = scope.labs[0]
  const scopedAlerts = alerts.filter((item) => item.labId === currentUser.labId)

  if (loading) return <PageLoader rows={4} />

  return (
    <div>
      <SectionHeader
        eyebrow="Lab Operations"
        title={lab?.name || 'Lab Dashboard'}
        description="Track current lab inventory, budget consumption, issue volumes, predictive maintenance, and smart restock opportunities in one place."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Lab Budget" value={formatCurrency(lab?.allocatedBudget)} helper={`${lab?.budgetUtilization}% utilized`} icon={IndianRupee} />
        <StatCard title="Available Equipment" value={scope.equipment.filter((item) => item.status === 'Available').length} helper="Ready for issue" icon={Boxes} accent="from-emerald-500/25 to-cyan-500/10" />
        <StatCard title="Active Issues" value={scope.issueLogs.filter((item) => !item.actualReturn).length} helper="Current student borrowing" icon={ClipboardList} accent="from-fuchsia-500/25 to-violet-500/10" />
        <StatCard title="Alerts" value={scopedAlerts.length} helper="Low stock, overdue and maintenance events" icon={AlertTriangle} accent="from-amber-500/25 to-orange-500/10" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Maintenance Readiness</CardTitle>
            <CardDescription>Assets most likely to require near-term intervention.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {equipmentRisk.filter((item) => item.labId === currentUser.labId).sort((a, b) => b.riskScore - a.riskScore).slice(0, 5).map((item) => (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">{item.name}</p>
                    <p className="text-sm text-slate-400">{item.id} · next maintenance {formatDate(item.nextMaintenance)}</p>
                  </div>
                  <StatusBadge status={item.priority} />
                </div>
                <div className="mt-3 h-2 rounded-full bg-white/10">
                  <div className="h-2 rounded-full bg-gradient-to-r from-sky-400 to-cyan-400" style={{ width: `${item.riskScore}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Smart Restock Suggestions</CardTitle>
            <CardDescription>Logic-based reorder suggestions based on current stock and thresholds.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {restockSuggestions.filter((item) => item.labId === currentUser.labId).slice(0, 6).map((item) => (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{item.name}</p>
                    <p className="text-sm text-slate-400">Current {item.quantity} {item.unit} · threshold {item.threshold}</p>
                  </div>
                  <StatusBadge status={`Order ${item.recommendedOrder}`} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Pending Borrow Requests</CardTitle>
            <CardDescription>Review and convert requests into issue records using the issue module.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {scope.borrowRequests.map((request) => (
              <div key={request.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{request.equipmentId} · {request.studentName}</p>
                    <p className="text-sm text-slate-400">Requested on {formatDate(request.requestedOn)} · expected return {formatDate(request.expectedReturn)}</p>
                  </div>
                  <StatusBadge status={request.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Operational Notes</CardTitle>
            <CardDescription>Policy reminders derived from the project workflow.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Equipment under maintenance cannot be issued.</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Duplicate issue attempts are blocked automatically.</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Budget validation is enforced before adding equipment or recording maintenance.</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Semester lock prevents operational edits after report freeze.</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
