import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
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
import { useSimulatedLoad } from '../lib/useSimulatedLoad'
import { formatDate } from '../lib/utils'

const initialForm = { name: '', category: '', quantity: '', threshold: '', unit: '', storageLocation: '', supplier: '', expiryDate: '', labId: '' }

export default function InventoryPage() {
  const loading = useSimulatedLoad()
  const { currentUser } = useAuth()
  const { scopedData, addInventoryItem, updateInventoryItem, deleteInventoryItem, labsWithBudget } = useAppData()
  const scope = scopedData(currentUser)
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})

  const canEdit = currentUser?.role === 'Admin' || currentUser?.role === 'Lab In-Charge'
  const filtered = useMemo(() => {
    return scope.inventory.filter((item) => [item.id, item.name, item.category, item.supplier].join(' ').toLowerCase().includes(search.toLowerCase()))
  }, [scope.inventory, search])

  const openForCreate = () => {
    setEditing(null)
    setForm({ ...initialForm, labId: currentUser.role === 'Lab In-Charge' ? currentUser.labId : labsWithBudget[0]?.id || '' })
    setErrors({})
    setOpen(true)
  }

  const openForEdit = (item) => {
    setEditing(item)
    setForm({ ...item, quantity: String(item.quantity), threshold: String(item.threshold), expiryDate: item.expiryDate || '' })
    setErrors({})
    setOpen(true)
  }

  const submit = () => {
    const nextErrors = {}
    ;['name', 'category', 'quantity', 'threshold', 'unit', 'storageLocation', 'supplier', 'labId'].forEach((field) => {
      if (!form[field]) nextErrors[field] = 'Required'
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    const action = editing ? updateInventoryItem(editing.id, form, currentUser) : addInventoryItem(form, currentUser)
    if (action.success) {
      setOpen(false)
      setForm(initialForm)
    }
  }

  if (loading) return <PageLoader rows={5} />

  return (
    <div>
      <SectionHeader
        eyebrow="Inventory Management"
        title="Consumables, Components & Storage"
        description="Maintain lab inventory with quantity controls, threshold alerts, expiry tracking, and supplier visibility."
        actions={canEdit ? <Button onClick={openForCreate}><Plus className="h-4 w-4" /> Add Inventory Item</Button> : null}
      />
      <VoiceSearchBar value={search} onChange={setSearch} placeholder="Search inventory by item, category, supplier or ID..." />
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Inventory Register</CardTitle>
          <CardDescription>Low-stock conditions are flagged automatically based on threshold levels.</CardDescription>
        </CardHeader>
        <CardContent>
          {filtered.length ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-slate-400">
                  <tr>
                    {['Item', 'Category', 'Quantity', 'Storage', 'Supplier', 'Expiry', 'Status', 'Actions'].map((heading) => (
                      <th key={heading} className="px-3 py-3 font-medium">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id} className="border-t border-white/5">
                      <td className="px-3 py-3"><p className="font-medium text-white">{item.name}</p><p className="text-xs text-slate-500">{item.id}</p></td>
                      <td className="px-3 py-3 text-slate-300">{item.category}</td>
                      <td className="px-3 py-3 text-slate-300">{item.quantity} {item.unit}</td>
                      <td className="px-3 py-3 text-slate-300">{item.storageLocation}</td>
                      <td className="px-3 py-3 text-slate-300">{item.supplier}</td>
                      <td className="px-3 py-3 text-slate-300">{item.expiryDate ? formatDate(item.expiryDate) : '—'}</td>
                      <td className="px-3 py-3"><StatusBadge status={item.quantity <= item.threshold ? 'Low Stock' : 'Healthy'} /></td>
                      <td className="px-3 py-3">
                        {canEdit ? (
                          <div className="flex gap-2">
                            <Button variant="secondary" size="icon" onClick={() => openForEdit(item)}><Pencil className="h-4 w-4" /></Button>
                            <Button variant="destructive" size="icon" onClick={() => deleteInventoryItem(item.id, currentUser)}><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        ) : <span className="text-xs text-slate-500">Read only</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title="No inventory results" description="Try a broader search or add a new inventory item." />}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><span /></DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Inventory Item' : 'Add Inventory Item'}</DialogTitle>
            <DialogDescription>All required fields must be completed before saving.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ['name', 'Item Name'],
              ['category', 'Category'],
              ['quantity', 'Quantity'],
              ['threshold', 'Threshold'],
              ['unit', 'Unit'],
              ['storageLocation', 'Storage Location'],
              ['supplier', 'Supplier'],
              ['expiryDate', 'Expiry Date'],
            ].map(([field, label]) => (
              <div key={field}>
                <label className="mb-2 block text-sm text-slate-300">{label}</label>
                <Input type={field.includes('Date') ? 'date' : field === 'quantity' || field === 'threshold' ? 'number' : 'text'} error={errors[field]} value={form[field]} onChange={(event) => setForm((prev) => ({ ...prev, [field]: event.target.value }))} />
                {errors[field] ? <p className="mt-1 text-xs text-red-400">{errors[field]}</p> : null}
              </div>
            ))}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-slate-300">Lab ID</label>
              <Input disabled={currentUser.role === 'Lab In-Charge'} error={errors.labId} value={form.labId} onChange={(event) => setForm((prev) => ({ ...prev, labId: event.target.value }))} />
              {errors.labId ? <p className="mt-1 text-xs text-red-400">{errors.labId}</p> : null}
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit}>Save Item</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
