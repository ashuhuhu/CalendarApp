import { useSyncExternalStore } from 'react'
import { BRUSHES, PRESET_COLORS, getBrush, type BrushId } from './brushes'
import { useDrawing, type Tool } from './drawingStore'
import { canUndo, subscribe, undo } from './inkHistory'

const SIZE_LABELS = ['Fine', 'Medium', 'Thick']

/** The pen tray: tools along the top, then colours, then sizes and actions. */
export function DrawToolbar() {
  const { tool, settings, customColor, setTool, setColor, setSizeIndex, setActive } = useDrawing()
  const undoable = useSyncExternalStore(subscribe, canUndo)
  const brush = getBrush(tool === 'eraser' ? 'pen' : tool)
  const current = tool === 'eraser' ? null : settings[tool]
  const swatches =
    customColor && !PRESET_COLORS.includes(customColor as never) ? [...PRESET_COLORS, customColor] : PRESET_COLORS

  return (
    <div className="drawbar" role="toolbar" aria-label="Drawing tools">
      <div className="tools">
        {BRUSHES.map((b) => (
          <ToolButton
            key={b.id}
            tool={b.id}
            label={b.label}
            color={settings[b.id].color}
            on={tool === b.id}
            onPick={setTool}
          />
        ))}
        <ToolButton tool="eraser" label="Eraser" color="#ffffff" on={tool === 'eraser'} onPick={setTool} />
      </div>

      <div className={'colors' + (current ? '' : ' muted')}>
        {swatches.map((c) => (
          <button
            key={c}
            className={'swatch' + (current?.color === c ? ' on' : '')}
            style={{ background: c }}
            aria-label={`Colour ${c}`}
            onClick={() => setColor(c)}
          />
        ))}
        <label className="swatch picker" aria-label="Pick any colour">
          <input type="color" value={current?.color ?? '#3a3330'} onChange={(e) => setColor(e.target.value, true)} />
        </label>
      </div>

      <div className="row">
        <div className="sizes">
          {brush.sizes.map((s, i) => {
            const dot = 6 + i * 6
            return (
              <button
                key={s}
                className={'sizebtn' + (current?.sizeIndex === i ? ' on' : '')}
                aria-label={SIZE_LABELS[i]}
                disabled={!current}
                onClick={() => setSizeIndex(i)}
              >
                <span
                  style={{
                    width: dot,
                    height: dot,
                    background: current?.color ?? 'var(--soft)',
                    opacity: brush.opacity,
                    borderRadius: tool === 'highlighter' ? 3 : '50%',
                  }}
                />
              </button>
            )
          })}
        </div>
        <button className="toolbtn" disabled={!undoable} onClick={undo}>
          Undo
        </button>
        <button className="toolbtn done" onClick={() => setActive(false)}>
          Done
        </button>
      </div>
    </div>
  )
}

/** A tool drawn standing up, with its tip in the tool's colour; the chosen one is raised. */
function ToolButton({
  tool,
  label,
  color,
  on,
  onPick,
}: {
  tool: Tool
  label: string
  color: string
  on: boolean
  onPick: (t: Tool) => void
}) {
  return (
    <button className={'toolpick' + (on ? ' on' : '')} aria-pressed={on} onClick={() => onPick(tool)}>
      <svg viewBox="0 0 40 64" aria-hidden="true">
        {TOOL_SHAPES[tool](color)}
      </svg>
      <span>{label}</span>
    </button>
  )
}

const body = 'var(--card-strong)'
const edge = 'var(--soft)'

const TOOL_SHAPES: Record<BrushId | 'eraser', (c: string) => React.ReactNode> = {
  pen: (c) => (
    <>
      <rect x="11" y="26" width="18" height="38" rx="3" fill={body} stroke={edge} />
      <path d="M11 26 L20 6 L29 26 Z" fill={body} stroke={edge} />
      <path d="M17 13 L20 6 L23 13 Z" fill={c} />
      <rect x="11" y="34" width="18" height="5" fill={c} />
    </>
  ),
  pencil: (c) => (
    <>
      <path d="M11 24 L11 64 L29 64 L29 24 Z" fill={c} stroke={edge} />
      <path d="M11 24 L20 6 L29 24 Z" fill="#ecdcc3" stroke={edge} />
      <path d="M17 12 L20 6 L23 12 Z" fill={c} />
    </>
  ),
  highlighter: (c) => (
    <>
      <rect x="9" y="26" width="22" height="38" rx="4" fill={body} stroke={edge} />
      <path d="M12 26 L14 12 L28 8 L28 26 Z" fill={c} stroke={edge} />
    </>
  ),
  eraser: () => (
    <>
      <rect x="10" y="14" width="20" height="50" rx="5" fill={body} stroke={edge} />
      <rect x="10" y="14" width="20" height="14" rx="5" fill="#e8b7b4" stroke={edge} />
    </>
  ),
}
