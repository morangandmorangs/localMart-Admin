import { combineReducers, configureStore, createListenerMiddleware } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { useDispatch, useSelector } from 'react-redux'
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist'
import idbStorageModule from 'redux-persist-indexeddb-storage'

import { adminApi } from '@/config/apiSlice'
import { hasBrowserSession } from '@/lib/session'

import authReducer, { signedOut } from './slice/authSlice'

// The package is CommonJS (`exports.default`); Vite's pre-bundle can hand back the whole exports
// object as the default import, so unwrap it.
type CreateIdbStorage = typeof idbStorageModule
const createIdbStorage: CreateIdbStorage =
  (idbStorageModule as unknown as { default?: CreateIdbStorage }).default ?? idbStorageModule

const listener = createListenerMiddleware()

// Signing out drops every cached reply, so the next admin never sees the last one's data.
listener.startListening({
  actionCreator: signedOut,
  effect: (_action, api) => {
    api.dispatch(adminApi.util.resetApiState())
  },
})

// IndexedDB storage for redux-persist: the token outlives a reload.
const idbStorage = createIdbStorage('localmart-admin')

const persistConfig = {
  key: 'root',
  version: 1,
  storage: idbStorage,
  whitelist: ['auth'],
  blacklist: [adminApi.reducerPath], // Don't persist API cache
}

const rootReducer = combineReducers({
  auth: authReducer,
  [adminApi.reducerPath]: adminApi.reducer,
})

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefault) =>
    getDefault({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    })
      .prepend(listener.middleware)
      .concat(adminApi.middleware),
})

// Refetches on window focus and reconnect, for queries that ask for it.
setupListeners(store.dispatch)

export const persistor = persistStore(store)

/**
 * Runs once the saved state is back, before any page renders: a sign-in made
 * without "Remember me" ends when the browser closes, so drop it if this is a
 * new browser session. `=== false` keeps sessions saved before the field
 * existed.
 */
export const endForgottenSession = () => {
  const { token, remember } = store.getState().auth
  if (token && remember === false && !hasBrowserSession()) store.dispatch(signedOut())
}

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
