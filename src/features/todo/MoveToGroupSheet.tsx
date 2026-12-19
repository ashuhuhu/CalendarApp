import { useState } from 'react'
import type { TodoGroup } from '../../data/db'
import { moveTodos } from '../../data/todos'
import { Sheet } from '../../ui/Sheet'
import { groupLabel } from './GroupPicker'
import { NewGroupSheet } from './NewGroupSheet'

/** Moves the selected tasks into a group (a new one too), or out of their group. */
export function MoveToGroupSheet({
  ids,
  groups,
  onDone,
  onClose,
}: {
  ids: string[]
  groups: TodoGroup[]
  onDone: () => void
  onClose: () => void
}) {
  const [creating, setCreating] = useState(false)
  const moveTo = async (groupId: string | null) => {
    await moveTodos(ids, groupId)
    onDone()
  }

  if (creating) return <NewGroupSheet onClose={onClose} onCreated={moveTo} />

  return (
    <Sheet onClose={onClose} label="Move to group">
      <h3 className="sheet-title">
        Move {ids.length} {ids.length === 1 ? 'task' : 'tasks'} to…
      </h3>
      <div className="movelist">
        {groups.map((g) => (
          <button key={g.id} className="moveopt" onClick={() => moveTo(g.id)}>
            {groupLabel(g)}
          </button>
        ))}
        <button className="moveopt" onClick={() => setCreating(true)}>
          + New group
        </button>
        <button className="moveopt soft" onClick={() => moveTo(null)}>
          No group
        </button>
      </div>
    </Sheet>
  )
}
