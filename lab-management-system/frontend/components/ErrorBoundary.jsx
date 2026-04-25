import React from 'react'
import { AlertTriangle } from 'lucide-react'
import { Card } from './ui/card'
import { Button } from './ui/button'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error(error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 p-6 text-white">
          <Card className="mx-auto mt-24 max-w-xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-300">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <h1 className="mt-4 text-2xl font-bold">Something went wrong</h1>
            <p className="mt-2 text-sm text-slate-400">A fallback UI has been shown to keep the system stable.</p>
            <Button className="mt-6" onClick={() => window.location.reload()}>
              Reload Application
            </Button>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}
