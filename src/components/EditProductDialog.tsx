import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { ImagePlus, Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'

import { errorMessage } from '@/config/apiConfig'
import {
  useDeleteProductImageMutation,
  useUpdateProductMutation,
  useUploadProductImagesMutation,
  type Product,
  type ProductChanges,
  type UploadedImage,
} from '@/store/services/productsApi'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { safeHttpUrl } from '@/lib/url'
import { cn } from '@/lib/utils'

interface Row {
  id: string
  label: string
  price: string
  stockCount: string
}

/**
 * Local Mart's own offer on a product, which is what an edit changes. The
 * catalogue lists it among the sellers while it has stock; without stock it
 * is left out, so the form starts from the listed price with none on hand.
 */
const warehouseOffer = (product: Product) => {
  const own = product.sellers.find((s) => s.sellerId === null)
  if (own) return own
  return {
    price: product.price,
    stockCount: 0,
    variants: product.variants?.map((v) => ({ ...v, stockCount: 0 })),
  }
}

const toRows = (product: Product): Row[] =>
  (warehouseOffer(product).variants ?? []).map((v) => ({
    id: v.id,
    label: v.label,
    price: String(v.price),
    stockCount: String(v.stockCount),
  }))

const blankToNull = (value: string) => (value.trim() === '' ? null : value.trim())

const isMoney = (value: string) => /^\d+(\.\d{1,2})?$/.test(value.trim())
const isCount = (value: string) => /^\d+$/.test(value.trim())

/**
 * Edits one catalogue product and stores it in the database: details, and
 * Local Mart's price and stock (per size for sized items), and the picture:
 * upload one or several and pick which one the product shows (a product keeps
 * one image). Uploads that aren't picked are removed again.
 */
export default function EditProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  return (
    <Dialog open={product !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        {product && <EditForm key={product.id} product={product} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function EditForm({ product, onClose }: { product: Product; onClose: () => void }) {
  const own = warehouseOffer(product)
  const [update, { isLoading: saving }] = useUpdateProductMutation()
  const [uploadImages, { isLoading: uploading }] = useUploadProductImagesMutation()
  const [deleteImage] = useDeleteProductImageMutation()
  const [uploads, setUploads] = useState<UploadedImage[]>([])
  const kept = useRef(product.image)
  const uploaded = useRef<UploadedImage[]>([])
  const [name, setName] = useState(product.name)
  const [image, setImage] = useState(product.image)
  const [pack, setPack] = useState(product.pack ?? '')
  const [origin, setOrigin] = useState(product.origin ?? '')
  const [useFor, setUseFor] = useState(product.useFor ?? '')
  const [price, setPrice] = useState(own.price === undefined ? '' : String(own.price))
  const [stock, setStock] = useState(String(own.stockCount ?? 0))
  const [rows, setRows] = useState<Row[]>(() => toRows(product))
  const [problem, setProblem] = useState<string | null>(null)
  const sized = rows.length > 0
  const busy = saving || uploading

  // Whatever closes the dialog (Save, Cancel, Escape), uploads that weren't picked go.
  useEffect(
    () => () => {
      for (const u of uploaded.current) if (u.url !== kept.current) void deleteImage(u.publicId)
    },
    [deleteImage],
  )

  const onPickFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length) return
    setProblem(null)
    try {
      const added = await uploadImages(files).unwrap()
      uploaded.current = [...uploaded.current, ...added]
      setUploads(uploaded.current)
      // A single new picture is almost always the one meant to be used.
      if (added.length === 1 && added[0]) setImage(added[0].url)
    } catch (err) {
      setProblem(errorMessage(err))
    }
  }

  const options = [...new Set([product.image, ...uploads.map((u) => u.url)])]

  const setRow = (id: string, patch: Partial<Row>) =>
    setRows((all) => all.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProblem(null)
    if (!name.trim()) return setProblem('Add a name.')
    if (!image.trim()) return setProblem('Add an image link.')

    const changes: ProductChanges = {
      name: name.trim(),
      image: image.trim(),
      pack: blankToNull(pack),
      origin: blankToNull(origin),
      useFor: blankToNull(useFor),
    }
    if (sized) {
      const bad = rows.find((r) => !isMoney(r.price) || !isCount(r.stockCount))
      if (bad) return setProblem(`${bad.label}: price needs rupees (up to 2 decimals) and stock a whole number.`)
      changes.variants = rows.map((r) => ({
        id: r.id,
        label: r.label,
        price: Number(r.price),
        stockCount: Number(r.stockCount),
      }))
    } else {
      if (!isMoney(price)) return setProblem('Price needs rupees, up to 2 decimals.')
      if (!isCount(stock)) return setProblem('Stock needs a whole number.')
      changes.price = Number(price)
      changes.stockCount = Number(stock)
    }

    try {
      await update({ productId: product.id, changes }).unwrap()
      kept.current = changes.image ?? product.image
      toast.success(`${name.trim()} saved`)
      onClose()
    } catch (err) {
      setProblem(errorMessage(err))
    }
  }

  const field = (id: string, label: string, value: string, set: (v: string) => void, extra?: { inputMode?: 'decimal' | 'numeric'; maxLength?: number }) => (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(e) => set(e.target.value)} disabled={busy} {...extra} />
    </div>
  )

  return (
    <form onSubmit={submit} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>Edit {product.name}</DialogTitle>
        <DialogDescription>
          Price and stock here are Local Mart&apos;s own. Shops set theirs through their listings.
        </DialogDescription>
      </DialogHeader>

      {field('edit-name', 'Name', name, setName)}
      <div className="grid gap-2">
        <Label htmlFor="edit-image">Picture</Label>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Pick the product picture">
          {options.map((url) => {
            const src = safeHttpUrl(url) ?? (url.startsWith('/') ? url : undefined)
            const on = url === image.trim()
            return (
              <button
                key={url}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={on ? 'Current picture' : 'Use this picture'}
                disabled={busy}
                onClick={() => setImage(url)}
                className={cn('size-20 overflow-hidden rounded-lg border-2', on ? 'border-primary' : 'border-transparent opacity-70')}
              >
                {src ? <img src={src} alt="" className="size-full object-cover" /> : null}
              </button>
            )
          })}
          <Button type="button" variant="outline" className="size-20" disabled={busy} render={<label htmlFor="edit-image-files" />}>
            {uploading ? <Loader2 className="animate-spin" aria-hidden /> : <ImagePlus aria-hidden />}
            <span className="sr-only">Upload pictures</span>
          </Button>
          <input
            id="edit-image-files"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={onPickFiles}
          />
        </div>
        <Input id="edit-image" value={image} onChange={(e) => setImage(e.target.value)} disabled={busy} placeholder="https://… or upload pictures" />
        <p className="text-xs text-muted-foreground">Up to 5 pictures at a time, JPG, PNG or WebP under 5 MB. The picked one is shown to shoppers.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {field('edit-pack', 'Pack', pack, setPack)}
        {field('edit-origin', 'Origin', origin, setOrigin)}
        {field('edit-usefor', 'Use for', useFor, setUseFor)}
      </div>

      {sized ? (
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-medium">Sizes</legend>
          {rows.map((r) => (
            <div key={r.id} className="grid grid-cols-[1fr_6rem_6rem] items-end gap-2">
              <p className="pb-2 text-sm">{r.label}</p>
              <div className="grid gap-1.5">
                <Label htmlFor={`price-${r.id}`}>Price ₹</Label>
                <Input id={`price-${r.id}`} inputMode="decimal" maxLength={10} value={r.price} disabled={busy} onChange={(e) => setRow(r.id, { price: e.target.value.replace(/[^\d.]/g, '') })} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor={`stock-${r.id}`}>Stock</Label>
                <Input id={`stock-${r.id}`} inputMode="numeric" maxLength={7} value={r.stockCount} disabled={busy} onChange={(e) => setRow(r.id, { stockCount: e.target.value.replace(/\D/g, '') })} />
              </div>
            </div>
          ))}
        </fieldset>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {field('edit-price', 'Price ₹', price, setPrice, { inputMode: 'decimal', maxLength: 10 })}
          {field('edit-stock', 'Stock count', stock, setStock, { inputMode: 'numeric', maxLength: 7 })}
        </div>
      )}

      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          Save
        </Button>
      </DialogFooter>
    </form>
  )
}
