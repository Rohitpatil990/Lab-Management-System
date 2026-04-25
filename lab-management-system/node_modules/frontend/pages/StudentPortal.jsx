import { useMemo, useState } from 'react'
import { BookOpenCheck, Clock3, QrCode, Sparkles } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppContext'
import { SectionHeader } from '../components/SectionHeader'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import { PageLoader } from '../components/PageLoader'
import { EmptyState } from '../components/EmptyState'
import { StatusBadge } from '../components/StatusBadge'
import { VoiceSearchBar } from '../components/VoiceSearchBar'
import { useSimulatedLoad } from '../lib/useSimulatedLoad'
import { formatDate } from '../lib/utils'

export default function StudentPortal() {
  const loading = useSimulatedLoad()
  const { currentUser } = useAuth()
  const { scopedData, requestBorrow } = useAppData()
  const scope = scopedData(currentUser)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ equipmentId: '', expectedReturn: '2026-04-07' })
  const [errors, setErrors] = useState({})
  const [qrOpen, setQrOpen] = useState(false)
  const [selectedEquipment, setSelectedEquipment] = useState(null)

  const availableEquipment = useMemo(() => scope.equipment.filter((item) => item.status === 'Available' && [item.id, item.name, item.category].join(' ').toLowerCase().includes(search.toLowerCase())), [scope.equipment, search])

  const submitRequest = () => {
    const nextErrors = {}
    if (!form.equipmentId) nextErrors.equipmentId = 'Required'
    if (!form.expectedReturn) nextErrors.expectedReturn = 'Required'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    requestBorrow({ equipmentId: form.equipmentId, studentId: currentUser.id, studentName: currentUser.name, expectedReturn: form.expectedReturn })
    setForm({ equipmentId: '', expectedReturn: '2026-04-07' })
  }

  if (loading) return <PageLoader rows={4} />

  return (
    <div>
      <SectionHeader
        eyebrow="Student Portal"
        title="Borrow Equipment & Track History"
        description="Browse available equipment, submit borrowing requests, and review personal issue history with QR-ready asset details."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardContent className="flex items-center gap-4 pt-5"><div className="rounded-2xl bg-sky-500/15 p-3 text-sky-300"><BookOpenCheck className="h-5 w-5" /></div><div><p className="text-sm text-slate-400">Available Assets</p><p className="text-2xl font-bold text-white">{availableEquipment.length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-4 pt-5"><div className="rounded-2xl bg-amber-500/15 p-3 text-amber-300"><Clock3 className="h-5 w-5" /></div><div><p className="text-sm text-slate-400">Active Issues</p><p className="text-2xl font-bold text-white">{scope.issueLogs.filter((item) => !item.actualReturn).length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-4 pt-5"><div className="rounded-2xl bg-cyan-500/15 p-3 text-cyan-300"><Sparkles className="h-5 w-5" /></div><div><p className="text-sm text-slate-400">Requests</p><p className="text-2xl font-bold text-white">{scope.borrowRequests.length}</p></div></CardContent></Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>Available Equipment</CardTitle>
            <CardDescription>Search by equipment ID, name, or category and request available assets.</CardDescription>
          </CardHeader>
          <CardContent>
            <VoiceSearchBar value={search} onChange={setSearch} placeholder="Search available equipment..." />
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {availableEquipment.length ? availableEquipment.map((item) => (
                <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">{item.name}</p>
                      <p className="text-sm text-slate-400">{item.id} · {item.category}</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-3 text-sm text-slate-400">{item.manufacturer} · {item.location}</p>
                  <div className="mt-4 flex gap-2">
                    <Button variant="secondary" onClick={() => { setSelectedEquipment(item); setQrOpen(true) }}><QrCode className="h-4 w-4" /> View QR</Button>
                    <Button onClick={() => setForm((prev) => ({ ...prev, equipmentId: item.id }))}>Select</Button>
                  </div>
                </div>
              )) : <EmptyState title="No equipment available" description="No assets match the search or all matching assets are unavailable." />}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Submit Borrow Request</CardTitle>
            <CardDescription>Requests are reviewed in the issue and return module.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Equipment ID</label>
              <Input error={errors.equipmentId} value={form.equipmentId} onChange={(event) => setForm((prev) => ({ ...prev, equipmentId: event.target.value }))} />
              {errors.equipmentId ? <p className="mt-1 text-xs text-red-400">{errors.equipmentId}</p> : null}
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Expected Return Date</label>
              <Input type="date" error={errors.expectedReturn} value={form.expectedReturn} onChange={(event) => setForm((prev) => ({ ...prev, expectedReturn: event.target.value }))} />
              {errors.expectedReturn ? <p className="mt-1 text-xs text-red-400">{errors.expectedReturn}</p> : null}
            </div>
            <Button className="w-full" onClick={submitRequest}>Submit Request</Button>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="font-semibold text-white">My Request History</p>
              <div className="mt-3 space-y-3">
                {scope.borrowRequests.map((request) => (
                  <div key={request.id} className="rounded-2xl border border-white/10 bg-slate-900/50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-white">{request.equipmentId}</p>
                        <p className="text-sm text-slate-400">Requested on {formatDate(request.requestedOn)}</p>
                      </div>
                      <StatusBadge status={request.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Borrowing History</CardTitle>
          <CardDescription>Personal issue logs with actual return visibility.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400"><tr>{['Issue ID', 'Equipment ID', 'Issue Date', 'Expected Return', 'Actual Return', 'Status'].map((heading) => <th key={heading} className="px-3 py-3 font-medium">{heading}</th>)}</tr></thead>
            <tbody>
              {scope.issueLogs.map((item) => (
                <tr key={item.id} className="border-t border-white/5">
                  <td className="px-3 py-3 text-slate-300">{item.id}</td>
                  <td className="px-3 py-3 text-slate-300">{item.equipmentId}</td>
                  <td className="px-3 py-3 text-slate-300">{formatDate(item.issueDate)}</td>
                  <td className="px-3 py-3 text-slate-300">{formatDate(item.expectedReturn)}</td>
                  <td className="px-3 py-3 text-slate-300">{item.actualReturn ? formatDate(item.actualReturn) : '—'}</td>
                  <td className="px-3 py-3"><StatusBadge status={item.actualReturn ? 'Returned' : new Date(item.expectedReturn) < new Date() ? 'Overdue' : 'Issued'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogTrigger asChild><span /></DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Equipment QR Code</DialogTitle>
            <DialogDescription>Use this encoded asset ID for issue and return automation.</DialogDescription>
          </DialogHeader>
          {selectedEquipment ? (
            <div className="rounded-3xl border border-white/10 bg-white p-5 text-center text-slate-900">
              <QRCodeSVG value={selectedEquipment.qrValue} size={220} includeMargin />
              <p className="mt-4 font-semibold">{selectedEquipment.name}</p>
              <p className="text-sm text-slate-500">{selectedEquipment.id}</p>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
