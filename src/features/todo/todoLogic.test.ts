import { describe, expect, it } from 'vitest'
import type { Todo } from '../../data/db'
import { isOverdue, selectTab } from './todoLogic'

const todo = (over: Partial<Todo>): Todo => ({
  id: Math.random().toString(36),
  groupId: null,
  text: 'x',
  emoji: '',
  done: false,
  due: null,
  order: 0,
  createdAt: 0,
  doneAt: null,
  ...over,
})

describe('selectTab', () => {
  const todos = [
    todo({ id: 'dated', due: '2026-12-20' }),
    todo({ id: 'earlier', due: '2026-12-19' }),
    todo({ id: 'undated' }),
    todo({ id: 'finished', done: true, doneAt: 5 }),
    todo({ id: 'finished-later', done: true, doneAt: 9 }),
  ]
  const ids = (tab: Parameters<typeof selectTab>[0]) => selectTab(tab, todos).map((t) => t.id)

  it('shows unfinished dated tasks in date order under Upcoming', () => {
    expect(ids('upcoming')).toEqual(['earlier', 'dated'])
  })

  it('shows unfinished undated tasks under No date', () => {
    expect(ids('nodate')).toEqual(['undated'])
  })

  it('shows finished tasks under Completed, most recent first', () => {
    expect(ids('completed')).toEqual(['finished-later', 'finished'])
  })
})

it('flags undone tasks past their date as overdue', () => {
  expect(isOverdue(todo({ due: '2026-12-17' }), '2026-12-18')).toBe(true)
  expect(isOverdue(todo({ due: '2026-12-18' }), '2026-12-18')).toBe(false)
  expect(isOverdue(todo({ due: '2026-12-17', done: true }), '2026-12-18')).toBe(false)
})
