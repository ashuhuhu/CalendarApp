import { useState } from 'react'

/**
 * A big text box that's focused as soon as it appears. Return adds; Shift+Return starts a new line.
 */
export function QuickAdd({
  id,
  label,
  placeholder,
  onAdd,
}: {
  id: string
  /** Accessible name for the box (it has no visible label). */
  label: string
  placeholder?: string
  onAdd: (text: string) => void
}) {
  const [text, setText] = useState('')

  const add = () => {
    const value = text.trim()
    if (!value) return
    onAdd(value)
    setText('')
  }

  return (
    <form
      className="quickadd"
      onSubmit={(e) => {
        e.preventDefault()
        add()
      }}
    >
      <textarea
        id={id}
        autoFocus
        rows={3}
        value={text}
        placeholder={placeholder}
        aria-label={label}
        enterKeyHint="done"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            add()
          }
        }}
      />
      <button className="addbtn" type="submit" disabled={!text.trim()}>
        Add
      </button>
    </form>
  )
}
