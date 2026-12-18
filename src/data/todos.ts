import { useLiveQuery } from 'dexie-react-hooks'
import { newId } from '../lib/id'
import { todayKey } from '../lib/dates'
import { db, type DateKey } from './db'

/** Every task and group, for the To-do page. */
export const useTodoData = () =>
  useLiveQuery(async () => {
    const [todos, groups] = await Promise.all([db.todos.toArray(), db.todoGroups.orderBy('order').toArray()])
    return { todos, groups }
  }, [])

export const addTodo = (fields: { text: string; emoji: string; due: DateKey | null; groupId: string | null }) =>
  db.todos.add({ ...fields, id: newId(), done: false, order: Date.now(), createdAt: Date.now(), doneAt: null })

export const setTodoDone = (id: string, done: boolean) =>
  db.todos.update(id, { done, doneAt: done ? Date.now() : null })

export const deleteTodo = (id: string) => db.todos.delete(id)

export const deleteTodos = (ids: string[]) => db.todos.bulkDelete(ids)

/** Puts tasks into a group, or takes them out of any group with `null`. */
export const moveTodos = (ids: string[], groupId: string | null) =>
  db.todos.bulkUpdate(ids.map((key) => ({ key, changes: { groupId } })))

/** Tasks dated between `first` and `last` inclusive, oldest first. */
export const todosDueBetween = (first: DateKey, last: DateKey) =>
  db.todos.where('due').between(first, last, true, true).sortBy('order')

export const useTodosDueOn = (date: DateKey) => useLiveQuery(() => todosDueBetween(date, date), [date])

export const addTodoGroup = async (fields: { title: string; emoji: string }) => {
  const id = newId()
  await db.todoGroups.add({
    ...fields,
    id,
    repeat: 'none',
    lastReset: todayKey(),
    order: Date.now(),
    createdAt: Date.now(),
  })
  return id
}

/** Removes a group; its tasks stay, ungrouped. */
export const deleteTodoGroup = (id: string) =>
  db.transaction('rw', db.todos, db.todoGroups, async () => {
    await db.todos.where('groupId').equals(id).modify({ groupId: null })
    await db.todoGroups.delete(id)
  })
