import { memo } from 'react'
import type { Entry, Layer, Meals, Photo } from '../db'
import { usePhotoUrl } from '../usePhotoUrl'

interface Props {
  date: Date
  isToday: boolean
  layer: Layer
  entries?: Entry[]
  meals?: Meals
  photos?: Photo[]
  tint: string | null
  onOpen: () => void
}

function DayCell({ date, isToday, layer, entries, meals, photos, tint, onOpen }: Props) {
  const photo = photos?.[0]
  const lines =
    layer === 'calendar'
      ? (entries ?? [])
          .slice()
          .sort((a, b) => a.createdAt - b.createdAt)
          .map((e) => ({ id: e.id, text: e.text, plan: e.kind === 'plan', done: e.done }))
      : meals
        ? (['breakfast', 'lunch', 'dinner', 'snacks'] as const)
            .filter((m) => meals[m].trim())
            .map((m) => ({ id: m, text: meals[m].split(/[,\n]/)[0].trim(), plan: false, done: false }))
        : []

  return (
    <button
      className={'cell' + (isToday ? ' today' : '') + (tint ? ' tinted' : '')}
      style={tint ? { background: tint } : undefined}
      onClick={onOpen}
      aria-label={date.toDateString()}
    >
      <span className="num">{date.getDate()}</span>
      {photo && <Sticker photo={photo} small={lines.length > 0} />}
      {lines.length > 0 && (
        <span className="lines">
          {lines.slice(0, photo ? 1 : 3).map((l) => (
            <span key={l.id} className={'line' + (l.plan ? ' plan' : '') + (l.done ? ' done' : '')}>
              {l.text}
            </span>
          ))}
        </span>
      )}
      {layer === 'food' && meals && meals.water > 0 && (
        <span className="water" aria-label={`${meals.water} glasses of water`}>
          {'💧'.repeat(Math.min(meals.water, 3))}
        </span>
      )}
    </button>
  )
}

function Sticker({ photo, small }: { photo: Photo; small: boolean }) {
  const url = usePhotoUrl(photo.blob)
  if (!url) return null
  return (
    <span className={'sticker' + (small ? ' small' : '')} style={{ rotate: `${photo.rotation}deg` }}>
      <img src={url} alt="" draggable={false} />
    </span>
  )
}

export default memo(DayCell)
