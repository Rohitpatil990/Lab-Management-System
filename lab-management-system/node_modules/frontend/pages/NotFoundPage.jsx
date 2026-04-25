import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { Card } from '../components/ui/card'
import { Button } from '../components/ui/button'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <Card className="max-w-lg text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10 text-slate-100">
          <SearchX className="h-8 w-8" />
        </div>
        <h1 className="mt-6 text-3xl font-bold">Page Not Found</h1>
        <p className="mt-3 text-slate-400">The requested page does not exist in the laboratory management system.</p>
        <Button asChild className="mt-6"><Link to="/">Back to Login</Link></Button>
      </Card>
    </div>
  )
}
