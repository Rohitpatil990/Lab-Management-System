import { NavLink } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  Boxes,
  ClipboardList,
  Gauge,
  IndianRupee,
  LayoutDashboard,
  QrCode,
  ReceiptText,
  Shield,
  UserRound,
  Wrench,
} from 'lucide-react'
import { cn } from '../lib/utils'
import { useAuth } from '../context/AuthContext'
import { Button } from './ui/button'

const itemsByRole = {
  Admin: [
    { to: '/dashboard/admin', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/inventory', label: 'Inventory', icon: Boxes },
    { to: '/equipment', label: 'Equipment', icon: Gauge },
    { to: '/issues', label: 'Issue & Return', icon: ClipboardList },
    { to: '/budgets', label: 'Budget Allocation', icon: IndianRupee },
    { to: '/maintenance', label: 'Maintenance', icon: Wrench },
    { to: '/alerts', label: 'Alerts', icon: AlertTriangle },
    { to: '/reports', label: 'Reports & Analytics', icon: ReceiptText },
    { to: '/qr', label: 'QR Management', icon: QrCode },
  ],
  'Lab In-Charge': [
    { to: '/dashboard/lab', label: 'Lab Dashboard', icon: LayoutDashboard },
    { to: '/inventory', label: 'Inventory', icon: Boxes },
    { to: '/equipment', label: 'Equipment', icon: Gauge },
    { to: '/issues', label: 'Issue & Return', icon: ClipboardList },
    { to: '/budgets', label: 'Budget View', icon: IndianRupee },
    { to: '/maintenance', label: 'Maintenance', icon: Wrench },
    { to: '/alerts', label: 'Alerts', icon: AlertTriangle },
    { to: '/reports', label: 'Reports & Analytics', icon: ReceiptText },
    { to: '/qr', label: 'QR Management', icon: QrCode },
  ],
  Student: [
    { to: '/student', label: 'Student Portal', icon: UserRound },
    { to: '/equipment', label: 'Equipment', icon: Gauge },
    { to: '/alerts', label: 'Alerts', icon: AlertTriangle },
  ],
  Auditor: [
    { to: '/reports', label: 'Reports & Analytics', icon: ReceiptText },
    { to: '/equipment', label: 'Equipment Status', icon: Gauge },
    { to: '/budgets', label: 'Budget Allocation', icon: IndianRupee },
    { to: '/maintenance', label: 'Maintenance', icon: Wrench },
    { to: '/alerts', label: 'Alerts', icon: AlertTriangle },
  ],
}

export function Sidebar({ open, onClose }) {
  const { currentUser, logout } = useAuth()
  const items = itemsByRole[currentUser?.role] || []

  return (
    <>
      <div className={cn('fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden', open ? 'block' : 'hidden')} onClick={onClose} />
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 flex h-screen w-80 flex-col border-r border-white/10 bg-slate-950/90 p-5 backdrop-blur-xl transition-transform lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-sky-500/20 to-cyan-500/10 p-5 shadow-glow">
          <p className="text-xs uppercase tracking-[0.35em] text-sky-200">FRCRCE</p>
          <h1 className="mt-2 text-xl font-bold text-white">Lab Inventory & Equipment Management</h1>
          <p className="mt-2 text-sm text-slate-300">Academic Year 2025–26 · Electronics & Computer Science</p>
        </div>
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Current Role</p>
          <div className="mt-3 flex items-center gap-3">
            <div className="rounded-2xl bg-primary/20 p-3 text-sky-200"><Shield className="h-5 w-5" /></div>
            <div>
              <p className="font-semibold text-white">{currentUser?.name}</p>
              <p className="text-sm text-slate-400">{currentUser?.role}</p>
            </div>
          </div>
        </div>
        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto pr-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-2xl border border-transparent px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-white/10 hover:bg-white/5 hover:text-white',
                  isActive && 'border-sky-400/20 bg-sky-500/15 text-white shadow-glow'
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <Button variant="secondary" onClick={logout}>Sign Out</Button>
      </aside>
    </>
  )
}
