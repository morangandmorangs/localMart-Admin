import { useState } from 'react'
import { Eye, EyeOff, Loader2, PartyPopper, Pencil, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { errorMessage } from '@/config/apiConfig'
import {
  useAdminBannersQuery,
  useDeleteBannerMutation,
  useUpdateBannerMutation,
  type Banner,
} from '@/store/services/bannersApi'
import { BannerThumb } from '@/components/BannerPreview'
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
 * Every home-screen banner, shown and hidden, in the order shoppers see them
 * (GET /api/banners/admin). Each can be edited, hidden or shown, or deleted.
 */
export default function BannersPage() {
  const { data, isLoading, isError, error } = useAdminBannersQuery()
  const [update, { isLoading: toggling }] = useUpdateBannerMutation()
  const [remove, { isLoading: deleting }] = useDeleteBannerMutation()
  const [confirming, setConfirming] = useState<Banner | null>(null)
  const banners = data?.banners ?? []
  const shown = banners.filter((b) => b.isActive).length

  const toggle = async (b: Banner) => {
    try {
      await update({ id: b.id, isActive: !b.isActive }).unwrap()
      toast.success(b.isActive ? `${b.title} is hidden from shoppers` : `${b.title} is live on the app`)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const confirmDelete = async () => {
    if (!confirming) return
    try {
      await remove(confirming.id).unwrap()
      toast.success(`${confirming.title} deleted`)
      setConfirming(null)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Banners</CardTitle>
        <CardDescription>
          {data
            ? `${banners.length} ${banners.length === 1 ? 'banner' : 'banners'}, ${shown} live on the customer app's home screen.`
            : "The banners on the customer app's home screen."}
        </CardDescription>
        <CardAction className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" render={<Link to="/banners/festivals" />} nativeButton={false}>
            <PartyPopper aria-hidden />
            Festival banners
          </Button>
          <Button render={<Link to="/banners/new" />} nativeButton={false}>
            <Plus aria-hidden />
            New banner
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {isError ? (
          <ErrorNote error={error} />
        ) : isLoading || !data ? (
          <div className="grid gap-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : banners.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No banners yet. Shoppers see none until you add one.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">Picture</TableHead>
                <TableHead>Banner</TableHead>
                <TableHead>Offer</TableHead>
                <TableHead className="text-right">Position</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {banners.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>
                    <BannerThumb image={b.image} design={b.design} />
                  </TableCell>
                  <TableCell className="max-w-72 whitespace-normal">
                    <p className="font-medium">{b.title}</p>
                    {b.description && (
                      <p className="line-clamp-2 text-xs text-muted-foreground">{b.description}</p>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    {b.offerText ?? <span className="text-muted-foreground">None</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{b.position}</TableCell>
                  <TableCell>
                    <Badge variant={b.isActive ? 'default' : 'outline'}>{b.isActive ? 'Live' : 'Hidden'}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        size="icon-sm"
                        variant="outline"
                        aria-label={`Edit ${b.title}`}
                        title="Edit"
                        render={<Link to={`/banners/${b.id}`} />}
                        nativeButton={false}
                      >
                        <Pencil aria-hidden />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="outline"
                        aria-label={b.isActive ? `Hide ${b.title}` : `Show ${b.title}`}
                        title={b.isActive ? 'Hide from shoppers' : 'Show to shoppers'}
                        disabled={toggling}
                        onClick={() => toggle(b)}
                      >
                        {b.isActive ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="outline"
                        aria-label={`Delete ${b.title}`}
                        title="Delete"
                        onClick={() => setConfirming(b)}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {data?.meta && data.meta.total > banners.length && (
          <p className="pt-4 text-sm text-muted-foreground">
            Showing the first {banners.length} of {data.meta.total}.
          </p>
        )}

        <Dialog open={confirming !== null} onOpenChange={(open) => !open && setConfirming(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete {confirming?.title}?</DialogTitle>
              <DialogDescription>
                It's removed for good. To take it down for a while, hide it instead.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirming(null)} disabled={deleting}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
                {deleting ? <Loader2 className="animate-spin" aria-hidden /> : <Trash2 aria-hidden />}
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
