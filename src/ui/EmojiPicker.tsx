const EMOJI = ['', '📌', '💜', '🌿', '📚', '🏃‍♀️', '🧺', '🛒', '💡', '✨', '🏠', '🎓']

/** A row of emoji to tag something with; the first option is none. */
export function EmojiPicker({ value, onChange }: { value: string; onChange: (emoji: string) => void }) {
  return (
    <div className="emojis" role="radiogroup" aria-label="Emoji">
      {EMOJI.map((em) => (
        <button
          type="button"
          key={em || 'none'}
          role="radio"
          aria-checked={value === em}
          aria-label={em || 'No emoji'}
          className={'emojibtn' + (value === em ? ' on' : '')}
          onClick={() => onChange(em)}
        >
          {em || '–'}
        </button>
      ))}
    </div>
  )
}
