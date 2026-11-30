import { LayoutDashboard } from 'lucide-react'
import { Pie, PieChart } from 'recharts'

import { usePartnersQuery } from '@/store/services/partnersApi'
import { useCustomerStatsQuery } from '@/store/services/statsApi'
import ErrorNote from '@/components/ErrorNote'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'

const config = {
  customers: { label: 'Customers', color: 'var(--chart-1)' },
  merchants: { label: 'Merchants', color: 'var(--chart-2)' },
  farmers: { label: 'Farmers', color: 'var(--chart-3)' },
  drivers: { label: 'Delivery Partners', color: 'var(--chart-4)' },
} satisfies ChartConfig

type Group = keyof typeof config

const count = new Intl.NumberFormat('en-IN')

/** Every account on the network, by type: customers and each kind of partner. */
export default function PlatformOverviewCard() {
  const customers = useCustomerStatsQuery()
  const merchants = usePartnersQuery({ kind: 'merchants' })
  const farmers = usePartnersQuery({ kind: 'farmers' })
  const drivers = usePartnersQuery({ kind: 'drivers' })
  const failed = [customers, merchants, farmers, drivers].find((q) => q.isError)

  const counts: Record<Group, number> | null =
    customers.data && merchants.data && farmers.data && drivers.data
      ? {
          customers: customers.data.total,
          merchants: merchants.data.length,
          farmers: farmers.data.length,
          drivers: drivers.data.length,
        }
      : null
  const total = counts ? Object.values(counts).reduce((sum, n) => sum + n, 0) : 0
  const groups = Object.keys(config) as Group[]
  const data = groups.map((group) => ({ group, count: counts?.[group] ?? 0, fill: `var(--color-${group})` }))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <LayoutDashboard className="size-5 text-primary" aria-hidden />
          Platform Overview
        </CardTitle>
        <CardDescription>Accounts across the Local Mart network.</CardDescription>
      </CardHeader>
      <CardContent>
        {failed ? (
          <ErrorNote error={failed.error} />
        ) : !counts ? (
          <Skeleton className="h-48 w-full" />
        ) : total === 0 ? (
          <p className="text-sm text-muted-foreground">No accounts yet.</p>
        ) : (
          <div className="grid items-center gap-6 sm:grid-cols-[12rem_1fr]">
            <div className="relative mx-auto size-48">
              <ChartContainer config={config} className="size-48">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="group" hideLabel />} />
                  <Pie data={data} dataKey="count" nameKey="group" innerRadius={64} outerRadius={88} strokeWidth={0} />
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-semibold tabular-nums">{count.format(total)}</span>
                <span className="text-xs text-muted-foreground">Total users</span>
              </div>
            </div>
            <ul className="grid gap-3 text-sm">
              {groups.map((group) => (
                <li key={group} className="flex items-center gap-3">
                  <span aria-hidden className="size-3 rounded-full" style={{ background: config[group].color }} />
                  <span className="flex-1">{config[group].label}</span>
                  <span className="text-muted-foreground tabular-nums">{count.format(counts[group])}</span>
                  <span className="w-12 text-right font-medium tabular-nums">
                    {((counts[group] / total) * 100).toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
