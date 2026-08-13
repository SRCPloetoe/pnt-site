import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
//
// `base` depends on where the build is served from:
//   - a domain root (beta.projectnextech.org)  -> '/'          (the default)
//   - GitHub project pages (/pnt-site/)        -> '/pnt-site/'
//
// The deploy workflow sets VITE_BASE; local dev and any root deployment need
// nothing. Runtime paths go through `asset()` in src/lib/asset.js, which reads
// the same value back out via import.meta.env.BASE_URL.
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
})
