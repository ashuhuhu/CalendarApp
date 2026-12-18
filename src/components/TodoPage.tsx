import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { format, startOfWeek, differenceInCalendarDays } from 'date-fns'
import { db, uid, type Todo, type TodoGroup } from '../db'
import { parseYmd, today, ym, ymd } from '../dates'
import Sheet from './Sheet'

type Tab = 'upcoming' | 'nodate' | 'completed'

/** Reset repeating groups whose week or month has rolled over. */
async function resetRepeats() {
  const groups = await db.todoGroups.toArray()
  const now = new Date()
  for (const g of groups) {
    if (g.repeat === 'none') continue
    const last = parseYmd(g.lastReset)
    const rolled =
      g.repeat === 'monthly'
        ? ym(last) !== ym(now)
        : ymd(startOfWeek(last, { weekStartsOn: 1 })) !== ymd(startOfWeek(now, { weekStartsOn: 1 }))
    if (rolled) {
      await db.transaction('rw', db.todos, db.todoGroups, async () => {
        await db.todos.where('groupId').equals(g.id).modify({ done: false, doneAt: null })
        await db.todoGroups.update(g.id, { lastReset: today() })
      })
    }
  }
}

export default function TodoPage() {
  const [tab, setTab] = useState<Tab>('upcoming')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)
  const groups = useLiveQuery(() => db.todoGroups.orderBy('order').toArray(), [])
  const todos = useLiveQuery(() => db.todos.toArray(), [])

  useEffect(() => {
    resetRepeats()
  }, [])

  if (!groups || !todos) return <main className="todo" />

  const inGroup = (g: TodoGroup) => todos.filter((t) => t.groupId === g.id).sort((a, b) => a.order - b.order)
  const loose = todos.filter((t) => !t.groupId)
  const groupDone = (g: TodoGroup) => {
    const items = inGroup(g)
    return items.length > 0 && items.every((t) => t.done)
  }

  const shownGroups = groups.filter((g) => (tab === 'completed' ? groupDone(g) : tab === 'upcoming' ? !groupDone(g) : false))
  const shownLoose = loose
    .filter((t) =>
      tab === 'completed' ? t.done : tab === 'upcoming' ? !t.done && t.due : !t.done && !t.due,
    )
    .sort((a, b) =>
      tab === 'completed' ? (b.doneAt ?? 0) - (a.doneAt ?? 0) : (a.due ?? '').localeCompare(b.due ?? '') || a.order - b.order,
    )

  return (
    <>
      <header className="topbar todo-top">
        <h1 className="page-title">To-do</h1>
        <button className="chip" onClick={() => setEditing(!editing)}>
          {editing ? 'Done' : 'Edit'}
        </button>
      </header>
      <div className="tabs wide-tabs" role="tablist">
        {(
          [
            ['upcoming', 'Upcoming'],
            ['nodate', 'No date'],
            ['completed', 'Completed'],
          ] as const
        ).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={'tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      <main className="todo">
        {shownGroups.map((g) => (
          <Group key={g.id} group={g} items={inGroup(g)} editing={editing} />
        ))}
        {shownLoose.length > 0 && (
          <ul className="todo-list">
            {shownLoose.map((t) => (
              <Item key={t.id} todo={t} editing={editing} />
            ))}
          </ul>
        )}
        {shownGroups.length === 0 && shownLoose.length === 0 && (
          <p className="empty-note">
            {tab === 'completed'
              ? 'Finished things show up here.'
              : tab === 'nodate'
                ? 'Tasks without a date live here.'
                : 'Nothing coming up. Tap + to add a task or a group.'}
          </p>
        )}
      </main>

      <button className="fab plus" aria-label="Add" onClick={() => setAdding(true)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
      {adding && <AddSheet groups={groups} onClose={() => setAdding(false)} />}
    </>
  )
}

function Group({ group, items, editing }: { group: TodoGroup; items: Todo[]; editing: boolean }) {
  const [open, setOpen] = useState(true)
  const done = items.filter((t) => t.done).length
  const all = items.length > 0 && done === items.length
  const toggleAll = () =>
    db.todos.bulkUpdate(items.map((t) => ({ key: t.id, changes: { done: !all, doneAt: all ? null : Date.now() } })))
  const remove = () =>
    db.transaction('rw', db.todos, db.todoGroups, async () => {
      await db.todos.where('groupId').equals(group.id).delete()
      await db.todoGroups.delete(group.id)
    })

  return (
    <section className="group">
      <div className="group-head">
        <button className={'check' + (all ? ' on' : '')} aria-pressed={all} aria-label="Tick all" onClick={toggleAll} />
        <span className="todo-text">
          {group.emoji && <span className="emoji">{group.emoji}</span>}
          {group.title}
        </span>
        {group.repeat !== 'none' && (
          <span className="repeat" title={`Repeats ${group.repeat}`} aria-label={`Repeats ${group.repeat}`}>
            ↻
          </span>
        )}
        {editing && (
          <button className="x" aria-label="Delete group" onClick={remove}>
            ×
          </button>
        )}
      </div>
      <button className="group-meta" onClick={() => setOpen(!open)} aria-expanded={open}>
        {done}/{items.length} {open ? '▾' : '▸'}
        {group.repeat !== 'none' && <span className="tag">{group.repeat === 'monthly' ? 'Monthly' : 'Weekly'}</span>}
      </button>
      {open && (
        <ul className="todo-list sub">
          {items.map((t) => (
            <Item key={t.id} todo={t} editing={editing} />
          ))}
        </ul>
      )}
    </section>
  )
}

function dueLabel(due: string) {
  const n = differenceInCalendarDays(parseYmd(due), new Date())
  if (n === 0) return 'Today'
  if (n === 1) return 'Tomorrow'
  if (n === -1) return 'Yesterday'
  return format(parseYmd(due), n > 0 && n < 7 ? 'EEEE' : 'EEE d MMM')
}

function Item({ todo, editing }: { todo: Todo; editing: boolean }) {
  const overdue = !todo.done && todo.due && todo.due < today()
  return (
    <li className={'todo-item' + (todo.done ? ' done' : '')}>
      <button
        className={'check' + (todo.done ? ' on' : '')}
        aria-pressed={todo.done}
        aria-label={todo.done ? 'Mark not done' : 'Mark done'}
        onClick={() => db.todos.update(todo.id, { done: !todo.done, doneAt: todo.done ? null : Date.now() })}
      />
      <span className="todo-text">
        {todo.emoji && <span className="emoji">{todo.emoji}</span>}
        {todo.text}
      </span>
      {todo.due && <span className={'due' + (overdue ? ' late' : '')}>{dueLabel(todo.due)}</span>}
      {editing && (
        <button className="x" aria-label="Delete" onClick={() => db.todos.delete(todo.id)}>
          ×
        </button>
      )}
    </li>
  )
}

const EMOJI = ['', '📌', '💜', '🌿', '📚', '🏃‍♀️', '🧺', '🛒', '💡', '✨']

function AddSheet({ groups, onClose }: { groups: TodoGroup[]; onClose: () => void }) {
  const [kind, setKind] = useState<'task' | 'group'>('task')
  const [text, setText] = useState('')
  const [emoji, setEmoji] = useState('')
  const [due, setDue] = useState('')
  const [groupId, setGroupId] = useState('')
  const [repeat, setRepeat] = useState<TodoGroup['repeat']>('none')

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    if (kind === 'group') {
      await db.todoGroups.add({ id: uid(), title: t, emoji, repeat, lastReset: today(), order: Date.now(), createdAt: Date.now() })
    } else {
      await db.todos.add({
        id: uid(),
        groupId: groupId || null,
        text: t,
        emoji,
        done: false,
        due: due || null,
        order: Date.now(),
        createdAt: Date.now(),
        doneAt: null,
      })
    }
    setText('')
    setEmoji('')
    setDue('')
    if (kind === 'group') onClose()
  }

  return (
    <Sheet onClose={onClose} label="Add">
      <form className="addform" onSubmit={save}>
        <div className="seg">
          <button type="button" className={kind === 'task' ? 'on' : ''} onClick={() => setKind('task')}>
            Task
          </button>
          <button type="button" className={kind === 'group' ? 'on' : ''} onClick={() => setKind('group')}>
            Group
          </button>
        </div>
        <input
          id="todo-text"
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={kind === 'task' ? 'What needs doing?' : 'Group name, e.g. Monthly reset'}
          enterKeyHint="done"
        />
        <div className="emojis" role="radiogroup" aria-label="Emoji">
          {EMOJI.map((em) => (
            <button
              type="button"
              key={em || 'none'}
              role="radio"
              aria-checked={emoji === em}
              className={'emojibtn' + (emoji === em ? ' on' : '')}
              onClick={() => setEmoji(em)}
            >
              {em || '–'}
            </button>
          ))}
        </div>
        {kind === 'task' ? (
          <>
            <label className="field">
              <span>Date</span>
              <input id="todo-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
            </label>
            {groups.length > 0 && (
              <label className="field">
                <span>Group</span>
                <select id="todo-group" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                  <option value="">None</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {(g.emoji ? g.emoji + ' ' : '') + g.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </>
        ) : (
          <label className="field">
            <span>Repeats</span>
            <select id="group-repeat" value={repeat} onChange={(e) => setRepeat(e.target.value as TodoGroup['repeat'])}>
              <option value="none">Never</option>
              <option value="weekly">Every week</option>
              <option value="monthly">Every month</option>
            </select>
          </label>
        )}
        <button className="wide" type="submit" disabled={!text.trim()}>
          {kind === 'task' ? 'Add task' : 'Add group'}
        </button>
        {kind === 'task' && <p className="note">The sheet stays open so you can add several in a row.</p>}
      </form>
    </Sheet>
  )
}
