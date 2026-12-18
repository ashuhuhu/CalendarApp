import { useState } from 'react'
import { addTodoGroup } from '../../data/todos'
import { EmojiPicker } from '../../ui/EmojiPicker'
import { Sheet } from '../../ui/Sheet'

/** Names a new group. `onCreated` gets its id, so a caller can move tasks straight into it. */
export function NewGroupSheet({ onClose, onCreated }: { onClose: () => void; onCreated?: (id: string) => void }) {
  const [title, setTitle] = useState('')
  const [emoji, setEmoji] = useState('')

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const id = await addTodoGroup({ title: title.trim(), emoji })
    onCreated?.(id)
    onClose()
  }

  return (
    <Sheet onClose={onClose} label="New group">
      <form className="addform" onSubmit={save}>
        <h3 className="sheet-title">New group</h3>
        <input
          id="group-title"
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Uni, Home, Christmas"
          enterKeyHint="done"
        />
        <EmojiPicker value={emoji} onChange={setEmoji} />
        <button className="wide" type="submit" disabled={!title.trim()}>
          Create group
        </button>
      </form>
    </Sheet>
  )
}
