import { useState } from 'react'
import { ExternalLink, ShieldAlert } from 'lucide-react'

import { IDEAS, KINDS, type IdeaKind } from '@/data/new-ideas'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { selectAdmin } from '@/store/slice/authSlice'
import { useAppSelector } from '@/store/store'

/** The one admin designation that may open /new-ideas. */
export const DEVELOPER = 'Developer'

type App = 'farmer' | 'merchant'

/** Each app has its own colour: the farmer app is green, the merchant app amber. */
const APPS: { app: App; label: string; chip: string; chipOn: string; card: string; rule: string }[] = [
  {
    app: 'farmer',
    label: 'Farmer app',
    chip: 'border-green-600 text-green-800 dark:text-green-300',
    chipOn: 'border-green-700 bg-green-700 text-white',
    card: 'border-green-300 bg-green-50 dark:border-green-800 dark:bg-green-950/40',
    rule: 'border-green-200 dark:border-green-900',
  },
  {
    app: 'merchant',
    label: 'Merchant app',
    chip: 'border-amber-600 text-amber-800 dark:text-amber-300',
    chipOn: 'border-amber-700 bg-amber-700 text-white',
    card: 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40',
    rule: 'border-amber-200 dark:border-amber-900',
  },
]

/** Ideas are listed per topic, one whole card each. All of today's topics are for the farmer app. */
const TOPICS: { app: App; kind: IdeaKind }[] = KINDS.map(({ kind }) => ({ app: 'farmer', kind }))

/**
 * New ideas for the farmer app: crop, pest, pest-control, Farmer Tube and seed notes as coloured
 * tag cards. Only the Developer designation sees it.
 */
export default function NewIdeasPage() {
  const admin = useAppSelector(selectAdmin)
  const [filter, setFilter] = useState<App | 'all'>('all')

  if (admin?.designation !== DEVELOPER) {
    return (
      <Card className="max-w-md">
        <CardHeader>
          <ShieldAlert className="mb-2 size-8 text-muted-foreground" aria-hidden />
          <CardTitle>Developer access only</CardTitle>
          <CardDescription>New ideas are visible to the Developer role.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const tone = (app: App) => APPS.find((x) => x.app === app) ?? APPS[0]
  const topics = TOPICS.filter((t) => filter === 'all' || t.app === filter)
  const showMerchant = filter === 'all' || filter === 'merchant'

  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted-foreground">Ideas only: nothing here is live in any app yet.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by app">
        <button
          type="button"
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
          className={cn(
            'rounded-full border px-3 py-1 text-sm',
            filter === 'all' ? 'border-foreground bg-foreground text-background' : 'border-border',
          )}
        >
          All
        </button>
        {APPS.map((a) => (
          <button
            key={a.app}
            type="button"
            aria-pressed={filter === a.app}
            onClick={() => setFilter(a.app)}
            className={cn('rounded-full border px-3 py-1 text-sm', filter === a.app ? a.chipOn : a.chip)}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {topics.map(({ app, kind }) => {
          const t = tone(app)
          const kindLabel = KINDS.find((k) => k.kind === kind)?.label
          return (
            <Card key={kind} className={cn('border', t.card)}>
              <CardHeader>
                <span className={cn('w-fit rounded-full border px-2 py-0.5 text-xs', t.chip)}>{t.label}</span>
                <CardTitle>{kindLabel}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                {IDEAS.filter((i) => i.kind === kind).map((idea) => (
                  <section key={idea.title} className={cn('grid gap-1 border-t pt-3 first:border-t-0 first:pt-0', t.rule)}>
                    <h3 className="font-medium">{idea.title}</h3>
                    <p className="text-sm text-muted-foreground">{idea.summary}</p>
                    <ul className="list-disc space-y-1 pl-5 text-sm">
                      {idea.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                    {kind === 'video' &&
                      (idea.url ? (
                        <a href={idea.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm underline">
                          Watch <ExternalLink className="size-3.5" aria-hidden />
                        </a>
                      ) : (
                        <p className="text-xs text-muted-foreground">Video link not added yet.</p>
                      ))}
                  </section>
                ))}
              </CardContent>
            </Card>
          )
        })}
        {showMerchant && (
          <Card className={cn('border', tone('merchant').card)}>
            <CardHeader>
              <span className={cn('w-fit rounded-full border px-2 py-0.5 text-xs', tone('merchant').chip)}>
                {tone('merchant').label}
              </span>
              <CardTitle>Merchant ideas</CardTitle>
              <CardDescription>No merchant app ideas added yet.</CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  )
}
