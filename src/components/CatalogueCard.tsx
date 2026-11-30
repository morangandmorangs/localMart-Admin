import { Package } from 'lucide-react'

import { useCatalogStatusQuery } from '@/store/services/catalogApi'
import ErrorNote from '@/components/ErrorNote'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const count = new Intl.NumberFormat('en-IN')

/** Whether shoppers see stock yet, and how much of the catalogue can be bought. */
export default function CatalogueCard() {
  const { data, isError, error } = useCatalogStatusQuery()
  const stats = data && [
    { label: 'Products', value: data.total },
    { label: 'Available', value: data.available },
    { label: 'Sold out', value: data.unavailable },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Package className="size-5 text-primary" aria-hidden />
          Catalogue
        </CardTitle>
        <CardDescription>
          {data?.mode === 'live'
            ? 'Live: shoppers see stock, and sold-out products are hidden.'
            : 'Preview: no seller has stock yet, so every product is listed.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isError ? (
          <ErrorNote error={error} />
        ) : !stats ? (
          <Skeleton className="h-20 w-full" />
        ) : (
          <ul className="grid grid-cols-3 gap-3">
            {stats.map(({ label, value }) => (
              <li key={label} className="rounded-xl bg-muted p-4">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{count.format(value)}</p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
