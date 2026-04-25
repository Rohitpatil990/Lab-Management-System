import { Download, FileText } from 'lucide-react'
import { Bar, BarChart, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppContext'
import { SectionHeader } from '../components/SectionHeader'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { PageLoader } from '../components/PageLoader'
import { useSimulatedLoad } from '../lib/useSimulatedLoad'
import { exportCsv, formatCurrency } from '../lib/utils'

const colors = ['#38bdf8', '#22c55e', '#ef4444']

export default function ReportsPage() {
  const loading = useSimulatedLoad()
  const { currentUser } = useAuth()
  const { scopedData, labsWithBudget, equipment, issueLogs, maintenanceLogs, monthlyBorrowing, activities } = useAppData()
  const scope = scopedData(currentUser)
  const budgetChart = (currentUser?.role === 'Lab In-Charge' ? labsWithBudget.filter((lab) => lab.id === currentUser.labId) : labsWithBudget).map((lab) => ({ name: lab.code, budget: lab.allocatedBudget, used: lab.budgetUsed }))
  const statusPie = ['Available', 'In Use', 'Under Maintenance'].map((status) => ({ name: status, value: (currentUser?.role === 'Lab In-Charge' ? scope.equipment : equipment).filter((item) => item.status === status).length }))

  const exportAssetReport = () => {
    exportCsv('asset-report.csv', [['Equipment ID', 'Name', 'Lab', 'Status', 'Cost'], ...scope.equipment.map((item) => [item.id, item.name, item.labId, item.status, item.cost])])
  }

  const exportMaintenanceReport = () => {
    exportCsv('maintenance-report.csv', [['Maintenance ID', 'Equipment ID', 'Vendor', 'Date', 'Cost', 'Status'], ...scope.maintenanceLogs.map((item) => [item.id, item.equipmentId, item.vendor, item.date, item.cost, item.status])])
  }

  const exportBudgetReport = () => {
    const labs = currentUser?.role === 'Lab In-Charge' ? labsWithBudget.filter((lab) => lab.id === currentUser.labId) : labsWithBudget
    exportCsv('budget-report.csv', [['Lab', 'Allocated Budget', 'Used', 'Remaining'], ...labs.map((lab) => [lab.name, lab.allocatedBudget, lab.budgetUsed, lab.budgetRemaining])])
  }

  if (loading) return <PageLoader rows={5} />

  return (
    <div>
      <SectionHeader
        eyebrow="Reports & Analytics"
        title="Semester Reporting Suite"
        description="Generate audit-friendly summaries for asset value, maintenance history, borrowing trends, budget allocation, and activity logs."
        actions={
          <>
            <Button variant="secondary" onClick={exportAssetReport}><Download className="h-4 w-4" /> Asset CSV</Button>
            <Button variant="secondary" onClick={exportMaintenanceReport}><Download className="h-4 w-4" /> Maintenance CSV</Button>
            <Button onClick={exportBudgetReport}><FileText className="h-4 w-4" /> Budget CSV</Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle>Budget Per Lab</CardTitle>
            <CardDescription>Bar chart for budget allocation and utilization.</CardDescription>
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
            <CardTitle>Equipment Status</CardTitle>
            <CardDescription>Pie chart for current equipment status mix.</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusPie} dataKey="value" innerRadius={70} outerRadius={100} paddingAngle={4}>
                  {statusPie.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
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
            <CardDescription>Line chart of issue activity by month.</CardDescription>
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
            <CardTitle>Semester Snapshot</CardTitle>
            <CardDescription>Summary values included in the downloadable reports.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Total asset value: <span className="font-semibold text-white">{formatCurrency(scope.equipment.reduce((sum, item) => sum + item.cost, 0))}</span></div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Budget allocated: <span className="font-semibold text-white">{formatCurrency((currentUser?.role === 'Lab In-Charge' ? labsWithBudget.filter((lab) => lab.id === currentUser.labId) : labsWithBudget).reduce((sum, item) => sum + item.allocatedBudget, 0))}</span></div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Budget used: <span className="font-semibold text-white">{formatCurrency((currentUser?.role === 'Lab In-Charge' ? labsWithBudget.filter((lab) => lab.id === currentUser.labId) : labsWithBudget).reduce((sum, item) => sum + item.budgetUsed, 0))}</span></div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Maintenance summary: <span className="font-semibold text-white">{maintenanceLogs.length} entries</span></div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Borrowing summary: <span className="font-semibold text-white">{issueLogs.length} issue records</span></div>
          </CardContent>
        </Card>
      </div>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Audit Log</CardTitle>
          <CardDescription>Read-only history for report and auditor review.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {activities.map((activity) => (
            <div key={activity.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="font-semibold text-white">{activity.title}</p>
              <p className="mt-2 text-sm text-slate-400">{activity.description}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.3em] text-slate-500">{activity.time}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
