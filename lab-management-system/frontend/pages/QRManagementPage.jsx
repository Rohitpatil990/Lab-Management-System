import { QRCodeSVG } from 'qrcode.react'
import { ScanLine } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppContext'
import { SectionHeader } from '../components/SectionHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { PageLoader } from '../components/PageLoader'
import { useSimulatedLoad } from '../lib/useSimulatedLoad'

export default function QRManagementPage() {
  const loading = useSimulatedLoad()
  const { currentUser } = useAuth()
  const { scopedData } = useAppData()
  const scope = scopedData(currentUser)

  if (loading) return <PageLoader rows={4} />

  return (
    <div>
      <SectionHeader
        eyebrow="QR Code Management"
        title="QR-Based Asset Identification"
        description="Every equipment record automatically receives a QR payload that supports issue and return automation workflows."
      />
      <Card className="mb-6 border-cyan-400/20 bg-cyan-400/10">
        <CardContent className="flex items-center gap-3 pt-5 text-sm text-cyan-100"><ScanLine className="h-5 w-5" />Scan simulation is supported by entering the QR payload or equipment ID in issue and return workflows.</CardContent>
      </Card>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {scope.equipment.map((item) => (
          <Card key={item.id}>
            <CardHeader>
              <CardTitle>{item.name}</CardTitle>
              <CardDescription>{item.id} · {item.labId}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-3xl border border-white/10 bg-white p-4 text-center text-slate-900">
                <QRCodeSVG value={item.qrValue} size={180} includeMargin />
              </div>
              <p className="mt-4 break-all rounded-2xl border border-white/10 bg-white/5 p-3 text-xs text-slate-300">{item.qrValue}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
