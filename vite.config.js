import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
// base stays '/' because the site is served from a custom apex domain
// (projectnextech.org) on GitHub Pages, not from a /repo-name/ subpath.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
