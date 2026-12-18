import Dexie, { type EntityTable } from 'dexie'

/** Which overlay a piece of data belongs to. The month grid underneath is shared. */
export type Layer = 'calendar' | 'food'

export interface Entry {
  id: string
  date: string // YYYY-MM-DD
  kind: 'plan' | 'memory'
  text: string
  done: boolean
  createdAt: number
}

/** Per-day, per-layer look: the tile tint. */
export interface DayStyle {
  key: string // `${date}:${layer}`
  date: string
  layer: Layer
  tint: string | null
}

export interface Meals {
  date: string
  breakfast: string
  lunch: string
  dinner: string
  snacks: string
  water: number
}

export interface Photo {
  id: string
  date: string
  layer: Layer
  blob: Blob
  rotation: number
  createdAt: number
}

export interface Stroke {
  color: string
  size: number // fraction of the month grid's width
  points: [number, number, number][] // x, y as fractions of width/height; pressure
}

export interface Ink {
  key: string // `${YYYY-MM}:${layer}`
  strokes: Stroke[]
}

export interface TodoGroup {
  id: string
  title: string
  emoji: string
  repeat: 'none' | 'weekly' | 'monthly'
  lastReset: string // YYYY-MM-DD the group's items were last reset
  order: number
  createdAt: number
}

export interface Todo {
  id: string
  groupId: string | null
  text: string
  emoji: string
  done: boolean
  due: string | null // YYYY-MM-DD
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

export const uid = () =>
  (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36))

/** Ask the browser not to clear our data under storage pressure. */
export async function requestPersistence() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist()
    }
  } catch {
    /* not supported: nothing to do */
  }
}

/** Everything except photo bytes, as JSON, for the Backup button. */
export async function exportBackup(): Promise<string> {
  const [entries, dayStyles, meals, ink, todoGroups, todos, photos] = await Promise.all([
    db.entries.toArray(),
    db.dayStyles.toArray(),
    db.meals.toArray(),
    db.ink.toArray(),
    db.todoGroups.toArray(),
    db.todos.toArray(),
    db.photos.toArray(),
  ])
  const photoData = await Promise.all(
    photos.map(async (p) => ({ ...p, blob: await blobToDataUrl(p.blob) })),
  )
  return JSON.stringify({ version: 1, entries, dayStyles, meals, ink, todoGroups, todos, photos: photoData })
}

export async function importBackup(json: string) {
  const data = JSON.parse(json)
  if (data?.version !== 1) throw new Error('This is not a Scrapbook Calendar backup.')
  const photos: Photo[] = await Promise.all(
    (data.photos ?? []).map(async (p: Photo & { blob: string }) => ({
      ...p,
      blob: await (await fetch(p.blob)).blob(),
    })),
  )
  await db.transaction('rw', [db.entries, db.dayStyles, db.meals, db.ink, db.todoGroups, db.todos, db.photos], async () => {
    await db.entries.bulkPut(data.entries ?? [])
    await db.dayStyles.bulkPut(data.dayStyles ?? [])
    await db.meals.bulkPut(data.meals ?? [])
    await db.ink.bulkPut(data.ink ?? [])
    await db.todoGroups.bulkPut(data.todoGroups ?? [])
    await db.todos.bulkPut(data.todos ?? [])
    await db.photos.bulkPut(photos)
  })
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })
}
