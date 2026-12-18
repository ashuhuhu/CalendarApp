import { create } from 'zustand'
import type { DateKey, LayerId } from '../data/db'

export type Page = 'calendar' | 'todo'

/** App-wide navigation state: which page, which calendar layer, which day sheet is open. */
interface UIState {
  page: Page
  layer: LayerId
  openDay: DateKey | null
  setPage: (page: Page) => void
  setLayer: (layer: LayerId) => void
  setOpenDay: (date: DateKey | null) => void
}

export const useUI = create<UIState>((set) => ({
  page: 'calendar',
  layer: 'calendar',
  openDay: null,
  setPage: (page) => set({ page, openDay: null }),
  setLayer: (layer) => set({ layer }),
  setOpenDay: (openDay) => set({ openDay }),
}))
