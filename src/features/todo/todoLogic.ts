import type { DateKey, Todo, TodoGroup } from '../../data/db'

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

export interface GroupSection {
  group: TodoGroup
  /** This tab's tasks in the group, in display order. */
  items: Todo[]
  /** Across the whole group, not just this tab. */
  done: number
  total: number
}

/**
 * Splits one tab's tasks into ungrouped tasks and a section per group (in the groups' order).
 * A group with nothing on this tab is left out, except a group with no tasks at all, which shows on the
 * open-task tabs so a new group is visible straight away.
 */
export function sectionTasks(tab: TodoTab, shown: Todo[], groups: TodoGroup[], all: Todo[]) {
  const known = new Set(groups.map((g) => g.id))
  const loose = shown.filter((t) => !t.groupId || !known.has(t.groupId))
  const sections: GroupSection[] = groups
    .map((group) => {
      const members = all.filter((t) => t.groupId === group.id)
      return {
        group,
        items: shown.filter((t) => t.groupId === group.id),
        done: members.filter((t) => t.done).length,
        total: members.length,
      }
    })
    .filter((s) => s.items.length > 0 || (s.total === 0 && tab !== 'completed'))
  return { loose, sections }
}

export const isOverdue = (todo: Todo, today: DateKey) => !todo.done && !!todo.due && todo.due < today
