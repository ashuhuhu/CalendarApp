import ICAL from 'ical.js'

/** One occurrence of an event, as the app receives it. */
export interface Occurrence {
  /** Stable per occurrence: the event's UID plus its start. */
  id: string
  title: string
  allDay: boolean
  /** All-day: the first day as YYYY-MM-DD. Timed: an ISO instant in UTC. */
  start: string
  /** All-day: the day after the last day (exclusive), as iCalendar has it. Timed: an ISO instant in UTC. */
  end: string
}

/** Safety cap so a never-ending daily rule can't loop forever. */
const MAX_PER_EVENT = 2000

/**
 * Every event occurrence in an .ics file that overlaps [from, to), with repeating events expanded
 * and moved or cancelled single occurrences applied.
 */
export function expandCalendar(ics: string, from: Date, to: Date): Occurrence[] {
  const cal = new ICAL.Component(ICAL.parse(ics))
  for (const tz of cal.getAllSubcomponents('vtimezone')) ICAL.TimezoneService.register(new ICAL.Timezone(tz))

  const vevents = cal.getAllSubcomponents('vevent')
  const masters = vevents.filter((v) => !v.hasProperty('recurrence-id'))
  const exceptions = vevents.filter((v) => v.hasProperty('recurrence-id'))

  const out: Occurrence[] = []
  for (const vevent of masters) {
    const event = new ICAL.Event(vevent)
    for (const ex of exceptions) if (ex.getFirstPropertyValue('uid') === event.uid) event.relateException(ex)

    if (!event.isRecurring()) {
      push(out, event.uid, event.summary, event.startDate, event.endDate, from, to)
      continue
    }
    const it = event.iterator()
    for (let n = 0, next = it.next(); next && n < MAX_PER_EVENT; n++, next = it.next()) {
      if (next.toJSDate() >= to) break
      const details = event.getOccurrenceDetails(next)
      if (details.item.component.getFirstPropertyValue('status') === 'CANCELLED') continue
      push(out, event.uid, details.item.summary, details.startDate, details.endDate, from, to)
    }
  }
  return out.sort((a, b) => a.start.localeCompare(b.start))
}

function push(
  out: Occurrence[],
  uid: string,
  summary: string,
  start: ICAL.Time,
  end: ICAL.Time | null,
  from: Date,
  to: Date,
) {
  const allDay = start.isDate
  const finish = end ?? endOfDefault(start)
  if (start.toJSDate() >= to || finish.toJSDate() <= from) return
  const fmt = (t: ICAL.Time) => (allDay ? t.toString().slice(0, 10) : t.toJSDate().toISOString())
  out.push({ id: `${uid}@${fmt(start)}`, title: summary || '(No title)', allDay, start: fmt(start), end: fmt(finish) })
}

/** An event with no end lasts one day (all-day) or no time at all (timed), per RFC 5545. */
function endOfDefault(start: ICAL.Time) {
  const end = start.clone()
  if (start.isDate) end.adjust(1, 0, 0, 0)
  return end
}
