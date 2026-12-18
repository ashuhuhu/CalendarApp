import { useState } from 'react'
import { deleteTodoGroup } from '../../data/todos'
import { SwipeRow } from '../../ui/SwipeRow'
import type { GroupSection } from './todoLogic'
import { groupLabel } from './GroupPicker'

/** A group's heading (swipe to delete the group; its tasks stay) with its tasks underneath. Tap to fold. */
export function TodoGroupSection({
  section,
  onAdd,
  children,
}: {
  section: GroupSection
  onAdd: () => void
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(true)
  const { group, done, total } = section
  return (
    <section className={'group' + (open ? '' : ' folded')}>
      <ul className="todo-list">
        <SwipeRow className="group-head" onDelete={() => deleteTodoGroup(group.id)}>
          <button className="group-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="caret" aria-hidden="true">
              ›
            </span>
            <span className="group-title">{groupLabel(group)}</span>
            <span className="group-count">
              {done}/{total}
            </span>
          </button>
          <button className="group-add" aria-label={`Add a task to ${group.title}`} onClick={onAdd}>
            +
          </button>
        </SwipeRow>
      </ul>
      {open && <ul className="todo-list sub">{children}</ul>}
    </section>
  )
}
