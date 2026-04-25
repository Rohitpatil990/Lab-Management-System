import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { HeaderBar } from './HeaderBar'
import { Sidebar } from './Sidebar'

export function AppShell() {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="pointer-events-none fixed inset-0 bg-hero-grid" />
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <main className="relative min-h-screen px-4 pb-8 pt-4 lg:ml-80 lg:px-8">
        <HeaderBar onMenu={() => setOpen(true)} />
        <Outlet />
      </main>
    </div>
  )
}
