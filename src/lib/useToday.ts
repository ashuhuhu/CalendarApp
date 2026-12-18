import { useEffect, useState } from 'react'
import type { DateKey } from '../data/db'
import { todayKey } from './dates'

/** Today's date key, kept current across midnight and when the app comes back from the background. */
export function useToday(): DateKey {
  const [today, setToday] = useState(todayKey)
  useEffect(() => {
    const check = () => setToday(todayKey())
    const now = new Date()
    const msToMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()
    const timer = setTimeout(check, msToMidnight + 1000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [today])
  return today
}
