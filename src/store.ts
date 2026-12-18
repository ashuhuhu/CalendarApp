import { create } from 'zustand'
import type { Layer } from './db'

export type Page = 'calendar' | 'todo'
export type Tool = 'pen' | 'eraser'

export const INKS = ['#3b2a2a', '#9e1b24', '#d9467a', '#5b6fb8', '#5f8f5a', '#d9a531'] as const
export const SIZES = [0.006, 0.012, 0.024] as const

interface UI {
  page: Page
  layer: Layer
  openDay: string | null
  drawing: boolean
  tool: Tool
  color: string
  size: number
  setPage: (p: Page) => void
  setLayer: (l: Layer) => void
  setOpenDay: (d: string | null) => void
  setDrawing: (on: boolean) => void
  setTool: (t: Tool) => void
  setColor: (c: string) => void
  setSize: (s: number) => void
}

export const useUI = create<UI>((set) => ({
  page: 'calendar',
  layer: 'calendar',
  openDay: null,
  drawing: false,
  tool: 'pen',
  color: INKS[1],
  size: SIZES[1],
  setPage: (page) => set({ page, drawing: false, openDay: null }),
  setLayer: (layer) => set({ layer }),
  setOpenDay: (openDay) => set({ openDay }),
  setDrawing: (drawing) => set({ drawing, openDay: null }),
  setTool: (tool) => set({ tool }),
  setColor: (color) => set({ color, tool: 'pen' }),
  setSize: (size) => set({ size }),
}))
