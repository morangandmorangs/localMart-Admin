import type { Envelope } from '@/config/apiConfig'
import { adminApi } from '@/config/apiSlice'

/** localMart-BE's order statuses, in the order an order moves through them. */
export type OrderStatus =
  | 'awaiting_payment'
  | 'cancelled'
  | 'placed'
  | 'accepted'
  | 'packing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'rejected'

export interface OrderItem {
  productId: string
  variantId?: string
  name: string
  price: number
  quantity: number
}

/** One order as GET /api/orders returns it (admin). */
export interface Order {
  id: string
  /** The short number people say out loud ("1039"). */
  number: number
  customer: { id: string; name?: string; phoneNumber?: string }
  merchant?: { id: string; name: string; area?: string }
  items: OrderItem[]
  /** Rupees. */
  total: number
  status: OrderStatus
  createdAt: string
}

export const ordersApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    /** The 50 most recent orders, newest first. */
    recentOrders: build.query<Order[], void>({
      query: () => '/orders',
      transformResponse: (reply: Envelope<Order[]>) => reply.data,
      providesTags: ['Orders'],
    }),
  }),
})

export const { useRecentOrdersQuery } = ordersApi
