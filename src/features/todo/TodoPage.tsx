import { useState } from 'react'
import { useTodos } from '../../data/todos'
import { PlusIcon } from '../../ui/icons'
import { Tabs } from '../../ui/Tabs'
import { AddTodoSheet } from './AddTodoSheet'
import { TodoItemView } from './TodoItemView'
import { TODO_TABS, selectTab, type TodoTab } from './todoLogic'

const EMPTY_MESSAGES: Record<TodoTab, string> = {
  upcoming: 'Nothing coming up. Tap + to add a task.',
  nodate: 'Tasks without a date live here.',
  completed: 'Finished things show up here.',
}

export function TodoPage() {
  const [tab, setTab] = useState<TodoTab>('upcoming')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)
  const todos = useTodos()

  const shown = todos && selectTab(tab, todos)

  return (
    <>
      <header className="topbar">
        <h1 className="page-title">To-do</h1>
        <button className="chip" onClick={() => setEditing(!editing)}>
          {editing ? 'Done' : 'Edit'}
        </button>
      </header>
      <Tabs tabs={TODO_TABS} value={tab} onChange={setTab} className="page-tabs" />

      <main className="todo">
        {shown && shown.length > 0 && (
          <ul className="todo-list">
            {shown.map((t) => (
              <TodoItemView key={t.id} todo={t} editing={editing} />
            ))}
          </ul>
        )}
        {shown && !shown.length && <p className="empty-note">{EMPTY_MESSAGES[tab]}</p>}
      </main>

      {todos && (
        <button className="fab" aria-label="Add" onClick={() => setAdding(true)}>
          <PlusIcon />
        </button>
      )}
      {adding && <AddTodoSheet onClose={() => setAdding(false)} />}
    </>
  )
}
