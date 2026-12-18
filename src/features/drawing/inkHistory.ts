import { saveInk } from '../../data/ink'
import type { Stroke } from '../../data/db'

/** Undo across every month and layer: each step restores one month's strokes as they were. */
const steps: { key: string; strokes: Stroke[] }[] = []
const listeners = new Set<() => void>()
const MAX_STEPS = 100

const notify = () => listeners.forEach((f) => f())

export const canUndo = () => steps.length > 0

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Saves a month's new strokes and remembers the old ones for undo. */
export async function commit(key: string, before: Stroke[], after: Stroke[]) {
  steps.push({ key, strokes: before })
  if (steps.length > MAX_STEPS) steps.shift()
  notify()
  await saveInk(key, after)
}

export async function undo() {
  const step = steps.pop()
  notify()
  if (step) await saveInk(step.key, step.strokes)
}
