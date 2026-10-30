import { Loader2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useState } from 'react'

import { errorMessage } from '@/config/apiConfig'
import { useRetireProductMutation, type Product } from '@/store/services/productsApi'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

/**
 * Confirms removing a product. localMart-BEE retires it rather than erasing the
 * row, since orders and shop listings still point at it: shoppers and shops
 * stop seeing it, and it can be brought back with `isActive: true`.
 */
export default function DeleteProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const [retire, { isLoading }] = useRetireProductMutation()
  const [problem, setProblem] = useState<string | null>(null)

  const close = () => {
    setProblem(null)
    onClose()
  }

  const confirm = async () => {
    if (!product) return
    try {
      await retire(product.id).unwrap()
      toast.success(`${product.name} deleted`)
      close()
    } catch (err) {
      setProblem(errorMessage(err))
    }
  }

  return (
    <Dialog open={product !== null} onOpenChange={(open) => !open && !isLoading && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {product?.name}?</DialogTitle>
          <DialogDescription>
            Shoppers and shops stop seeing it straight away. Past orders keep their details.
          </DialogDescription>
        </DialogHeader>
        {problem && (
          <p role="alert" className="text-sm text-destructive">
            {problem}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={close} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={confirm} disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" aria-hidden /> : <Trash2 aria-hidden />}
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
