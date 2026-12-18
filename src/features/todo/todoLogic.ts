import type { DateKey, Todo, TodoGroup } from '../../data/db'
import { fromDateKey, toMonthKey, weekStartKey } from '../../lib/dates'

export type TodoTab = 'upcoming' | 'nodate' | 'completed'

export const TODO_TABS: { id: TodoTab; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'nodate', label: 'No date' },
  { id: 'completed', label: 'Completed' },
]

export interface GroupView {
  group: TodoGroup
  items: Todo[]
  doneCount: number
  complete: boolean
}

/** Groups and loose tasks to show on one tab. */
export function selectTab(tab: TodoTab, groups: TodoGroup[], todos: Todo[]) {
  const views: GroupView[] = groups.map((group) => {
    const items = todos.filter((t) => t.groupId === group.id).sort((a, b) => a.order - b.order)
    const doneCount = items.filter((t) => t.done).length
    return { group, items, doneCount, complete: items.length > 0 && doneCount === items.length }
  })
  const loose = todos.filter((t) => !t.groupId)

  switch (tab) {
    case 'upcoming':
      return {
        groups: views.filter((v) => !v.complete),
        loose: loose.filter((t) => !t.done && t.due).sort((a, b) => a.due!.localeCompare(b.due!) || a.order - b.order),
      }
    case 'nodate':
      return { groups: [], loose: loose.filter((t) => !t.done && !t.due).sort((a, b) => a.order - b.order) }
    case 'completed':
      return {
        groups: views.filter((v) => v.complete),
        loose: loose.filter((t) => t.done).sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0)),
      }
  }
}

/** True when a repeating group's week or month has rolled over since its last reset. */
export function needsReset(group: TodoGroup, now: Date): boolean {
  const last = fromDateKey(group.lastReset)
  switch (group.repeat) {
    case 'none':
      return false
    case 'weekly':
      return weekStartKey(last) !== weekStartKey(now)
    case 'monthly':
      return toMonthKey(last) !== toMonthKey(now)
  }
}

export const isOverdue = (todo: Todo, today: DateKey) => !todo.done && !!todo.due && todo.due < today
