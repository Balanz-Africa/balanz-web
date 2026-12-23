import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from '@sentry/react'
import './index.css'
import App from './App.tsx'
import { CrashScreen } from './components/CrashScreen'
import { startMonitoring } from './lib/monitoring'
import { hideAdminPage, OPEN_CONSOLE_EVENT } from './adminGate'

startMonitoring()

// The admin console shares the site's build but none of its customer state.
// It has no URL; a hidden footer trigger opens it (see adminGate.ts). It is
// code-split, so the public bundle doesn't carry its code.
const root = createRoot(document.getElementById('root')!)
const renderSite = () =>
  root.render(
    <StrictMode>
      <ErrorBoundary fallback={<CrashScreen />}>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  )

const renderConsole = async () => {
  hideAdminPage()
  const { default: AdminApp } = await import('./admin/AdminApp.tsx')
  root.render(
    <StrictMode>
      <ErrorBoundary fallback={<CrashScreen />}>
        <AdminApp />
      </ErrorBoundary>
    </StrictMode>,
  )
  window.scrollTo({ top: 0 })
}

// The hidden footer trigger (5 taps on the ©) opens the console in place.
window.addEventListener(OPEN_CONSOLE_EVENT, () => {
  renderConsole().catch(() => undefined)
})

renderSite()
