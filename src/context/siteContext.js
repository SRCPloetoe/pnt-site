import { createContext, useContext } from 'react'

/**
 * Site-wide UI state: the stubbed login flag and the Contact popup.
 *
 * Kept in a .js file separate from the provider component so the
 * react-refresh lint rule (a module exporting a component must not also
 * export non-components) stays satisfied.
 */
export const SiteContext = createContext(null)

export function useSite() {
  const value = useContext(SiteContext)
  if (!value) {
    throw new Error('useSite must be used inside <SiteProvider>')
  }
  return value
}
