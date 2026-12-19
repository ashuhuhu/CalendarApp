import { useState } from 'react'
import { REPEAT_KINDS, type DateKey, type NoteRepeat } from '../../data/db'
import { REPEAT_NAMES } from './noteTiming'

export interface NoteTiming {
  time?: string
  endDate?: DateKey
  repeat?: NoteRepeat
}

/**
 * Optional extras for a new note: a time, a last day for a note over several days, and how often it repeats.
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
  const [showRepeat, setShowRepeat] = useState(false)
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
      {showRepeat ? (
        <label className="timing-field">
          <span>Repeat</span>
          <select
            id="note-repeat"
            value={value.repeat ?? ''}
            onChange={(e) => onChange({ ...value, repeat: (e.target.value || undefined) as NoteRepeat | undefined })}
          >
            <option value="">Never</option>
            {REPEAT_KINDS.map((r) => (
              <option key={r} value={r}>
                {REPEAT_NAMES[r].label}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <button type="button" className="chip" onClick={() => setShowRepeat(true)}>
          + Repeat
        </button>
      )}
    </div>
  )
}
