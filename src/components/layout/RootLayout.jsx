import { Suspense, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import NewsBar from './NewsBar.jsx'
import ScrollToTop from './ScrollToTop.jsx'

export default function RootLayout() {
  // Held here rather than in NewsBar so dismissal survives navigation.
  const [newsDismissed, setNewsDismissed] = useState(false)

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      {!newsDismissed && <NewsBar onDismiss={() => setNewsDismissed(true)} />}
      <Navbar />

      <main className="mx-auto w-full max-w-[1180px] flex-1 px-6 py-10">
        {/* Covers the lazily-loaded map and chart pages. */}
        <Suspense
          fallback={
            <p className="py-20 text-center font-mono text-xs uppercase tracking-widest text-faint">
              Loading…
            </p>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      <Footer />
    </div>
  )
}
