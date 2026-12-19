import { describe, expect, it } from 'vitest'
import type { Todo, TodoGroup } from '../../data/db'
import { isOverdue, sectionTasks, selectTab } from './todoLogic'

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
    todo({ id: 'undated', order: 2 }),
    todo({ id: 'undated-first', order: 1 }),
    todo({ id: 'finished', done: true, doneAt: 5 }),
    todo({ id: 'finished-later', done: true, doneAt: 9 }),
  ]
  const ids = (tab: Parameters<typeof selectTab>[0]) => selectTab(tab, todos).map((t) => t.id)

  it('shows unfinished tasks under Upcoming: dated by date, then undated in the order added', () => {
    expect(ids('upcoming')).toEqual(['earlier', 'dated', 'undated-first', 'undated'])
  })

  it('shows finished tasks under Completed, most recent first', () => {
    expect(ids('completed')).toEqual(['finished-later', 'finished'])
  })
})

const group = (id: string): TodoGroup => ({
  id,
  title: id,
  emoji: '',
  repeat: 'none',
  lastReset: '2026-12-18',
  order: 0,
  createdAt: 0,
})

describe('sectionTasks', () => {
  const groups = [group('home'), group('uni'), group('empty')]
  const all = [
    todo({ id: 'a', groupId: 'home' }),
    todo({ id: 'b', groupId: 'home', done: true }),
    todo({ id: 'c', groupId: 'uni', due: '2026-12-20' }),
    todo({ id: 'd' }),
    todo({ id: 'orphan', groupId: 'deleted-group' }),
  ]
  const run = (tab: Parameters<typeof selectTab>[0]) => sectionTasks(tab, selectTab(tab, all), groups, all)

  it('splits a tab into loose tasks and group sections with whole-group progress', () => {
    const { loose, sections } = run('upcoming')
    expect(loose.map((t) => t.id)).toEqual(['d', 'orphan'])
    expect(sections.map((s) => [s.group.id, s.items.map((t) => t.id), `${s.done}/${s.total}`])).toEqual([
      ['home', ['a'], '1/2'],
      ['uni', ['c'], '0/1'],
      ['empty', [], '0/0'],
    ])
  })

  it('hides groups with nothing on Completed, including empty ones', () => {
    expect(run('completed').sections.map((s) => s.group.id)).toEqual(['home'])
  })
})

it('flags undone tasks past their date as overdue', () => {
  expect(isOverdue(todo({ due: '2026-12-17' }), '2026-12-18')).toBe(true)
  expect(isOverdue(todo({ due: '2026-12-18' }), '2026-12-18')).toBe(false)
  expect(isOverdue(todo({ due: '2026-12-17', done: true }), '2026-12-18')).toBe(false)
})
