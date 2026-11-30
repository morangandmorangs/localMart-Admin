import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type AdminDesignation = 'CEO' | 'Super-Admin' | 'Manager' | 'Developer'

/** The signed-in admin, as GET /api/admin/auth/me describes them. */
export interface AuthAdmin {
  id: string
  name: string
  email: string
  role: string
  designation: AdminDesignation
  isActive?: boolean
}

export interface AuthState {
  /** The bearer token from POST /api/admin/auth/login; null when signed out. */
  token: string | null
  admin: AuthAdmin | null
  /**
   * "Remember me" on the login form. False: the sign-in ends when the browser
   * closes (see lib/session.ts). Sessions persisted before this field existed
   * lack it and count as remembered.
   */
  remember: boolean
}

const initialState: AuthState = { token: null, admin: null, remember: true }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ token: string; admin: AuthAdmin; remember?: boolean }>,
    ) => {
      state.token = action.payload.token
      state.admin = action.payload.admin
      state.remember = action.payload.remember ?? true
    },
    updateAdmin: (state, action: PayloadAction<Partial<AuthAdmin>>) => {
      if (state.admin) Object.assign(state.admin, action.payload)
    },
    signedOut: (state) => {
      state.token = null
      state.admin = null
      state.remember = true
    },
  },
})

export const { setCredentials, updateAdmin, signedOut } = authSlice.actions

/** Narrow state shape so selectors don't import RootState (avoids a cycle with store.ts). */
type WithAuth = { auth: AuthState }

export const selectToken = (state: WithAuth) => state.auth.token
export const selectAdmin = (state: WithAuth) => state.auth.admin
export const selectIsAuthenticated = (state: WithAuth) => state.auth.token !== null

export default authSlice.reducer
