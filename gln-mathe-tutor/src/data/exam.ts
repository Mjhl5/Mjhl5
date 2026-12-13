import type { Answer, ErrorType, GraphSpec, KnownError, ModuleId } from './types'
import { taskById } from './tasks'
import { moduleById } from './modules'

export interface ExamQuestion {
  id: string
  module: ModuleId
  /** shown once above a group of questions */
  context?: { title: string; text: string; graph?: GraphSpec; frage?: string; quelle: string }
  frage: string
  answer: Answer
  points: number
  loesung: string
  errType: ErrorType
  known?: KnownError[]
  ref: string
}

export interface ExamVariant {
  id: 'A' | 'B' | 'C'
  title: string
  desc: string
  minutes: number
  items: ({ task: string; parts?: string[]; area?: ModuleId } | { module: ModuleId; quiz: string })[]
}

export const EXAMS: ExamVariant[] = [
  {
    id: 'A',
    title: 'Originalaufgaben-Mix',
    desc: 'Aufgaben aus ILA-Woche 3 und Script – aus allen 7 Bereichen.',
    minutes: 90,
    items: [
      { task: 'ila-8', parts: ['8.1.1'] },
      { task: 'ila-2', parts: ['2.1.1'] },
      { task: 'x-carport-extrem' },
      { task: 'ila-2', parts: ['2.3.2', '2.3.3'], area: 'm5' },
      { task: 'ila-7', parts: ['7.1', '7.2'] },
      { task: 'ila-3', parts: ['3.1'] },
      { task: 's3', parts: ['3.2'] },
      { task: 's-aktie', parts: ['c'] },
    ],
  },
  {
    id: 'B',
    title: 'Neue GLN-Aufgaben',
    desc: 'Neue Aufgaben im Stil der Originale – aus allen 7 Bereichen.',
    minutes: 60,
    items: [
      { task: 'n-m1' },
      { task: 'n-m2' },
      { task: 'n-m3' },
      { task: 'n-m4', parts: ['a', 'b'] },
      { task: 'n-m5', parts: ['b', 'c'] },
      { task: 'n-m6a' },
      { task: 'n-m6b', parts: ['b'] },
      { task: 'n-m7a' },
    ],
  },
  {
    id: 'C',
    title: 'Kurztest',
    desc: 'Die schwereren Test-Fragen aller Module – gut für morgen früh.',
    minutes: 30,
    items: [
      { module: 'm1', quiz: 'q4' },
      { module: 'm1', quiz: 'q7' },
      { module: 'm2', quiz: 'q8' },
      { module: 'm3', quiz: 'q5' },
      { module: 'm3', quiz: 'q7' },
      { module: 'm4', quiz: 'q7' },
      { module: 'm4', quiz: 'q8' },
      { module: 'm5', quiz: 'q7' },
      { module: 'm6', quiz: 'q7' },
      { module: 'm6', quiz: 'q8' },
      { module: 'm7', quiz: 'q7' },
      { module: 'm7', quiz: 'q8' },
    ],
  },
]

export const defaultPoints = (a: Answer) => (a.kind === 'tf' || a.kind === 'choice' ? 1 : 2)

export function buildExam(v: ExamVariant): ExamQuestion[] {
  const out: ExamQuestion[] = []
  for (const it of v.items) {
    if ('task' in it) {
      const t = taskById[it.task]
      const parts = it.parts ? t.parts.filter((p) => it.parts!.includes(p.id)) : t.parts
      let first = true
      for (const p of parts) {
        let firstOfPart = true
        for (const s of p.steps) {
          if (!s.answer) continue
          out.push({
            id: `${t.id}/${p.id}/${s.id}`,
            module: it.area ?? t.module,
            context: firstOfPart
              ? {
                  title: t.title,
                  text: first ? t.text : '',
                  graph: first ? t.graph : undefined,
                  frage: `**${p.label}** ${p.frage}`,
                  quelle: t.quelle,
                }
              : undefined,
            frage: s.frage ?? s.title,
            answer: s.answer,
            points: s.points ?? defaultPoints(s.answer),
            loesung: s.rechnung,
            errType: s.errType ?? 'rechen',
            known: s.known,
            ref: t.id,
          })
          first = false
          firstOfPart = false
        }
      }
    } else {
      const q = moduleById[it.module].quiz.find((x) => x.id === it.quiz)!
      out.push({
        id: `quiz/${it.module}/${q.id}`,
        module: it.module,
        context: { title: `Modul ${moduleById[it.module].nr}: ${moduleById[it.module].title}`, text: '', graph: q.graph, quelle: q.quelle ?? 'Neue Aufgabe' },
        frage: q.frage,
        answer: q.answer,
        points: defaultPoints(q.answer) + (q.level === 'gln' ? 1 : 0),
        loesung: q.loesung,
        errType: q.errType,
        known: q.known,
        ref: `quiz-${it.module}`,
      })
    }
  }
  return out
}

/**
 * Grade estimate. ASSUMPTION: a common IHK/FOS-like scale. Your teacher may use a
 * different scale and also grades the way to the result – this is only a rough guide.
 */
export const GRADE_SCALE: { min: number; grade: number; label: string }[] = [
  { min: 92, grade: 1, label: 'sehr gut' },
  { min: 81, grade: 2, label: 'gut' },
  { min: 67, grade: 3, label: 'befriedigend' },
  { min: 50, grade: 4, label: 'ausreichend' },
  { min: 30, grade: 5, label: 'mangelhaft' },
  { min: 0, grade: 6, label: 'ungenügend' },
]

export function gradeFor(pct: number) {
  return GRADE_SCALE.find((g) => pct >= g.min) ?? GRADE_SCALE[GRADE_SCALE.length - 1]
}
