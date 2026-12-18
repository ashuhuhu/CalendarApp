import { useLiveQuery } from 'dexie-react-hooks'
import { newId } from '../lib/id'
import { db, type DateKey } from './db'

export const useTodos = () => useLiveQuery(() => db.todos.toArray(), [])

export const addTodo = (fields: { text: string; emoji: string; due: DateKey | null }) =>
  db.todos.add({
    ...fields,
    id: newId(),
    groupId: null,
    done: false,
    order: Date.now(),
    createdAt: Date.now(),
    doneAt: null,
  })

export const setTodoDone = (id: string, done: boolean) =>
  db.todos.update(id, { done, doneAt: done ? Date.now() : null })

export const deleteTodo = (id: string) => db.todos.delete(id)

/** Tasks dated between `first` and `last` inclusive, oldest first. */
export const todosDueBetween = (first: DateKey, last: DateKey) =>
  db.todos.where('due').between(first, last, true, true).sortBy('order')

export const useTodosDueOn = (date: DateKey) => useLiveQuery(() => todosDueBetween(date, date), [date])
