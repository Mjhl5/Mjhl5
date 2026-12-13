import { modules } from '../data/modules'
import { PLAN } from '../data/plan'
import type { ModuleId } from '../data/types'
import { mastery, type ModProgress, type Phase, type State } from './store'

export const PHASES: { id: Phase; label: string; long: string }[] = [
  { id: 'A', label: 'Verstehen', long: 'Einfach erklärt' },
  { id: 'B', label: 'Vorrechnen', long: 'Originalbeispiel Schritt für Schritt' },
  { id: 'C', label: 'Mitmachen', long: 'Du rechnest, ich helfe' },
  { id: 'D', label: 'Alleine', long: 'Originalaufgabe selbstständig' },
  { id: 'E', label: 'Neue Aufgabe', long: 'Ähnliche GLN-Aufgabe' },
  { id: 'F', label: 'Test', long: '3 leicht, 3 mittel, 2 GLN' },
]

export function phaseDone(p: ModProgress | undefined, ph: Phase): boolean {
  if (!p) return false
  const v = p[ph]
  return typeof v === 'number' ? true : !!v
}

export function nextPhase(p: ModProgress | undefined): Phase {
  for (const ph of PHASES) if (!phaseDone(p, ph.id)) return ph.id
  return 'F'
}

export function overall(s: State): number {
  return modules.reduce((a, m) => a + mastery(s.mod[m.id]), 0) / modules.length
}

export interface Reco {
  title: string
  why: string
  link: string
  module?: ModuleId
}

/** next recommended step, following the learning plan order */
export function recommend(s: State): Reco {
  const openErrors = s.errors.filter((e) => !e.resolved).length
  for (const b of PLAN) {
    if (b.module) {
      const p = s.mod[b.module]
      if (mastery(p) < 0.75) {
        const ph = nextPhase(p)
        const m = modules.find((x) => x.id === b.module)!
        const label = PHASES.find((x) => x.id === ph)!
        return {
          title: `Modul ${m.nr}: ${m.title}`,
          why: `Phase ${ph} – ${label.label}: ${label.long}`,
          link: `modul-${m.id}-${ph.toLowerCase()}`,
          module: m.id,
        }
      }
    } else if (b.id === 'p1' && !s.plan[b.id] && Object.values(s.drills).reduce((a, d) => a + d.n, 0) < 3) {
      return { title: b.title, why: 'Ableiten und Aufleiten brauchst du in jedem Thema. Kurz aufwärmen!', link: 'uebung-ableitung' }
    }
  }
  if (openErrors > 0) return { title: 'Fehler wiederholen', why: `Du hast ${openErrors} offene Fehler. Übe sie gezielt.`, link: 'fehler' }
  if (!s.exams.length) return { title: 'GLN-Prüfungssimulation', why: 'Alle Module sitzen. Teste dich unter Zeitdruck.', link: 'pruefung' }
  return { title: 'Kurztest am Morgen', why: 'Formeln wiederholen und Variante C schreiben.', link: 'formeln' }
}

export function moduleErrorCounts(s: State): Record<ModuleId, number> {
  const out = { m1: 0, m2: 0, m3: 0, m4: 0, m5: 0, m6: 0, m7: 0 } as Record<ModuleId, number>
  for (const e of s.errors) if (!e.resolved && e.module) out[e.module]++
  return out
}
