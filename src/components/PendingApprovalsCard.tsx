import { ArrowRight, BadgeCheck, Package, Store, Truck, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

import { usePendingProposalCountQuery } from '@/store/services/catalogApi'
import { usePartnersQuery } from '@/store/services/partnersApi'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface Tile {
  label: string
  value: number | undefined
  icon: LucideIcon
  /** Each kind gets its own tint; the label always says which it is. */
  tone: string
}

/** What is waiting on an admin, with the same three queues as the Approvals page. */
export default function PendingApprovalsCard() {
  const merchants = usePartnersQuery({ kind: 'merchants', status: 'under-review' })
  const drivers = usePartnersQuery({ kind: 'drivers', status: 'under-review' })
  const proposals = usePendingProposalCountQuery()

  const tiles: Tile[] = [
    {
      label: 'Merchant applications',
      value: merchants.data?.length,
      icon: Store,
      tone: 'bg-amber-300/10 ring-amber-300/25 [&_svg]:text-amber-200',
    },
    {
      label: 'Delivery partner applications',
      value: drivers.data?.length,
      icon: Truck,
      tone: 'bg-primary/10 ring-primary/25 [&_svg]:text-primary',
    },
    {
      label: 'Product listings',
      value: proposals.data,
      icon: Package,
      tone: 'bg-violet-300/10 ring-violet-300/25 [&_svg]:text-violet-200',
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <BadgeCheck className="size-5 text-primary" aria-hidden />
          Pending Approvals
        </CardTitle>
        <CardDescription>Items that need your review.</CardDescription>
        <CardAction>
          <Link to="/approvals" className="inline-flex items-center gap-1 text-sm font-medium text-link hover:underline">
            View all
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-3 sm:grid-cols-3">
          {tiles.map(({ label, value, icon: Icon, tone }) => (
            <li key={label}>
              <Link
                to="/approvals"
                className={`flex h-full flex-col gap-3 rounded-xl p-4 ring-1 transition-colors hover:bg-accent ${tone}`}
              >
                <Icon className="size-6" aria-hidden />
                <span className="text-sm leading-snug">{label}</span>
                {value === undefined ? (
                  <Skeleton className="h-7 w-10" />
                ) : (
                  <span className="text-2xl font-semibold tabular-nums">{value}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
