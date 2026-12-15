import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Loader2, Pencil, Trash2 } from 'lucide-react'

import { errorMessage } from '@/config/apiConfig'
import { useCategoriesQuery } from '@/store/services/categoriesApi'
import { useAdminCatalogQuery, type Category, type Product } from '@/store/services/productsApi'
import DeleteProductDialog from '@/components/DeleteProductDialog'
import EditProductDialog from '@/components/EditProductDialog'
import ProductCard from '@/components/ProductCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

const STEP = 24
/** localMart-BE's cap on one page of the catalogue. */
const MAX_LIMIT = 100

/**
 * Every catalogue product, out-of-stock ones too (GET /api/products/admin/catalog), drawn as the
 * customer app shows it, with an edit form for details, price and stock. `?category=grocery`
 * opens one aisle.
 */
export default function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const { data: categories = [] } = useCategoriesQuery()
  const raw = params.get('category')
  const category: Category | undefined = raw || undefined
  const [limit, setLimit] = useState(STEP)
  const [editing, setEditing] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const { data, isLoading, isFetching, error } = useAdminCatalogQuery({ limit, category })
  const shown = data?.products.length ?? 0
  const total = data?.meta?.total ?? shown
  const canLoadMore = shown < total && limit < MAX_LIMIT
  const noun = category ? `${(categories.find((c) => c.slug === category)?.title ?? category).toLowerCase()} products` : 'products'

  const pick = (value: string) => {
    setLimit(STEP)
    setParams(value === 'all' ? {} : { category: value }, { replace: true })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Products</CardTitle>
        <CardDescription>
          {data
            ? `${shown} of ${total} ${noun}, in stock or not. Shops pick from these in the merchant app.`
            : 'Every product in the catalogue, in stock or not.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Tabs value={category ?? 'all'} onValueChange={(value) => pick(String(value))}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            {categories.map((c) => (
              <TabsTrigger key={c.slug} value={c.slug}>
                {c.title}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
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
          <p className="text-sm text-muted-foreground">No {noun} yet.</p>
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
