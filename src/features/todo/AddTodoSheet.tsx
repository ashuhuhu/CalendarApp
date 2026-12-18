import { useState } from 'react'
import { addTodo } from '../../data/todos'
import { Sheet } from '../../ui/Sheet'

const EMOJI = ['', '📌', '💜', '🌿', '📚', '🏃‍♀️', '🧺', '🛒', '💡', '✨']
/** Adds tasks, staying open so several can be added in a row. */
export function AddTodoSheet({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState('')
  const [emoji, setEmoji] = useState('')
  const [due, setDue] = useState('')

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    await addTodo({ text: value, emoji, due: due || null })
    setText('')
    setEmoji('')
    setDue('')
  }

  return (
    <Sheet onClose={onClose} label="Add">
      <form className="addform" onSubmit={save}>
        <input
          id="todo-text"
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs doing?"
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
        <label className="field">
          <span>Date</span>
          <input id="todo-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <button className="wide" type="submit" disabled={!text.trim()}>
          Add task
        </button>
        <p className="note">The sheet stays open so you can add several in a row.</p>
      </form>
    </Sheet>
  )
}
