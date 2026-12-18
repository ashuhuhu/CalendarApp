import { describe, expect, it } from 'vitest'
import type { Todo, TodoGroup } from '../../data/db'
import { isOverdue, needsReset, selectTab } from './todoLogic'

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

const group = (over: Partial<TodoGroup>): TodoGroup => ({
  id: 'g',
  title: 'Monthly reset',
  emoji: '',
  repeat: 'none',
  lastReset: '2026-12-01',
  order: 0,
  createdAt: 0,
  ...over,
})

describe('selectTab', () => {
  const g = group({ id: 'g' })
  const todos = [
    todo({ id: 'a', groupId: 'g' }),
    todo({ id: 'b', groupId: 'g', done: true }),
    todo({ id: 'dated', due: '2026-12-20' }),
    todo({ id: 'earlier', due: '2026-12-19' }),
    todo({ id: 'undated' }),
    todo({ id: 'finished', done: true, doneAt: 5 }),
  ]

  it('shows unfinished groups and dated tasks in date order under Upcoming', () => {
    const r = selectTab('upcoming', [g], todos)
    expect(r.groups.map((v) => [v.group.id, v.doneCount, v.items.length])).toEqual([['g', 1, 2]])
    expect(r.loose.map((t) => t.id)).toEqual(['earlier', 'dated'])
  })

  it('shows only undated loose tasks under No date', () => {
    const r = selectTab('nodate', [g], todos)
    expect(r.groups).toEqual([])
    expect(r.loose.map((t) => t.id)).toEqual(['undated'])
  })

  it('moves a group to Completed once every item is done', () => {
    const all = todos.map((t) => (t.groupId ? { ...t, done: true } : t))
    expect(selectTab('completed', [g], all).groups.map((v) => v.group.id)).toEqual(['g'])
    expect(selectTab('upcoming', [g], all).groups).toEqual([])
  })

  it('keeps an empty group in Upcoming', () => {
    expect(selectTab('upcoming', [g], []).groups).toHaveLength(1)
  })
})

describe('needsReset', () => {
  it('resets monthly groups in a new month only', () => {
    const g = group({ repeat: 'monthly', lastReset: '2026-11-30' })
    expect(needsReset(g, new Date(2026, 10, 30))).toBe(false)
    expect(needsReset(g, new Date(2026, 11, 1))).toBe(true)
  })

  it('resets weekly groups on a new Monday-start week', () => {
    const g = group({ repeat: 'weekly', lastReset: '2026-12-14' })
    expect(needsReset(g, new Date(2026, 11, 20))).toBe(false)
    expect(needsReset(g, new Date(2026, 11, 21))).toBe(true)
  })

  it('never resets non-repeating groups', () => {
    expect(needsReset(group({ lastReset: '2020-01-01' }), new Date())).toBe(false)
  })
})

it('flags undone tasks past their date as overdue', () => {
  expect(isOverdue(todo({ due: '2026-12-17' }), '2026-12-18')).toBe(true)
  expect(isOverdue(todo({ due: '2026-12-18' }), '2026-12-18')).toBe(false)
  expect(isOverdue(todo({ due: '2026-12-17', done: true }), '2026-12-18')).toBe(false)
})
