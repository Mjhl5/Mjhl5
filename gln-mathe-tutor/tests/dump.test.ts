import { test } from 'vitest'
import { writeFileSync } from 'node:fs'
import { allTasks } from '../src/data/tasks'
import { modules } from '../src/data/modules'

// Writes every expected answer to verify/answers.json so that verify/verify.py
// can recompute them independently with SymPy.
test('dump answers', () => {
  const out: Record<string, unknown> = {}
  for (const t of allTasks)
    for (const p of t.parts)
      for (const s of p.steps) if (s.answer) out[`${t.id}/${p.id}/${s.id}`] = s.answer
  for (const m of modules) {
    for (const q of m.quiz) out[`quiz/${m.id}/${q.id}`] = q.answer
    m.explain.forEach((b, i) => b.check && (out[`explain/${m.id}/${i}`] = b.check.answer))
  }
  writeFileSync('verify/answers.json', JSON.stringify(out, null, 1))
})
