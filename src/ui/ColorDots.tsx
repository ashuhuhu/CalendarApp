/** A row of colour swatches; the first option is the default (no colour of its own). */
export function ColorDots({
  colors,
  value,
  onChange,
  label = 'Colour',
}: {
  colors: readonly { label: string; value: string }[]
  value: string | undefined
  onChange: (color: string | undefined) => void
  label?: string
}) {
  const options = [{ label: 'Default', value: undefined }, ...colors]
  return (
    <div className="colordots" role="radiogroup" aria-label={label}>
      {options.map((c) => (
        <button
          type="button"
          key={c.label}
          role="radio"
          aria-checked={value === c.value}
          aria-label={c.label}
          className={'colordot' + (value === c.value ? ' on' : '') + (c.value ? '' : ' default')}
          style={c.value ? { background: c.value } : undefined}
          onClick={() => onChange(c.value)}
        />
      ))}
    </div>
  )
}
