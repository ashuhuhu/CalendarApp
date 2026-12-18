import { create } from 'zustand'
import { BRUSHES, type BrushId } from './brushes'

export type Tool = BrushId | 'eraser'

interface BrushSetting {
  color: string
  /** Index into the brush's preset sizes. */
  sizeIndex: number
}

interface DrawingState {
  active: boolean
  tool: Tool
  /** Each brush remembers its own colour and size. */
  settings: Record<BrushId, BrushSetting>
  /** The last colour chosen with the colour picker, offered as an extra swatch. */
  customColor: string | null
  setActive: (active: boolean) => void
  setTool: (tool: Tool) => void
  setColor: (color: string, fromPicker?: boolean) => void
  setSizeIndex: (index: number) => void
}

const initialSettings = Object.fromEntries(
  BRUSHES.map((b) => [b.id, { color: b.defaultColor, sizeIndex: 1 }]),
) as Record<BrushId, BrushSetting>

export const useDrawing = create<DrawingState>((set) => ({
  active: false,
  tool: 'pen',
  settings: initialSettings,
  customColor: null,
  setActive: (active) => set({ active }),
  setTool: (tool) => set({ tool }),
  setColor: (color, fromPicker = false) =>
    set((s) => {
      const brush: BrushId = s.tool === 'eraser' ? 'pen' : s.tool
      return {
        tool: brush,
        settings: { ...s.settings, [brush]: { ...s.settings[brush], color } },
        ...(fromPicker ? { customColor: color } : {}),
      }
    }),
  setSizeIndex: (sizeIndex) =>
    set((s) => {
      if (s.tool === 'eraser') return {}
      return { settings: { ...s.settings, [s.tool]: { ...s.settings[s.tool], sizeIndex } } }
    }),
}))
