import { useLiveQuery } from 'dexie-react-hooks'
import imageCompression from 'browser-image-compression'
import { newId } from '../lib/id'
import { db, type DateKey, type LayerId, type Photo } from './db'

export const usePhotosForDay = (date: DateKey, layer: LayerId) =>
  useLiveQuery(() => db.photos.where('[date+layer]').equals([date, layer]).sortBy('createdAt'), [date, layer])

/** First photo per date for one layer. */
export async function coverPhotosBetween(first: DateKey, last: DateKey, layer: LayerId) {
  const rows = await db.photos.where('date').between(first, last, true, true).sortBy('createdAt')
  const covers = new Map<DateKey, Photo>()
  for (const p of rows) if (p.layer === layer && !covers.has(p.date)) covers.set(p.date, p)
  return covers
}

/** Shrinks a camera photo to about 350 KB and stores it with a slight sticker tilt. */
export async function addPhoto(date: DateKey, layer: LayerId, file: File) {
  // useWebWorker would load the library from a CDN, which fails offline.
  const blob = await imageCompression(file, { maxWidthOrHeight: 1200, maxSizeMB: 0.35, useWebWorker: false })
  const rotation = Math.round((Math.random() * 10 - 5) * 10) / 10
  await db.photos.add({ id: newId(), date, layer, blob, rotation, createdAt: Date.now() })
}

export const deletePhoto = (id: string) => db.photos.delete(id)
