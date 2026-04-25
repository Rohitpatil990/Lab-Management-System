import { useMemo, useState } from 'react'
import { AlertCircle, Wrench } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppContext'
import { SectionHeader } from '../components/SectionHeader'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { PageLoader } from '../components/PageLoader'
import { StatusBadge } from '../components/StatusBadge'
import { useSimulatedLoad } from '../lib/useSimulatedLoad'
import { formatCurrency, formatDate } from '../lib/utils'

const blank = { equipmentId: '', cost: '', date: '2026-03-31', vendor: '', remark: '', nextMaintenance: '2026-06-30', status: 'Open', overrideBudget: false }

export default function MaintenancePage() {
  const loading = useSimulatedLoad()
  const { currentUser } = useAuth()
  const { scopedData, addMaintenanceLog, equipmentRisk } = useAppData()
  const scope = scopedData(currentUser)
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState({})
  const canEdit = currentUser?.role !== 'Auditor'
  const priorityList = useMemo(() => equipmentRisk.filter((item) => currentUser.role !== 'Lab In-Charge' || item.labId === currentUser.labId).sort((a, b) => b.riskScore - a.riskScore).slice(0, 6), [equipmentRisk, currentUser])

  const submit = () => {
    const nextErrors = {}
    ;['equipmentId', 'cost', 'date', 'vendor', 'remark'].forEach((field) => {
      if (!form[field]) nextErrors[field] = 'Required'
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    const result = addMaintenanceLog(form, currentUser)
    if (result.success) setForm(blank)
  }

  if (loading) return <PageLoader rows={5} />

  return (
    <div>
      <SectionHeader
        eyebrow="Maintenance Management"
        title="Service Logs & Predictive Maintenance"
        description="Record maintenance events, deduct service cost from budget, and prioritize assets using logic-based predictive scoring."
      />
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Record Maintenance</CardTitle>
            <CardDescription>Maintenance cost is budget-aware and automatically updates equipment status.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {canEdit ? (
              <>
                {[
                  ['equipmentId', 'Equipment ID', 'text'],
                  ['cost', 'Cost', 'number'],
                  ['date', 'Date', 'date'],
                  ['vendor', 'Vendor', 'text'],
                  ['nextMaintenance', 'Next Maintenance', 'date'],
                  ['status', 'Status (Open/Closed)', 'text'],
                ].map(([field, label, type]) => (
                  <div key={field}>
                    <label className="mb-2 block text-sm text-slate-300">{label}</label>
                    <Input type={type} error={errors[field]} value={form[field]} onChange={(event) => setForm((prev) => ({ ...prev, [field]: event.target.value }))} />
                    {errors[field] ? <p className="mt-1 text-xs text-red-400">{errors[field]}</p> : null}
                  </div>
                ))}
                <div>
                  <label className="mb-2 block text-sm text-slate-300">Remark</label>
                  <textarea className={`min-h-28 w-full rounded-2xl border bg-slate-950/40 p-3 text-sm text-white outline-none ${errors.remark ? 'border-red-500' : 'border-white/10'}`} value={form.remark} onChange={(event) => setForm((prev) => ({ ...prev, remark: event.target.value }))} />
                  {errors.remark ? <p className="mt-1 text-xs text-red-400">{errors.remark}</p> : null}
                </div>
                <Button onClick={submit} className="w-full"><Wrench className="h-4 w-4" /> Save Maintenance Log</Button>
              </>
            ) : (
              <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-100">Auditor access is read-only. Edit and create controls are hidden by policy.</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Predictive Maintenance Queue</CardTitle>
            <CardDescription>Higher risk score indicates greater need for preventive inspection.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {priorityList.map((item) => (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{item.name}</p>
                    <p className="text-sm text-slate-400">{item.id} · issues {item.issueCount} · maintenance {item.maintenanceCount}</p>
                  </div>
                  <StatusBadge status={item.priority} />
                </div>
                <div className="mt-3 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-gradient-to-r from-sky-400 to-blue-500" style={{ width: `${item.riskScore}%` }} /></div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Maintenance History</CardTitle>
          <CardDescription>All maintenance entries with vendor and cost information.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400"><tr>{['ID', 'Equipment', 'Date', 'Vendor', 'Cost', 'Remark', 'Status'].map((heading) => <th key={heading} className="px-3 py-3 font-medium">{heading}</th>)}</tr></thead>
            <tbody>
              {scope.maintenanceLogs.map((item) => (
                <tr key={item.id} className="border-t border-white/5">
                  <td className="px-3 py-3 text-slate-300">{item.id}</td>
                  <td className="px-3 py-3 text-slate-300">{item.equipmentId}</td>
                  <td className="px-3 py-3 text-slate-300">{formatDate(item.date)}</td>
                  <td className="px-3 py-3 text-slate-300">{item.vendor}</td>
                  <td className="px-3 py-3 text-slate-300">{formatCurrency(item.cost)}</td>
                  <td className="px-3 py-3 text-slate-300">{item.remark}</td>
                  <td className="px-3 py-3"><StatusBadge status={item.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <Card className="mt-6 border-amber-400/20 bg-amber-400/10">
        <CardContent className="flex items-center gap-3 pt-5 text-sm text-amber-50"><AlertCircle className="h-5 w-5" />Equipment under maintenance is automatically blocked from issue workflows.</CardContent>
      </Card>
    </div>
  )
}
