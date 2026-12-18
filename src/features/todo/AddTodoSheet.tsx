import { useState } from 'react'
import type { Repeat, TodoGroup } from '../../data/db'
import { addTodo, addTodoGroup } from '../../data/todos'
import { Segmented } from '../../ui/Segmented'
import { Sheet } from '../../ui/Sheet'

const EMOJI = ['', '📌', '💜', '🌿', '📚', '🏃‍♀️', '🧺', '🛒', '💡', '✨']
const KINDS = [
  { id: 'task', label: 'Task' },
  { id: 'group', label: 'Group' },
] as const

/** Adds tasks (staying open for several in a row) or a group with an optional repeat. */
export function AddTodoSheet({ groups, onClose }: { groups: TodoGroup[]; onClose: () => void }) {
  const [kind, setKind] = useState<'task' | 'group'>('task')
  const [text, setText] = useState('')
  const [emoji, setEmoji] = useState('')
  const [due, setDue] = useState('')
  const [groupId, setGroupId] = useState('')
  const [repeat, setRepeat] = useState<Repeat>('none')

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    if (kind === 'group') {
      await addTodoGroup({ title: value, emoji, repeat })
      onClose()
      return
    }
    await addTodo({ text: value, emoji, due: due || null, groupId: groupId || null })
    setText('')
    setEmoji('')
    setDue('')
  }

  return (
    <Sheet onClose={onClose} label="Add">
      <form className="addform" onSubmit={save}>
        <Segmented options={KINDS} value={kind} onChange={setKind} label="Add a" />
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
              aria-label={em || 'No emoji'}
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
            <select id="group-repeat" value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)}>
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
