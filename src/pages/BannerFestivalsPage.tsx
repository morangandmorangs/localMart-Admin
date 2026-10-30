import { useState } from 'react'
import { ArrowLeft, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

import { useBannerFestivalsQuery, type Festival } from '@/store/services/bannersApi'
import BannerPreview from '@/components/BannerPreview'
import ErrorNote from '@/components/ErrorNote'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'

/** Months from now until the festival's next month (0 = this month). */
const monthsAway = (festival: Festival, month: number) =>
  Math.min(...festival.months.map((m) => (m - month + 12) % 12))

/**
 * Indian festivals with a ready-made banner each (GET /api/banners/festivals),
 * the ones coming up first. Using one opens the new-banner form filled in from
 * it, where the admin can edit it or ask Claude to change it.
 */
export default function BannerFestivalsPage() {
  const { data, isLoading, isError, error } = useBannerFestivalsQuery()
  const [query, setQuery] = useState('')
  const month = new Date().getMonth() + 1
  const needle = query.trim().toLowerCase()

  // The list comes in calendar order, and the sort is stable, so ties stay in date order.
  const festivals = (data ?? [])
    .filter((f) => !needle || `${f.name} ${f.regions}`.toLowerCase().includes(needle))
    .map((f) => ({ festival: f, away: monthsAway(f, month) }))
    .sort((a, b) => a.away - b.away)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Festival banners</CardTitle>
        <CardDescription>
          Ready-made banners for Indian festivals, coming up first. Use one to start a banner, then edit it or ask
          Claude to change it before you save.
        </CardDescription>
        <CardAction>
          <Button variant="outline" render={<Link to="/banners" />} nativeButton={false}>
            <ArrowLeft aria-hidden />
            Banners
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search festivals or states"
            aria-label="Search festivals"
            className="pl-8"
          />
        </div>
        {isError ? (
          <ErrorNote error={error} />
        ) : isLoading || !data ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="aspect-[2/1] w-full rounded-[18px]" />
            ))}
          </div>
        ) : festivals.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No festival matches “{query.trim()}”.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {festivals.map(({ festival: f, away }) => (
              <li key={f.key} className="grid content-start gap-2">
                <BannerPreview banner={f.banner} />
                <div className="flex items-start justify-between gap-2">
                  <div className="grid gap-0.5">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      {f.name}
                      {away <= 1 && <Badge variant="secondary">{away === 0 ? 'This month' : 'Next month'}</Badge>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {f.when} · {f.regions}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    render={<Link to={`/banners/new?festival=${encodeURIComponent(f.key)}`} />}
                    nativeButton={false}
                  >
                    Use
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
