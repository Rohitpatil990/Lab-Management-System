import { Mic, Search, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { Input } from './ui/input'
import { Button } from './ui/button'

export function VoiceSearchBar({ value, onChange, placeholder = 'Search equipment, inventory or logs...' }) {
  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      toast.error('Voice search is not supported in this browser')
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || ''
      onChange(transcript)
      toast.success('Voice search updated')
    }
    recognition.onerror = () => toast.error('Voice search failed')
    recognition.start()
  }

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
        <Input className="pl-10" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      </div>
      <Button variant="secondary" onClick={startVoiceSearch}>
        <Mic className="h-4 w-4" />
        Voice Search
      </Button>
      <div className="flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-3 py-2 text-xs text-cyan-100">
        <Sparkles className="h-4 w-4" />
        Smart search across IDs, names, categories and labs
      </div>
    </div>
  )
}
