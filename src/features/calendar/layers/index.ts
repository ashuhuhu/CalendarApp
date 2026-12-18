import type { LayerId } from '../../../data/db'
import { calendarLayer } from './calendarLayer'
import { eatsLayer } from './eatsLayer'
import type { CalendarLayer } from './types'

/** The tabs along the top of the calendar page, in order. */
export const LAYERS: CalendarLayer[] = [calendarLayer, eatsLayer]

export const getLayer = (id: LayerId): CalendarLayer => LAYERS.find((l) => l.id === id) ?? LAYERS[0]

export type { CalendarLayer, CellLine, DaySummary } from './types'
