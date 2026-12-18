import { useUI } from './store'
import CalendarPage from './components/CalendarPage'
import TodoPage from './components/TodoPage'
import BottomBar from './components/BottomBar'

export default function App() {
  const page = useUI((s) => s.page)
  return (
    <div className="app">
      {page === 'calendar' ? <CalendarPage /> : <TodoPage />}
      <BottomBar />
    </div>
  )
}
