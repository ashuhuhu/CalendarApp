import type { DateKey, Todo } from '../../data/db'

export type TodoTab = 'upcoming' | 'nodate' | 'completed'

export const TODO_TABS: { id: TodoTab; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'nodate', label: 'No date' },
  { id: 'completed', label: 'Completed' },
]

/** The tasks to show on one tab, in display order. */
export function selectTab(tab: TodoTab, todos: Todo[]): Todo[] {
  switch (tab) {
    case 'upcoming':
      return todos.filter((t) => !t.done && t.due).sort((a, b) => a.due!.localeCompare(b.due!) || a.order - b.order)
    case 'nodate':
      return todos.filter((t) => !t.done && !t.due).sort((a, b) => a.order - b.order)
    case 'completed':
      return todos.filter((t) => t.done).sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0))
  }
}

export const isOverdue = (todo: Todo, today: DateKey) => !todo.done && !!todo.due && todo.due < today
