import { format } from 'date-fns'
import type { DateKey } from '../../../data/db'
import {
  addFoodLog,
  deleteFoodLog,
  foodLogsBetween,
  setFoodLogNutrients,
  useFoodLogsForDay,
} from '../../../data/foodLogs'
import { QuickAdd } from '../../../ui/QuickAdd'
import { NUTRIENT_KEYS, NUTRIENT_LABELS, nutrition, sumNutrients } from '../../eats/nutrition'
import type { CalendarLayer, DaySummary } from './types'

/** Eats: a quick log of what you ate each day, with totals once nutrition lookup is connected. */
export const eatsLayer: CalendarLayer = {
  id: 'food', // Stored id kept from when the tab was called Food.
  label: 'Eats',
  async loadMonth(first, last) {
    const byDate = new Map<DateKey, Awaited<ReturnType<typeof foodLogsBetween>>>()
    for (const log of await foodLogsBetween(first, last)) byDate.set(log.date, [...(byDate.get(log.date) ?? []), log])
    const days = new Map<DateKey, DaySummary>()
    for (const [date, logs] of byDate) {
      const { total, counted } = sumNutrients(logs)
      days.set(date, {
        lines: logs.map((l) => ({ id: l.id, text: l.text, tone: 'memory' as const })),
        badge: counted ? `${Math.round(total.calories)}` : undefined,
      })
    }
    return days
  },
  DayEditor: EatsEditor,
}

async function logFood(date: DateKey, text: string) {
  const id = await addFoodLog(date, text)
  const nutrients = await nutrition.estimate(text)
  if (nutrients) await setFoodLogNutrients(id, nutrients)
}

function EatsEditor({ date }: { date: DateKey }) {
  const logs = useFoodLogsForDay(date)
  const { total, counted } = sumNutrients(logs ?? [])

  return (
    <div className="block">
      {counted > 0 && (
        <div className="totals" aria-label="Day totals">
          {NUTRIENT_KEYS.map((k) => (
            <div key={k} className={'total' + (k === 'calories' ? ' main' : '')}>
              <strong>{Math.round(total[k])}</strong>
              <span>{k === 'calories' ? 'kcal' : `${NUTRIENT_LABELS[k]} g`}</span>
            </div>
          ))}
        </div>
      )}
      {!!logs?.length && (
        <ul className="entries">
          {logs?.map((log) => (
            <li key={log.id} className="entry food">
              <span className="time">{format(log.createdAt, 'HH:mm')}</span>
              <span className="entry-text">{log.text}</span>
              {log.nutrients && <span className="kcal">{Math.round(log.nutrients.calories)} kcal</span>}
              <button className="x" aria-label="Delete" onClick={() => deleteFoodLog(log.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <QuickAdd
        id="food-text"
        label="Food"
        placeholder="What did you just eat?"
        onAdd={(text) => logFood(date, text)}
      />
    </div>
  )
}
