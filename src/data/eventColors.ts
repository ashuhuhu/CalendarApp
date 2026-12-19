import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db'

/** Every chosen event colour, by series id. There is one row per recoloured event, so this stays small. */
export const eventColorMap = async () => new Map((await db.eventColors.toArray()).map((c) => [c.seriesId, c.color]))

export const useEventColorMap = () => useLiveQuery(eventColorMap)

export const setEventColor = (seriesId: string, color: string | undefined) =>
  color ? db.eventColors.put({ seriesId, color }) : db.eventColors.delete(seriesId)
