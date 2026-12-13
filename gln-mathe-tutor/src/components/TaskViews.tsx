import { useMemo, useRef, useState } from 'react'
import type { Part, QuizItem, Step, Task } from '../data/types'
import { ERROR_LABEL } from '../data/types'
import type { CheckResult } from '../lib/check'
import { resolveErrors, saveTask } from '../lib/store'
import { AnswerInput, answerTex, checkAndLog } from './AnswerInput'
import { Graph } from './Graph'
import { Icon } from './icons'
import { StepQuestion, type Outcome } from './StepQuestion'
import { Tex, TexI } from './Tex'
import { Badge, Bar, Btn, Callout, Card, QA } from './ui'

const MOD_NR: Record<string, number> = { m1: 1, m2: 2, m3: 3, m4: 4, m5: 5, m6: 6, m7: 7 }

export function TaskBadges({ task }: { task: Task }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {task.original ? <Badge tone="tq">Originalaufgabe</Badge> : task.erweitert ? <Badge tone="acc">Original-Funktion, Frage ergänzt</Badge> : <Badge tone="warn">Neue Aufgabe</Badge>}
      <Badge>Modul {MOD_NR[task.module]}</Badge>
    </div>
  )
}

/** task title, source, notes about the original, text and graph */
export function TaskHeader({ task, compact }: { task: Task; compact?: boolean }) {
  return (
    <Card className="fade-in">
      <TaskBadges task={task} />
      <h2 className="mt-2 text-xl font-bold text-white">{task.title}</h2>
      <div className="mt-0.5 text-sm text-mute">{task.quelle}</div>
      {task.hinweis && !compact && (
        <div className="mt-3">
          <Callout tone="warn" title="Hinweis zur Vorlage">
            <Tex>{task.hinweis}</Tex>
          </Callout>
        </div>
      )}
      <Tex className="mt-3 text-[16px]">{task.text}</Tex>
      {task.graph && <Graph spec={task.graph} className="mt-3" />}
    </Card>
  )
}

const flatSteps = (parts: Part[]) =>
  parts.flatMap((part) => part.steps.map((step, i) => ({ part, step, first: i === 0 })))

function hintsOf(step: Step) {
  const h: { label: string; text: string }[] = []
  h.push({ label: 'Warum machen wir das?', text: step.warum })
  if (step.formel) h.push({ label: 'Welche Formel?', text: step.formel })
  if (step.woher) h.push({ label: 'Woher kommen die Zahlen?', text: step.woher })
  for (const x of step.hints ?? []) h.push({ label: 'Tipp', text: x })
  return h
}

function solutionOf(step: Step) {
  return step.rechnung + (step.bedeutung ? `\n\n**Bedeutung:** ${step.bedeutung}` : '')
}

