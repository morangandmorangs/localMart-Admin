import { useState } from 'react'
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { errorMessage } from '@/config/apiConfig'
import {
  useCategoriesQuery,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
  type CategoryRow,
} from '@/store/services/categoriesApi'
import CategoryDialog from '@/components/CategoryDialog'
import ErrorNote from '@/components/ErrorNote'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

/**
 * Every category with its shelves (GET /api/catalog/categories/admin). Admins add new ones,
 * edit them, hide or show them to shoppers, and delete the empty ones they added.
 */
export default function CategoriesPage() {
  const { data, isLoading, isError, error } = useCategoriesQuery()
  const [update, { isLoading: toggling }] = useUpdateCategoryMutation()
  const [remove, { isLoading: deleting }] = useDeleteCategoryMutation()
  const [editing, setEditing] = useState<CategoryRow | null>(null)
  const [adding, setAdding] = useState(false)
  const [confirming, setConfirming] = useState<CategoryRow | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const categories = data ?? []

  const toggle = async (c: CategoryRow) => {
    try {
      await update({ slug: c.slug, changes: { isActive: !c.isActive } }).unwrap()
      toast.success(c.isActive ? `${c.title} is hidden from shoppers` : `${c.title} is live on the app`)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const confirmDelete = async () => {
    if (!confirming) return
    try {
      await remove(confirming.slug).unwrap()
      toast.success(`${confirming.title} deleted`)
      setConfirming(null)
    } catch (err) {
      setProblem(errorMessage(err))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Categories</CardTitle>
        <CardDescription>
          The aisles shoppers browse, each with its shelves. A product belongs to one category and one shelf.
        </CardDescription>
        <CardAction>
          <Button onClick={() => setAdding(true)}>
            <Plus aria-hidden /> Add category
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-48 rounded-xl" />
        ) : isError ? (
          <ErrorNote error={error} />
        ) : categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">No categories yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Shelves</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((c) => (
                <TableRow key={c.slug}>
                  <TableCell>
                    <Link to={`/products?category=${encodeURIComponent(c.slug)}`} className="font-medium hover:underline">
                      {c.title}
                    </Link>
                    <div className="text-xs text-muted-foreground">{c.slug}</div>
                  </TableCell>
                  <TableCell className="max-w-xs whitespace-normal text-sm text-muted-foreground">
                    {c.subCategories.length ? c.subCategories.map((s) => s.label).join(', ') : 'None'}
                  </TableCell>
                  <TableCell className="space-x-1">
                    <Badge variant={c.isActive ? 'default' : 'secondary'}>{c.isActive ? 'Shown' : 'Hidden'}</Badge>
                    {c.builtIn && <Badge variant="outline">Original</Badge>}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" aria-label={`Edit ${c.title}`} onClick={() => setEditing(c)}>
                        <Pencil aria-hidden />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={c.isActive ? `Hide ${c.title}` : `Show ${c.title}`}
                        disabled={toggling}
                        onClick={() => toggle(c)}
                      >
                        {c.isActive ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                      </Button>
                      {!c.builtIn && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${c.title}`}
                          onClick={() => {
                            setProblem(null)
                            setConfirming(c)
                          }}
                        >
                          <Trash2 aria-hidden />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
      <CategoryDialog
        open={adding || editing !== null}
        category={editing}
        onClose={() => {
          setAdding(false)
          setEditing(null)
        }}
      />
      <Dialog open={confirming !== null} onOpenChange={(open) => !open && !deleting && setConfirming(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {confirming?.title}?</DialogTitle>
            <DialogDescription>
              Only a category with no products can be deleted. To take one off the app without deleting it, hide it.
            </DialogDescription>
          </DialogHeader>
          {problem && <p className="text-sm text-destructive">{problem}</p>}
          <DialogFooter>
            <Button variant="outline" disabled={deleting} onClick={() => setConfirming(null)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={deleting} onClick={confirmDelete}>
              {deleting && <Loader2 className="animate-spin" aria-hidden />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
