import { describe, expect, it } from 'vitest'
import { parseLink } from '.'
import { expandCalendar } from './expand'

const ics = (body: string) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:test', TZ, body, 'END:VCALENDAR'].join('\r\n')

const TZ = [
  'BEGIN:VTIMEZONE',
  'TZID:Europe/London',
  'BEGIN:STANDARD',
  'DTSTART:19701025T020000',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'BEGIN:DAYLIGHT',
  'DTSTART:19700329T010000',
  'TZOFFSETFROM:+0000',
  'TZOFFSETTO:+0100',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'END:VTIMEZONE',
].join('\r\n')

const from = new Date('2026-12-01T00:00:00Z')
const to = new Date('2027-02-01T00:00:00Z')

describe('expandCalendar', () => {
  it('reads a single timed event in its own time zone', () => {
    const out = expandCalendar(
      ics(
        'BEGIN:VEVENT\r\nUID:a\r\nSUMMARY:Dentist\r\nDTSTART;TZID=Europe/London:20261221T093000\r\nDTEND;TZID=Europe/London:20261221T100000\r\nEND:VEVENT',
      ),
      from,
      to,
    )
    expect(out).toEqual([
      {
        id: 'a@2026-12-21T09:30:00.000Z',
        title: 'Dentist',
        allDay: false,
        start: '2026-12-21T09:30:00.000Z',
        end: '2026-12-21T10:00:00.000Z',
      },
    ])
  })

  it('applies summer time when converting to UTC', () => {
    const out = expandCalendar(
      ics('BEGIN:VEVENT\r\nUID:s\r\nSUMMARY:Picnic\r\nDTSTART;TZID=Europe/London:20270715T120000\r\nEND:VEVENT'),
      new Date('2027-07-01'),
      new Date('2027-08-01'),
    )
    expect(out[0].start).toBe('2027-07-15T11:00:00.000Z')
  })

  it('keeps all-day events as dates with an exclusive end', () => {
    const out = expandCalendar(
      ics(
        'BEGIN:VEVENT\r\nUID:h\r\nSUMMARY:Holiday\r\nDTSTART;VALUE=DATE:20261224\r\nDTEND;VALUE=DATE:20261227\r\nEND:VEVENT',
      ),
      from,
      to,
    )
    expect(out).toEqual([
      { id: 'h@2026-12-24', title: 'Holiday', allDay: true, start: '2026-12-24', end: '2026-12-27' },
    ])
  })

  it('expands repeating events within the window, applying moved and cancelled occurrences', () => {
    const out = expandCalendar(
      ics(
        [
          'BEGIN:VEVENT',
          'UID:w',
          'SUMMARY:Gym',
          'DTSTART;TZID=Europe/London:20261130T180000',
          'DTEND;TZID=Europe/London:20261130T190000',
          'RRULE:FREQ=WEEKLY;COUNT=6',
          'EXDATE;TZID=Europe/London:20261214T180000',
          'END:VEVENT',
          'BEGIN:VEVENT',
          'UID:w',
          'RECURRENCE-ID;TZID=Europe/London:20261221T180000',
          'SUMMARY:Gym (late)',
          'DTSTART;TZID=Europe/London:20261221T200000',
          'DTEND;TZID=Europe/London:20261221T210000',
          'END:VEVENT',
        ].join('\r\n'),
      ),
      from,
      to,
    )
    expect(out.map((o) => `${o.start.slice(0, 16)} ${o.title}`)).toEqual([
      '2026-12-07T18:00 Gym',
      '2026-12-21T20:00 Gym (late)',
      '2026-12-28T18:00 Gym',
      '2027-01-04T18:00 Gym',
    ])
  })
})

describe('parseLink', () => {
  it('turns webcal iCloud links into https', () => {
    expect(parseLink('webcal://p42-caldav.icloud.com/published/2/abc')).toBe(
      'https://p42-caldav.icloud.com/published/2/abc',
    )
  })

  it('refuses anything that is not iCloud', () => {
    expect(parseLink('https://example.com/cal.ics')).toBeNull()
    expect(parseLink('https://icloud.com.evil.example/x')).toBeNull()
    expect(parseLink('not a link')).toBeNull()
  })
})
