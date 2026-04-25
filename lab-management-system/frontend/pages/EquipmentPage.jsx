import { useMemo, useState } from 'react'
import { Pencil, Plus, QrCode, Trash2 } from 'lucide-react'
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
import { VoiceSearchBar } from '../components/VoiceSearchBar'
import { StatusBadge } from '../components/StatusBadge'
import { Switch } from '../components/ui/switch'
import { useSimulatedLoad } from '../lib/useSimulatedLoad'
import { formatCurrency, formatDate } from '../lib/utils'

const blank = { name: '', category: '', cost: '', purchaseDate: '', warrantyUntil: '', manufacturer: '', location: '', serialNo: '', nextMaintenance: '', labId: '', overrideBudget: false }

export default function EquipmentPage() {
  const loading = useSimulatedLoad()
  const { currentUser } = useAuth()
  const { scopedData, labsWithBudget, addEquipment, updateEquipment, deleteEquipment } = useAppData()
  const scope = scopedData(currentUser)
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const [selectedQr, setSelectedQr] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState({})

  const canEdit = currentUser?.role === 'Admin' || currentUser?.role === 'Lab In-Charge'
  const filtered = useMemo(() => scope.equipment.filter((item) => [item.id, item.name, item.category, item.manufacturer, item.serialNo].join(' ').toLowerCase().includes(search.toLowerCase())), [scope.equipment, search])

  const launchCreate = () => {
    setEditing(null)
    setErrors({})
    setForm({ ...blank, labId: currentUser.role === 'Lab In-Charge' ? currentUser.labId : labsWithBudget[0]?.id || '', purchaseDate: '2026-03-31', nextMaintenance: '2026-06-30' })
    setOpen(true)
  }

  const launchEdit = (item) => {
    setEditing(item)
    setErrors({})
    setForm({ ...item, cost: String(item.cost), overrideBudget: false })
    setOpen(true)
  }

  const submit = () => {
    const nextErrors = {}
    ;['name', 'category', 'cost', 'purchaseDate', 'manufacturer', 'location', 'labId'].forEach((field) => {
      if (!form[field]) nextErrors[field] = 'Required'
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    const result = editing ? updateEquipment(editing.id, form, currentUser) : addEquipment(form, currentUser)
    if (result.success) setOpen(false)
  }

  if (loading) return <PageLoader rows={5} />

  return (
    <div>
      <SectionHeader
        eyebrow="Equipment Management"
        title="Lifecycle, Availability & QR Tracking"
        description="Track equipment status, purchase value, maintenance windows, and QR-enabled identification across ECS labs."
        actions={canEdit ? <Button onClick={launchCreate}><Plus className="h-4 w-4" /> Add Equipment</Button> : null}
      />
      <VoiceSearchBar value={search} onChange={setSearch} placeholder="Search equipment by ID, name, category, serial or manufacturer..." />
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Equipment Register</CardTitle>
          <CardDescription>Issue status updates automatically when equipment is borrowed, returned, or placed under maintenance.</CardDescription>
        </CardHeader>
        <CardContent>
          {filtered.length ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-slate-400">
                  <tr>
                    {['Equipment', 'Lab', 'Cost', 'Purchase', 'Next Maintenance', 'Status', 'QR', 'Actions'].map((heading) => (
                      <th key={heading} className="px-3 py-3 font-medium">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id} className="border-t border-white/5">
                      <td className="px-3 py-3"><p className="font-medium text-white">{item.name}</p><p className="text-xs text-slate-500">{item.id} · {item.serialNo}</p></td>
                      <td className="px-3 py-3 text-slate-300">{labsWithBudget.find((lab) => lab.id === item.labId)?.code}</td>
                      <td className="px-3 py-3 text-slate-300">{formatCurrency(item.cost)}</td>
                      <td className="px-3 py-3 text-slate-300">{formatDate(item.purchaseDate)}</td>
                      <td className="px-3 py-3 text-slate-300">{formatDate(item.nextMaintenance)}</td>
                      <td className="px-3 py-3"><StatusBadge status={item.status} /></td>
                      <td className="px-3 py-3"><Button variant="secondary" size="icon" onClick={() => { setSelectedQr(item); setQrOpen(true) }}><QrCode className="h-4 w-4" /></Button></td>
                      <td className="px-3 py-3">
                        {canEdit ? (
                          <div className="flex gap-2">
                            <Button variant="secondary" size="icon" onClick={() => launchEdit(item)}><Pencil className="h-4 w-4" /></Button>
                            {currentUser.role !== 'Auditor' ? <Button variant="destructive" size="icon" onClick={() => deleteEquipment(item.id, currentUser)}><Trash2 className="h-4 w-4" /></Button> : null}
                          </div>
                        ) : <span className="text-xs text-slate-500">View only</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title="No equipment matches your search" description="Try another keyword or clear the search filter." />}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><span /></DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Equipment' : 'Add Equipment'}</DialogTitle>
            <DialogDescription>Budget validation is enforced before the record is saved.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ['name', 'Equipment Name', 'text'],
              ['category', 'Category', 'text'],
              ['cost', 'Cost', 'number'],
              ['purchaseDate', 'Purchase Date', 'date'],
              ['warrantyUntil', 'Warranty Until', 'date'],
              ['manufacturer', 'Manufacturer', 'text'],
              ['location', 'Location', 'text'],
              ['serialNo', 'Serial No', 'text'],
              ['nextMaintenance', 'Next Maintenance', 'date'],
              ['labId', 'Lab ID', 'text'],
            ].map(([field, label, type]) => (
              <div key={field}>
                <label className="mb-2 block text-sm text-slate-300">{label}</label>
                <Input disabled={field === 'labId' && currentUser.role === 'Lab In-Charge'} type={type} error={errors[field]} value={form[field]} onChange={(event) => setForm((prev) => ({ ...prev, [field]: event.target.value }))} />
                {errors[field] ? <p className="mt-1 text-xs text-red-400">{errors[field]}</p> : null}
              </div>
            ))}
            {!editing && currentUser.role === 'Admin' ? (
              <div className="md:col-span-2 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
                <div>
                  <p className="font-medium text-white">Admin Budget Override</p>
                  <p className="text-sm text-slate-400">Use only if an approved extension exists.</p>
                </div>
                <Switch checked={form.overrideBudget} onCheckedChange={(checked) => setForm((prev) => ({ ...prev, overrideBudget: checked }))} />
              </div>
            ) : null}
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit}>Save Equipment</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogTrigger asChild><span /></DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Management</DialogTitle>
            <DialogDescription>Generated QR data can be used for issue and return automation.</DialogDescription>
          </DialogHeader>
          {selectedQr ? (
            <div className="rounded-3xl border border-white/10 bg-white p-5 text-center text-slate-900">
              <QRCodeSVG value={selectedQr.qrValue} size={220} includeMargin />
              <p className="mt-4 font-semibold">{selectedQr.name}</p>
              <p className="text-sm text-slate-500">{selectedQr.id} · {selectedQr.labId}</p>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
