import { differenceInCalendarDays, format } from 'date-fns'
import type { DateKey, Todo } from '../../data/db'
import { deleteTodo, setTodoDone } from '../../data/todos'
import { fromDateKey, todayKey } from '../../lib/dates'
import { isOverdue } from './todoLogic'

export function TodoItemView({ todo, editing, showDue = true }: { todo: Todo; editing: boolean; showDue?: boolean }) {
  return (
    <li className={'todo-row' + (todo.done ? ' done' : '')}>
      <button
        className={'check' + (todo.done ? ' on' : '')}
        aria-pressed={todo.done}
        aria-label={todo.done ? 'Mark not done' : 'Mark done'}
        onClick={() => setTodoDone(todo.id, !todo.done)}
      />
      <span className="todo-text">
        {todo.emoji && <span className="emoji">{todo.emoji}</span>}
        {todo.text}
      </span>
      {showDue && todo.due && (
        <span className={'due' + (isOverdue(todo, todayKey()) ? ' late' : '')}>{dueLabel(todo.due)}</span>
      )}
      {editing && (
        <button className="x" aria-label="Delete" onClick={() => deleteTodo(todo.id)}>
          ×
        </button>
      )}
    </li>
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
