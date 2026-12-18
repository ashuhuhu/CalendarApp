import { format } from 'date-fns'
import { useState } from 'react'
import { PROXY_URL, setCalendarLink, syncLinkedCalendar, useLinkedCalendar } from './linkedCalendar'

/** Paste an iCloud calendar's public link; its events then show on the Calendar tab. */
export function LinkedCalendarSettings() {
  const { link, syncedAt, status } = useLinkedCalendar()
  const [draft, setDraft] = useState(link)
  if (!PROXY_URL) return null

  return (
    <section className="linkcal">
      <h3 className="sheet-title">iPhone calendar</h3>
      <p className="note">
        In the Calendar app, tap Calendars, tap ⓘ next to a calendar, turn on Public Calendar, then Share Link → Copy,
        and paste it here. Its events show on the Calendar tab; change them in the Calendar app.
      </p>
      <form
        className="linkcal-form"
        onSubmit={(e) => {
          e.preventDefault()
          setCalendarLink(draft)
        }}
      >
        <input
          id="calendar-link"
          type="url"
          inputMode="url"
          placeholder="webcal://…icloud.com/published/…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
        <button className="wide" type="submit" disabled={!draft.trim() || draft.trim() === link}>
          Link calendar
        </button>
      </form>
      {link && (
        <div className="linkcal-status">
          <span role="status">
            {status.kind === 'syncing'
              ? 'Syncing…'
              : status.kind === 'error'
                ? status.message
                : syncedAt
                  ? `Synced at ${format(syncedAt, 'HH:mm, d MMM')}`
                  : 'Not synced yet'}
          </span>
          <button type="button" className="chip" onClick={syncLinkedCalendar} disabled={status.kind === 'syncing'}>
            Sync now
          </button>
          <button
            type="button"
            className="chip"
            onClick={() => {
              setDraft('')
              setCalendarLink('')
            }}
          >
            Unlink
          </button>
        </div>
      )}
    </section>
  )
}
