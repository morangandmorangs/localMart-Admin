import { Fragment, useState } from 'react'
import { PackagePlus, Plus } from 'lucide-react'

import { formatRupees } from '@/lib/format'
import { safeHttpUrl } from '@/lib/url'
import { cn } from '@/lib/utils'

/** What the card needs: a subset of a catalogue product, so a form draft fits too. */
export interface ProductCardData {
  name: string
  image: string
  subCategory?: string
  pack?: string
  origin?: string
  useFor?: string
  requiresPrescription?: boolean
  price?: number
  stockCount?: number
  variants?: { id: string; label: string; price: number; stockCount: number }[]
}

/** The customer app's three stock states, in words. */
const stockText = (count: number): string =>
  count === 0 ? 'Out of stock' : count <= 10 ? `Only ${count} left` : `${count} in stock`

/**
 * One product as the customer app's home screen shows it: picture, name,
 * shelf, origin, use-for or pack (each only when filled), size chips for sized items, price and stock. Sized items
 * open on the first size with stock, as in the app. The cart control is a
 * look-alike, since an admin can't buy.
 */
export default function ProductCard({
  product,
  className,
  appExact = false,
}: {
  product: ProductCardData
  className?: string
  /** Draw the card exactly as the customer app does: one grey line (origin, else use for, then pack), no labels. */
  appExact?: boolean
}) {
  const variants = product.variants ?? []
  const [picked, setPicked] = useState<string>()
  const variant =
    variants.find((v) => v.id === picked) ?? variants.find((v) => v.stockCount > 0) ?? variants[0]

  const price = variant?.price ?? product.price ?? 0
  const stock = variant?.stockCount ?? product.stockCount ?? 0
  const caption = product.origin ?? product.useFor
  // appExact draws the customer app's own light palette (CustomerApp/src/constants/tokens.ts).
  const t = appExact
    ? {
        card: 'border-[#DEDCD5] bg-white text-[#1B1D1A]',
        media: 'bg-[#E6F0E1]',
        icon: 'text-[#1E4D3A]',
        muted: 'text-[#4D514B]',
        low: 'text-[#D9412B]',
        chip: 'border-[#DEDCD5] text-[#1B1D1A]',
        chipOn: 'border-[#1E4D3A] bg-[#1E4D3A] text-white',
      }
    : {
        card: 'border-border bg-card text-card-foreground',
        media: 'bg-muted',
        icon: 'text-muted-foreground',
        muted: 'text-muted-foreground',
        low: 'text-destructive',
        chip: 'border-border text-foreground',
        chipOn: 'border-primary bg-primary text-primary-foreground',
      }
  const details = appExact ? [] : [
    { label: 'Shelf', value: product.subCategory?.trim() },
    { label: 'Origin', value: product.origin },
    { label: 'Use for', value: product.useFor },
  ].filter((d): d is { label: string; value: string } => Boolean(d.value))
  const image = safeHttpUrl(product.image) ?? (product.image.startsWith('/') ? product.image : undefined)

  return (
    <div className={cn('flex flex-col gap-2 border p-3', appExact ? 'rounded-[18px]' : 'rounded-xl', t.card, className)}>
      <div
        className={cn(
          'flex aspect-[1.6] items-center justify-center overflow-hidden', appExact ? 'rounded-2xl' : 'rounded-lg', t.media,
          appExact && image && stock === 0 && 'opacity-45',
        )}
      >
        {image ? (
          <img src={image} alt="" className="size-full object-cover" />
        ) : (
          <PackagePlus className={cn('size-8', t.icon)} aria-hidden />
        )}
      </div>
      <p className={cn('line-clamp-2 leading-5', appExact ? 'font-extrabold' : 'font-semibold')}>{product.name || 'Product name'}</p>
      {appExact ? (
        (caption || (product.pack && !variant)) && (
          <p className={cn('text-xs', t.muted)}>
            {caption}
            {product.pack && !variant ? `${caption ? ' · ' : ''}${product.pack}` : ''}
          </p>
        )
      ) : (
        (details.length > 0 || (product.pack && !variant)) && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
            {details.map((d) => (
              <Fragment key={d.label}>
                <dt>{d.label}</dt>
                <dd className="line-clamp-2 text-card-foreground">{d.value}</dd>
              </Fragment>
            ))}
            {product.pack && !variant && (
              <>
                <dt>Pack</dt>
                <dd className="text-card-foreground">{product.pack}</dd>
              </>
            )}
          </dl>
        )
      )}
      {variants.length > 1 && (
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Sizes">
          {variants.map((v) => (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={v.id === variant?.id}
              onClick={() => setPicked(v.id)}
              className={cn(
                'rounded-full border px-2.5 py-1 text-xs',
                v.id === variant?.id ? t.chipOn : t.chip,
              )}
            >
              {v.label}
              {v.stockCount === 0 ? ' (sold out)' : ''}
            </button>
          ))}
        </div>
      )}
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <div>
          <p className="font-semibold">{formatRupees(price)}</p>
          <p className={cn('text-xs', stock <= 10 ? t.low : t.muted)}>{stockText(stock)}</p>
        </div>
        {appExact ? (
          product.requiresPrescription ? (
            <span className="rounded-[14px] border border-[#1E4D3A] px-4 py-2.5 text-sm font-bold text-[#1E4D3A]">
              Upload Rx
            </span>
          ) : stock === 0 ? (
            <span className="rounded-[14px] border border-[#DEDCD5] px-4 py-2.5 text-sm font-bold text-[#4D514B]">
              Sold out
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-[14px] bg-[#1E4D3A] px-4 py-2.5 text-sm font-bold text-white">
              <Plus className="size-4" aria-hidden />
              Add
            </span>
          )
        ) : (
          <span className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium">
            {product.requiresPrescription ? 'Upload Rx' : 'Add'}
          </span>
        )}
      </div>
    </div>
  )
}
