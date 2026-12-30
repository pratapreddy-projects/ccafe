import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router-dom'
import { PersistGate } from '@/app/PersistGate'
import { persistor, store } from '@/app/store'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { PageLoader } from '@/components/common/Spinner'
import { router } from '@/routes/router'
import './index.css'

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root not found')

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <PersistGate persistor={persistor} loading={<PageLoader label="Warming up the espresso machine…" />}>
          <Suspense fallback={<PageLoader />}>
            <RouterProvider router={router} />
          </Suspense>
        </PersistGate>
      </Provider>
    </ErrorBoundary>
  </StrictMode>,
)
