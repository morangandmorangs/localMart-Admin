import { useState } from 'react'
import { Loader2, Pencil, Trash2 } from 'lucide-react'

import { errorMessage } from '@/config/apiConfig'
import { useCatalogProductsQuery, type Product } from '@/store/services/productsApi'
import DeleteProductDialog from '@/components/DeleteProductDialog'
import EditProductDialog from '@/components/EditProductDialog'
import ProductCard from '@/components/ProductCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const STEP = 24
/** localMart-BEE's cap on one page of GET /api/products. */
const MAX_LIMIT = 100

/** Every catalogue product, drawn as the customer app shows it (GET /api/products), with an edit form for details, price and stock. */
export default function ProductsPage() {
  const [limit, setLimit] = useState(STEP)
  const [editing, setEditing] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const { data, isLoading, isFetching, error } = useCatalogProductsQuery({ limit })
  const shown = data?.products.length ?? 0
  const total = data?.meta?.total ?? shown
  const canLoadMore = shown < total && limit < MAX_LIMIT

  return (
    <Card>
      <CardHeader>
        <CardTitle>Products</CardTitle>
        <CardDescription>
          {data ? `${shown} of ${total} products, as shoppers see them.` : 'Products shoppers can see.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <p className="text-sm text-muted-foreground">{errorMessage(error)}</p>
        ) : shown ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data?.products.map((p) => (
              <div key={p.id} className="grid gap-2">
                <ProductCard product={p} />
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditing(p)}>
                    <Pencil aria-hidden /> Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setDeleting(p)}>
                    <Trash2 aria-hidden /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No products yet.</p>
        )}
        {canLoadMore && (
          <Button
            variant="outline"
            className="justify-self-center"
            disabled={isFetching}
            onClick={() => setLimit((n) => Math.min(n + STEP, MAX_LIMIT))}
          >
            {isFetching && <Loader2 className="animate-spin" aria-hidden />}
            Load more
          </Button>
        )}
      </CardContent>
      <EditProductDialog product={editing} onClose={() => setEditing(null)} />
      <DeleteProductDialog product={deleting} onClose={() => setDeleting(null)} />
    </Card>
  )
}
