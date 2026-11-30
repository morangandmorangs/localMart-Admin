import type { ReactNode } from 'react'
import { Sprout, Store, TrendingDown, TrendingUp, Truck, Users, type LucideIcon } from 'lucide-react'

import { usePartnersQuery } from '@/store/services/partnersApi'
import { useCustomerStatsQuery } from '@/store/services/statsApi'
import AppDownloadsCard from '@/components/AppDownloadsCard'
import CatalogueCard from '@/components/CatalogueCard'
import ErrorNote from '@/components/ErrorNote'
import PeakHoursCard from '@/components/PeakHoursCard'
import PendingApprovalsCard from '@/components/PendingApprovalsCard'
import PlatformOverviewCard from '@/components/PlatformOverviewCard'
import RecentOrdersCard from '@/components/RecentOrdersCard'
import { Skeleton } from '@/components/ui/skeleton'

const count = new Intl.NumberFormat('en-IN')

/** "↑ +12.5% this week", so the direction never rests on colour. */
const Growth = ({ percent }: { percent: number | null }) => {
  if (percent === null) return <span className="text-muted-foreground">No sign-ups last week</span>
  const Icon = percent < 0 ? TrendingDown : TrendingUp
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 font-medium text-primary">
      <Icon className="size-3.5" aria-hidden />
      {percent > 0 ? '+' : ''}
      {percent}% this week
    </span>
  )
}

/** One headline figure: an icon, what it counts, the number, and a line of context. */
function Kpi({
  icon: Icon,
  label,
  value,
  note,
  error,
}: {
  icon: LucideIcon
  label: string
  value: number | undefined
  note?: ReactNode
  error?: unknown
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-linear-to-br from-secondary to-card p-4 ring-1 ring-card-border">
      <Icon className="size-6 text-primary" aria-hidden />
      <p className="text-sm text-muted-foreground">{label}</p>
      {error ? (
        <ErrorNote error={error} />
      ) : value === undefined ? (
        <Skeleton className="h-8 w-20" />
      ) : (
        <p className="text-3xl font-semibold tabular-nums">{count.format(value)}</p>
      )}
      {note && <div className="text-xs">{note}</div>}
    </div>
  )
}

/** The signed-in home, laid out like the dashboard mockup, with live figures from localMart-BE. */
export default function DashboardPage() {
  const customers = useCustomerStatsQuery()
  const merchants = usePartnersQuery({ kind: 'merchants' })
  const farmers = usePartnersQuery({ kind: 'farmers' })
  const drivers = usePartnersQuery({ kind: 'drivers' })

  const approved = (list: { profileStatus: string }[] | undefined) =>
    list?.filter((p) => p.profileStatus === 'approved').length
  const underReview = (list: { profileStatus: string }[] | undefined) =>
    list?.filter((p) => p.profileStatus === 'under-review').length
  const reviewNote = (n: number | undefined) =>
    n ? <span className="text-muted-foreground">{n} under review</span> : undefined

  return (
    <div className="grid gap-5">
      <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          icon={Users}
          label="Total Customers"
          value={customers.data?.total}
          error={customers.error}
          note={customers.data && <Growth percent={customers.data.weeklyGrowthPercent} />}
        />
        <Kpi
          icon={Store}
          label="Active Merchants"
          value={approved(merchants.data)}
          error={merchants.error}
          note={reviewNote(underReview(merchants.data))}
        />
        <Kpi icon={Sprout} label="Registered Farmers" value={farmers.data?.length} error={farmers.error} />
        <Kpi
          icon={Truck}
          label="Delivery Partners"
          value={approved(drivers.data)}
          error={drivers.error}
          note={reviewNote(underReview(drivers.data))}
        />
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <PeakHoursCard />
        <PlatformOverviewCard />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <AppDownloadsCard />
        <PendingApprovalsCard />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <RecentOrdersCard />
        <CatalogueCard />
      </div>
    </div>
  )
}
