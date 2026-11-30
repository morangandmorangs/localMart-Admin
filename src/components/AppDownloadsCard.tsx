import { Apple, Download, Smartphone } from 'lucide-react'

import { useAppDownloads } from '@/store/services/downloads'
import MockBadge from '@/components/MockBadge'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const count = new Intl.NumberFormat('en-IN')

/** Customer app installs on Android and iOS, with each store's share. */
export default function AppDownloadsCard() {
  const { android, ios, isMock } = useAppDownloads()
  const total = android + ios
  const share = (n: number) => (total ? Math.round((n / total) * 100) : 0)
  const stores = [
    { label: 'Android', value: android, icon: Smartphone },
    { label: 'iOS', value: ios, icon: Apple },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Download className="size-5 text-primary" aria-hidden />
          App Downloads
        </CardTitle>
        <CardDescription>Customer app installs from Google Play and the App Store.</CardDescription>
        {isMock && (
          <CardAction>
            <MockBadge />
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid divide-y divide-border rounded-xl ring-1 ring-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-4">
            <p className="text-sm text-muted-foreground">Total downloads</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{count.format(total)}</p>
          </div>
          {stores.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-start gap-3 p-4">
              <Icon className="mt-0.5 size-6 text-primary" aria-hidden />
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{count.format(value)}</p>
                <p className="text-xs text-muted-foreground">{share(value)}%</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
