import { useUI, type Page } from '../store'

const ITEMS: { page: Page; label: string; icon: React.ReactNode }[] = [
  {
    page: 'calendar',
    label: 'Calendar',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
    ),
  },
  {
    page: 'todo',
    label: 'To-do',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="6" cy="7" r="2.2" />
        <circle cx="6" cy="17" r="2.2" />
        <path d="M11 7h9M11 17h9" />
      </svg>
    ),
  },
]

export default function BottomBar() {
  const page = useUI((s) => s.page)
  const setPage = useUI((s) => s.setPage)
  return (
    <nav className="bottombar">
      {ITEMS.map((it) => (
        <button
          key={it.page}
          className={'navbtn' + (page === it.page ? ' on' : '')}
          onClick={() => setPage(it.page)}
          aria-current={page === it.page ? 'page' : undefined}
        >
          {it.icon}
          <span>{it.label}</span>
        </button>
      ))}
    </nav>
  )
}
