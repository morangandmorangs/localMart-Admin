import type { Envelope } from '@/config/apiConfig'
import { adminApi } from '@/config/apiSlice'

/** One shelf of a category; products name it by `slug`. */
export interface Shelf {
  slug: string
  label: string
}

/** A category as GET /api/catalog/categories/admin returns it. */
export interface CategoryRow {
  slug: string
  title: string
  subtitle?: string
  image?: string
  icon?: string
  subCategories: Shelf[]
  position: number
  /** The four original aisles: editable and hideable, never deletable. */
  builtIn: boolean
  /** False while hidden from shoppers. */
  isActive: boolean
}

export interface NewCategory {
  /** Usually left out: localMart-BE makes it from the title. */
  slug?: string
  title: string
  subtitle?: string | null
  image?: string | null
  icon?: string | null
  shelves?: Shelf[]
  position?: number
  isActive?: boolean
}

/** PATCH /api/catalog/categories/:slug: only what changes. Sending `shelves` replaces the whole list. */
export type CategoryChanges = Partial<Omit<NewCategory, 'slug'>>

export const categoriesApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    categories: build.query<CategoryRow[], void>({
      query: () => '/catalog/categories/admin',
      transformResponse: (reply: Envelope<CategoryRow[]>) => reply.data,
      providesTags: ['Categories'],
    }),
    createCategory: build.mutation<CategoryRow, NewCategory>({
      query: (body) => ({ url: '/catalog/categories', method: 'POST', body }),
      transformResponse: (reply: Envelope<CategoryRow>) => reply.data,
      invalidatesTags: ['Categories'],
    }),
    updateCategory: build.mutation<CategoryRow, { slug: string; changes: CategoryChanges }>({
      query: ({ slug, changes }) => ({
        url: `/catalog/categories/${encodeURIComponent(slug)}`,
        method: 'PATCH',
        body: changes,
      }),
      transformResponse: (reply: Envelope<CategoryRow>) => reply.data,
      invalidatesTags: ['Categories'],
    }),
    deleteCategory: build.mutation<{ slug: string }, string>({
      query: (slug) => ({ url: `/catalog/categories/${encodeURIComponent(slug)}`, method: 'DELETE' }),
      transformResponse: (reply: Envelope<{ slug: string }>) => reply.data,
      invalidatesTags: ['Categories'],
    }),
  }),
})

export const {
  useCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} = categoriesApi
