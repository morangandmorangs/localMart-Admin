import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router-dom'
import { PersistGate } from 'redux-persist/integration/react'

import { Toaster } from '@/components/ui/sonner'
import './index.css'
import { router } from './router'
import { endForgottenSession, persistor, store } from './store/store'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor} onBeforeLift={endForgottenSession}>
        <RouterProvider router={router} />
        <Toaster position="top-right" theme="dark" />
      </PersistGate>
    </Provider>
  </StrictMode>,
)
