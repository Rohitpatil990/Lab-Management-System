import { useMemo, useState } from 'react'
import { CheckCircle2, ScanLine, Undo2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppContext'
import { SectionHeader } from '../components/SectionHeader'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { PageLoader } from '../components/PageLoader'
import { StatusBadge } from '../components/StatusBadge'
import { useSimulatedLoad } from '../lib/useSimulatedLoad'
import { formatDate } from '../lib/utils'

export default function IssueReturnPage() {
  const loading = useSimulatedLoad()
  const { currentUser } = useAuth()
  const { scopedData, issueEquipment, returnEquipment } = useAppData()
  const scope = scopedData(currentUser)
  const [issueForm, setIssueForm] = useState({ equipmentId: '', studentId: 'USR-003', studentName: 'Shloka Shetty', expectedReturn: '2026-04-07', requestId: '' })
  const [returnForm, setReturnForm] = useState({ issueId: '', equipmentId: '' })
  const [errors, setErrors] = useState({})

  const activeIssues = useMemo(() => scope.issueLogs.filter((item) => !item.actualReturn), [scope.issueLogs])

  const submitIssue = () => {
    const nextErrors = {}
    ;['equipmentId', 'studentId', 'studentName', 'expectedReturn'].forEach((field) => {
      if (!issueForm[field]) nextErrors[field] = 'Required'
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    const result = issueEquipment(issueForm, currentUser)
    if (result.success) setIssueForm({ equipmentId: '', studentId: 'USR-003', studentName: 'Shloka Shetty', expectedReturn: '2026-04-07', requestId: '' })
  }

  const submitReturn = () => {
    if (!returnForm.issueId && !returnForm.equipmentId) {
      setErrors({ return: 'Issue ID or Equipment ID is required' })
      return
    }
    setErrors({})
    returnEquipment(returnForm, currentUser)
    setReturnForm({ issueId: '', equipmentId: '' })
  }

  if (loading) return <PageLoader rows={6} />

  return (
    <div>
      <SectionHeader
        eyebrow="Issue & Return"
        title="QR-Assisted Borrowing Workflow"
        description="Issue equipment, approve student requests, and process returns with business rules that prevent duplicate issue and maintenance conflicts."
      />
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Issue Equipment</CardTitle>
            <CardDescription>Enter an equipment ID manually or simulate QR scan by pasting the scanned equipment ID.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-sm text-cyan-100">
              <ScanLine className="mb-2 h-4 w-4" />
              Equipment under maintenance or already issued cannot be borrowed.
            </div>
            {[
              ['equipmentId', 'Equipment ID / QR Scan Value'],
              ['studentId', 'Student ID'],
              ['studentName', 'Student Name'],
              ['expectedReturn', 'Expected Return Date'],
            ].map(([field, label]) => (
              <div key={field}>
                <label className="mb-2 block text-sm text-slate-300">{label}</label>
                <Input type={field === 'expectedReturn' ? 'date' : 'text'} error={errors[field]} value={issueForm[field]} onChange={(event) => setIssueForm((prev) => ({ ...prev, [field]: field === 'equipmentId' ? event.target.value.split('|')[0] : event.target.value }))} />
                {errors[field] ? <p className="mt-1 text-xs text-red-400">{errors[field]}</p> : null}
              </div>
            ))}
            <div>
              <label className="mb-2 block text-sm text-slate-300">Approve Request ID (Optional)</label>
              <Input value={issueForm.requestId} onChange={(event) => setIssueForm((prev) => ({ ...prev, requestId: event.target.value }))} placeholder="REQ001" />
            </div>
            <Button onClick={submitIssue} className="w-full"><CheckCircle2 className="h-4 w-4" /> Issue Equipment</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Return Equipment</CardTitle>
            <CardDescription>Use issue ID or equipment ID to complete the return workflow.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Issue ID</label>
              <Input error={errors.return} value={returnForm.issueId} onChange={(event) => setReturnForm((prev) => ({ ...prev, issueId: event.target.value }))} placeholder="ISS001" />
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Equipment ID</label>
              <Input error={errors.return} value={returnForm.equipmentId} onChange={(event) => setReturnForm((prev) => ({ ...prev, equipmentId: event.target.value.split('|')[0] }))} placeholder="E101 or scanned QR value" />
              {errors.return ? <p className="mt-1 text-xs text-red-400">{errors.return}</p> : null}
            </div>
            <Button variant="secondary" onClick={submitReturn} className="w-full"><Undo2 className="h-4 w-4" /> Process Return</Button>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="font-semibold text-white">Pending Borrow Requests</p>
              <div className="mt-3 space-y-3">
                {scope.borrowRequests.map((request) => (
                  <button key={request.id} onClick={() => setIssueForm({ equipmentId: request.equipmentId, studentId: request.studentId, studentName: request.studentName, expectedReturn: request.expectedReturn, requestId: request.id })} className="w-full rounded-2xl border border-white/10 bg-slate-900/50 p-3 text-left transition hover:border-sky-400/20 hover:bg-white/5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-white">{request.id} · {request.equipmentId}</p>
                        <p className="text-sm text-slate-400">{request.studentName} · expected return {formatDate(request.expectedReturn)}</p>
                      </div>
                      <StatusBadge status={request.status} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Current Issue Log</CardTitle>
          <CardDescription>Duplicate issue is prevented automatically and overdue returns are flagged in alerts.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400">
              <tr>{['Issue ID', 'Equipment', 'Student', 'Issue Date', 'Expected Return', 'Actual Return', 'Status'].map((heading) => <th key={heading} className="px-3 py-3 font-medium">{heading}</th>)}</tr>
            </thead>
            <tbody>
              {scope.issueLogs.map((item) => (
                <tr key={item.id} className="border-t border-white/5">
                  <td className="px-3 py-3 text-slate-300">{item.id}</td>
                  <td className="px-3 py-3 text-slate-300">{item.equipmentId}</td>
                  <td className="px-3 py-3 text-slate-300">{item.studentName}</td>
                  <td className="px-3 py-3 text-slate-300">{formatDate(item.issueDate)}</td>
                  <td className="px-3 py-3 text-slate-300">{formatDate(item.expectedReturn)}</td>
                  <td className="px-3 py-3 text-slate-300">{item.actualReturn ? formatDate(item.actualReturn) : '—'}</td>
                  <td className="px-3 py-3"><StatusBadge status={!item.actualReturn ? (new Date(item.expectedReturn) < new Date() ? 'Overdue' : 'Issued') : 'Returned'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
