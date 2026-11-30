import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { AlertCircle, ImageIcon, Loader2, Palette, RotateCcw, Save, Sparkles, Upload } from 'lucide-react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { errorMessage } from '@/config/apiConfig'
import {
  useAdminBannerQuery,
  useBannerFestivalsQuery,
  useCreateBannerMutation,
  useGenerateBannerMutation,
  useUpdateBannerMutation,
  useUploadBannerImageMutation,
  type Banner,
  type Festival,
} from '@/store/services/bannersApi'
import BannerPreview from '@/components/BannerPreview'
import ErrorNote from '@/components/ErrorNote'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { BANNER_ARTS, BANNER_THEMES, themeOf } from '@/lib/banner-design'
import { contrastRatio, pictureBannerLook, readPictureColour } from '@/lib/picture-colour'
import { safeHttpUrl } from '@/lib/url'

/** A banner shows a picture, or a design the apps draw in code when there is no picture. */
type Look = 'picture' | 'design'

const EMPTY = {
  look: 'picture' as Look,
  image: '',
  theme: 'forest',
  art: 'produce',
  title: '',
  description: '',
  offerText: '',
  /** The admin's own colours, "#RRGGBB"; empty is automatic. */
  titleColor: '',
  descriptionColor: '',
  buttonColor: '',
  position: '0',
  isActive: true,
}

type Draft = typeof EMPTY
type TextField = 'image' | 'title' | 'description' | 'offerText' | 'position'

const draftOf = (banner: Banner): Draft => ({
  look: banner.design ? 'design' : 'picture',
  image: banner.image ?? '',
  theme: banner.design?.theme ?? EMPTY.theme,
  art: banner.design?.art ?? EMPTY.art,
  title: banner.title,
  description: banner.description ?? '',
  offerText: banner.offerText ?? '',
  titleColor: banner.titleColor ?? '',
  descriptionColor: banner.descriptionColor ?? '',
  buttonColor: banner.buttonColor ?? '',
  position: String(banner.position),
  isActive: banner.isActive,
})

/** A new banner started from a festival's ready-made one: a designed banner. */
const draftOfFestival = ({ banner }: Festival): Draft => ({
  ...EMPTY,
  look: 'design',
  title: banner.title,
  description: banner.description ?? '',
  offerText: banner.offerText ?? '',
  theme: banner.design.theme,
  art: banner.design.art,
})

/**
 * Adds a banner (/banners/new, or /banners/new?festival=diwali to start from
 * a festival's ready-made one) or edits one (/banners/:bannerId). An edit
 * loads the banner first, then opens the form on it.
 */
export default function BannerFormPage() {
  const { bannerId } = useParams()
  const festivalKey = useSearchParams()[0].get('festival')
  const { data, isLoading, isError, error } = useAdminBannerQuery(bannerId ?? '', { skip: !bannerId })
  const festivals = useBannerFestivalsQuery(undefined, { skip: Boolean(bannerId) || !festivalKey })

  if (!bannerId) {
    if (!festivalKey) return <BannerForm />
    if (festivals.isError) return <ErrorNote error={festivals.error} />
    if (festivals.isLoading || !festivals.data) return <Skeleton className="h-96 w-full rounded-xl" />
    // An unknown key (an old link) just opens a blank form.
    const festival = festivals.data.find((f) => f.key === festivalKey)
    return <BannerForm key={festival?.key} festival={festival} />
  }
  if (isError) return <ErrorNote error={error} />
  if (isLoading || !data) return <Skeleton className="h-96 w-full rounded-xl" />
  // Keyed, so opening another banner starts from its own fields.
  return <BannerForm key={data.id} banner={data} />
}

