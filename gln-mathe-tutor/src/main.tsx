import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import 'katex/dist/katex.min.css'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Offline support / installable app. Not available everywhere (e.g. inside
// sandboxed frames) – the app works without it.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  try {
    import('virtual:pwa-register')
      .then(({ registerSW }) => registerSW({ immediate: true }))
      .catch(() => {})
  } catch {
    /* ignore */
  }
}
