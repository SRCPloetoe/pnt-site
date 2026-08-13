/**
 * Resolves a public-folder path against the app's base URL.
 *
 * Every media/data path in this codebase is written absolute (`/media/...`),
 * which is correct when the site is served from a domain root. On GitHub
 * project pages it is served from a subpath instead
 * (`srcploetoe.github.io/pnt-site/`), where those paths would resolve against
 * the domain root and 404.
 *
 * `import.meta.env.BASE_URL` is whatever Vite was built with — `/` for a
 * custom domain, `/pnt-site/` for project pages — and always ends in a slash.
 *
 * Absolute URLs and data URIs pass through untouched.
 */
export function asset(path) {
  if (!path) return path
  if (/^([a-z]+:)?\/\//i.test(path) || path.startsWith('data:')) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
}

/**
 * Base path for the router, without the trailing slash React Router doesn't
 * want. Empty string when served from a domain root.
 */
export const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '')
