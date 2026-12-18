import { addMonths, startOfMonth } from 'date-fns'
import { create } from 'zustand'
import { replaceLinkedEvents } from '../../data/linkedEvents'
import { toDayRows, type Occurrence } from './occurrences'

/** Where the calendar proxy lives; set at build time. Without it, the app hides calendar linking. */
export const PROXY_URL = import.meta.env.VITE_CALENDAR_PROXY_URL

const LINK_KEY = 'linkedCalendarLink'
const SYNCED_KEY = 'linkedCalendarSyncedAt'
/** Re-sync when the app comes back to the screen, at most this often. */
const RESYNC_AFTER_MS = 15 * 60 * 1000

type Status =
  { kind: 'idle' } | { kind: 'syncing' } | { kind: 'ok'; count: number } | { kind: 'error'; message: string }

interface LinkedCalendarState {
  link: string
  syncedAt: number | null
  status: Status
}

export const useLinkedCalendar = create<LinkedCalendarState>(() => ({
  link: localStorage.getItem(LINK_KEY) ?? '',
  syncedAt: Number(localStorage.getItem(SYNCED_KEY)) || null,
  status: { kind: 'idle' },
}))

/** Saves (or, with an empty string, removes) the calendar's share link, then syncs. */
export async function setCalendarLink(link: string) {
  link = link.trim()
  if (link) localStorage.setItem(LINK_KEY, link)
  else localStorage.removeItem(LINK_KEY)
  useLinkedCalendar.setState({ link })
  if (!link) {
    localStorage.removeItem(SYNCED_KEY)
    useLinkedCalendar.setState({ syncedAt: null, status: { kind: 'idle' } })
    await replaceLinkedEvents([])
    return
  }
  await syncLinkedCalendar()
}

/** Fetches the linked calendar through the proxy and replaces the stored copy. Keeps the old copy on failure. */
export async function syncLinkedCalendar() {
  const { link } = useLinkedCalendar.getState()
  if (!PROXY_URL || !link) return
  useLinkedCalendar.setState({ status: { kind: 'syncing' } })
  try {
    // The same span of months the calendar page shows.
    const from = addMonths(startOfMonth(new Date()), -12)
    const to = addMonths(startOfMonth(new Date()), 19)
    const url = `${PROXY_URL}?${new URLSearchParams({ url: link, from: from.toISOString(), to: to.toISOString() })}`
    const res = await fetch(url)
    const body = (await res.json()) as { events?: Occurrence[]; error?: string }
    if (!res.ok || !body.events) throw new Error(body.error ?? `Sync failed (${res.status})`)
    await replaceLinkedEvents(body.events.flatMap(toDayRows))
    const syncedAt = Date.now()
    localStorage.setItem(SYNCED_KEY, String(syncedAt))
    useLinkedCalendar.setState({ syncedAt, status: { kind: 'ok', count: body.events.length } })
  } catch (e) {
    const message =
      e instanceof TypeError ? "Couldn't reach the calendar. Check your connection." : String((e as Error).message)
    useLinkedCalendar.setState({ status: { kind: 'error', message } })
  }
}

/** Syncs now if it's been a while, and again whenever the app returns to the screen after a while. */
export function startLinkedCalendarSync() {
  const maybeSync = () => {
    const { syncedAt } = useLinkedCalendar.getState()
    if (document.visibilityState === 'visible' && Date.now() - (syncedAt ?? 0) > RESYNC_AFTER_MS) syncLinkedCalendar()
  }
  maybeSync()
  document.addEventListener('visibilitychange', maybeSync)
}
