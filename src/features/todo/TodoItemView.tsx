import { differenceInCalendarDays, format } from 'date-fns'
import type { DateKey, Todo } from '../../data/db'
import { deleteTodo, setTodoDone } from '../../data/todos'
import { fromDateKey, todayKey } from '../../lib/dates'
import { SwipeRow } from '../../ui/SwipeRow'
import { isOverdue } from './todoLogic'

/** While picking tasks (to move them), the tick becomes a selection circle and tapping the row selects it. */
export interface Selection {
  selected: boolean
  toggle: () => void
}

export function TodoItemView({
  todo,
  showDue = true,
  selection,
}: {
  todo: Todo
  showDue?: boolean
  selection?: Selection
}) {
  const due = showDue && todo.due && (
    <span className={'due' + (isOverdue(todo, todayKey()) ? ' late' : '')}>{dueLabel(todo.due)}</span>
  )
  const text = (
    <span className="todo-text">
      {todo.emoji && <span className="emoji">{todo.emoji}</span>}
      {todo.text}
    </span>
  )

  if (selection)
    return (
      <li className="swipe">
        <button
          className={'swipe-front todo-row selectable' + (todo.done ? ' done' : '')}
          aria-pressed={selection.selected}
          onClick={selection.toggle}
        >
          <span className={'pick' + (selection.selected ? ' on' : '')} aria-hidden="true" />
          {text}
          {due}
        </button>
      </li>
    )

  return (
    <SwipeRow className={'todo-row' + (todo.done ? ' done' : '')} onDelete={() => deleteTodo(todo.id)}>
      <button
        className={'check' + (todo.done ? ' on' : '')}
        aria-pressed={todo.done}
        aria-label={todo.done ? 'Mark not done' : 'Mark done'}
        onClick={() => setTodoDone(todo.id, !todo.done)}
      />
      {text}
      {due}
    </SwipeRow>
  )
}

/** "Today", "Tomorrow", a weekday this week, or a short date. */
export function dueLabel(due: DateKey, now = new Date()): string {
  const days = differenceInCalendarDays(fromDateKey(due), now)
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days === -1) return 'Yesterday'
  return format(fromDateKey(due), days > 0 && days < 7 ? 'EEEE' : 'EEE d MMM')
}
