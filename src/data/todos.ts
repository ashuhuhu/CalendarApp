import { useLiveQuery } from 'dexie-react-hooks'
import { newId } from '../lib/id'
import { todayKey } from '../lib/dates'
import { db, type DateKey, type Repeat, type Todo, type TodoGroup } from './db'

export const useTodoData = () =>
  useLiveQuery(async () => {
    const [groups, todos] = await Promise.all([db.todoGroups.orderBy('order').toArray(), db.todos.toArray()])
    return { groups, todos }
  }, [])

export const addTodo = (fields: { text: string; emoji: string; due: DateKey | null; groupId: string | null }) =>
  db.todos.add({ ...fields, id: newId(), done: false, order: Date.now(), createdAt: Date.now(), doneAt: null })

export const addTodoGroup = (fields: { title: string; emoji: string; repeat: Repeat }) =>
  db.todoGroups.add({ ...fields, id: newId(), lastReset: todayKey(), order: Date.now(), createdAt: Date.now() })

export const setTodoDone = (id: string, done: boolean) =>
  db.todos.update(id, { done, doneAt: done ? Date.now() : null })

export const setTodosDone = (items: Todo[], done: boolean) =>
  db.todos.bulkUpdate(items.map((t) => ({ key: t.id, changes: { done, doneAt: done ? Date.now() : null } })))

export const deleteTodo = (id: string) => db.todos.delete(id)

export const deleteTodoGroup = (id: string) =>
  db.transaction('rw', db.todos, db.todoGroups, async () => {
    await db.todos.where('groupId').equals(id).delete()
    await db.todoGroups.delete(id)
  })

/** Un-ticks a repeating group's items and records today as its reset date. */
export const resetTodoGroup = (group: TodoGroup) =>
  db.transaction('rw', db.todos, db.todoGroups, async () => {
    await db.todos.where('groupId').equals(group.id).modify({ done: false, doneAt: null })
    await db.todoGroups.update(group.id, { lastReset: todayKey() })
  })

export const allTodoGroups = () => db.todoGroups.toArray()
