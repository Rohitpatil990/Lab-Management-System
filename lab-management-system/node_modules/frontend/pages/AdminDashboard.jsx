import { useMemo } from 'react'
import { Activity, AlertTriangle, Boxes, IndianRupee, PackageCheck, Wrench } from 'lucide-react'
import { Bar, BarChart, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAppData } from '../context/AppContext'
import { SectionHeader } from '../components/SectionHeader'
import { StatCard } from '../components/StatCard'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { PageLoader } from '../components/PageLoader'
import { StatusBadge } from '../components/StatusBadge'
import { useSimulatedLoad } from '../lib/useSimulatedLoad'
import { formatCurrency, formatDate } from '../lib/utils'

const pieColors = ['#38bdf8', '#22c55e', '#ef4444']

export default function AdminDashboard() {
  const loading = useSimulatedLoad()
  const { labsWithBudget, alerts, issueLogs, activities, equipment, monthlyBorrowing, equipmentRisk } = useAppData()

  const budgetChart = labsWithBudget.map((lab) => ({ name: lab.code, budget: lab.allocatedBudget, used: lab.budgetUsed }))
  const equipmentStatus = useMemo(() => {
    const buckets = ['Available', 'In Use', 'Under Maintenance']
    return buckets.map((status) => ({ name: status, value: equipment.filter((item) => item.status === status).length }))
  }, [equipment])

  if (loading) return <PageLoader rows={4} />

  const totalBudget = labsWithBudget.reduce((sum, item) => sum + item.allocatedBudget, 0)
  const totalUsed = labsWithBudget.reduce((sum, item) => sum + item.budgetUsed, 0)

  return (
    <div>
      <SectionHeader
        eyebrow="Admin Command Center"
        title="System-wide Dashboard"
        description="Monitor cross-laboratory budgets, active alerts, issue history, maintenance readiness, and semester asset visibility from one premium operations console."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Budget" value={formatCurrency(totalBudget)} helper="Across all ECS labs" icon={IndianRupee} />
        <StatCard title="Budget Used" value={formatCurrency(totalUsed)} helper="Purchase + maintenance expenses" icon={PackageCheck} accent="from-emerald-500/25 to-cyan-500/10" />
        <StatCard title="Active Alerts" value={alerts.length} helper="Dynamic low-stock, overdue and maintenance alerts" icon={AlertTriangle} accent="from-amber-500/25 to-orange-500/10" />
        <StatCard title="Issued Equipment" value={issueLogs.filter((item) => !item.actualReturn).length} helper="Currently borrowed assets" icon={Boxes} accent="from-fuchsia-500/25 to-violet-500/10" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle>Budget Allocation vs Utilization</CardTitle>
            <CardDescription>Bar chart of semester budget allocation by lab.</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetChart}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="budget" fill="#38bdf8" radius={[10, 10, 0, 0]} />
                <Bar dataKey="used" fill="#1d4ed8" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Equipment Status Distribution</CardTitle>
            <CardDescription>Pie chart for equipment lifecycle visibility.</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={equipmentStatus} innerRadius={70} outerRadius={100} paddingAngle={4} dataKey="value">
                  {equipmentStatus.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Borrowing Trends</CardTitle>
            <CardDescription>Line chart summarizing borrowing volume across recent months.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyBorrowing}>
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="issues" stroke="#22d3ee" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Predictive Maintenance Priorities</CardTitle>
            <CardDescription>Logic-based simulation prioritizing assets by maintenance risk score.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {equipmentRisk.slice().sort((a, b) => b.riskScore - a.riskScore).slice(0, 5).map((item) => (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{item.name}</p>
                    <p className="text-sm text-slate-400">{item.id} · next maintenance {formatDate(item.nextMaintenance)}</p>
                  </div>
                  <StatusBadge status={`${item.priority} Risk`} />
                </div>
                <div className="mt-3 h-2 rounded-full bg-white/10">
                  <div className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" style={{ width: `${item.riskScore}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Cross-module audit-friendly activity feed.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {activities.map((item) => (
              <div key={item.id} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="rounded-2xl bg-primary/15 p-2 text-sky-200"><Activity className="h-4 w-4" /></div>
                <div>
                  <p className="font-medium text-white">{item.title}</p>
                  <p className="text-sm text-slate-400">{item.description}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.time}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>High-Priority Alerts</CardTitle>
            <CardDescription>Alerts generated dynamically from system rules.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.slice(0, 6).map((alert) => (
              <div key={alert.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-white">{alert.title}</p>
                  <StatusBadge status={alert.severity} />
                </div>
                <p className="mt-2 text-sm text-slate-400">{alert.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
