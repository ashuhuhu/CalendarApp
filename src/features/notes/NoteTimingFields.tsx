import { useState } from 'react'
import type { DateKey } from '../../data/db'

export interface NoteTiming {
  time?: string
  endDate?: DateKey
}

/**
 * Optional extras for a new note: a time, and a last day for a note over several days.
 * Each starts as a small button so the sheet stays simple until one is wanted.
 */
export function NoteTimingFields({
  date,
  value,
  onChange,
}: {
  date: DateKey
  value: NoteTiming
  onChange: (value: NoteTiming) => void
}) {
  const [showTime, setShowTime] = useState(false)
  const [showEnd, setShowEnd] = useState(false)
  return (
    <div className="note-timing">
      {showTime ? (
        <label className="timing-field">
          <span>Time</span>
          <input
            id="note-time"
            type="time"
            value={value.time ?? ''}
            onChange={(e) => onChange({ ...value, time: e.target.value })}
          />
        </label>
      ) : (
        <button type="button" className="chip" onClick={() => setShowTime(true)}>
          + Time
        </button>
      )}
      {showEnd ? (
        <label className="timing-field">
          <span>Until</span>
          <input
            id="note-until"
            type="date"
            min={date}
            value={value.endDate ?? ''}
            onChange={(e) => onChange({ ...value, endDate: e.target.value })}
          />
        </label>
      ) : (
        <button type="button" className="chip" onClick={() => setShowEnd(true)}>
          + More days
        </button>
      )}
    </div>
  )
}
