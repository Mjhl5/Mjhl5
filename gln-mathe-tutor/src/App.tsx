import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './components/icons'
import { taskById } from './data/tasks'
import type { ModuleId } from './data/types'
import { go, useHash } from './lib/route'
import { addTime, storageOk } from './lib/store'
import Dashboard from './pages/Dashboard'
import Plan from './pages/Plan'
import Themen from './pages/Themen'
import Modul from './pages/Modul'
import Aufgaben from './pages/Aufgaben'
import Aufgabe from './pages/Aufgabe'
import Uebungen from './pages/Uebungen'
import Pruefung from './pages/Pruefung'
import Fehler from './pages/Fehler'
import Formeln from './pages/Formeln'
import Fortschritt from './pages/Fortschritt'

const NAV = [
  { id: 'start', label: 'Dashboard', short: 'Start', icon: 'home' },
  { id: 'plan', label: 'Lernplan', short: 'Plan', icon: 'plan' },
  { id: 'themen', label: 'Themen lernen', short: 'Themen', icon: 'book' },
  { id: 'aufgaben', label: 'Originalaufgaben', short: 'Aufgaben', icon: 'tasks' },
  { id: 'uebungen', label: 'Übungen', short: 'Üben', icon: 'dumbbell' },
  { id: 'pruefung', label: 'GLN-Prüfung', short: 'Prüfung', icon: 'exam' },
  { id: 'fehler', label: 'Fehleranalyse', short: 'Fehler', icon: 'alert' },
  { id: 'formeln', label: 'Formelsammlung', short: 'Formeln', icon: 'sigma' },
  { id: 'fortschritt', label: 'Lernfortschritt', short: 'Fortschritt', icon: 'chart' },
]
const MOBILE_MAIN = ['start', 'themen', 'aufgaben', 'uebungen']

function section(route: string): string {
  if (route.startsWith('modul-')) return 'themen'
  if (route.startsWith('aufgabe-')) return 'aufgaben'
  if (route.startsWith('uebung-')) return 'uebungen'
  return route
}

function moduleOf(route: string): ModuleId | undefined {
  const m = route.match(/^modul-(m[1-7])/)
  if (m) return m[1] as ModuleId
  if (route.startsWith('aufgabe-')) return taskById[route.slice(8)]?.module
  return undefined
}

function useLearningTime(route: string) {
  const last = useRef(Date.now())
  const routeRef = useRef(route)
  routeRef.current = route
  useEffect(() => {
    const act = () => (last.current = Date.now())
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const
    evs.forEach((e) => window.addEventListener(e, act, { passive: true }))
    const t = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - last.current < 120_000) addTime(15, moduleOf(routeRef.current))
    }, 15_000)
    return () => {
      clearInterval(t)
      evs.forEach((e) => window.removeEventListener(e, act))
    }
  }, [])
}

function Page({ route }: { route: string }): ReactNode {
  if (route.startsWith('modul-')) {
    const [, id, ph] = route.split('-')
    return <Modul id={id as ModuleId} phase={ph?.toUpperCase()} />
  }
  if (route.startsWith('aufgabe-')) return <Aufgabe id={route.slice(8)} />
  if (route.startsWith('uebung-')) return <Uebungen gen={route.slice(7)} />
  switch (route) {
    case 'plan':
      return <Plan />
    case 'themen':
      return <Themen />
    case 'aufgaben':
      return <Aufgaben />
    case 'uebungen':
      return <Uebungen />
    case 'pruefung':
      return <Pruefung />
    case 'fehler':
      return <Fehler />
    case 'formeln':
      return <Formeln />
    case 'fortschritt':
      return <Fortschritt />
    default:
      return <Dashboard />
  }
}

export default function App() {
  const route = useHash()
  const sec = section(route)
  const [more, setMore] = useState(false)
  useLearningTime(route)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    setMore(false)
  }, [route])

  return (
    <div className="min-h-dvh lg:flex">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-[#0d131a] p-4 lg:flex">
        <button type="button" onClick={() => go('start')} className="mb-6 flex items-center gap-2.5 px-2 text-left">
          <img src="icon.svg" alt="" className="h-9 w-9" />
          <div>
            <div className="font-bold leading-tight text-white">Mathe Tutor</div>
            <div className="text-xs text-mute">Fachabi GLN</div>
          </div>
        </button>
        <nav className="flex flex-1 flex-col gap-1" aria-label="Hauptnavigation">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => go(n.id)}
              aria-current={sec === n.id ? 'page' : undefined}
              className={
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] transition ' +
                (sec === n.id ? 'bg-gradient-to-r from-sky-500/20 to-teal-400/10 font-semibold text-white ring-1 ring-sky-500/30' : 'text-mute hover:bg-panel2 hover:text-ink')
              }
            >
              <Icon name={n.icon} className={'h-5 w-5 ' + (sec === n.id ? 'text-teal-300' : '')} />
              {n.label}
            </button>
          ))}
        </nav>
        <p className="px-2 text-xs leading-relaxed text-slate-500">Dein Fortschritt bleibt nur auf diesem Gerät gespeichert. Keine Anmeldung, kein Server.</p>
      </aside>

      <div className="min-w-0 flex-1">
        {/* mobile top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-bg/85 px-4 py-3 backdrop-blur lg:hidden">
          <button type="button" onClick={() => go('start')} className="flex items-center gap-2">
            <img src="icon.svg" alt="" className="h-7 w-7" />
            <span className="font-bold text-white">Mathe Tutor</span>
          </button>
          <span className="text-sm text-mute">{NAV.find((n) => n.id === sec)?.label}</span>
        </header>

        <main className="mx-auto w-full max-w-4xl px-4 pb-32 pt-5 sm:px-6 lg:pb-16 lg:pt-8">
          {!storageOk && (
            <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
              Dein Browser erlaubt hier kein Speichern. Der Fortschritt geht beim Schließen verloren.
            </div>
          )}
          <Page key={route} route={route} />
        </main>
      </div>

      {/* mobile bottom navigation */}
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[#0d131a]/95 backdrop-blur lg:hidden" aria-label="Hauptnavigation">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {NAV.filter((n) => MOBILE_MAIN.includes(n.id)).map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => go(n.id)}
              aria-current={sec === n.id ? 'page' : undefined}
              className={'flex flex-col items-center gap-0.5 py-2.5 text-[11px] ' + (sec === n.id ? 'text-teal-300' : 'text-mute')}
            >
              <Icon name={n.icon} className="h-6 w-6" />
              {n.short}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMore((m) => !m)}
            aria-expanded={more}
            className={'flex flex-col items-center gap-0.5 py-2.5 text-[11px] ' + (more || !MOBILE_MAIN.includes(sec) ? 'text-teal-300' : 'text-mute')}
          >
            <Icon name="more" className="h-6 w-6" />
            Mehr
          </button>
        </div>
      </nav>
      {more && (
        <div className="fixed inset-0 z-20 lg:hidden" onClick={() => setMore(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <div
            className="pop absolute inset-x-0 mx-auto max-w-lg rounded-t-2xl border border-line bg-panel p-3 pb-4"
            style={{ bottom: 'calc(62px + env(safe-area-inset-bottom))' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-1 gap-1">
              {NAV.filter((n) => !MOBILE_MAIN.includes(n.id)).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => go(n.id)}
                  className={'flex items-center gap-3 rounded-xl px-3 py-3 text-left ' + (sec === n.id ? 'bg-panel2 text-white' : 'text-ink hover:bg-panel2')}
                >
                  <Icon name={n.icon} className="h-5 w-5 text-teal-300" />
                  {n.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
