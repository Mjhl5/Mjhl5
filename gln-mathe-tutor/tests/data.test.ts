import { describe, expect, test } from 'vitest'
import { allTasks, taskById } from '../src/data/tasks'
import { modules } from '../src/data/modules'
import { EXAMS, buildExam, gradeFor } from '../src/data/exam'
import { generators } from '../src/data/generators'
import type { Answer, KnownError } from '../src/data/types'
import { check } from '../src/lib/check'
import { compile } from '../src/lib/expr'

/** the canonical input a learner would type for the correct answer */
function canonical(a: Answer): string {
  switch (a.kind) {
    case 'num':
      return String(a.value)
    case 'nums':
      return a.values.join('; ')
    case 'expr':
      return a.expr
    case 'choice':
      return String(a.correct)
    case 'tf':
      return a.correct ? 'wahr' : 'falsch'
  }
}

function knownInput(k: KnownError): string | null {
  if (k.value !== undefined) return String(k.value)
  if (k.values) return k.values.join('; ')
  if (k.expr) return k.expr
  if (k.choice !== undefined) return String(k.choice)
  if (k.tf !== undefined) return k.tf ? 'wahr' : 'falsch'
  return null
}

function assertItem(where: string, a: Answer, known?: KnownError[]) {
  if (a.kind === 'expr') expect(compile(a.expr), where + ' expected expr compiles').not.toBeNull()
  if (a.kind === 'choice') expect(a.correct, where).toBeLessThan(a.options.length)
  expect(check(a, canonical(a)).ok, where + ' accepts its own answer').toBe(true)
  for (const k of known ?? []) {
    const inp = knownInput(k)
    expect(inp, where + ' known error has a value').not.toBeNull()
    const r = check(a, inp!, { known })
    expect(r.ok, `${where}: known error ${inp} must not count as correct`).toBe(false)
  }
}

describe('task database', () => {
  test('ids are unique', () => {
    const ids = allTasks.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const t of allTasks) {
      const pids = t.parts.map((p) => p.id)
      expect(new Set(pids).size, t.id).toBe(pids.length)
      for (const p of t.parts) {
        const sids = p.steps.map((s) => s.id)
        expect(new Set(sids).size, `${t.id}/${p.id}`).toBe(sids.length)
      }
    }
  })

  test('every step answer is consistent and known errors are really wrong', () => {
    let n = 0
    for (const t of allTasks)
      for (const p of t.parts)
        for (const s of p.steps) {
          expect(s.was && s.warum && s.rechnung, `${t.id}/${p.id}/${s.id} has explanation`).toBeTruthy()
          if (!s.answer) continue
          assertItem(`${t.id}/${p.id}/${s.id}`, s.answer, s.known)
          n++
        }
    expect(n).toBeGreaterThan(200)
  })

  test('graphs evaluate to numbers', () => {
    for (const t of allTasks) {
      const gs = [t.graph, ...t.parts.flatMap((p) => p.steps.map((s) => s.graph))].filter(Boolean)
      for (const g of gs) for (const c of g!.curves) expect(Number.isFinite(c.f((g!.x[0] + g!.x[1]) / 2)), t.id).toBe(true)
    }
  })
})

describe('modules', () => {
  test('7 modules with valid phase references', () => {
    expect(modules).toHaveLength(7)
    for (const m of modules)
      for (const ph of ['B', 'C', 'D', 'E'] as const) {
        expect(m[ph].length, `${m.id} ${ph}`).toBeGreaterThan(0)
        for (const r of m[ph]) {
          const t = taskById[r.task]
          expect(t, `${m.id} ${ph} ${r.task}`).toBeDefined()
          for (const pid of r.parts ?? []) expect(t.parts.some((p) => p.id === pid), `${r.task}/${pid}`).toBe(true)
        }
      }
  })

  test('phase B-D use original material, phase E new tasks', () => {
    for (const m of modules) {
      for (const ph of ['B', 'C', 'D'] as const) for (const r of m[ph]) expect(taskById[r.task].original || taskById[r.task].erweitert, `${m.id} ${ph}`).toBe(true)
      for (const r of m.E) expect(taskById[r.task].original, `${m.id} E`).toBe(false)
    }
  })

  test('quiz: 3 leicht, 3 mittel, 2 gln, consistent answers', () => {
    for (const m of modules) {
      const lv = m.quiz.map((q) => q.level)
      expect(lv.filter((l) => l === 'leicht').length, m.id).toBe(3)
      expect(lv.filter((l) => l === 'mittel').length, m.id).toBe(3)
      expect(lv.filter((l) => l === 'gln').length, m.id).toBe(2)
      for (const q of m.quiz) assertItem(`${m.id}/${q.id}`, q.answer, q.known)
      m.explain.forEach((b, i) => b.check && assertItem(`${m.id}/explain${i}`, b.check.answer))
    }
  })
})

describe('exam', () => {
  test('all variants build and cover several modules', () => {
    for (const v of EXAMS) {
      const qs = buildExam(v)
      expect(qs.length, v.id).toBeGreaterThan(8)
      expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length)
      expect(new Set(qs.map((q) => q.module)).size, v.id).toBe(7)
    }
  })
  test('grade scale', () => {
    expect(gradeFor(100).grade).toBe(1)
    expect(gradeFor(85).grade).toBe(2)
    expect(gradeFor(50).grade).toBe(4)
    expect(gradeFor(10).grade).toBe(6)
  })
})

describe('exercise generators (independent numeric self-check)', () => {
  for (const g of generators)
    test(g.id, () => {
      for (let k = 0; k < 400; k++) {
        const d = g.make()
        expect(d.chk(), `${g.id} numeric check: ${d.text}`).toBe(true)
        d.steps.forEach((s, i) => assertItem(`${g.id} step ${i}: ${d.text}`, s.answer, s.known))
      }
    })
})
