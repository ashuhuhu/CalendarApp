import { CalendarPage } from '../features/calendar/CalendarPage'
import { TodoPage } from '../features/todo/TodoPage'
import { BottomBar } from './BottomBar'
import { useUI } from './uiStore'

export function App() {
  const page = useUI((s) => s.page)
  return (
    <div className="app">
      {page === 'calendar' ? <CalendarPage /> : <TodoPage />}
      <BottomBar />
    </div>
  )
}
