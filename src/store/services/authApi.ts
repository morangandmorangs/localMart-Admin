import type { Envelope } from '@/config/apiConfig'
import { adminApi } from '@/config/apiSlice'

import { setCredentials, updateAdmin, type AuthAdmin } from '../slice/authSlice'

export type { AdminDesignation } from '../slice/authSlice'

/** GET /api/admin/auth/me */
export type AdminProfile = AuthAdmin

export interface Credentials {
  email: string
  password: string
  /** Keep the session after the browser closes. Not sent to the server. */
  remember?: boolean
}

export type Session = AdminProfile & { token: string }

export const authApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<Session, Credentials>({
      query: ({ email, password }) => ({
        url: '/admin/auth/login',
        method: 'POST',
        body: { email, password },
      }),
      transformResponse: (reply: Envelope<Session>) => reply.data,
      async onQueryStarted({ remember }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          const { token, ...admin } = data
          dispatch(setCredentials({ token, admin, remember }))
        } catch (error) {
          console.error('Admin login failed:', error)
        }
      },
    }),
    me: build.query<AdminProfile, void>({
      query: () => '/admin/auth/me',
      transformResponse: (reply: Envelope<AdminProfile>) => reply.data,
      providesTags: ['Me'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(updateAdmin(data))
        } catch (error) {
          console.error('Loading the admin profile failed:', error)
        }
      },
    }),
  }),
})

export const { useLoginMutation, useMeQuery } = authApi
