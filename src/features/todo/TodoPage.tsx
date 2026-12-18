import { useEffect, useState } from 'react'
import { allTodoGroups, resetTodoGroup, useTodoData } from '../../data/todos'
import { PlusIcon } from '../../ui/icons'
import { Tabs } from '../../ui/Tabs'
import { AddTodoSheet } from './AddTodoSheet'
import { TodoGroupView } from './TodoGroupView'
import { TodoItemView } from './TodoItemView'
import { TODO_TABS, needsReset, selectTab, type TodoTab } from './todoLogic'

const EMPTY_MESSAGES: Record<TodoTab, string> = {
  upcoming: 'Nothing coming up. Tap + to add a task or a group.',
  nodate: 'Tasks without a date live here.',
  completed: 'Finished things show up here.',
}

export function TodoPage() {
  const [tab, setTab] = useState<TodoTab>('upcoming')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)
  const data = useTodoData()

  useEffect(() => {
    resetRolledOverGroups()
  }, [])

  const shown = data && selectTab(tab, data.groups, data.todos)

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
        {shown?.groups.map((g) => (
          <TodoGroupView key={g.group.id} view={g} editing={editing} />
        ))}
        {shown && shown.loose.length > 0 && (
          <ul className="todo-list">
            {shown.loose.map((t) => (
              <TodoItemView key={t.id} todo={t} editing={editing} />
            ))}
          </ul>
        )}
        {shown && !shown.groups.length && !shown.loose.length && <p className="empty-note">{EMPTY_MESSAGES[tab]}</p>}
      </main>

      {data && (
        <button className="fab" aria-label="Add" onClick={() => setAdding(true)}>
          <PlusIcon />
        </button>
      )}
      {adding && data && <AddTodoSheet groups={data.groups} onClose={() => setAdding(false)} />}
    </>
  )
}

async function resetRolledOverGroups() {
  const now = new Date()
  for (const g of await allTodoGroups()) if (needsReset(g, now)) await resetTodoGroup(g)
}
