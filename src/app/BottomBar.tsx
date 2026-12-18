import { useDrawing } from '../features/drawing/drawingStore'
import { CalendarIcon, ListIcon } from '../ui/icons'
import { useUI, type Page } from './uiStore'

const PAGES: { page: Page; label: string; Icon: () => React.JSX.Element }[] = [
  { page: 'calendar', label: 'Calendar', Icon: CalendarIcon },
  { page: 'todo', label: 'To-do', Icon: ListIcon },
]

export function BottomBar() {
  const { page, setPage } = useUI()
  const go = (p: Page) => {
    useDrawing.getState().setActive(false)
    setPage(p)
  }
  return (
    <nav className="bottombar">
      {PAGES.map(({ page: p, label, Icon }) => (
        <button
          key={p}
          className={'navbtn' + (page === p ? ' on' : '')}
          onClick={() => go(p)}
          aria-current={page === p ? 'page' : undefined}
        >
          <Icon />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
