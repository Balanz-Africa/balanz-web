import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { adminCandidate, hideAdminPage, isAdminSegment } from './adminGate'

// The admin console shares the site's build but none of its customer state.
// It lives at a secret path (see adminGate.ts) and is code-split, so the
// public bundle carries neither its code nor its URL.
const root = createRoot(document.getElementById('root')!)
const renderSite = () =>
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )

const candidate = adminCandidate(window.location.pathname)
if (!candidate) {
  renderSite()
} else {
  isAdminSegment(candidate)
    .then(async (isAdmin) => {
      if (!isAdmin) return renderSite()
      hideAdminPage()
      const { default: AdminApp } = await import('./admin/AdminApp.tsx')
      root.render(
        <StrictMode>
          <AdminApp />
        </StrictMode>,
      )
    })
    .catch(renderSite)
}
