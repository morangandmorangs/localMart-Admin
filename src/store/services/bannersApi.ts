import type { Envelope, PageMeta } from '@/config/apiConfig'
import { adminApi } from '@/config/apiSlice'
import type { UploadedImage } from './productsApi'

/**
 * A banner the apps draw instead of a picture. Keys from localMart-BE's
 * BANNER_THEMES and BANNER_ARTS (see `@/lib/banner-design`).
 */
export interface BannerDesign {
  theme: string
  art: string
}

/** A home-screen banner as localMart-BE returns it: a picture or a design, never both. Unset fields are left out. */
export interface Banner {
  id: string
  image?: string
  /** The picture's colour, "#RRGGBB", read from its left side (`@/lib/picture-colour`). */
  color?: string
  design?: BannerDesign
  title: string
  description?: string
  offerText?: string
  /** The admin's own colours, "#RRGGBB"; absent means the apps pick (`withAdminColours`). */
  titleColor?: string
  descriptionColor?: string
  buttonColor?: string
  /** Lower shows first on the customer app. */
  position: number
  /** False while hidden from shoppers. */
  isActive: boolean
  createdAt: string
  updatedAt: string
}

/** POST /api/banners. Exactly one of `image` (an http(s) URL) and `design`. */
export interface NewBanner {
  image?: string
  /** Only with `image`. */
  color?: string
  design?: BannerDesign
  title: string
  description?: string
  offerText?: string
  titleColor?: string
  descriptionColor?: string
  buttonColor?: string
  position?: number
  isActive?: boolean
}

/**
 * PATCH /api/banners/:id. Null clears `description` or `offerText`; switching
 * between a picture and a design sends the new one and null for the other.
 */
export interface BannerChanges {
  id: string
  image?: string | null
  /** A new picture without its colour drops the old picture's; a design has none. */
  color?: string | null
  design?: BannerDesign | null
  title?: string
  description?: string | null
  offerText?: string | null
  /** Null puts a colour back to automatic. */
  titleColor?: string | null
  descriptionColor?: string | null
  buttonColor?: string | null
  position?: number
  isActive?: boolean
}

/** A festival with a ready-made banner, from GET /api/banners/festivals. */
export interface Festival {
  key: string
  name: string
  /** When it usually falls, in words. */
  when: string
  /** The months (1–12) it can fall in. */
  months: number[]
  regions: string
  /** What people buy for it. */
  shopping: string
  banner: BannerDraft
}

/** A banner's words and design, without a picture: a festival template, or what Claude wrote. Nothing saved yet. */
export interface BannerDraft {
  title: string
  description?: string
  offerText?: string
  design: BannerDesign
}

/** POST /api/banners/generate. `draft` is the form as it stands; blank fields may be sent empty. */
export interface GenerateBannerRequest {
  prompt: string
  festival?: string
  draft?: { title?: string; description?: string; offerText?: string; design?: BannerDesign }
}

/** localMart-BE's cap on one page of banners. */
export const MAX_BANNERS = 50

export const bannersApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    /** Every banner, shown and hidden, in the order shoppers see them. */
    adminBanners: build.query<{ banners: Banner[]; meta?: PageMeta }, void>({
      query: () => ({ url: '/banners/admin', params: { limit: MAX_BANNERS } }),
      transformResponse: (reply: Envelope<Banner[]>) => ({ banners: reply.data, meta: reply.meta }),
      providesTags: ['Banners'],
    }),
    adminBanner: build.query<Banner, string>({
      query: (id) => `/banners/admin/${encodeURIComponent(id)}`,
      transformResponse: (reply: Envelope<Banner>) => reply.data,
      providesTags: ['Banners'],
    }),
    createBanner: build.mutation<Banner, NewBanner>({
      query: (body) => ({ url: '/banners', method: 'POST', body }),
      transformResponse: (reply: Envelope<Banner>) => reply.data,
      invalidatesTags: ['Banners'],
    }),
    updateBanner: build.mutation<Banner, BannerChanges>({
      query: ({ id, ...body }) => ({ url: `/banners/${encodeURIComponent(id)}`, method: 'PATCH', body }),
      transformResponse: (reply: Envelope<Banner>) => reply.data,
      invalidatesTags: ['Banners'],
    }),
    deleteBanner: build.mutation<{ id: string }, string>({
      query: (id) => ({ url: `/banners/${encodeURIComponent(id)}`, method: 'DELETE' }),
      transformResponse: (reply: Envelope<{ id: string }>) => reply.data,
      invalidatesTags: ['Banners'],
    }),
    /** Indian festivals with a ready-made banner each, in calendar order. The list only changes with a deploy. */
    bannerFestivals: build.query<Festival[], void>({
      query: () => '/banners/festivals',
      transformResponse: (reply: Envelope<Festival[]>) => reply.data,
      keepUnusedDataFor: 60 * 60,
    }),
    /** Claude writes a draft from the admin's request. Nothing is saved: the form takes the draft. */
    generateBanner: build.mutation<BannerDraft, GenerateBannerRequest>({
      query: (body) => ({ url: '/banners/generate', method: 'POST', body }),
      transformResponse: (reply: Envelope<BannerDraft>) => reply.data,
    }),
    /** Hosts a picture on Cloudinary; the returned `url` goes in the banner's `image`. */
    uploadBannerImage: build.mutation<UploadedImage[], File>({
      query: (file) => {
        const body = new FormData()
        body.append('images', file)
        return { url: '/banners/images', method: 'POST', body }
      },
      transformResponse: (reply: Envelope<UploadedImage[]>) => reply.data,
    }),
  }),
})

export const {
  useAdminBannerQuery,
  useAdminBannersQuery,
  useBannerFestivalsQuery,
  useGenerateBannerMutation,
  useCreateBannerMutation,
  useDeleteBannerMutation,
  useUpdateBannerMutation,
  useUploadBannerImageMutation,
} = bannersApi
