import { ShoppingCart } from 'lucide-react'

import { useRecentOrdersQuery, type Order, type OrderStatus } from '@/store/services/ordersApi'
import ErrorNote from '@/components/ErrorNote'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatRupees } from '@/lib/format'

/** How many orders the card lists. */
const SHOWN = 5

/**
 * Each status in words, with a tint for its stage: green done, blue on the
 * road, amber at the shop, red stopped, grey unpaid. The words carry the
 * meaning; the tint only groups them.
 */
const STATUS: Record<OrderStatus, { label: string; tone: string }> = {
  awaiting_payment: { label: 'Awaiting payment', tone: 'bg-muted text-muted-foreground' },
  cancelled: { label: 'Cancelled', tone: 'bg-destructive/15 text-destructive' },
  placed: { label: 'Placed', tone: 'bg-amber-300/15 text-amber-200' },
  accepted: { label: 'Accepted', tone: 'bg-amber-300/15 text-amber-200' },
  packing: { label: 'Packing', tone: 'bg-amber-300/15 text-amber-200' },
  ready: { label: 'Ready', tone: 'bg-sky-300/15 text-sky-200' },
  out_for_delivery: { label: 'Out for delivery', tone: 'bg-sky-300/15 text-sky-200' },
  delivered: { label: 'Delivered', tone: 'bg-primary/15 text-primary' },
  rejected: { label: 'Rejected', tone: 'bg-destructive/15 text-destructive' },
}

/** "Onion, 1 kg", or "Onion, 1 kg +2 more". */
const itemsSummary = (order: Order) => {
  const [first, ...rest] = order.items
  if (!first) return '—'
  return rest.length > 0 ? `${first.name} +${rest.length} more` : first.name
}

/** The latest orders placed on the platform, newest first. */
export default function RecentOrdersCard() {
  const { data, isError, error } = useRecentOrdersQuery()
  const orders = data?.slice(0, SHOWN)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <ShoppingCart className="size-5 text-primary" aria-hidden />
          Recent Orders
        </CardTitle>
        <CardDescription>Latest orders placed on the platform.</CardDescription>
      </CardHeader>
      <CardContent>
        {isError ? (
          <ErrorNote error={error} />
        ) : !orders ? (
          <Skeleton className="h-48 w-full" />
        ) : orders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="overflow-hidden rounded-lg ring-1 ring-border">
            <Table>
              <TableHeader className="bg-accent">
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const status = STATUS[order.status] ?? { label: order.status, tone: 'bg-muted text-muted-foreground' }
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium tabular-nums">#{order.number}</TableCell>
                      <TableCell>{order.customer.name ?? order.customer.phoneNumber ?? 'Customer'}</TableCell>
                      <TableCell className="max-w-48 truncate">{itemsSummary(order)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatRupees(order.total)}</TableCell>
                      <TableCell>
                        <Badge className={status.tone}>{status.label}</Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
