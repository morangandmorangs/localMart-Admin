import { ArrowRight, ImageIcon } from 'lucide-react'

import type { BannerDesign } from '@/store/services/bannersApi'
import { artOf, themeOf } from '@/lib/banner-design'
import { pictureBannerLook, withAdminColours, withAlpha, type AdminColours } from '@/lib/picture-colour'
import { safeHttpUrl } from '@/lib/url'
import { cn } from '@/lib/utils'

/** What the preview needs: a subset of a banner, so a form draft fits too. */
export interface BannerPreviewData extends AdminColours {
  image?: string
  /** The picture's colour (`readPictureColour`). */
  color?: string
  design?: BannerDesign
  title: string
  description?: string
  offerText?: string
}

/**
 * A banner as the customer app's home screen shows it on a phone, with the
 * offer, title, description and a Shop Now button on the left. A picture
 * fills the card (anchored right) with the text straight on it, in colours
 * picked to read on the picture's colour (`pictureBannerLook`) and a soft glow
 * of that colour; a design is the theme's colour with its drawing on the right.
 * Colours are the app's tokens.
 */
export default function BannerPreview({
  banner,
  hidden = false,
  className,
}: {
  banner: BannerPreviewData
  /** Dimmed, as a reminder that shoppers don't see it. */
  hidden?: boolean
  className?: string
}) {
  const image = safeHttpUrl(banner.image ?? '')
  const theme = banner.design ? themeOf(banner.design.theme) : undefined
  const look = withAdminColours(theme ? { ...theme, inkMuted: theme.ink } : pictureBannerLook(banner.color), banner)
  // As in the app: nothing covers the picture, so the words glow softly in its colour.
  const halo = theme ? undefined : { textShadow: `0 0 8px ${withAlpha(look.background, 0.85)}` }

  return (
    <div
      className={cn(
        '@container relative flex aspect-[2/1] items-center overflow-hidden rounded-[18px]',
        hidden && 'opacity-50',
        className,
      )}
      style={{ background: look.background, color: look.ink }}
    >
      {banner.design ? (
        // The text runs across 62% of the card, so the drawing centres in the other 38%.
        <BannerArtLayer design={banner.design} area={0.38} />
      ) : (
        image && (
          <img src={image} alt="" className="absolute inset-0 size-full object-cover object-right" />
        )
      )}
      <div className="relative grid w-[62%] justify-items-start gap-2 py-4 pr-2 pl-4">
        {banner.offerText && (
          <span
            className="rounded-full px-3 py-1 text-[11px] leading-3.5 font-extrabold"
            style={{ background: look.tag, color: look.tagInk }}
          >
            {banner.offerText}
          </span>
        )}
        <p className="line-clamp-2 text-[17px] leading-5 font-extrabold" style={halo}>
          {banner.title || 'Banner title'}
        </p>
        {banner.description && (
          <p className="line-clamp-2 text-[13px] leading-[17px] font-medium" style={{ color: look.inkMuted, ...halo }}>
            {banner.description}
          </p>
        )}
        <span
          className="mt-1 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-bold"
          style={{ background: look.button, color: look.buttonInk }}
        >
          Shop Now
          <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
        </span>
      </div>
    </div>
  )
}

/**
 * The drawing on a designed banner, as the customer app lays it out: a big
 * disc with the main icon, two small badges and a faint ring, in a square half
 * the card's width, centred in the right-hand `area` (a fraction of the card's
 * width) or pushed to the right edge when that is narrower. Its parent must be
 * an `@container` that clips.
 */
export function BannerArtLayer({ design, area }: { design: BannerDesign; area: number }) {
  const theme = themeOf(design.theme)
  const [Main, First, Second] = artOf(design.art).icons
  // The square is 50cqw wide, so 1% of it is 0.5cqw (borders can't take percentages).
  const badge = { background: theme.bubble, borderColor: theme.background, borderWidth: '1.25cqw' }

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-center justify-end"
      style={{ paddingRight: `max(0px, calc((${area * 100}cqw - 50cqw) / 2))` }}
    >
      <div className="relative size-[50cqw] shrink-0">
        <div
          className="absolute top-[-55%] left-[36%] size-[130%] rounded-full"
          style={{ border: `1.75cqw solid ${theme.ring}` }}
        />
        <div
          className="absolute top-[24%] left-[16%] flex size-[92%] items-center justify-center rounded-full"
          style={{ background: theme.disc }}
        >
          <Main className="size-[43%]" color={theme.discIcon} strokeWidth={1.8} />
        </div>
        <div className="absolute top-[6%] left-[26%] flex size-[30%] items-center justify-center rounded-full border-solid" style={badge}>
          <First className="size-1/2" color={theme.bubbleIcon} strokeWidth={2} />
        </div>
        <div className="absolute top-[4%] left-[74%] flex size-[26%] items-center justify-center rounded-full border-solid" style={badge}>
          <Second className="size-1/2" color={theme.bubbleIcon} strokeWidth={2} />
        </div>
      </div>
    </div>
  )
}

/** A small banner thumbnail for the list: the picture, or the drawing centred. */
export function BannerThumb({ image, design }: { image?: string; design?: BannerDesign }) {
  const src = safeHttpUrl(image ?? '')
  return (
    <div
      className="@container relative flex aspect-[2/1] w-28 items-center justify-center overflow-hidden rounded-md bg-muted"
      style={design && { background: themeOf(design.theme).background }}
    >
      {design ? (
        <BannerArtLayer design={design} area={1} />
      ) : src ? (
        <img src={src} alt="" className="size-full object-cover object-right" />
      ) : (
        <ImageIcon className="size-5 text-muted-foreground" aria-label="No picture" />
      )}
    </div>
  )
}
