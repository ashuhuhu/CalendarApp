import { useState } from 'react'

/**
 * A big text box that's focused as soon as it appears. The keyboard's Return/Done key adds the text.
 * Line breaks are caught in onChange as well as keydown, because iOS keyboards don't always send an Enter keydown.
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

  const add = (raw = text) => {
    const value = raw.trim()
    if (!value) return setText('')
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
        onChange={(e) => {
          const value = e.target.value
          if (value.includes('\n')) add(value.replace(/\n/g, ' '))
          else setText(value)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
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
