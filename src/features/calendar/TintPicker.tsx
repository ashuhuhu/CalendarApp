import { setTint, useTint } from '../../data/dayStyles'
import type { DateKey, LayerId } from '../../data/db'
import { TINTS } from './tints'

export function TintPicker({ date, layer }: { date: DateKey; layer: LayerId }) {
  const current = useTint(date, layer) ?? null
  const options: (string | null)[] = [null, ...TINTS]
  return (
    <div className="tints" role="radiogroup" aria-label="Day colour">
      {options.map((t) => (
        <button
          key={t ?? 'none'}
          role="radio"
          aria-checked={current === t}
          aria-label={t ? `Colour ${t}` : 'No colour'}
          className={'tint' + (t ? '' : ' none') + (current === t ? ' on' : '')}
          style={t ? { background: t } : undefined}
          onClick={() => setTint(date, layer, t)}
        />
      ))}
    </div>
  )
}
