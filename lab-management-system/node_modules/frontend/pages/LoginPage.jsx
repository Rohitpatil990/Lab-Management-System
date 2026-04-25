import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Beaker, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'

const credentials = [
  ['Admin', 'admin@frcrce.edu.in', 'Admin@123'],
  ['Lab In-Charge', 'lab.incharge@frcrce.edu.in', 'Lab@123'],
  ['Student', 'student@frcrce.edu.in', 'Student@123'],
  ['Auditor', 'auditor@frcrce.edu.in', 'Audit@123'],
]

export default function LoginPage() {
  const [form, setForm] = useState({ email: 'admin@frcrce.edu.in', password: 'Admin@123' })
  const [errors, setErrors] = useState({})
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const submit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.email) nextErrors.email = 'Email is required'
    if (!form.password) nextErrors.password = 'Password is required'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const result = login(form.email, form.password)
    if (!result.success) return
    const roleRoutes = {
      Admin: '/dashboard/admin',
      'Lab In-Charge': '/dashboard/lab',
      Student: '/student',
      Auditor: '/reports',
    }
    navigate(location.state?.from?.pathname || roleRoutes[result.user.role], { replace: true })
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-hero-grid" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),transparent_25%),radial-gradient(circle_at_bottom_right,rgba(37,99,235,0.18),transparent_30%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center gap-8 p-6 lg:flex-row lg:gap-12">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100">
            <Sparkles className="h-4 w-4" /> Premium SaaS Dashboard Experience
          </div>
          <h1 className="mt-6 text-4xl font-black leading-tight md:text-6xl">
            Laboratory Inventory & Equipment <span className="bg-gradient-to-r from-sky-300 to-cyan-200 bg-clip-text text-transparent">Management System</span>
          </h1>
          <p className="mt-5 text-lg text-slate-300">
            Replace manual lab registers with real-time inventory tracking, QR-based issue and return flows, predictive maintenance insights, and budget-aware equipment lifecycle management.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ['RBAC', 'Admin · Lab In-Charge · Student · Auditor', ShieldCheck],
              ['Automation', 'QR flows, alerts, analytics', Beaker],
              ['Security', 'Protected routes and access control', Lock],
            ].map(([title, desc, Icon]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <Icon className="h-5 w-5 text-sky-300" />
                <p className="mt-3 font-semibold">{title}</p>
                <p className="mt-2 text-sm text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Card className="p-6 sm:p-8">
            <div className="mb-6">
              <p className="text-xs uppercase tracking-[0.35em] text-slate-500">FRCRCE · ECS</p>
              <h2 className="mt-3 text-2xl font-bold text-white">Secure Sign In</h2>
              <p className="mt-2 text-sm text-slate-400">Use the demo credentials below to access the full system.</p>
            </div>
            <form className="space-y-4" onSubmit={submit}>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Email</label>
                <Input error={errors.email} value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} placeholder="name@frcrce.edu.in" />
                {errors.email ? <p className="mt-1 text-xs text-red-400">{errors.email}</p> : null}
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Password</label>
                <Input error={errors.password} type="password" value={form.password} onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))} placeholder="••••••••" />
                {errors.password ? <p className="mt-1 text-xs text-red-400">{errors.password}</p> : null}
              </div>
              <Button className="w-full" type="submit">Enter Dashboard</Button>
            </form>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-semibold text-white">Demo Credentials</p>
              <div className="mt-3 space-y-2 text-sm text-slate-300">
                {credentials.map(([role, email, password]) => (
                  <button key={role} onClick={() => setForm({ email, password })} className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-slate-900/40 px-3 py-2 text-left transition hover:border-sky-400/20 hover:bg-white/5">
                    <span>{role}</span>
                    <span className="text-xs text-slate-400">Tap to autofill</span>
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
