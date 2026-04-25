import { motion } from 'framer-motion'
import { Card } from './ui/card'

export function StatCard({ title, value, helper, icon: Icon, accent = 'from-sky-500/25 to-cyan-500/10' }) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card className="relative overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br ${accent}`} />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-300">{title}</p>
            <p className="mt-3 text-3xl font-bold text-white">{value}</p>
            <p className="mt-2 text-xs text-slate-400">{helper}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-sky-200 shadow-glow">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
