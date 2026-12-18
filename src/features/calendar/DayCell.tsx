import { memo, type CSSProperties } from 'react'
import type { Photo } from '../../data/db'
import { usePhotoUrl } from '../../lib/usePhotoUrl'
import type { DaySummary } from './layers'

interface Props {
  day: number
  isToday: boolean
  summary?: DaySummary
  tint?: string
  cover?: Photo
  /** With a cover photo, show just the photo. */
  photoOnly?: boolean
  /** Changes when the layer changes, so the overlay remounts and slides in. */
  overlayKey?: string
  onOpen: () => void
}

/** One day tile. Layer-agnostic: it only draws what the layer's summary says. */
export const DayCell = memo(function DayCell({
  day,
  isToday,
  summary,
  tint,
  cover,
  photoOnly,
  overlayKey,
  onOpen,
}: Props) {
  const lines = cover && photoOnly ? [] : (summary?.lines ?? [])
  const shown = lines.slice(0, cover ? 1 : 3)
  return (
    <button
      className={'cell' + (isToday ? ' today' : '')}
      style={tint ? { background: tint } : undefined}
      onClick={onOpen}
      aria-label={`Day ${day}`}
    >
      <span className="num">{day}</span>
      {/* Everything the layer draws on the tile; the base tile and day number stay put when layers switch. */}
      <span className="overlay" key={overlayKey}>
        {cover && <Sticker photo={cover} small={lines.length > 0} />}
        {shown.length > 0 && (
          <span className="lines">
            {shown.map((l) => (
              <span
                key={l.id}
                className={'line ' + l.tone + (l.color ? ' tinted' : '')}
                style={l.color ? ({ '--line-color': l.color } as CSSProperties) : undefined}
              >
                {l.text}
              </span>
            ))}
          </span>
        )}
        {summary?.badge && <span className="badge">{summary.badge}</span>}
      </span>
    </button>
  )
})

function Sticker({ photo, small }: { photo: Photo; small: boolean }) {
  const url = usePhotoUrl(photo.blob)
  if (!url) return null
  return (
    <span className={'sticker' + (small ? ' small' : '')} style={{ rotate: `${photo.rotation}deg` }}>
      <img src={url} alt="" draggable={false} />
    </span>
  )
}
