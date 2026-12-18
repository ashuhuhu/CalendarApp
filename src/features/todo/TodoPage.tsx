import { useState } from 'react'
import type { Todo } from '../../data/db'
import { deleteTodos, useTodoData } from '../../data/todos'
import { PlusIcon } from '../../ui/icons'
import { Tabs } from '../../ui/Tabs'
import { AddTodoSheet } from './AddTodoSheet'
import { MoveToGroupSheet } from './MoveToGroupSheet'
import { NewGroupSheet } from './NewGroupSheet'
import { TodoGroupSection } from './TodoGroupSection'
import { TodoItemView } from './TodoItemView'
import { TODO_TABS, sectionTasks, selectTab, type TodoTab } from './todoLogic'

const EMPTY_MESSAGES: Record<TodoTab, string> = {
  upcoming: 'Nothing coming up. Tap + to add a task.',
  nodate: 'Tasks without a date live here.',
  completed: 'Finished things show up here.',
}

type Open = { kind: 'add'; group: string | null } | { kind: 'newGroup' } | { kind: 'move' } | null

export function TodoPage() {
  const [tab, setTab] = useState<TodoTab>('upcoming')
  const [open, setOpen] = useState<Open>(null)
  /** Ids of picked tasks while in Select mode; null when not selecting. */
  const [picked, setPicked] = useState<Set<string> | null>(null)
  const data = useTodoData()

  const shown = data && selectTab(tab, data.todos)
  const { loose, sections } =
    data && shown ? sectionTasks(tab, shown, data.groups, data.todos) : { loose: [], sections: [] }

  const togglePick = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })
  const endSelect = () => {
    setPicked(null)
    setOpen(null)
  }
  const row = (t: Todo) => (
    <TodoItemView
      key={t.id}
      todo={t}
      selection={picked ? { selected: picked.has(t.id), toggle: () => togglePick(t.id) } : undefined}
    />
  )

  return (
    <>
      <header className="topbar">
        <h1 className="page-title">To-do</h1>
        <button className="chip" onClick={() => (picked ? endSelect() : setPicked(new Set()))}>
          {picked ? 'Done' : 'Select'}
        </button>
        {!picked && (
          <button className="chip" onClick={() => setOpen({ kind: 'newGroup' })}>
            + Group
          </button>
        )}
      </header>
      <Tabs tabs={TODO_TABS} value={tab} onChange={setTab} className="page-tabs" />

      <main className="todo">
        {loose.length > 0 && <ul className="todo-list">{loose.map(row)}</ul>}
        {sections.map((s) => (
          <TodoGroupSection key={s.group.id} section={s} onAdd={() => setOpen({ kind: 'add', group: s.group.id })}>
            {s.items.map(row)}
          </TodoGroupSection>
        ))}
        {shown && !loose.length && !sections.length && <p className="empty-note">{EMPTY_MESSAGES[tab]}</p>}
      </main>

      {picked ? (
        <div className="selectbar">
          <span>{picked.size ? `${picked.size} selected` : 'Tap tasks to select them'}</span>
          <button className="chip" disabled={!picked.size} onClick={() => setOpen({ kind: 'move' })}>
            Move to group
          </button>
          <button
            className="chip danger"
            disabled={!picked.size}
            onClick={async () => {
              await deleteTodos([...picked])
              endSelect()
            }}
          >
            Delete
          </button>
        </div>
      ) : (
        data && (
          <button className="fab" aria-label="Add a task" onClick={() => setOpen({ kind: 'add', group: null })}>
            <PlusIcon />
          </button>
        )
      )}

      {open?.kind === 'add' && data && (
        <AddTodoSheet groups={data.groups} initialGroup={open.group} onClose={() => setOpen(null)} />
      )}
      {open?.kind === 'newGroup' && <NewGroupSheet onClose={() => setOpen(null)} />}
      {open?.kind === 'move' && picked && data && (
        <MoveToGroupSheet ids={[...picked]} groups={data.groups} onDone={endSelect} onClose={() => setOpen(null)} />
      )}
    </>
  )
}
