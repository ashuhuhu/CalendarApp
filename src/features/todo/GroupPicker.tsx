import type { TodoGroup } from '../../data/db'

/** Chips to choose a group, or none. */
export function GroupPicker({
  groups,
  value,
  onChange,
}: {
  groups: TodoGroup[]
  value: string | null
  onChange: (groupId: string | null) => void
}) {
  const options = [{ id: null, label: 'No group' }, ...groups.map((g) => ({ id: g.id, label: groupLabel(g) }))]
  return (
    <div className="field">
      <span>Group</span>
      <div className="groupchips" role="radiogroup" aria-label="Group">
        {options.map((o) => (
          <button
            type="button"
            key={o.id ?? 'none'}
            role="radio"
            aria-checked={value === o.id}
            className={'chip' + (value === o.id ? ' on' : '')}
            onClick={() => onChange(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export const groupLabel = (g: TodoGroup) => (g.emoji ? `${g.emoji} ${g.title}` : g.title)
