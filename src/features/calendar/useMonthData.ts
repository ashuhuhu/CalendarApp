import { useLiveQuery } from 'dexie-react-hooks'
import { tintsBetween } from '../../data/dayStyles'
import type { DateKey, LayerId, Photo } from '../../data/db'
import { coverPhotosBetween } from '../../data/photos'
import type { CalendarLayer, DaySummary } from './layers'

export interface MonthData {
  /** Which layer this data belongs to; tiles re-run their slide-in when it changes. */
  layerId: LayerId
  summaries: Map<DateKey, DaySummary>
  tints: Map<DateKey, string>
  covers: Map<DateKey, Photo>
}

/** Everything the day tiles of one month need for the active layer; updates live. */
export const useMonthData = (layer: CalendarLayer, first: DateKey, last: DateKey) =>
  useLiveQuery(async (): Promise<MonthData> => {
    const [summaries, tints, covers] = await Promise.all([
      layer.loadMonth(first, last),
      tintsBetween(first, last, layer.id),
      coverPhotosBetween(first, last, layer.id),
    ])
    return { layerId: layer.id, summaries, tints, covers }
  }, [layer, first, last])
