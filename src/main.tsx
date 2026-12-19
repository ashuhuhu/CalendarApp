import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App } from './app/App'
import { applySavedTheme } from './app/themes'
import { startLinkedCalendarSync } from './features/linked-calendar/linkedCalendar'
import { trackKeyboardInset } from './lib/keyboardInset'
import { requestPersistentStorage } from './lib/persistence'
import './styles/theme.css'
import './styles/base.css'
import './styles/calendar.css'
import './styles/drawing.css'
import './styles/sheet.css'
import './styles/todo.css'

applySavedTheme()
registerSW({ immediate: true })
requestPersistentStorage()
startLinkedCalendarSync()
trackKeyboardInset()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
