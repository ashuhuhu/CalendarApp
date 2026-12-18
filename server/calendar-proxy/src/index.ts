import { expandCalendar } from './expand'

/**
 * Fetches a published iCloud calendar for the app, which can't fetch it itself because iCloud
 * doesn't allow web pages to read it (no CORS headers). Returns the occurrences in a window as JSON.
 *
 * GET /?url=<webcal or https link>&from=<ISO date>&to=<ISO date>
 * Only iCloud links are fetched, and only the app's own site may call it.
 */
const ALLOWED_ORIGINS = ['https://ashuhuhu.github.io', 'http://localhost:5173', 'http://localhost:4173']
const MAX_WINDOW_DAYS = 1100

export default {
  async fetch(request: Request): Promise<Response> {
    const origin = request.headers.get('origin') ?? ''
    const cors: Record<string, string> = ALLOWED_ORIGINS.includes(origin)
      ? { 'access-control-allow-origin': origin, vary: 'origin' }
      : {}
    const reply = (status: number, body: unknown) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json' } })

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (request.method !== 'GET') return reply(405, { error: 'Use GET' })

    const params = new URL(request.url).searchParams
    const link = parseLink(params.get('url'))
    const from = new Date(params.get('from') ?? '')
    const to = new Date(params.get('to') ?? '')
    if (!link) return reply(400, { error: 'url must be an iCloud calendar link' })
    if (isNaN(+from) || isNaN(+to) || to <= from || +to - +from > MAX_WINDOW_DAYS * 864e5)
      return reply(400, { error: 'from and to must be dates less than 1100 days apart' })

    const res = await fetch(link, { headers: { accept: 'text/calendar' } })
    if (!res.ok) return reply(502, { error: `iCloud answered ${res.status}` })
    try {
      return reply(200, { events: expandCalendar(await res.text(), from, to) })
    } catch {
      return reply(502, { error: "Couldn't read that calendar" })
    }
  },
}

/** Accepts webcal:// or https:// links on icloud.com and returns the https URL to fetch. */
export function parseLink(raw: string | null): string | null {
  if (!raw) return null
  try {
    const url = new URL(raw.trim().replace(/^webcals?:\/\//i, 'https://'))
    const host = url.hostname.toLowerCase()
    return url.protocol === 'https:' && (host === 'icloud.com' || host.endsWith('.icloud.com')) ? url.href : null
  } catch {
    return null
  }
}