// ───────────────────────── Phase B: worked example ─────────────────────────
export function WorkedView({ parts, onDone }: { task: Task; parts: Part[]; onDone?: () => void }) {
  const flat = useMemo(() => flatSteps(parts), [parts])
  const [shown, setShown] = useState(1)
  const [doneCalled, setDoneCalled] = useState(false)
  const all = shown >= flat.length
  const endRef = useRef<HTMLDivElement>(null)

  const next = () => {
    setShown((s) => Math.min(flat.length, s + 1))
    requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }

  return (
    <div className="space-y-4">
      {flat.slice(0, shown).map(({ part, step, first }, i) => (
        <div key={part.id + step.id} className="space-y-3">
          {first && (
            <div className="fade-in rounded-xl border border-sky-500/25 bg-sky-500/[0.06] p-3.5">
              <span className="font-semibold text-sky-300">{part.label} </span>
              <TexI>{part.frage}</TexI>
            </div>
          )}
          <Card className="fade-in">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky-500 to-teal-400 text-sm font-bold text-slate-950">{i + 1}</span>
              <h3 className="font-semibold text-white">{step.title}</h3>
            </div>
            <div className="mt-3 grid gap-3">
              <QA q="1 · Was machen wir?" a={step.was} />
              <QA q="2 · Warum machen wir das?" a={step.warum} />
              <QA q="3 · Welche Formel?" a={step.formel} color="text-teal-300" />
              <QA q="4 · Woher kommen die Zahlen?" a={step.woher} color="text-teal-300" />
              <div className="rounded-xl bg-[#0d141c] p-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-mute">Rechnung</div>
                <Tex className="mt-1 text-[16px]">{step.rechnung}</Tex>
              </div>
              <QA q="5 · Was bedeutet das Ergebnis?" a={step.bedeutung} color="text-emerald-300" />
              {step.graph && <Graph spec={step.graph} />}
            </div>
          </Card>
        </div>
      ))}
      <div ref={endRef} />
      {!all ? (
        <div className="flex flex-wrap gap-2">
          <Btn onClick={next}>
            Nächster Schritt <Icon name="arrow" className="h-4 w-4" />
          </Btn>
          <Btn variant="ghost" onClick={() => setShown(flat.length)}>
            Alle Schritte zeigen
          </Btn>
          <span className="self-center text-sm text-mute">
            Schritt {shown} von {flat.length}
          </span>
        </div>
      ) : (
        <div className="space-y-3">
          {parts.map((p) => (
            <Callout key={p.id} tone="ok" title={`Ergebnis ${p.label}`}>
              <Tex>{p.ergebnis}</Tex>
            </Callout>
          ))}
          {onDone && !doneCalled && (
            <Btn
              onClick={() => {
                setDoneCalled(true)
                onDone()
              }}
            >
              Verstanden – weiter <Icon name="arrow" className="h-4 w-4" />
            </Btn>
          )}
        </div>
      )}
    </div>
  )
}

