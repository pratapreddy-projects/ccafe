import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { PageLoader } from '@/components/common/Spinner'
import { AppBootstrap } from './AppBootstrap'
import { Footer } from './Footer'
import { GlobalOverlays } from './GlobalOverlays'
import { Header } from './Header'
import { MobileMenu } from './MobileMenu'
import { ScrollManager } from './ScrollManager'

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppBootstrap />
      <ScrollManager />
      <Header />
      <MobileMenu />
      <main id="main" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <GlobalOverlays />
    </div>
  )
}
