import type { Envelope, PageMeta } from '@/config/apiConfig'
import { adminApi } from '@/config/apiSlice'

export const CATEGORIES = [
  { value: 'grocery', label: 'Grocery' },
  { value: 'livestock-vegetables', label: 'Fresh (vegetables, meat, fish)' },
  { value: 'medicine', label: 'Medicine' },
  { value: 'food', label: 'Food' },
] as const

export type Category = (typeof CATEGORIES)[number]['value']

/** One size of a product sold by weight or count. */
export interface SizeInput {
  id: string
  label: string
  price: number
  stockCount: number
}

/**
 * POST /api/products. A product has either a fixed price (and stock), or
 * sizes each with their own; never both.
 */
export interface NewProduct {
  /** Usually left out: localMart-BE then gives the product a unique id. */
  productId?: string
  name: string
  image: string
  category: Category
  subCategory: string
  pack?: string
  origin?: string
  useFor?: string
  requiresPrescription?: boolean
  price?: number
  stockCount?: number
  variants?: SizeInput[]
}

export interface Seller {
  sellerId: string | null
  name: string
  price?: number
  stockCount?: number
  variants?: { id: string; label: string; price: number; stockCount: number }[]
}

/**
 * PATCH /api/products/:productId: only what changes. `null` clears an optional
 * field. `price`, `stockCount` and `variants` are Local Mart's own (warehouse)
 * offer; shops set theirs through their listings. Sending `variants` replaces
 * the whole list.
 */
export interface ProductChanges {
  name?: string
  image?: string
  subCategory?: string
  pack?: string | null
  origin?: string | null
  useFor?: string | null
  price?: number | null
  stockCount?: number | null
  variants?: SizeInput[]
  /** False retires the product: no seller can sell it and shoppers stop seeing it. */
  isActive?: boolean
}

/** A product as GET /api/products returns it (the fields this app reads). */
export interface Product {
  id: string
  name: string
  image: string
  category: string
  subCategory: string
  pack?: string
  origin?: string
  useFor?: string
  requiresPrescription?: boolean
  price?: number
  stockCount?: number
  variants?: { id: string; label: string; price: number; stockCount: number }[]
  totalStock: number
  sellers: Seller[]
}

/** A product a merchant proposed (GET /api/products/admin/proposals). */
export interface Proposal extends Product {
  approvalStatus: 'pending' | 'approved' | 'rejected'
  reviewNote?: string
  proposedBy?: { id: string; name: string }
  createdAt: string
}

/** One hosted image, as POST /api/products/images returns it. */
export interface UploadedImage {
  url: string
  publicId: string
}

/** GET /api/products: the catalogue a page at a time (the server caps `limit` at 100). */
export interface ProductListArgs {
  limit?: number
  category?: Category
}

export interface ReviewDecision {
  productId: string
  status: 'approved' | 'rejected'
  /** Required for a rejection: the merchant sees it. */
  note?: string
}

export const productsApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    catalogProducts: build.query<{ products: Product[]; meta?: PageMeta }, ProductListArgs | void>({
      query: (args) => ({ url: '/products', params: { limit: 24, ...args } }),
      transformResponse: (reply: Envelope<Product[]>) => ({ products: reply.data, meta: reply.meta }),
      providesTags: ['Catalog'],
    }),
    /** GET /api/products/admin/catalog: every product on sale, out-of-stock ones too, which the shoppers' list hides. */
    adminCatalog: build.query<{ products: Product[]; meta?: PageMeta }, ProductListArgs | void>({
      query: (args) => ({ url: '/products/admin/catalog', params: { limit: 24, ...args } }),
      transformResponse: (reply: Envelope<Product[]>) => ({ products: reply.data, meta: reply.meta }),
      providesTags: ['Catalog'],
    }),
    createProduct: build.mutation<Product, NewProduct>({
      query: (body) => ({ url: '/products', method: 'POST', body }),
      transformResponse: (reply: Envelope<Product>) => reply.data,
      invalidatesTags: ['Catalog'],
    }),
    updateProduct: build.mutation<Product, { productId: string; changes: ProductChanges }>({
      query: ({ productId, changes }) => ({
        url: `/products/${encodeURIComponent(productId)}`,
        method: 'PATCH',
        body: changes,
      }),
      transformResponse: (reply: Envelope<Product>) => reply.data,
      invalidatesTags: ['Catalog'],
    }),
    /** Retires rather than deletes: orders and listings still point at the product. */
    retireProduct: build.mutation<{ id: string; isActive: boolean }, string>({
      query: (productId) => ({ url: `/products/${encodeURIComponent(productId)}`, method: 'DELETE' }),
      transformResponse: (reply: Envelope<{ id: string; isActive: boolean }>) => reply.data,
      invalidatesTags: ['Catalog'],
    }),
    /** Hosts images on Cloudinary; the returned `url` goes in a product's `image`. */
    uploadProductImages: build.mutation<UploadedImage[], File[]>({
      query: (files) => {
        const body = new FormData()
        for (const file of files) body.append('images', file)
        return { url: '/products/images', method: 'POST', body }
      },
      transformResponse: (reply: Envelope<UploadedImage[]>) => reply.data,
    }),
    /** Removes a hosted image that no product uses (an upload that wasn't picked). */
    deleteProductImage: build.mutation<null, string>({
      query: (publicId) => ({ url: '/products/images', method: 'DELETE', params: { publicId } }),
      transformResponse: (reply: Envelope<null>) => reply.data,
    }),
    pendingProposals: build.query<{ proposals: Proposal[]; meta?: PageMeta }, void>({
      query: () => ({ url: '/products/admin/proposals', params: { status: 'pending' } }),
      transformResponse: (reply: Envelope<Proposal[]>) => ({ proposals: reply.data, meta: reply.meta }),
      providesTags: ['Proposals'],
    }),
    reviewProposal: build.mutation<Proposal, ReviewDecision>({
      query: ({ productId, ...body }) => ({
        url: `/products/${encodeURIComponent(productId)}/approval`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (reply: Envelope<Proposal>) => reply.data,
      invalidatesTags: ['Proposals', 'Catalog'],
    }),
  }),
})

export const {
  useAdminCatalogQuery,
  useCatalogProductsQuery,
  useCreateProductMutation,
  useDeleteProductImageMutation,
  useRetireProductMutation,
  useUpdateProductMutation,
  usePendingProposalsQuery,
  useReviewProposalMutation,
  useUploadProductImagesMutation,
} = productsApi
