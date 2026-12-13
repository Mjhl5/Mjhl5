import { useSyncExternalStore } from 'react'
import type { ErrorType, ModuleId } from '../data/types'

// Everything is stored only in this browser (localStorage). No server, no account.

export type Phase = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'

export interface ModProgress {
  A?: boolean
  B?: boolean
  C?: boolean
  /** scores 0..1 */
  D?: number
  E?: number
  F?: number
}

export interface ErrorEntry {
  id: string
  ts: number
  module?: ModuleId
  source: string
  ref: string
  step: string
  type: ErrorType
  input: string
  expected: string
  msg?: string
  resolved?: boolean
}

export interface ExamResult {
  ts: number
  variant: string
  pts: number
  max: number
  pct: number
  grade: string
  minutes: number
}

export interface State {
  v: 1
  mod: Partial<Record<ModuleId, ModProgress>>
  tasks: Record<string, { score: number; ts: number }>
  errors: ErrorEntry[]
  time: { total: number; days: Record<string, number>; mods: Partial<Record<ModuleId, number>> }
  exams: ExamResult[]
  plan: Record<string, boolean>
  drills: Record<string, { ok: number; n: number }>
  started?: number
}

const KEY = 'gln-mathe-tutor-v1'

const empty = (): State => ({
  v: 1,
  mod: {},
  tasks: {},
  errors: [],
  time: { total: 0, days: {}, mods: {} },
  exams: [],
  plan: {},
  drills: {},
  started: Date.now(),
})

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty()
    const s = JSON.parse(raw)
    if (s && s.v === 1) return { ...empty(), ...s, time: { ...empty().time, ...s.time } }
  } catch {
    /* storage blocked or corrupt – start fresh */
  }
  return empty()
}

let state: State = load()
export let storageOk = true
const subs = new Set<() => void>()
let saveTimer: ReturnType<typeof setTimeout> | undefined

function persist() {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
      storageOk = true
    } catch {
      storageOk = false
    }
  }, 200)
}

export function getState() {
  return state
}

export function update(fn: (s: State) => State) {
  state = fn(state)
  persist()
  subs.forEach((f) => f())
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => sel(state),
  )
}

export function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function setPhase(m: ModuleId, p: Phase, value: boolean | number) {
  update((s) => {
    const cur = s.mod[m] ?? {}
    const prev = cur[p]
    // keep the best score
    const next = typeof value === 'number' && typeof prev === 'number' ? Math.max(prev, value) : value
    return { ...s, mod: { ...s.mod, [m]: { ...cur, [p]: next } } }
  })
}

export function logError(e: Omit<ErrorEntry, 'id' | 'ts'>) {
  update((s) => ({
    ...s,
    errors: [{ ...e, id: Math.random().toString(36).slice(2), ts: Date.now() }, ...s.errors].slice(0, 400),
  }))
}

export function resolveErrors(ref: string, step?: string) {
  update((s) => ({
    ...s,
    errors: s.errors.map((e) => (e.ref === ref && (!step || e.step === step) ? { ...e, resolved: true } : e)),
  }))
}

export function saveTask(id: string, score: number) {
  update((s) => {
    const prev = s.tasks[id]?.score ?? 0
    return { ...s, tasks: { ...s.tasks, [id]: { score: Math.max(prev, score), ts: Date.now() } } }
  })
}

export function addTime(sec: number, module?: ModuleId) {
  const d = today()
  update((s) => ({
    ...s,
    time: {
      total: s.time.total + sec,
      days: { ...s.time.days, [d]: (s.time.days[d] ?? 0) + sec },
      mods: module ? { ...s.time.mods, [module]: (s.time.mods[module] ?? 0) + sec } : s.time.mods,
    },
  }))
}

export function recordDrill(id: string, ok: boolean) {
  update((s) => {
    const d = s.drills[id] ?? { ok: 0, n: 0 }
    return { ...s, drills: { ...s.drills, [id]: { ok: d.ok + (ok ? 1 : 0), n: d.n + 1 } } }
  })
}

export function resetAll() {
  state = empty()
  persist()
  subs.forEach((f) => f())
}

/** mastery of one module, 0..1 */
export function mastery(p: ModProgress | undefined): number {
  if (!p) return 0
  return (
    (p.A ? 0.1 : 0) +
    (p.B ? 0.1 : 0) +
    (p.C ? 0.15 : 0) +
    0.2 * (p.D ?? 0) +
    0.15 * (p.E ?? 0) +
    0.3 * (p.F ?? 0)
  )
}

export function moduleDone(p: ModProgress | undefined): boolean {
  return !!p && !!p.A && !!p.B && !!p.C && p.D !== undefined && p.E !== undefined && (p.F ?? 0) >= 0.75
}
