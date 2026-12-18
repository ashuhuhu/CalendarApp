import { useLiveQuery } from 'dexie-react-hooks'
import { db, type LayerId, type Stroke } from './db'

export const inkKey = (month: string, layer: LayerId) => `${month}:${layer}`

export const useInk = (key: string) => useLiveQuery(() => db.ink.get(key).then((i) => i?.strokes ?? []), [key])

export const saveInk = (key: string, strokes: Stroke[]) => db.ink.put({ key, strokes })
