import type { ComponentType } from 'react'
import type { DateKey, LayerId } from '../../../data/db'

/** A short line of handwriting shown inside a day tile. */
export interface CellLine {
  id: string
  text: string
  tone: 'event' | 'memory' | 'plan' | 'done'
  /** Overrides the tone's colour for the text and its box. */
  color?: string
}

/** What a layer shows inside one day tile. */
export interface DaySummary {
  lines: CellLine[]
  /** A tiny mark in the tile's corner, such as a calorie total. */
  badge?: string
}

/**
 * One overlay on the shared month grid: the Calendar and Eats tabs are each one of these.
 * To add a tab: add its id to `LayerId`, write a layer file like `eatsLayer.tsx`, and list it in `layers/index.ts`.
 * Tints, photos and drawing work on every layer without extra code.
 */
export interface CalendarLayer {
  id: LayerId
  label: string
  /** Summaries for the days between `first` and `last` inclusive; days with nothing can be left out. */
  loadMonth: (first: DateKey, last: DateKey) => Promise<Map<DateKey, DaySummary>>
  /** When a day has a photo, show only the photo on its tile and leave the lines for the day sheet. */
  photoReplacesLines?: boolean
  /** This layer's section of the day sheet. */
  DayEditor: ComponentType<{ date: DateKey }>
}
