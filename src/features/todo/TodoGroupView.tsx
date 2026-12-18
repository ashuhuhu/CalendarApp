import { useState } from 'react'
import { deleteTodoGroup, setTodosDone } from '../../data/todos'
import { TodoItemView } from './TodoItemView'
import type { GroupView } from './todoLogic'

const REPEAT_LABEL = { none: '', weekly: 'Weekly', monthly: 'Monthly' } as const

export function TodoGroupView({ view, editing }: { view: GroupView; editing: boolean }) {
  const { group, items, doneCount, complete } = view
  const [open, setOpen] = useState(true)

  return (
    <section className="group">
      <div className="todo-row group-head">
        <button
          className={'check' + (complete ? ' on' : '')}
          aria-pressed={complete}
          aria-label={complete ? 'Untick all' : 'Tick all'}
          onClick={() => setTodosDone(items, !complete)}
        />
        <span className="todo-text">
          {group.emoji && <span className="emoji">{group.emoji}</span>}
          {group.title}
        </span>
        {group.repeat !== 'none' && (
          <span className="repeat" aria-label={`Repeats ${REPEAT_LABEL[group.repeat].toLowerCase()}`}>
            ↻
          </span>
        )}
        {editing && (
          <button className="x" aria-label="Delete group" onClick={() => deleteTodoGroup(group.id)}>
            ×
          </button>
        )}
      </div>
      <button className="group-meta" onClick={() => setOpen(!open)} aria-expanded={open}>
        {doneCount}/{items.length} {open ? '▾' : '▸'}
        {group.repeat !== 'none' && <span className="tag">{REPEAT_LABEL[group.repeat]}</span>}
      </button>
      {open && (
        <ul className="todo-list sub">
          {items.map((t) => (
            <TodoItemView key={t.id} todo={t} editing={editing} />
          ))}
        </ul>
      )}
    </section>
  )
}
