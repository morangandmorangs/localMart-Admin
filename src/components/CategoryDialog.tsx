import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Loader2, Plus, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'

import { errorMessage } from '@/config/apiConfig'
import {
  useCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  type CategoryRow,
} from '@/store/services/categoriesApi'
import { useUploadProductImagesMutation } from '@/store/services/productsApi'
import { CategoriesTabPreview } from '@/components/CustomerPhonePreview'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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

interface ShelfDraft {
  /** Kept from the saved shelf; empty for a new one, then made from the label. */
  slug: string
  label: string
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

interface Form {
  title: string
  subtitle: string
  image: string
  icon: string
  isActive: boolean
  shelves: ShelfDraft[]
}

const toForm = (category: CategoryRow | null): Form => ({
  title: category?.title ?? '',
  subtitle: category?.subtitle ?? '',
  image: category?.image ?? '',
  icon: category?.icon ?? '',
  isActive: category?.isActive ?? true,
  shelves: category?.subCategories.map((s) => ({ ...s })) ?? [],
})

/**
 * Adds a category (`category` null) or edits one: its title, picture, shelves and whether
 * shoppers see it. Used with `key`, so each opening starts from its own values.
 */
function CategoryForm({ category, onClose }: { category: CategoryRow | null; onClose: () => void }) {
  const [form, setForm] = useState(() => toForm(category))
  const [error, setError] = useState<string | null>(null)
  const [create, { isLoading: creating }] = useCreateCategoryMutation()
  const [update, { isLoading: updating }] = useUpdateCategoryMutation()
  const [uploadImages, { isLoading: uploading }] = useUploadProductImagesMutation()
  const { data: all = [] } = useCategoriesQuery()
  const busy = creating || updating || uploading

  const setShelf = (index: number, label: string) =>
    setForm((f) => ({ ...f, shelves: f.shelves.map((s, i) => (i === index ? { ...s, label } : s)) }))

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const [image] = await uploadImages([file]).unwrap()
      if (image) setForm((f) => ({ ...f, image: image.url }))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    const shelves = form.shelves
      .filter((s) => s.label.trim())
      .map((s) => ({ slug: s.slug || slugify(s.label), label: s.label.trim() }))
    const fields = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || null,
      image: form.image.trim() || null,
      icon: form.icon.trim() || null,
      shelves,
      isActive: form.isActive,
    }
    try {
      if (category) {
        await update({ slug: category.slug, changes: fields }).unwrap()
        toast.success(`${fields.title} saved`)
      } else {
        await create(fields).unwrap()
        toast.success(`${fields.title} added`)
      }
      onClose()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <CategoriesTabPreview
        category={{
          title: form.title.trim(),
          subtitle: form.subtitle.trim(),
          image: form.image.trim(),
          icon: form.icon.trim(),
          shelves: [],
        }}
        others={all
          .filter((c) => c.isActive && c.slug !== category?.slug)
          .map((c) => ({ title: c.title, subtitle: c.subtitle, image: c.image, icon: c.icon, shelves: c.subCategories }))}
      />
      <div className="grid gap-2">
        <Label htmlFor="cat-title">Title</Label>
        <Input
          id="cat-title"
          value={form.title}
          maxLength={60}
          required
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="cat-subtitle">Tagline (optional)</Label>
        <Input
          id="cat-subtitle"
          value={form.subtitle}
          maxLength={120}
          placeholder="e.g. Everything for your pets"
          onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="cat-image">Picture (optional)</Label>
        <div className="flex gap-2">
          <Input
            id="cat-image"
            value={form.image}
            placeholder="https://… or upload a picture"
            onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
          />
          <Button type="button" variant="outline" disabled={uploading} render={<label htmlFor="cat-file" />}>
            {uploading ? <Loader2 className="animate-spin" aria-hidden /> : <Upload aria-hidden />}
            Upload
          </Button>
          <input id="cat-file" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="cat-icon">Icon name (optional)</Label>
        <Input
          id="cat-icon"
          value={form.icon}
          maxLength={40}
          placeholder="e.g. paw-print"
          onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
        />
      </div>
      <div className="grid gap-2">
        <Label>Shelves</Label>
        <p className="text-xs text-muted-foreground">
          Products sit on a shelf inside the category. A shelf with products can't be removed.
        </p>
        {form.shelves.map((shelf, i) => (
          <div key={i} className="flex gap-2">
            <Input
              aria-label={`Shelf ${i + 1}`}
              value={shelf.label}
              maxLength={60}
              placeholder="e.g. Dog food"
              onChange={(e) => setShelf(i, e.target.value)}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Remove shelf"
              onClick={() => setForm((f) => ({ ...f, shelves: f.shelves.filter((_, j) => j !== i) }))}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="justify-self-start"
          onClick={() => setForm((f) => ({ ...f, shelves: [...f.shelves, { slug: '', label: '' }] }))}
        >
          <Plus aria-hidden /> Add shelf
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="cat-active"
          checked={form.isActive}
          onCheckedChange={(checked) => setForm((f) => ({ ...f, isActive: checked === true }))}
        />
        <Label htmlFor="cat-active">Shown to shoppers</Label>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <DialogFooter>
        <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy || !form.title.trim()}>
          {(creating || updating) && <Loader2 className="animate-spin" aria-hidden />}
          {category ? 'Save' : 'Add category'}
        </Button>
      </DialogFooter>
    </form>
  )
}

/** `open` false closes it; `category` null with `open` true is the add form. */
export default function CategoryDialog({
  open,
  category,
  onClose,
}: {
  open: boolean
  category: CategoryRow | null
  onClose: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{category ? `Edit ${category.title}` : 'Add a category'}</DialogTitle>
          <DialogDescription>
            Shoppers browse products by category, then by shelf. Products pick from these when you add them.
          </DialogDescription>
        </DialogHeader>
        {open && <CategoryForm key={category?.slug ?? 'new'} category={category} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}
