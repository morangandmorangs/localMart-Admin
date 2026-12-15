import { createApi } from '@reduxjs/toolkit/query/react'

import { baseQuery } from './apiConfig'

/**
 * The one RTK Query API for localMart-BE. Feature files add their endpoints
 * with `adminApi.injectEndpoints`, so this file stays small.
 */
export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery,
  tagTypes: ['Me', 'Catalog', 'Categories', 'Proposals', 'Partners', 'Banners', 'Orders'],
  endpoints: () => ({}),
})
