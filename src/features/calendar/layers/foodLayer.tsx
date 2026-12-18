import { useEffect, useRef, useState } from 'react'
import type { DateKey, Meals } from '../../../data/db'
import { MEAL_NAMES, emptyMeals, mealsBetween, saveMeals, useMealsForDay } from '../../../data/meals'
import type { CalendarLayer, DaySummary } from './types'

const WATER_GLASSES = 8

/** Eats: meals and water for each day. */
export const foodLayer: CalendarLayer = {
  id: 'food',
  label: 'Eats',
  async loadMonth(first, last) {
    const days = new Map<DateKey, DaySummary>()
    for (const m of await mealsBetween(first, last)) {
      const lines = MEAL_NAMES.filter((name) => m[name].trim()).map((name) => ({
        id: name,
        text: m[name].split(/[,\n]/)[0].trim(),
        tone: 'memory' as const,
      }))
      const badge = m.water > 0 ? '💧'.repeat(Math.min(m.water, 3)) : undefined
      if (lines.length || badge) days.set(m.date, { lines, badge })
    }
    return days
  },
  DayEditor: MealsEditor,
}

const PLACEHOLDERS: Record<(typeof MEAL_NAMES)[number], string> = {
  breakfast: 'What did you have?',
  lunch: 'What did you have?',
  dinner: 'What did you have?',
  snacks: 'Anything in between',
}

function MealsEditor({ date }: { date: DateKey }) {
  const stored = useMealsForDay(date)
  const [meals, setMeals] = useState<Meals | null>(null)
  const pending = useRef<number>(undefined)

  // Take the stored value once, then keep edits local so typing never jumps.
  useEffect(() => {
    if (stored !== undefined && meals === null) setMeals(stored ?? emptyMeals(date))
  }, [stored, meals, date])
  useEffect(() => () => clearTimeout(pending.current), [])

  const change = (patch: Partial<Meals>) => {
    const next = { ...(meals ?? emptyMeals(date)), ...patch }
    setMeals(next)
    clearTimeout(pending.current)
    pending.current = window.setTimeout(() => saveMeals(next), 300)
  }

  if (!meals) return <div className="block" />
  return (
    <div className="block meals">
      {MEAL_NAMES.map((name) => (
        <label key={name} className="meal">
          <span className="meal-name">{name[0].toUpperCase() + name.slice(1)}</span>
          <textarea
            id={`meal-${name}`}
            rows={2}
            value={meals[name]}
            placeholder={PLACEHOLDERS[name]}
            onChange={(e) => change({ [name]: e.target.value })}
          />
        </label>
      ))}
      <div className="water-row">
        <span className="meal-name">Water</span>
        <div className="glasses">
          {Array.from({ length: WATER_GLASSES }, (_, i) => (
            <button
              key={i}
              className={'glass' + (i < meals.water ? ' full' : '')}
              aria-label={`${i + 1} glasses`}
              onClick={() => change({ water: meals.water === i + 1 ? i : i + 1 })}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
