import type { StrokeOptions } from 'perfect-freehand'

export type BrushId = 'pen' | 'pencil' | 'highlighter'

/**
 * How each drawing tool looks. To add a tool, add its id to `BrushId` and an entry here;
 * the toolbar and renderer pick it up from this list.
 */
export interface Brush {
  id: BrushId
  label: string
  /** Preset widths, as fractions of the month grid's width. */
  sizes: readonly [number, number, number]
  defaultColor: string
  /** Shape settings for perfect-freehand, given the width in pixels. */
  shape: (width: number) => StrokeOptions
  opacity: number
  /** Pencil fills its shape with grain instead of solid colour. */
  grain: boolean
  /** Highlighter darkens what is under it instead of covering it. */
  blend: GlobalCompositeOperation
}

export const BRUSHES: readonly Brush[] = [
  {
    id: 'pen',
    label: 'Pen',
    sizes: [0.006, 0.012, 0.022],
    defaultColor: '#3a3330',
    shape: (size) => ({ size, thinning: 0.55, smoothing: 0.5, streamline: 0.45 }),
    opacity: 1,
    grain: false,
    blend: 'source-over',
  },
  {
    id: 'pencil',
    label: 'Pencil',
    sizes: [0.005, 0.009, 0.016],
    defaultColor: '#6b625d',
    shape: (size) => ({ size, thinning: 0.25, smoothing: 0.35, streamline: 0.3 }),
    opacity: 0.9,
    grain: true,
    blend: 'source-over',
  },
  {
    id: 'highlighter',
    label: 'Highlighter',
    sizes: [0.025, 0.04, 0.06],
    defaultColor: '#f0d77a',
    shape: (size) => ({
      size,
      thinning: 0,
      smoothing: 0.6,
      streamline: 0.6,
      start: { cap: false },
      end: { cap: false },
    }),
    opacity: 0.45,
    grain: false,
    blend: 'multiply',
  },
]

export const getBrush = (id: BrushId | undefined): Brush => BRUSHES.find((b) => b.id === id) ?? BRUSHES[0]

/** Preset ink colours, muted to sit on the paper. */
export const PRESET_COLORS = [
  '#3a3330',
  '#8a817b',
  '#a35d5b',
  '#c98a8c',
  '#c9a45c',
  '#f0d77a',
  '#7f9677',
  '#7b8bb0',
] as const
