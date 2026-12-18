import { useEffect, useState } from 'react'
import { INKS, SIZES, useUI } from '../store'
import { canUndo, onHistoryChange, undo } from '../ink'

export default function DrawToolbar() {
  const { tool, color, size, setTool, setColor, setSize, setDrawing } = useUI()
  const [undoable, setUndoable] = useState(canUndo())
  useEffect(() => onHistoryChange(() => setUndoable(canUndo())), [])

  return (
    <div className="drawbar" role="toolbar" aria-label="Drawing tools">
      <div className="row">
        {INKS.map((c) => (
          <button
            key={c}
            className={'swatch' + (tool === 'pen' && color === c ? ' on' : '')}
            style={{ background: c }}
            aria-label={`Ink ${c}`}
            onClick={() => setColor(c)}
          />
        ))}
      </div>
      <div className="row">
        {SIZES.map((s, i) => (
          <button
            key={s}
            className={'sizebtn' + (size === s ? ' on' : '')}
            aria-label={['Fine', 'Medium', 'Thick'][i]}
            onClick={() => setSize(s)}
          >
            <span style={{ width: 4 + i * 5, height: 4 + i * 5 }} />
          </button>
        ))}
        <button className={'toolbtn' + (tool === 'eraser' ? ' on' : '')} onClick={() => setTool('eraser')}>
          Eraser
        </button>
        <button className="toolbtn" disabled={!undoable} onClick={() => undo()}>
          Undo
        </button>
        <button className="toolbtn done" onClick={() => setDrawing(false)}>
          Done
        </button>
      </div>
    </div>
  )
}
