import { create } from 'zustand'

/** Each theme's colours and fonts live in src/styles/theme.css under [data-theme='<id>']. */
export const THEMES = [
  { id: 'paper', label: 'Paper', preview: { frame: '#f7f4ee', tile: '#eee8df' } },
  { id: 'sketch', label: 'Sketch', preview: { frame: '#26314f', tile: '#f7f1e8' } },
] as const

export type ThemeId = (typeof THEMES)[number]['id']

const STORAGE_KEY = 'theme'

function readSaved(): ThemeId {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (THEMES.some((t) => t.id === saved)) return saved as ThemeId
  } catch {
    // Storage unavailable: use the default.
  }
  return 'paper'
}

const apply = (id: ThemeId) => {
  document.documentElement.dataset.theme = id
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--paper').trim())
}

export const useTheme = create<{ theme: ThemeId; setTheme: (id: ThemeId) => void }>((set) => ({
  theme: readSaved(),
  setTheme: (theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Not saved; still applies for this visit.
    }
    apply(theme)
    set({ theme })
  },
}))

/** Applies the saved theme before the first render. */
export const applySavedTheme = () => apply(useTheme.getState().theme)
