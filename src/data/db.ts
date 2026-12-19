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
  /** A colour picked for the note; unset means the theme's note colour. */
  color?: string
  /** Start time as HH:mm; unset for a note without a time. */
  time?: string
  /** For a note over several days, the last day (inclusive); unset for one day. */
  endDate?: DateKey
  /** How often the note comes round again, counted from `date`; unset for a one-off. */
  repeat?: NoteRepeat
}

export const REPEAT_KINDS = ['daily', 'weekly', 'fortnightly', 'monthly', 'yearly'] as const
export type NoteRepeat = (typeof REPEAT_KINDS)[number]

/** A day's look on one layer. */
export interface DayStyle {
  key: string // `${date}:${layer}`
  date: DateKey
  layer: LayerId
  tint: string | null
}

/** Nutrients for one food log item; grams except calories (kcal). */
export interface Nutrients {
  calories: number
  protein: number
  carbs: number
  fat: number
  fibre: number
  sugar: number
}

/** One thing eaten, logged on the Eats tab. */
export interface FoodLog {
  id: string
  date: DateKey
  text: string
  createdAt: number
  /** Filled in by the nutrition lookup; null until then, or when it isn't connected. */
  nutrients: Nutrients | null
}

/** Legacy: per-meal fields from the first version. Migrated into foodLogs in version 2. */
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

/** A to-do group. `repeat` and `lastReset` are stored from v1 but not used yet. */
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

/** One day's slice of an event from the linked iPhone (iCloud) calendar. Read-only; replaced on every sync. */
export interface LinkedEvent {
  id: string // occurrence id + date, unique per day
  date: DateKey
  /** Start time as HH:mm on the event's first day; null for all-day events and following days. */
  time: string | null
  title: string
}

/** A colour picked for every occurrence of one linked-calendar event. Kept apart from `linkedEvents`, which each sync replaces. */
export interface EventColor {
  seriesId: string
  color: string
}

export const db = new Dexie('scrapbook-calendar') as Dexie & {
  entries: EntityTable<Entry, 'id'>
  dayStyles: EntityTable<DayStyle, 'key'>
  meals: EntityTable<Meals, 'date'>
  foodLogs: EntityTable<FoodLog, 'id'>
  photos: EntityTable<Photo, 'id'>
  ink: EntityTable<Ink, 'key'>
  todoGroups: EntityTable<TodoGroup, 'id'>
  todos: EntityTable<Todo, 'id'>
  linkedEvents: EntityTable<LinkedEvent, 'id'>
  eventColors: EntityTable<EventColor, 'seriesId'>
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

// Version 2: Eats became a quick log. Each non-empty meal becomes its own log item; water is dropped.
db.version(2)
  .stores({ foodLogs: 'id, date' })
  .upgrade(async (tx) => {
    const meals = (await tx.table('meals').toArray()) as Meals[]
    const logs: FoodLog[] = meals.flatMap((m, i) =>
      (['breakfast', 'lunch', 'dinner', 'snacks'] as const)
        .filter((name) => m[name].trim())
        .map((name, j) => ({
          id: `migrated-${m.date}-${name}`,
          date: m.date,
          text: m[name].trim(),
          createdAt: i * 10 + j,
          nutrients: null,
        })),
    )
    await tx.table('foodLogs').bulkPut(logs)
  })

// Version 3: events from a linked iCloud calendar.
db.version(3).stores({ linkedEvents: 'id, date' })

// Version 4: colours for linked-calendar events.
db.version(4).stores({ eventColors: 'seriesId' })

// Version 5: notes can span several days, so they can be found by their last day too.
db.version(5).stores({ entries: 'id, date, endDate' })

// Version 6: repeating notes, found by their repeat so they show long after their first day.
db.version(6).stores({ entries: 'id, date, endDate, repeat' })