// ───────────────────────── Phase C: step by step ─────────────────────────
export function StepPlayer({ task, parts, source, onDone }: { task: Task; parts: Part[]; source: string; onDone?: (score: number) => void }) {
  const flat = useMemo(() => flatSteps(parts), [parts])
  const [i, setI] = useState(0)
  const [outs, setOuts] = useState<(Outcome | 'info')[]>([])
  const [finished, setFinished] = useState(false)
  const cur = flat[i]
  const resolved = outs[i] !== undefined
  const topRef = useRef<HTMLDivElement>(null)

  const finish = (o: (Outcome | 'info')[]) => {
    const graded = o.filter((x) => x !== 'info')
    const score = graded.length ? graded.reduce((s, x) => s + (x === 'first' ? 1 : x === 'later' ? 0.6 : 0), 0) / graded.length : 1
    setFinished(true)
    saveTask(task.id + (parts.length === task.parts.length ? '' : '#' + parts.map((p) => p.id).join(',')), score)
    onDone?.(score)
  }

  const next = () => {
    if (i + 1 >= flat.length) finish(outs)
    else {
      setI(i + 1)
      requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }

  if (finished) {
    const graded = outs.filter((x) => x !== 'info')
    const first = graded.filter((x) => x === 'first').length
    return (
      <div className="space-y-3">
        <Card className="pop">
          <div className="text-lg font-bold text-white">Geschafft! 🎉</div>
          <p className="mt-1 text-mute">
            {first} von {graded.length} Schritten beim ersten Versuch richtig.
          </p>
          <Bar value={graded.length ? first / graded.length : 1} className="mt-3" />
        </Card>
        {parts.map((p) => (
          <Callout key={p.id} tone="ok" title={`Ergebnis ${p.label}`}>
            <Tex>{p.ergebnis}</Tex>
          </Callout>
        ))}
        <Btn
          variant="soft"
          onClick={() => {
            setI(0)
            setOuts([])
            setFinished(false)
          }}
        >
          Noch einmal üben
        </Btn>
      </div>
    )
  }

  const { part, step } = cur
  return (
    <div ref={topRef} className="scroll-mt-20 space-y-3">
      <div className="flex items-center gap-3">
        <Bar value={i / flat.length} />
        <span className="shrink-0 text-sm text-mute">
          {i + 1}/{flat.length}
        </span>
      </div>
      <div className="rounded-xl border border-sky-500/25 bg-sky-500/[0.06] p-3.5">
        <span className="font-semibold text-sky-300">{part.label} </span>
        <TexI>{part.frage}</TexI>
      </div>
      <Card key={part.id + step.id} className="fade-in">
        <div className="text-xs font-semibold uppercase tracking-wide text-teal-300">Schritt: {step.title}</div>
        <Tex className="mt-1 text-[15px] text-mute">{step.was}</Tex>
        <div className="mt-3">
          {step.answer ? (
            <StepQuestion
              key={part.id + step.id}
              frage={step.frage ?? step.title}
              answer={step.answer}
              errType={step.errType}
              known={step.known}
              hints={hintsOf(step)}
              alt={step.alt}
              solution={solutionOf(step)}
              ctx={{ module: task.module, source, ref: task.id, step: `${part.id}/${step.id}` }}
              onResolved={(o) => {
                setOuts((arr) => {
                  const n = [...arr]
                  n[i] = o
                  return n
                })
                if (o === 'first') resolveErrors(task.id, `${part.id}/${step.id}`)
              }}
            />
          ) : (
            <InfoStep
              step={step}
              onSeen={() =>
                setOuts((arr) => {
                  const n = [...arr]
                  n[i] = 'info'
                  return n
                })
              }
            />
          )}
        </div>
        {step.graph && <Graph spec={step.graph} className="mt-3" />}
      </Card>
      {resolved && (
        <Btn onClick={next} className="pop">
          {i + 1 >= flat.length ? 'Fertig' : 'Weiter'} <Icon name="arrow" className="h-4 w-4" />
        </Btn>
      )}
    </div>
  )
}

function InfoStep({ step, onSeen }: { step: Step; onSeen: () => void }) {
  const [seen, setSeen] = useState(false)
  if (!seen)
    return (
      <div className="space-y-2">
        <QA q="Warum?" a={step.warum} />
        <Btn
          variant="soft"
          onClick={() => {
            setSeen(true)
            onSeen()
          }}
        >
          Rechnung zeigen
        </Btn>
      </div>
    )
  return (
    <Callout tone="ok" title="So wird gerechnet">
      <Tex>{solutionOf(step)}</Tex>
    </Callout>
  )
}

// ───────────────────────── Phase D/E: solve alone ─────────────────────────
type Q = { key: string; part: Part; step: Step }

export function SolveAlone({
  task,
  parts,
  source,
  helpLabel = 'Hilfe anfordern',
  onDone,
}: {
  task: Task
  parts: Part[]
  source: string
  helpLabel?: string
  onDone?: (score: number) => void
}) {
  const qs: Q[] = useMemo(() => parts.flatMap((part) => part.steps.filter((s) => s.answer).map((step) => ({ key: `${part.id}/${step.id}`, part, step }))), [parts])
  const [inp, setInp] = useState<Record<string, string>>({})
  const [help, setHelp] = useState<Record<string, boolean>>({})
  const [res, setRes] = useState<Record<string, CheckResult> | null>(null)
  const answered = qs.filter((q) => (inp[q.key] ?? '').trim() !== '').length

  const submit = () => {
    const out: Record<string, CheckResult> = {}
    let score = 0
    for (const q of qs) {
      const r = checkAndLog({ answer: q.step.answer!, errType: q.step.errType, known: q.step.known }, inp[q.key] ?? '', { module: task.module, source, ref: task.id, step: q.key })
      out[q.key] = r
      if (r.ok) {
        score += help[q.key] ? 0.75 : 1
        if (!help[q.key]) resolveErrors(task.id, q.key)
      }
    }
    const s = qs.length ? score / qs.length : 1
    setRes(out)
    saveTask(task.id + (parts.length === task.parts.length ? '' : '#' + parts.map((p) => p.id).join(',')), s)
    onDone?.(s)
  }

  const okCount = res ? qs.filter((q) => res[q.key]?.ok).length : 0
  let n = 0
  return (
    <div className="space-y-4">
      {!res && (
        <Callout tone="info" title="Jetzt löst du alleine">
          Beantworte alle Fragen. Du bekommst keine Hilfe, außer du fragst danach. Danach siehst du, welche Schritte richtig oder falsch waren.
        </Callout>
      )}
      {res && (
        <Card className="pop">
          <div className="text-lg font-bold text-white">
            {okCount} von {qs.length} Schritten richtig
          </div>
          <Bar value={okCount / Math.max(1, qs.length)} className="mt-2" />
          <p className="mt-2 text-sm text-mute">Unten siehst du bei jedem Schritt, ob er stimmt, und den richtigen Rechenweg.</p>
        </Card>
      )}
      {parts.map((part) => (
        <Card key={part.id}>
          <div className="mb-3">
            <span className="font-semibold text-sky-300">{part.label} </span>
            <TexI>{part.frage}</TexI>
          </div>
          <div className="space-y-5">
            {part.steps
              .filter((s) => s.answer)
              .map((step) => {
                const key = `${part.id}/${step.id}`
                const r = res?.[key]
                n++
                return (
                  <div key={key} className="border-t border-line pt-4 first:border-0 first:pt-0">
                    <div className="flex items-start gap-2">
                      <span className={'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ' + (r ? (r.ok ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white') : 'bg-panel2 text-mute')}>
                        {r ? <Icon name={r.ok ? 'check' : 'x'} className="h-3.5 w-3.5" /> : n}
                      </span>
                      <Tex className="text-[15px] font-medium text-white">{step.frage ?? step.title}</Tex>
                    </div>
                    <div className="mt-2 pl-8">
                      <AnswerInput
                        answer={step.answer!}
                        value={inp[key] ?? ''}
                        onChange={(v) => setInp((s) => ({ ...s, [key]: v }))}
                        disabled={!!res}
                        status={r ? (r.ok ? 'ok' : 'bad') : null}
                      />
                      {!res && !help[key] && (
                        <button type="button" className="mt-2 text-sm text-mute underline-offset-2 hover:text-sky-300 hover:underline" onClick={() => setHelp((h) => ({ ...h, [key]: true }))}>
                          {helpLabel}
                        </button>
                      )}
                      {help[key] && !res && (
                        <div className="mt-2">
                          <Callout tone="tip" title="Hilfe">
                            <Tex>{step.was + (step.formel ? `\n\n**Formel:** ${step.formel}` : '')}</Tex>
                          </Callout>
                        </div>
                      )}
                      {r && (
                        <div className="fade-in mt-2 space-y-2">
                          {!r.ok && (
                            <div className="text-sm">
                              <span className="font-semibold text-rose-300">{r.type ? ERROR_LABEL[r.type] : 'Falsch'}</span>
                              {r.msg && (
                                <>
                                  {' – '}
                                  <TexI>{r.msg}</TexI>
                                </>
                              )}
                              {r.empty && ' (keine Antwort)'}
                              <div className="mt-1 text-amber-200">
                                Richtig: <TexI>{answerTex(step.answer!)}</TexI>
                              </div>
                            </div>
                          )}
                          <details className="rounded-xl bg-[#0d141c] p-3" open={!r.ok}>
                            <summary className="cursor-pointer text-sm font-semibold text-mute">Rechenweg</summary>
                            <Tex className="mt-2">{solutionOf(step)}</Tex>
                          </details>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
          </div>
          {res && (
            <div className="mt-4">
              <Callout tone="ok" title={`Ergebnis ${part.label}`}>
                <Tex>{part.ergebnis}</Tex>
              </Callout>
            </div>
          )}
        </Card>
      ))}
      {!res ? (
        <div className="flex flex-wrap items-center gap-3">
          <Btn onClick={submit}>Abgeben und auswerten</Btn>
          <span className="text-sm text-mute">
            {answered} von {qs.length} beantwortet
          </span>
        </div>
      ) : (
        <Btn
          variant="soft"
          onClick={() => {
            setRes(null)
            setInp({})
            setHelp({})
          }}
        >
          Nochmal versuchen
        </Btn>
      )}
    </div>
  )
}

// ───────────────────────── Phase F: test ─────────────────────────
const LEVEL_LABEL = { leicht: 'Leicht', mittel: 'Mittel', gln: 'GLN-Niveau' } as const

export function QuizRun({ items, source, module, onDone }: { items: QuizItem[]; source: string; module: Task['module']; onDone?: (score: number) => void }) {
  const [inp, setInp] = useState<Record<string, string>>({})
  const [res, setRes] = useState<Record<string, CheckResult> | null>(null)
  const answered = items.filter((q) => (inp[q.id] ?? '').trim() !== '').length

  const submit = () => {
    const out: Record<string, CheckResult> = {}
    for (const q of items) out[q.id] = checkAndLog(q, inp[q.id] ?? '', { module, source, ref: `quiz-${module}`, step: q.id })
    setRes(out)
    const s = items.filter((q) => out[q.id].ok).length / items.length
    onDone?.(s)
  }
  const ok = res ? items.filter((q) => res[q.id].ok).length : 0

  return (
    <div className="space-y-4">
      {!res ? (
        <Callout tone="info" title="Test: 3 leichte, 3 mittlere, 2 GLN-Aufgaben">
          Die Lösungen siehst du erst nach dem Abgeben.
        </Callout>
      ) : (
        <Card className="pop">
          <div className="text-lg font-bold text-white">
            {ok} von {items.length} richtig ({Math.round((ok / items.length) * 100)} %)
          </div>
          <Bar value={ok / items.length} className="mt-2" />
          <p className="mt-2 text-sm text-mute">{ok / items.length >= 0.75 ? 'Stark! Dieses Thema sitzt.' : 'Schau dir die Lösungen unten an und wiederhole die Fehler in der Fehleranalyse.'}</p>
        </Card>
      )}
      {items.map((q, i) => {
        const r = res?.[q.id]
        return (
          <Card key={q.id}>
            <div className="mb-2 flex items-center gap-2">
              <span className={'grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ' + (r ? (r.ok ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white') : 'bg-panel2 text-mute')}>
                {r ? <Icon name={r.ok ? 'check' : 'x'} className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <Badge tone={q.level === 'gln' ? 'warn' : q.level === 'mittel' ? 'acc' : 'mute'}>{LEVEL_LABEL[q.level]}</Badge>
              {q.quelle && <span className="text-xs text-mute">{q.quelle}</span>}
            </div>
            <Tex className="text-[16px] text-white">{q.frage}</Tex>
            {q.graph && <Graph spec={q.graph} className="mt-3" />}
            <div className="mt-3">
              <AnswerInput answer={q.answer} value={inp[q.id] ?? ''} onChange={(v) => setInp((s) => ({ ...s, [q.id]: v }))} disabled={!!res} status={r ? (r.ok ? 'ok' : 'bad') : null} />
            </div>
            {r && (
              <div className="fade-in mt-3 space-y-2">
                {!r.ok && (
                  <div className="text-sm">
                    <span className="font-semibold text-rose-300">{r.type ? ERROR_LABEL[r.type] : 'Falsch'}</span>
                    {r.msg && (
                      <>
                        {' – '}
                        <TexI>{r.msg}</TexI>
                      </>
                    )}
                    <div className="mt-1 text-amber-200">
                      Richtig: <TexI>{answerTex(q.answer)}</TexI>
                    </div>
                  </div>
                )}
                <Callout tone={r.ok ? 'ok' : 'info'} title="Lösung">
                  <Tex>{q.loesung}</Tex>
                </Callout>
              </div>
            )}
          </Card>
        )
      })}
      {!res ? (
        <div className="flex flex-wrap items-center gap-3">
          <Btn onClick={submit}>Test abgeben</Btn>
          <span className="text-sm text-mute">
            {answered} von {items.length} beantwortet
          </span>
        </div>
      ) : (
        <Btn
          variant="soft"
          onClick={() => {
            setRes(null)
            setInp({})
          }}
        >
          Test wiederholen
        </Btn>
      )}
    </div>
  )
}
