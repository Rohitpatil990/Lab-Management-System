import { useState } from 'react'
import { Lock, IndianRupee, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppContext'
import { SectionHeader } from '../components/SectionHeader'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Switch } from '../components/ui/switch'
import { PageLoader } from '../components/PageLoader'
import { useSimulatedLoad } from '../lib/useSimulatedLoad'
import { formatCurrency } from '../lib/utils'

export default function BudgetPage() {
  const loading = useSimulatedLoad()
  const { currentUser } = useAuth()
  const { labsWithBudget, updateLabBudget, settings, toggleSemesterLock } = useAppData()
  const [drafts, setDrafts] = useState(() => Object.fromEntries(labsWithBudget.map((lab) => [lab.id, lab.allocatedBudget])))
  const isAdmin = currentUser?.role === 'Admin'
  const visibleLabs = currentUser?.role === 'Lab In-Charge' ? labsWithBudget.filter((lab) => lab.id === currentUser.labId) : labsWithBudget

  if (loading) return <PageLoader rows={3} />

  return (
    <div>
      <SectionHeader
        eyebrow="Budget Allocation"
        title="Budget Validation & Lab Allocation"
        description="Track semester-wise allocation, expenditure, remaining balance, and lock state. Budget limits are enforced before equipment additions."
        actions={
          isAdmin ? (
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
              <Lock className="h-4 w-4" />
              Semester Lock
              <Switch checked={settings.semesterLocked} onCheckedChange={toggleSemesterLock} />
            </div>
          ) : null
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_0.6fr]">
        <div className="space-y-4">
          {visibleLabs.map((lab) => (
            <Card key={lab.id}>
              <CardHeader>
                <CardTitle>{lab.name}</CardTitle>
                <CardDescription>{lab.location} · {lab.semester}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm text-slate-400">Allocated Budget</p>
                    <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(lab.allocatedBudget)}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm text-slate-400">Budget Used</p>
                    <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(lab.budgetUsed)}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm text-slate-400">Remaining</p>
                    <p className="mt-2 text-2xl font-bold text-white">{formatCurrency(lab.budgetRemaining)}</p>
                  </div>
                </div>
                <div className="mt-4 h-3 rounded-full bg-white/10">
                  <div className="h-3 rounded-full bg-gradient-to-r from-sky-400 to-blue-500" style={{ width: `${Math.min(100, lab.budgetUtilization)}%` }} />
                </div>
                <p className="mt-2 text-sm text-slate-400">{lab.budgetUtilization}% utilized</p>
                <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
                  <Input
                    type="number"
                    disabled={!isAdmin}
                    value={drafts[lab.id]}
                    onChange={(event) => setDrafts((prev) => ({ ...prev, [lab.id]: event.target.value }))}
                  />
                  <Button disabled={!isAdmin} onClick={() => updateLabBudget(lab.id, drafts[lab.id])}>
                    Update Budget
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Validation Rules</CardTitle>
            <CardDescription>Core budget policies enforced in the system.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-300">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Equipment purchase deducts cost from the selected lab budget.</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Maintenance cost is included in budget utilization.</div>
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-red-100">If exceeded: “Budget Limit Exceeded. Cannot Add Equipment.”</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Admin can override budget restriction while adding equipment, if required.</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Semester lock prevents non-admin operational changes after report freeze.</div>
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-cyan-100"><ShieldCheck className="mb-2 h-4 w-4" />Auditor has read-only access to allocation and expense visibility.</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><IndianRupee className="mb-2 h-4 w-4 text-sky-300" />Lab In-Charge can monitor only their lab budget usage and cannot modify allocation.</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
