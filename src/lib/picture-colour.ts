/**
 * A picture banner's colour. The customer app shows a banner picture covering a
 * 2:1 card, anchored right, with the text straight on its left side; this reads
 * the average colour of that left side, which the app picks the text colours
 * against and glows them in. `pictureBannerLook` mirrors CustomerApp's
 * `src/lib/colour.ts` (and its `bannerPhoto` tokens), so change both together.
 */

/** What the colour stands in for when a picture has none. */
export const DEFAULT_PICTURE_COLOUR = '#F4EEE4'

const ON_LIGHT = {
  ink: '#1B1D1A',
  inkMuted: '#4D514B',
  tag: '#1B5E35',
  tagInk: '#FFFFFF',
  button: '#1B5E35',
  buttonInk: '#FFFFFF',
}
const ON_DARK = {
  ink: '#FFFFFF',
  inkMuted: '#FFFFFF',
  tag: '#F4B23E',
  tagInk: '#2A1A04',
  button: '#FFFFFF',
  buttonInk: '#1B1D1A',
}

/** How much of the shown picture's width the colour is read from, from the left. */
const SAMPLE_WIDTH = 0.45
const SAMPLE_SIZE = 32

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (rgb: number[]) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`.toUpperCase()

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrastRatio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export const isHexColour = (value: string | undefined): value is string =>
  value !== undefined && /^#[0-9a-fA-F]{6}$/.test(value)

/** `rgba()` of a "#RRGGBB" colour, for the text's glow. */
export const withAlpha = (hex: string, alpha: number) => `rgba(${channels(hex).join(',')},${alpha})`

/**
 * Dark text, green tag and button on a light colour; white text, amber tag and
 * white button on a dark one, whichever reads better. The softer description
 * colour only where it still reads at 4.5:1.
 */
export function pictureBannerLook(color?: string) {
  const background = isHexColour(color) ? color : DEFAULT_PICTURE_COLOUR
  const light = contrastRatio(background, ON_LIGHT.ink) >= contrastRatio(background, ON_DARK.ink)
  const look = light ? ON_LIGHT : ON_DARK
  const inkMuted = contrastRatio(background, look.inkMuted) >= 4.5 ? look.inkMuted : look.ink
  return { background, ...look, inkMuted }
}

/** Dark or white text, whichever reads better on `background`. */
export const readableInk = (background: string) =>
  contrastRatio(background, ON_LIGHT.ink) >= contrastRatio(background, ON_DARK.ink) ? ON_LIGHT.ink : ON_DARK.ink

/** The admin's own colours for a banner's title, description and button. Empty or absent is automatic. */
export interface AdminColours {
  titleColor?: string
  descriptionColor?: string
  buttonColor?: string
}

/**
 * A banner's look with the admin's own colours over the automatic ones. The
 * button's label stays automatic, dark or white for the button colour.
 * Mirrors CustomerApp's `withAdminColours` (src/lib/colour.ts).
 */
export function withAdminColours<T extends { ink: string; inkMuted: string; button: string; buttonInk: string }>(
  look: T,
  { titleColor, descriptionColor, buttonColor }: AdminColours,
): T {
  return {
    ...look,
    ink: isHexColour(titleColor) ? titleColor : look.ink,
    inkMuted: isHexColour(descriptionColor) ? descriptionColor : look.inkMuted,
    button: isHexColour(buttonColor) ? buttonColor : look.button,
    buttonInk: isHexColour(buttonColor) ? readableInk(buttonColor) : look.buttonInk,
  }
}

/**
 * The average colour of the picture's left side as "#RRGGBB", or null when it
 * can't be read: it failed to load, or its host doesn't allow reading its
 * pixels (no CORS; Cloudinary uploads always do).
 */
export function readPictureColour(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        // The part of the picture a 2:1 card shows when it covers it anchored right.
        const { naturalWidth: w, naturalHeight: h } = img
        const shownW = Math.min(w, h * 2)
        const shownH = Math.min(h, w / 2)
        const canvas = document.createElement('canvas')
        canvas.width = SAMPLE_SIZE
        canvas.height = SAMPLE_SIZE
        const context = canvas.getContext('2d', { willReadFrequently: true })
        if (!context) return resolve(null)
        context.drawImage(img, w - shownW, (h - shownH) / 2, shownW * SAMPLE_WIDTH, shownH, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
        const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
        const sum = [0, 0, 0]
        let count = 0
        for (let i = 0; i < data.length; i += 4) {
          // Clear pixels of a PNG say nothing about the colour.
          if (data[i + 3] < 128) continue
          sum[0] += data[i]
          sum[1] += data[i + 1]
          sum[2] += data[i + 2]
          count += 1
        }
        resolve(count ? toHex(sum.map((c) => c / count)) : null)
      } catch {
        // A canvas holding a picture from a host without CORS refuses to be read.
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = url
  })
}
