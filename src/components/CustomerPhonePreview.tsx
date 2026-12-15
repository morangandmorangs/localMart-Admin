import type { ComponentType, ReactNode } from 'react'
import { Leaf, Pill, ShoppingBasket, Soup, Wheat, Package } from 'lucide-react'

import type { Shelf } from '@/store/services/categoriesApi'
import { formatRupees } from '@/lib/format'
import { safeHttpUrl } from '@/lib/url'
import type { ProductCardData } from '@/components/ProductCard'

/**
 * A simulation of the customer app on a phone, drawn here rather than run: the app's light
 * palette (CustomerApp's `lightPalette`) as fixed colours, since the admin theme must not recolour it.
 */
const app = {
  brand: '#1B5E35',
  brandTint: '#E6F0E1',
  bg: '#FAF9F6',
  surface: '#FFFFFF',
  text: '#1B1D1A',
  muted: '#4D514B',
  border: '#DEDCD5',
  positive: '#1B5E35',
  badge: '#D9412B',
} as const

const ICONS: Record<string, ComponentType<{ size?: number; color?: string }>> = {
  leaf: Leaf,
  'shopping-basket': ShoppingBasket,
  soup: Soup,
  pill: Pill,
  wheat: Wheat,
}

function CategoryIcon({ name, size = 20 }: { name?: string; size?: number }) {
  const Icon = (name && ICONS[name]) || ShoppingBasket
  return <Icon size={size} color={app.brand} />
}

/** What the screens need of a category: a saved one or a form draft. */
export interface PreviewCategory {
  title: string
  subtitle?: string
  image?: string
  icon?: string
  shelves: Shelf[]
}

function Phone({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <figure className="mx-auto grid w-full max-w-[17rem] gap-2">
      <div className="rounded-[2.2rem] border-[6px] border-neutral-800 bg-neutral-800 shadow-lg">
        <div
          className="relative flex h-[30rem] flex-col overflow-hidden rounded-[1.7rem] text-[11px] leading-snug"
          style={{ background: app.bg, color: app.text }}
        >
          <div className="mx-auto mt-1.5 h-4 w-20 shrink-0 rounded-full bg-neutral-800" aria-hidden />
          <div className="flex-1 overflow-hidden px-3 pb-3 pt-2">{children}</div>
        </div>
      </div>
      <figcaption className="text-center text-xs text-muted-foreground">{caption}</figcaption>
    </figure>
  )
}

/** One product tile as the category screen lists it. */
function Tile({ product }: { product: ProductCardData }) {
  const image = safeHttpUrl(product.image)
  const sized = product.variants?.[0]
  const price = sized?.price ?? product.price ?? 0
  const stock = sized?.stockCount ?? product.stockCount ?? 0
  const line = product.origin || product.useFor || product.pack
  return (
    <div className="overflow-hidden rounded-xl border" style={{ background: app.surface, borderColor: app.border }}>
      <div className="flex aspect-[4/3] items-center justify-center" style={{ background: app.brandTint }}>
        {image ? (
          <img src={image} alt="" className="size-full object-cover" />
        ) : (
          <Package size={28} color={app.brand} aria-hidden />
        )}
      </div>
      <div className="grid gap-0.5 p-2">
        <div className="truncate text-[12px] font-semibold">{product.name || 'Product name'}</div>
        {line && (
          <div className="truncate" style={{ color: app.muted }}>
            {line}
          </div>
        )}
        <div className="mt-1 flex items-end justify-between gap-1">
          <div>
            <div className="text-[12px] font-bold">{formatRupees(price)}</div>
            <div style={{ color: stock === 0 ? app.badge : app.positive }}>
              {stock === 0 ? 'Out of stock' : stock <= 10 ? `Only ${stock} left` : 'In stock'}
            </div>
          </div>
          <span
            className="rounded-md border px-2 py-0.5 font-semibold"
            style={{ borderColor: app.brand, color: app.brand }}
          >
            Add
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * The customer app's category screen: the category's header, its shelves as sections, and the
 * product being added on its shelf. `shelf` is the slug the product sits on.
 */
export function CategoryScreenPreview({
  category,
  shelf,
  product,
}: {
  category: PreviewCategory
  shelf?: string
  product?: ProductCardData
}) {
  const shelfLabel = category.shelves.find((s) => s.slug === shelf)?.label ?? shelf
  return (
    <Phone caption="Category screen, as shoppers see it">
      <div className="grid gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ background: app.brandTint }}>
            <CategoryIcon name={category.icon} size={18} />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[14px] font-bold">{category.title || 'Category'}</div>
            <div className="truncate" style={{ color: app.muted }}>
              {category.subtitle || ' '}
            </div>
          </div>
        </div>
        {shelfLabel && <div className="text-[12px] font-semibold">{shelfLabel}</div>}
        <div className="w-1/2">
          <Tile product={product ?? { name: '', image: '' }} />
        </div>
      </div>
    </Phone>
  )
}

/** The Categories tab: every category as a card, with the one being edited in its place. */
export function CategoriesTabPreview({
  category,
  others = [],
}: {
  category: PreviewCategory
  others?: PreviewCategory[]
}) {
  const rows = [category, ...others].slice(0, 3)
  return (
    <Phone caption="Categories tab, as shoppers see it">
      <div className="grid gap-2">
        <div className="text-[16px] font-bold">Categories</div>
        {rows.map((c, i) => {
          const image = safeHttpUrl(c.image ?? '')
          return (
            <div
              key={i}
              className="overflow-hidden rounded-xl border"
              style={{ background: app.surface, borderColor: app.border, outline: i === 0 ? `2px solid ${app.brand}` : undefined }}
            >
              {image && <img src={image} alt="" className="h-16 w-full object-cover" />}
              <div className="flex items-center gap-2 p-2">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full" style={{ background: app.brandTint }}>
                  <CategoryIcon name={c.icon} />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-semibold">{c.title || 'New category'}</div>
                  <div className="truncate" style={{ color: app.muted }}>
                    {c.subtitle || ' '}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Phone>
  )
}
