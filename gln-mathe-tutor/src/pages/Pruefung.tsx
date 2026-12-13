import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { AnswerInput, answerTex, checkAndLog } from '../components/AnswerInput'
import { Graph } from '../components/Graph'
import { Icon } from '../components/icons'
import { Tex, TexI } from '../components/Tex'
import { Badge, Bar, Btn, Callout, Card, PageHead } from '../components/ui'
import { EXAMS, GRADE_SCALE, buildExam, gradeFor, type ExamQuestion, type ExamVariant } from '../data/exam'
import { moduleById, modules } from '../data/modules'
import { ERROR_LABEL } from '../data/types'
import type { CheckResult } from '../lib/check'
import { update, useStore } from '../lib/store'

type Run = { v: ExamVariant; qs: ExamQuestion[]; start: number; minutes: number }

export default function Pruefung() {
  const [run, setRun] = useState<Run | null>(null)
  const [res, setRes] = useState<{ r: Record<string, CheckResult>; inp: Record<string, string>; used: number } | null>(null)
  const exams = useStore((s) => s.exams)

  if (run && !res) return <ExamRun run={run} onSubmit={(r, inp, used) => setRes({ r, inp, used })} onCancel={() => setRun(null)} />
  if (run && res)
    return (
      <ExamResultView
        run={run}
        res={res}
        onBack={() => {
          setRun(null)
          setRes(null)
        }}
      />
    )

  return (
    <div>
      <PageHead title="GLN-Prüfungssimulation" sub="Mit Zeitlimit und Punkten. Lösungen siehst du erst nach dem Abgeben." />
      <div className="mb-4">
        <Callout tone="info" title="So funktioniert es">
          Wähle eine Variante. Ein Timer läuft mit. Gib nur Endergebnisse ein – Zwischenrechnungen machst du auf Papier, wie in der echten GLN. Lade die Seite während der Prüfung nicht neu.
        </Callout>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {EXAMS.map((v) => {
          const qs = buildExam(v)
          const pts = qs.reduce((a, q) => a + q.points, 0)
          return (
            <Card key={v.id} className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-sky-500 to-teal-400 font-bold text-slate-950">{v.id}</span>
                <span className="font-semibold text-white">{v.title}</span>
              </div>
              <p className="mt-2 flex-1 text-sm text-mute">{v.desc}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone="acc">{v.minutes} min</Badge>
                <Badge>{qs.length} Fragen</Badge>
                <Badge>{pts} Punkte</Badge>
              </div>
              <Btn className="mt-4" onClick={() => setRun({ v, qs, start: Date.now(), minutes: v.minutes })}>
                <Icon name="play" className="h-4 w-4" /> Starten
              </Btn>
            </Card>
          )
        })}
      </div>

      {exams.length > 0 && (
        <Card className="mt-5">
          <h2 className="mb-2 font-semibold text-white">Bisherige Ergebnisse</h2>
          <div className="divide-y divide-line">
            {exams.slice(0, 8).map((e) => (
              <div key={e.ts} className="flex items-center justify-between py-2 text-sm">
                <span className="text-mute">
                  {new Date(e.ts).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })} · Variante {e.variant}
                </span>
                <span className="text-ink">
                  {e.pts}/{e.max} P. · {e.pct} % · Note ≈ {e.grade}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

function ExamRun({ run, onSubmit, onCancel }: { run: Run; onSubmit: (r: Record<string, CheckResult>, inp: Record<string, string>, usedSec: number) => void; onCancel: () => void }) {
  const [inp, setInp] = useState<Record<string, string>>({})
  const [now, setNow] = useState(Date.now())
  const [confirm, setConfirm] = useState<'submit' | 'cancel' | null>(null)
  const inpRef = useRef(inp)
  inpRef.current = inp
  const sent = useRef(false)
  const end = run.start + run.minutes * 60_000
  const left = Math.max(0, end - now)

  const submit = () => {
    if (sent.current) return
    sent.current = true
    const r: Record<string, CheckResult> = {}
    for (const q of run.qs) r[q.id] = checkAndLog(q, inpRef.current[q.id] ?? '', { module: q.module, source: `Prüfung ${run.v.id}`, ref: q.ref, step: q.id })
    onSubmit(r, inpRef.current, Math.round((Date.now() - run.start) / 1000))
  }

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (left <= 0) submit()
  })

  const answered = run.qs.filter((q) => (inp[q.id] ?? '').trim() !== '').length
  const mm = Math.floor(left / 60000)
  const ss = Math.floor((left % 60000) / 1000)
  let nr = 0
  return (
    <div>
      <div className="sticky top-[57px] z-10 -mx-4 mb-4 border-b border-line bg-bg/90 px-4 py-2.5 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border lg:top-2">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm">
            <span className="font-semibold text-white">Variante {run.v.id}</span>
            <span className="text-mute">
              {' '}
              · {answered}/{run.qs.length} beantwortet
            </span>
          </div>
          <div className={'font-mono text-lg font-bold tabular-nums ' + (left < 5 * 60_000 ? 'text-rose-400' : 'text-teal-300')} aria-live="off">
            {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
          </div>
        </div>
        <Bar value={1 - left / (run.minutes * 60_000)} className="mt-1.5 h-1" />
      </div>

      <div className="space-y-4">
        {run.qs.map((q) => {
          nr++
          return (
            <Fragment key={q.id}>
              {q.context && (
                <div className="pt-2">
                  <div className="text-xs text-mute">{q.context.quelle}</div>
                  <div className="font-semibold text-white">{q.context.title}</div>
                  {q.context.text && <Tex className="mt-2 text-[15px]">{q.context.text}</Tex>}
                  {q.context.graph && <Graph spec={q.context.graph} className="mt-3" />}
                  {q.context.frage && <Tex className="mt-2 text-[15px] text-sky-200">{q.context.frage}</Tex>}
                </div>
              )}
              <Card className="!p-4">
                <div className="flex items-start justify-between gap-2">
                  <Tex className="text-[15px] font-medium text-white">{`**${nr}.** ` + q.frage}</Tex>
                  <Badge>{q.points} P.</Badge>
                </div>
                <div className="mt-2">
                  <AnswerInput answer={q.answer} value={inp[q.id] ?? ''} onChange={(v) => setInp((s) => ({ ...s, [q.id]: v }))} />
                </div>
              </Card>
            </Fragment>
          )
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Btn onClick={() => setConfirm('submit')}>Abgeben</Btn>
        <Btn variant="ghost" onClick={() => setConfirm('cancel')}>
          Abbrechen
        </Btn>
      </div>
      {confirm && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <Card className="pop w-full max-w-sm">
            <div className="text-lg font-bold text-white">{confirm === 'submit' ? 'Wirklich abgeben?' : 'Prüfung abbrechen?'}</div>
            <p className="mt-1 text-sm text-mute">
              {confirm === 'submit'
                ? answered < run.qs.length
                  ? `${run.qs.length - answered} Fragen sind noch unbeantwortet.`
                  : 'Alle Fragen sind beantwortet.'
                : 'Deine Eingaben gehen verloren und werden nicht gewertet.'}
            </p>
            <div className="mt-4 flex gap-2">
              <Btn variant={confirm === 'cancel' ? 'danger' : 'primary'} onClick={() => (confirm === 'submit' ? submit() : onCancel())}>
                {confirm === 'submit' ? 'Ja, abgeben' : 'Ja, abbrechen'}
              </Btn>
              <Btn variant="soft" onClick={() => setConfirm(null)}>
                Zurück
              </Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

function ExamResultView({ run, res, onBack }: { run: Run; res: { r: Record<string, CheckResult>; inp: Record<string, string>; used: number }; onBack: () => void }) {
  const max = run.qs.reduce((a, q) => a + q.points, 0)
  const pts = run.qs.reduce((a, q) => a + (res.r[q.id].ok ? q.points : 0), 0)
  const pct = Math.round((pts / max) * 100)
  const g = gradeFor(pct)
  const saved = useRef(false)
  useEffect(() => {
    if (saved.current) return
    saved.current = true
    update((s) => ({
      ...s,
      exams: [{ ts: Date.now(), variant: run.v.id, pts, max, pct, grade: String(g.grade), minutes: Math.round(res.used / 60) }, ...s.exams].slice(0, 50),
    }))
  }, [g.grade, max, pct, pts, res.used, run.v.id])

  const byMod = useMemo(() => {
    const m: Record<string, { p: number; max: number }> = {}
    for (const q of run.qs) {
      m[q.module] ??= { p: 0, max: 0 }
      m[q.module].max += q.points
      if (res.r[q.id].ok) m[q.module].p += q.points
    }
    return m
  }, [run.qs, res.r])

  return (
    <div className="space-y-4">
      <PageHead title="Auswertung" sub={`Variante ${run.v.id} · ${run.v.title} · Bearbeitungszeit ${Math.max(1, Math.round(res.used / 60))} min`} />
      <Card className="pop">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <div className="text-sm text-mute">Punkte</div>
            <div className="text-3xl font-bold text-white">
              {pts} / {max}
            </div>
          </div>
          <div>
            <div className="text-sm text-mute">Prozent</div>
            <div className="text-3xl font-bold text-white">{pct} %</div>
          </div>
          <div>
            <div className="text-sm text-mute">Geschätzte Note</div>
            <div className="text-3xl font-bold text-teal-300">
              {g.grade} <span className="text-base font-medium text-mute">({g.label})</span>
            </div>
          </div>
        </div>
        <Bar value={pts / max} className="mt-4" />
      </Card>
      <Callout tone="warn" title="Wichtig: Das ist nur eine Schätzung">
        Die App prüft nur deine Endergebnisse. Deine Lehrkraft bewertet auch den Rechenweg, vergibt Teilpunkte und kann einen anderen Notenschlüssel verwenden. Die Schätzung garantiert also keine Note. Verwendeter Schlüssel (Annahme):{' '}
        {GRADE_SCALE.filter((x) => x.grade < 6)
          .map((x) => `ab ${x.min} % → ${x.grade}`)
          .join(', ')}
        .
      </Callout>

      <Card>
        <h2 className="mb-3 font-semibold text-white">Nach Themen</h2>
        <div className="space-y-2.5">
          {modules
            .filter((m) => byMod[m.id])
            .map((m) => (
              <div key={m.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
                <span className="text-sm text-ink">
                  {m.nr}. {m.title}
                </span>
                <span className="text-sm text-mute">
                  {byMod[m.id].p}/{byMod[m.id].max}
                </span>
                <Bar value={byMod[m.id].p / byMod[m.id].max} className="col-span-2 h-1.5" />
              </div>
            ))}
        </div>
      </Card>

      <h2 className="pt-2 font-semibold text-white">Musterlösungen</h2>
      {run.qs.map((q, i) => {
        const r = res.r[q.id]
        return (
          <Card key={q.id} className="!p-4">
            <div className="flex items-start gap-2">
              <span className={'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ' + (r.ok ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white')}>
                <Icon name={r.ok ? 'check' : 'x'} className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs text-mute">
                  {moduleById[q.module].title} · {r.ok ? q.points : 0}/{q.points} P.
                </div>
                <Tex className="text-[15px] text-white">{`**${i + 1}.** ` + q.frage}</Tex>
                <div className="mt-1 text-sm">
                  <span className="text-mute">Deine Antwort: </span>
                  <TexI className="text-ink">{shownInput(q, res.inp[q.id]) || '—'}</TexI>
                  {!r.ok && (
                    <>
                      <span className="text-mute"> · richtig: </span>
                      <TexI className="text-amber-200">{answerTex(q.answer)}</TexI>
                    </>
                  )}
                </div>
                {!r.ok && r.type && <div className="mt-1 text-sm text-rose-300">{ERROR_LABEL[r.type]}{r.msg ? ' – ' : ''}{r.msg && <TexI>{r.msg}</TexI>}</div>}
                <details className="mt-2 rounded-xl bg-[#0d141c] p-3" open={!r.ok}>
                  <summary className="cursor-pointer text-sm font-semibold text-mute">Lösungsweg</summary>
                  <Tex className="mt-2">{q.loesung}</Tex>
                </details>
              </div>
            </div>
          </Card>
        )
      })}
      <Btn onClick={onBack}>Zurück zur Auswahl</Btn>
    </div>
  )
}

function shownInput(q: ExamQuestion, v: string | undefined) {
  if (!v) return ''
  if (q.answer.kind === 'choice') return q.answer.options[Number(v)] ?? v
  return v
}
