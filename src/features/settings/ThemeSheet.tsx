import { THEMES, useTheme } from '../../app/themes'
import { Sheet } from '../../ui/Sheet'

/** Lets you switch between the app's looks. */
export function ThemeSheet({ onClose }: { onClose: () => void }) {
  const { theme, setTheme } = useTheme()
  return (
    <Sheet onClose={onClose} label="Theme">
      <h3 className="sheet-title">Theme</h3>
      <div className="themes" role="radiogroup" aria-label="Theme">
        {THEMES.map((t) => (
          <button
            key={t.id}
            role="radio"
            aria-checked={theme === t.id}
            className={'themecard' + (theme === t.id ? ' on' : '')}
            onClick={() => setTheme(t.id)}
          >
            <span className="preview" style={{ background: t.preview.frame }}>
              {Array.from({ length: 8 }, (_, i) => (
                <i key={i} style={{ background: t.preview.tile }} />
              ))}
            </span>
            {t.label}
          </button>
        ))}
      </div>
    </Sheet>
  )
}
