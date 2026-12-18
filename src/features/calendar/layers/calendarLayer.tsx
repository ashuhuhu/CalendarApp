import { useState } from 'react'
import { addEntry, deleteEntry, entriesBetween, setEntryDone, useEntriesForDay } from '../../../data/entries'
import type { DateKey, Entry } from '../../../data/db'
import { todayKey } from '../../../lib/dates'
import { Segmented } from '../../../ui/Segmented'
import type { CalendarLayer, DaySummary } from './types'

/** Plans (things to do, tick-able) and memories (things that happened). */
export const calendarLayer: CalendarLayer = {
  id: 'calendar',
  label: 'Calendar',
  async loadMonth(first, last) {
    const days = new Map<DateKey, DaySummary>()
    for (const e of await entriesBetween(first, last)) {
      const day = days.get(e.date) ?? { lines: [] }
      day.lines.push({ id: e.id, text: e.text, tone: e.done ? 'done' : e.kind })
      days.set(e.date, day)
    }
    return days
  },
  DayEditor: EntriesEditor,
}

const KINDS = [
  { id: 'plan', label: 'Plan' },
  { id: 'memory', label: 'Happened' },
] as const

function EntriesEditor({ date }: { date: DateKey }) {
  const entries = useEntriesForDay(date)
  const [text, setText] = useState('')
  const [kind, setKind] = useState<Entry['kind']>(date >= todayKey() ? 'plan' : 'memory')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    addEntry(date, kind, text.trim())
    setText('')
  }

  return (
    <div className="block">
      <ul className="entries">
        {entries?.map((en) => (
          <li key={en.id} className={'entry ' + en.kind + (en.done ? ' done' : '')}>
            {en.kind === 'plan' ? (
              <button
                className="check"
                aria-label={en.done ? 'Mark not done' : 'Mark done'}
                aria-pressed={en.done}
                onClick={() => setEntryDone(en.id, !en.done)}
              />
            ) : (
              <span className="heart" aria-hidden="true">
                ♡
              </span>
            )}
            <span className="entry-text">{en.text}</span>
            <button className="x" aria-label="Delete" onClick={() => deleteEntry(en.id)}>
              ×
            </button>
          </li>
        ))}
        {entries?.length === 0 && <li className="hint">Nothing here yet. Add a plan, or something that happened.</li>}
      </ul>
      <form className="add" onSubmit={submit}>
        <Segmented options={KINDS} value={kind} onChange={setKind} label="Entry type" />
        <div className="add-row">
          <input
            id="entry-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={kind === 'plan' ? 'Something to do…' : 'Something that happened…'}
            enterKeyHint="done"
          />
          <button className="addbtn" type="submit" disabled={!text.trim()}>
            Add
          </button>
        </div>
      </form>
    </div>
  )
}
