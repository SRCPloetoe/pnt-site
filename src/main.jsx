import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

/* Self-hosted variable fonts (Fontsource). Importing here means Vite bundles
   and fingerprints the woff2 files — no third-party font CDN request. */
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'

import './index.css'
import App from './App.jsx'
import SiteProvider from './context/SiteProvider.jsx'
import { routerBasename } from './lib/asset.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* basename keeps routing correct when the site is served from a subpath,
        as it is on GitHub project pages. Empty at a domain root. */}
    <BrowserRouter basename={routerBasename}>
      <SiteProvider>
        <App />
      </SiteProvider>
    </BrowserRouter>
  </StrictMode>,
)
