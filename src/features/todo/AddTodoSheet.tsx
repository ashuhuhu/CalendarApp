import { useState } from 'react'
import type { TodoGroup } from '../../data/db'
import { addTodo } from '../../data/todos'
import { EmojiPicker } from '../../ui/EmojiPicker'
import { Sheet } from '../../ui/Sheet'
import { GroupPicker } from './GroupPicker'

/** Adds tasks, staying open so several can be added in a row. */
export function AddTodoSheet({
  groups,
  initialGroup = null,
  onClose,
}: {
  groups: TodoGroup[]
  initialGroup?: string | null
  onClose: () => void
}) {
  const [text, setText] = useState('')
  const [emoji, setEmoji] = useState('')
  const [due, setDue] = useState('')
  const [groupId, setGroupId] = useState<string | null>(initialGroup)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    await addTodo({ text: value, emoji, due: due || null, groupId })
    setText('')
    setEmoji('')
    setDue('')
  }

  return (
    <Sheet onClose={onClose} label="Add a task">
      <form className="addform" onSubmit={save}>
        <input
          id="todo-text"
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs doing?"
          enterKeyHint="done"
        />
        <EmojiPicker value={emoji} onChange={setEmoji} />
        <label className="field">
          <span>Date</span>
          <input id="todo-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        {groups.length > 0 && <GroupPicker groups={groups} value={groupId} onChange={setGroupId} />}
        <button className="wide" type="submit" disabled={!text.trim()}>
          Add task
        </button>
        <p className="note">The sheet stays open so you can add several in a row.</p>
      </form>
    </Sheet>
  )
}
