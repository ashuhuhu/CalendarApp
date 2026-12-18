import Dexie, { type EntityTable } from 'dexie'

/**
 * The on-device database (IndexedDB via Dexie).
 *
 * Changing the schema: add a new `db.version(n + 1)` block below; never edit an
 * existing one, or data already saved on people's phones will fail to open.
 */

/** An overlay on the shared month grid. Add a new id here when adding a tab. */
export type LayerId = 'calendar' | 'food'

/** YYYY-MM-DD in local time. */
export type DateKey = string

export interface Entry {
  id: string
  date: DateKey
  kind: 'plan' | 'memory'
  text: string
  done: boolean
  createdAt: number
}

/** A day's look on one layer. */
export interface DayStyle {
  key: string // `${date}:${layer}`
  date: DateKey
  layer: LayerId
  tint: string | null
}

export interface Meals {
  date: DateKey
  breakfast: string
  lunch: string
  dinner: string
  snacks: string
  water: number
}

export interface Photo {
  id: string
  date: DateKey
  layer: LayerId
  blob: Blob
  rotation: number
  createdAt: number
}

export interface Stroke {
  /** Drawing tool; strokes saved before tools existed have none and draw as 'pen'. */
  brush?: 'pen' | 'pencil' | 'highlighter'
  color: string
  size: number // fraction of the month grid's width
  points: [number, number, number][] // x and y as fractions of the grid's size; pressure 0..1
}

export interface Ink {
  key: string // `${YYYY-MM}:${layer}`
  strokes: Stroke[]
}

export type Repeat = 'none' | 'weekly' | 'monthly'

export interface TodoGroup {
  id: string
  title: string
  emoji: string
  repeat: Repeat
  lastReset: DateKey
  order: number
  createdAt: number
}

export interface Todo {
  id: string
  groupId: string | null
  text: string
  emoji: string
  done: boolean
  due: DateKey | null
  order: number
  createdAt: number
  doneAt: number | null
}

export const db = new Dexie('scrapbook-calendar') as Dexie & {
  entries: EntityTable<Entry, 'id'>
  dayStyles: EntityTable<DayStyle, 'key'>
  meals: EntityTable<Meals, 'date'>
  photos: EntityTable<Photo, 'id'>
  ink: EntityTable<Ink, 'key'>
  todoGroups: EntityTable<TodoGroup, 'id'>
  todos: EntityTable<Todo, 'id'>
}

db.version(1).stores({
  entries: 'id, date',
  dayStyles: 'key, date, layer',
  meals: 'date',
  photos: 'id, date, layer, [date+layer]',
  ink: 'key',
  todoGroups: 'id, order',
  todos: 'id, groupId, done, due',
})