function BannerForm({ banner, festival }: { banner?: Banner; festival?: Festival }) {
  const navigate = useNavigate()
  const [form, setForm] = useState<Draft>(() =>
    banner ? draftOf(banner) : festival ? draftOfFestival(festival) : EMPTY,
  )
  const [error, setError] = useState<string | null>(null)
  const [prompt, setPrompt] = useState('')
  const [promptError, setPromptError] = useState<string | null>(null)
  const [create, { isLoading: creating }] = useCreateBannerMutation()
  const [update, { isLoading: updating }] = useUpdateBannerMutation()
  const [uploadImage, { isLoading: uploading }] = useUploadBannerImageMutation()
  const [generate, { isLoading: generating }] = useGenerateBannerMutation()
  const saving = creating || updating
  // The picture's colour, read whenever the picture changes (uploaded or pasted).
  const [color, setColor] = useState(banner?.color ?? '')
  const [readingColour, setReadingColour] = useState(false)
  const pictureUrl = form.look === 'picture' ? safeHttpUrl(form.image.trim()) : undefined
  // The automatic colours the admin's own replace: the design's theme, or ones picked for the picture's colour.
  const theme = form.look === 'design' ? themeOf(form.theme) : undefined
  const autoLook = theme ? { ...theme, inkMuted: theme.ink } : pictureBannerLook(color || undefined)

  useEffect(() => {
    if (!pictureUrl) return
    let current = true
    setReadingColour(true)
    // Waits for the admin to stop typing a URL.
    const timer = setTimeout(() => {
      readPictureColour(pictureUrl).then((read) => {
        if (!current) return
        setColor(read ?? '')
        setReadingColour(false)
      })
    }, 300)
    return () => {
      current = false
      clearTimeout(timer)
      setReadingColour(false)
    }
  }, [pictureUrl])

  const field = (name: TextField) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [name]: e.target.value }))

  /** Hosts the chosen picture and fills the image field with its URL. */
  const onPickImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError(null)
    try {
      const [image] = await uploadImage(file).unwrap()
      if (image) setForm((f) => ({ ...f, image: image.url }))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  /**
   * Claude rewrites the form from the admin's request. A banner with a picture
   * keeps it and gets new text; otherwise Claude also picks the colour and
   * drawing. The toast can put the form back as it was.
   */
  const onGenerate = async () => {
    setPromptError(null)
    const before = form
    const keepPicture = form.look === 'picture' && form.image.trim() !== ''
    try {
      const draft = await generate({
        prompt: prompt.trim(),
        ...(festival ? { festival: festival.key } : {}),
        draft: {
          title: form.title.trim(),
          description: form.description.trim(),
          offerText: form.offerText.trim(),
          ...(form.look === 'design' ? { design: { theme: form.theme, art: form.art } } : {}),
        },
      }).unwrap()
      setForm((f) => ({
        ...f,
        title: draft.title,
        description: draft.description ?? '',
        offerText: draft.offerText ?? '',
        ...(keepPicture ? {} : { look: 'design' as Look, theme: draft.design.theme, art: draft.design.art }),
      }))
      toast.success('Claude rewrote the banner', {
        description: 'Check it before you save.',
        action: { label: 'Undo', onClick: () => setForm(before) },
      })
    } catch (err) {
      setPromptError(errorMessage(err))
    }
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    const designed = form.look === 'design'
    const fields = {
      title: form.title.trim(),
      position: Number(form.position || 0),
      isActive: form.isActive,
    }
    const description = form.description.trim()
    const offerText = form.offerText.trim()
    const design = { theme: form.theme, art: form.art }
    try {
      if (banner) {
        // Null clears text the admin emptied, and whichever of picture and design isn't used.
        await update({
          id: banner.id,
          ...fields,
          image: designed ? null : form.image.trim(),
          color: designed ? null : color || null,
          design: designed ? design : null,
          description: description || null,
          offerText: offerText || null,
          titleColor: form.titleColor || null,
          descriptionColor: form.descriptionColor || null,
          buttonColor: form.buttonColor || null,
        }).unwrap()
        toast.success(`${fields.title} saved`)
      } else {
        await create({
          ...fields,
          ...(designed ? { design } : { image: form.image.trim(), ...(color ? { color } : {}) }),
          ...(description ? { description } : {}),
          ...(offerText ? { offerText } : {}),
          ...(form.titleColor ? { titleColor: form.titleColor } : {}),
          ...(form.descriptionColor ? { descriptionColor: form.descriptionColor } : {}),
          ...(form.buttonColor ? { buttonColor: form.buttonColor } : {}),
        }).unwrap()
        toast.success(`${fields.title} added`, {
          description: fields.isActive ? 'Live on the customer app.' : 'Hidden until you show it.',
        })
      }
      navigate('/banners')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 lg:grid-cols-[1fr_24rem]">
      <Card>
        <CardHeader>
          <CardTitle>{banner ? 'Edit banner' : 'New banner'}</CardTitle>
          <CardDescription>
            {festival
              ? `Started from the ${festival.name} banner (${festival.when}). Change anything before you save.`
              : "Shown on the customer app's home screen. Tapping it opens the full banner."}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2 sm:col-span-2">
            <Label id="look-label">Look</Label>
            <div role="group" aria-labelledby="look-label" className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={form.look === 'picture' ? 'default' : 'outline'}
                aria-pressed={form.look === 'picture'}
                onClick={() => setForm((f) => ({ ...f, look: 'picture' }))}
              >
                <ImageIcon aria-hidden />
                Picture
              </Button>
              <Button
                type="button"
                variant={form.look === 'design' ? 'default' : 'outline'}
                aria-pressed={form.look === 'design'}
                onClick={() => setForm((f) => ({ ...f, look: 'design' }))}
              >
                <Palette aria-hidden />
                Designed (no picture)
              </Button>
            </div>
          </div>
          {form.look === 'picture' ? (
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="image">Picture</Label>
              <div className="flex gap-2">
                <Input
                  id="image"
                  type="url"
                  value={form.image}
                  onChange={field('image')}
                  placeholder="https://… or upload a picture"
                  maxLength={2048}
                  required
                />
                <Button type="button" variant="outline" disabled={uploading} render={<label htmlFor="image-file" />} nativeButton={false}>
                  {uploading ? <Loader2 className="animate-spin" aria-hidden /> : <Upload aria-hidden />}
                  Upload
                </Button>
                <input id="image-file" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onPickImage} />
              </div>
              <p className="text-xs text-muted-foreground">JPG, PNG or WebP under 5 MB, best 1200 × 600 px (2:1). Put the subject on the right and keep the left side plain: the text sits straight on it.</p>
              {pictureUrl && (
                <p className="flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
                  {readingColour ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      Reading the picture&apos;s colour…
                    </>
                  ) : color ? (
                    <>
                      <span className="size-4 rounded-full border" style={{ background: color }} aria-hidden />
                      Colour {color}, from the left of the picture. The text colours are picked to read on it, and
                      the app&apos;s category tiles take it while the banner shows.
                    </>
                  ) : (
                    "Couldn't read this picture's colour (its host doesn't allow it), so the banner uses cream. Upload the picture instead."
                  )}
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="grid gap-2 sm:col-span-2">
                <Label id="theme-label">Colour</Label>
                <div role="radiogroup" aria-labelledby="theme-label" className="flex flex-wrap gap-2">
                  {Object.entries(BANNER_THEMES).map(([key, theme]) => (
                    <Button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={form.theme === key}
                      variant={form.theme === key ? 'secondary' : 'outline'}
                      className={form.theme === key ? 'ring-2 ring-primary' : undefined}
                      onClick={() => setForm((f) => ({ ...f, theme: key }))}
                    >
                      <span className="size-4 rounded-full border" style={{ background: theme.background }} aria-hidden />
                      {theme.label}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <Label id="art-label">Drawing</Label>
                <div role="radiogroup" aria-labelledby="art-label" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {Object.entries(BANNER_ARTS).map(([key, art]) => {
                    const [Main] = art.icons
                    return (
                      <Button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={form.art === key}
                        variant={form.art === key ? 'secondary' : 'outline'}
                        className={form.art === key ? 'justify-start ring-2 ring-primary' : 'justify-start'}
                        onClick={() => setForm((f) => ({ ...f, art: key }))}
                      >
                        <Main aria-hidden />
                        {art.label}
                      </Button>
                    )
                  })}
                </div>
                <p className="text-xs text-muted-foreground">
                  The customer app draws it in code from these choices, so no picture is needed.
                </p>
              </div>
            </>
          )}
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="title">Text</Label>
            <Input
              id="title"
              value={form.title}
              onChange={field('title')}
              placeholder="e.g. Durga Puja picks from local sellers"
              maxLength={120}
              required
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={field('description')}
              placeholder="e.g. Puja samagri, new clothes, mishti"
              maxLength={500}
              rows={3}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="offerText">Offer text (optional)</Label>
            <Input
              id="offerText"
              value={form.offerText}
              onChange={field('offerText')}
              placeholder="e.g. Flat 20% off"
              maxLength={60}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="position">Position</Label>
            <Input
              id="position"
              type="number"
              min={0}
              max={10000}
              step={1}
              value={form.position}
              onChange={field('position')}
            />
            <p className="text-xs text-muted-foreground">Lower shows first.</p>
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label id="colours-label">Text and button colours</Label>
            <div role="group" aria-labelledby="colours-label" className="grid gap-3 sm:grid-cols-3">
              <ColourField
                id="titleColor"
                label="Title"
                value={form.titleColor}
                automatic={autoLook.ink}
                background={autoLook.background}
                onChange={(titleColor) => setForm((f) => ({ ...f, titleColor }))}
              />
              <ColourField
                id="descriptionColor"
                label="Description"
                value={form.descriptionColor}
                automatic={autoLook.inkMuted}
                background={autoLook.background}
                onChange={(descriptionColor) => setForm((f) => ({ ...f, descriptionColor }))}
              />
              <ColourField
                id="buttonColor"
                label="Shop Now button"
                value={form.buttonColor}
                automatic={autoLook.button}
                onChange={(buttonColor) => setForm((f) => ({ ...f, buttonColor }))}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Automatic colours are picked to read on the {form.look === 'design' ? "design's colour" : 'picture'}. The
              button&apos;s label turns dark or white to suit the button.
            </p>
          </div>
          <Label className="flex items-center gap-2 font-normal sm:col-span-2">
            <Checkbox
              checked={form.isActive}
              onCheckedChange={(checked) => setForm((f) => ({ ...f, isActive: checked }))}
            />
            Live on the customer app (untick to keep it hidden)
          </Label>
        </CardContent>
      </Card>

      <div className="grid content-start gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-4" aria-hidden />
              Write with Claude
            </CardTitle>
            <CardDescription>
              {festival
                ? `Say what to change in the ${festival.name} banner. Claude knows what people buy for it.`
                : 'Describe the banner you want, or what to change in this one.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              aria-label="What Claude should write"
              placeholder={
                festival
                  ? 'e.g. Focus on sweets and dry fruits, and add "Free delivery over ₹299"'
                  : 'e.g. A Diwali banner for sweets and diyas, warm and festive, no discount'
              }
              maxLength={1000}
              rows={3}
            />
            {promptError && (
              <Alert variant="destructive">
                <AlertCircle aria-hidden />
                <AlertDescription>{promptError}</AlertDescription>
              </Alert>
            )}
            <Button type="button" variant="secondary" onClick={onGenerate} disabled={!prompt.trim() || generating}>
              {generating ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
              {generating ? 'Writing…' : 'Generate'}
            </Button>
            <p className="text-xs text-muted-foreground">
              Claude only fills in the form. Nothing is saved until you press {banner ? 'Save' : 'Add banner'}.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription>How it looks on the customer app.</CardDescription>
          </CardHeader>
          <CardContent>
            <BannerPreview
              hidden={!form.isActive}
              banner={{
                ...(form.look === 'design'
                  ? { design: { theme: form.theme, art: form.art } }
                  : { image: form.image.trim(), color: color || undefined }),
                title: form.title,
                description: form.description.trim() || undefined,
                offerText: form.offerText.trim() || undefined,
                titleColor: form.titleColor || undefined,
                descriptionColor: form.descriptionColor || undefined,
                buttonColor: form.buttonColor || undefined,
              }}
            />
          </CardContent>
        </Card>
        {error && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" onClick={() => navigate('/banners')} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving || uploading || generating || readingColour}>
            {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
            {banner ? 'Save' : 'Add banner'}
          </Button>
        </div>
      </div>
    </form>
  )
}

/**
 * One of the banner's own colours: a picker that starts from the automatic
 * colour, and Reset to go back to it. With a `background`, warns when text in
 * the chosen colour would be hard to read on it (under 4.5:1).
 */
function ColourField({
  id,
  label,
  value,
  automatic,
  background,
  onChange,
}: {
  id: string
  label: string
  /** "#RRGGBB", or empty for automatic. */
  value: string
  automatic: string
  background?: string
  onChange: (value: string) => void
}) {
  const ratio = value && background ? contrastRatio(value, background) : undefined
  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id} className="text-xs font-normal text-muted-foreground">
        {label}
      </Label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="color"
          value={(value || automatic).toLowerCase()}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-8 w-11 shrink-0 cursor-pointer rounded-md border bg-transparent p-0.5"
        />
        <span className="font-mono text-xs">{value || 'Automatic'}</span>
        {value && (
          <Button type="button" variant="ghost" size="xs" onClick={() => onChange('')} aria-label={`Reset ${label} to automatic`}>
            <RotateCcw aria-hidden />
            Reset
          </Button>
        )}
      </div>
      {ratio !== undefined && ratio < 4.5 && (
        <p className="text-xs text-destructive">Hard to read on this banner ({ratio.toFixed(1)}:1).</p>
      )}
    </div>
  )
}
