import { useState, type CSSProperties, type ReactNode } from 'react'
import type { Entry, LinkedEvent } from '../../data/db'
import { deleteEntry, setEntryColor } from '../../data/entries'
import { setEventColor } from '../../data/eventColors'
import { ColorDots } from '../../ui/ColorDots'
import { SwipeRow } from '../../ui/SwipeRow'
import { seriesIdOf } from '../linked-calendar/occurrences'
import { NOTE_COLORS } from '../notes/noteColors'
import { repeatLabel, spanLabel } from '../notes/noteTiming'

/** The card style that carries a colour: a stripe and tinted text. */
const tintStyle = (color: string | undefined) => (color ? ({ '--note-tint': color } as CSSProperties) : undefined)

/** A saved note in the day sheet: tap it to recolour, swipe it to delete (a repeating note goes everywhere it repeats). */
export function NoteCard({ note }: { note: Entry }) {
  const span = spanLabel(note)
  const repeat = repeatLabel(note)
  return (
    <SwipeRow
      className={'entry' + (note.color ? ' tinted' : '')}
      style={tintStyle(note.color)}
      onDelete={() => deleteEntry(note.id)}
    >
      {(note.time || span) && <span className="time">{note.time ?? span}</span>}
      <TapToRecolour color={note.color} onChange={(c) => setEntryColor(note.id, c)} label="Note colour">
        {note.text}
        {repeat && <span className="repeat-tag">↻ {repeat}</span>}
      </TapToRecolour>
    </SwipeRow>
  )
}

/** An event from the linked iPhone calendar: read-only, but tap it to recolour every repeat of it. */
export function EventCard({ event, color }: { event: LinkedEvent; color: string | undefined }) {
  return (
    <li className={'event' + (color ? ' tinted' : '')} style={tintStyle(color)}>
      <span className="time">{event.time ?? 'All day'}</span>
      <TapToRecolour color={color} onChange={(c) => setEventColor(seriesIdOf(event.id), c)} label="Event colour">
        {event.title}
      </TapToRecolour>
    </li>
  )
}

/** The card's text as a button that opens a row of colour dots underneath; picking one closes it. */
function TapToRecolour({
  color,
  onChange,
  label,
  children,
}: {
  color: string | undefined
  onChange: (color: string | undefined) => void
  label: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="entry-text plain" aria-expanded={open} onClick={() => setOpen(!open)}>
        {children}
      </button>
      {open && (
        <div className="entry-colors">
          <ColorDots
            colors={NOTE_COLORS}
            value={color}
            onChange={(c) => {
              onChange(c)
              setOpen(false)
            }}
            label={label}
          />
        </div>
      )}
    </>
  )
}
