import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { Card } from '../components/ui/card'
import { Button } from '../components/ui/button'

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <Card className="max-w-xl text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-red-500/15 text-red-300">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="mt-6 text-3xl font-bold">Unauthorized Access</h1>
        <p className="mt-3 text-slate-400">Your role does not have permission to access this page. Use the role-appropriate navigation menu or sign in with a different account.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild><Link to="/">Return to Login</Link></Button>
          <Button asChild variant="secondary"><Link to="/reports">Go to Reports</Link></Button>
        </div>
      </Card>
    </div>
  )
}
