import { Bell, Menu, Moon, ShieldCheck, Sun, Wifi } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAppData } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { Button } from './ui/button'
import { Badge } from './ui/badge'

export function HeaderBar({ onMenu }) {
  const { theme, toggleTheme } = useTheme()
  const { alerts, settings } = useAppData()
  const { currentUser } = useAuth()

  return (
    <div className="sticky top-0 z-20 mb-6 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-3 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="icon" className="lg:hidden" onClick={onMenu}>
          <Menu className="h-4 w-4" />
        </Button>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Fr. CRCE · ECS</p>
          <h2 className="text-lg font-semibold text-white">Laboratory Operations Console</h2>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-100 md:flex">
          <Wifi className="h-4 w-4 animate-pulseSoft" />
          Real-time sync · {new Date(settings.lastSyncAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
        </div>
        <Badge variant="warning" className="hidden md:inline-flex">{alerts.length} active alerts</Badge>
        <div className="hidden rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 md:block">
          <span className="text-slate-400">Signed in as </span>
          <span className="font-semibold">{currentUser?.role}</span>
        </div>
        <Button variant="secondary" size="icon" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <Button variant="secondary" size="icon">
          <Bell className="h-4 w-4" />
        </Button>
        <Button variant="secondary" size="icon">
          <ShieldCheck className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
