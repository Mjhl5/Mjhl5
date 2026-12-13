import { useState, type ReactNode } from 'react'
import { AnswerInput, answerTex } from '../components/AnswerInput'
import { Graph } from '../components/Graph'
import { Icon } from '../components/icons'
import { QuizRun, SolveAlone, StepPlayer, TaskHeader, WorkedView } from '../components/TaskViews'
import { Tex, TexI } from '../components/Tex'
import { Bar, Btn, Callout, Card } from '../components/ui'
import { moduleById } from '../data/modules'
import { taskById } from '../data/tasks'
import type { ExplainBlock, ModuleId, Part, Ref, Task } from '../data/types'
import { check, type CheckResult } from '../lib/check'
import { PHASES, nextPhase, phaseDone } from '../lib/recommend'
import { go } from '../lib/route'
import { mastery, setPhase, useStore, type Phase } from '../lib/store'

export default function Modul({ id, phase }: { id: ModuleId; phase?: string }) {
  const m = moduleById[id]
  const prog = useStore((s) => s.mod[id])
  if (!m) return <p>Modul nicht gefunden.</p>
  const ph = (PHASES.some((p) => p.id === phase) ? phase : nextPhase(prog)) as Phase
  const idx = PHASES.findIndex((p) => p.id === ph)
  const nextPh = PHASES[idx + 1]
  const goPhase = (p: Phase) => go(`modul-${id}-${p.toLowerCase()}`)

  const doneBanner = (text: string) => (
    <div className="pop mt-5">
      <Callout tone="ok" title={`Phase ${ph} geschafft!`}>
        <p>{text}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {nextPh ? (
            <Btn onClick={() => goPhase(nextPh.id)}>
              Weiter zu Phase {nextPh.id}: {nextPh.label} <Icon name="arrow" className="h-4 w-4" />
            </Btn>
          ) : (
            <Btn onClick={() => go('themen')}>Zurück zu den Themen</Btn>
          )}
        </div>
      </Callout>
    </div>
  )

  let body: ReactNode
  switch (ph) {
    case 'A':
      body = <ExplainPhase key={id} blocks={m.explain} onDone={() => setPhase(id, 'A', true)} done={doneBanner('Du kennst jetzt die Idee. Jetzt rechne ich dir eine Originalaufgabe vor.')} />
      break
    case 'B':
      body = (
        <RefRunner
          key={id + 'B'}
          refs={m.B}
          render={(t, parts, onDone) => <WorkedView task={t} parts={parts} onDone={() => onDone(1)} />}
          onAllDone={() => setPhase(id, 'B', true)}
          done={doneBanner('Jetzt rechnest du selbst – Schritt für Schritt, ich prüfe jeden Schritt.')}
        />
      )
      break
    case 'C':
      body = (
        <RefRunner
          key={id + 'C'}
          refs={m.C}
          render={(t, parts, onDone) => <StepPlayer task={t} parts={parts} source={`Modul ${m.nr} · Mitmachen`} onDone={onDone} />}
          onAllDone={() => setPhase(id, 'C', true)}
          done={doneBanner('Super. Jetzt löst du eine Originalaufgabe ganz alleine.')}
        />
      )
      break
    case 'D':
      body = (
        <RefRunner
          key={id + 'D'}
          refs={m.D}
          render={(t, parts, onDone) => <SolveAlone task={t} parts={parts} source={`Modul ${m.nr} · Alleine`} onDone={onDone} />}
          onAllDone={(sc) => setPhase(id, 'D', avg(sc))}
          done={doneBanner('Als Nächstes kommt eine neue, ähnliche Aufgabe im GLN-Stil.')}
        />
      )
      break
    case 'E':
      body = (
        <RefRunner
          key={id + 'E'}
          refs={m.E}
          render={(t, parts, onDone) => <SolveAlone task={t} parts={parts} source={`Modul ${m.nr} · Neue Aufgabe`} helpLabel="Tipp anzeigen" onDone={onDone} />}
          onAllDone={(sc) => setPhase(id, 'E', avg(sc))}
          done={doneBanner('Zum Schluss der Test: 3 leichte, 3 mittlere und 2 GLN-Aufgaben.')}
        />
      )
      break
    case 'F':
      body = <QuizRun key={id + 'F'} items={m.quiz} source={`Modul ${m.nr} · Test`} module={id} onDone={(s) => setPhase(id, 'F', s)} />
      break
  }

  return (
    <div>
      <button type="button" onClick={() => go('themen')} className="mb-3 inline-flex items-center gap-1.5 text-sm text-mute hover:text-ink">
        <Icon name="back" className="h-4 w-4" /> Alle Themen
      </button>
      <div className="mb-4">
        <div className="text-sm font-semibold text-teal-300">Modul {m.nr}</div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{m.title}</h1>
        <div className="mt-1 text-sm text-mute">Quelle: {m.quellen}</div>
        <div className="mt-3 flex items-center gap-3">
          <Bar value={mastery(prog)} />
          <span className="shrink-0 text-sm text-mute">{Math.round(mastery(prog) * 100)} % beherrscht</span>
        </div>
      </div>

      <details className="mb-4 rounded-xl border border-line bg-panel px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-ink">Was du hier lernst</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-mute">
          {m.ziele.map((z) => (
            <li key={z}>
              <TexI>{z}</TexI>
            </li>
          ))}
        </ul>
      </details>

      {/* phase stepper */}
      <div className="-mx-4 mb-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex min-w-max gap-1.5 sm:grid sm:min-w-0 sm:grid-cols-6">
          {PHASES.map((p) => {
            const active = p.id === ph
            const d = phaseDone(prog, p.id)
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => goPhase(p.id)}
                aria-current={active ? 'step' : undefined}
                className={
                  'flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition ' +
                  (active ? 'border-sky-400/60 bg-sky-500/15 text-white' : d ? 'border-teal-500/30 bg-teal-500/[0.07] text-teal-200' : 'border-line bg-panel text-mute hover:text-ink')
                }
              >
                <span className={'grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ' + (d ? 'bg-teal-400 text-slate-950' : active ? 'bg-sky-400 text-slate-950' : 'bg-panel2')}>
                  {d ? <Icon name="check" className="h-3.5 w-3.5" /> : p.id}
                </span>
                <span className="whitespace-nowrap">{p.label}</span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="mb-4 text-[15px] text-mute">
        <b className="text-ink">Phase {ph}:</b> {PHASES[idx].long}
      </div>

      <div key={ph}>{body}</div>
    </div>
  )
}

const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0)

function resolveRef(r: Ref): { task: Task; parts: Part[] } {
  const task = taskById[r.task]
  const parts = r.parts ? task.parts.filter((p) => r.parts!.includes(p.id)) : task.parts
  return { task, parts }
}

function RefRunner({
  refs,
  render,
  onAllDone,
  done,
}: {
  refs: Ref[]
  render: (t: Task, parts: Part[], onDone: (score: number) => void) => ReactNode
  onAllDone: (scores: number[]) => void
  done: ReactNode
}) {
  const [i, setI] = useState(0)
  const [scores, setScores] = useState<(number | undefined)[]>([])
  const all = refs.every((_, k) => scores[k] !== undefined)
  const { task, parts } = resolveRef(refs[i])
  return (
    <div className="space-y-4">
      {refs.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {refs.map((r, k) => (
            <button
              key={k}
              type="button"
              onClick={() => setI(k)}
              className={'rounded-full border px-3 py-1 text-sm ' + (k === i ? 'border-sky-400/60 bg-sky-500/15 text-white' : scores[k] !== undefined ? 'border-teal-500/30 text-teal-200' : 'border-line text-mute')}
            >
              {scores[k] !== undefined ? '✓ ' : ''}Aufgabe {k + 1}
              <span className="hidden sm:inline"> · {taskById[r.task].title}</span>
            </button>
          ))}
        </div>
      )}
      <TaskHeader key={'h' + i} task={task} />
      <div key={'b' + i}>
        {render(task, parts, (sc) => {
          const n = [...scores]
          n[i] = sc
          setScores(n)
          if (refs.every((_, k) => n[k] !== undefined)) onAllDone(n as number[])
        })}
      </div>
      {scores[i] !== undefined && i + 1 < refs.length && (
        <Btn onClick={() => setI(i + 1)} className="pop">
          Nächste Aufgabe <Icon name="arrow" className="h-4 w-4" />
        </Btn>
      )}
      {all && done}
    </div>
  )
}

function ExplainPhase({ blocks, onDone, done }: { blocks: ExplainBlock[]; onDone: () => void; done: ReactNode }) {
  const [i, setI] = useState(0)
  const [finished, setFinished] = useState(false)
  const b = blocks[i]
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Bar value={(i + 1) / blocks.length} />
        <span className="shrink-0 text-sm text-mute">
          {i + 1}/{blocks.length}
        </span>
      </div>
      <Card key={i} className="fade-in">
        <h2 className="text-xl font-bold text-white">{b.title}</h2>
        <Tex className="mt-3 text-[16px]">{b.text}</Tex>
        {b.graph && <Graph spec={b.graph} className="mt-4" />}
        {b.merke && (
          <div className="mt-4 rounded-xl border-l-4 border-teal-400 bg-teal-500/[0.07] p-3.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-teal-300">Merke</div>
            <Tex className="mt-1 text-[16px] text-white">{b.merke}</Tex>
          </div>
        )}
        {b.check && <MiniCheck key={'c' + i} c={b.check} />}
      </Card>
      <div className="flex flex-wrap gap-2">
        {i > 0 && (
          <Btn variant="soft" onClick={() => setI(i - 1)}>
            <Icon name="back" className="h-4 w-4" /> Zurück
          </Btn>
        )}
        {i + 1 < blocks.length ? (
          <Btn onClick={() => setI(i + 1)}>
            Weiter <Icon name="arrow" className="h-4 w-4" />
          </Btn>
        ) : (
          !finished && (
            <Btn
              onClick={() => {
                setFinished(true)
                onDone()
              }}
            >
              Verstanden – Phase A abschließen
            </Btn>
          )
        )}
      </div>
      {finished && done}
    </div>
  )
}

function MiniCheck({ c }: { c: NonNullable<ExplainBlock['check']> }) {
  const [v, setV] = useState('')
  const [r, setR] = useState<CheckResult | null>(null)
  const [show, setShow] = useState(false)
  const submit = () => {
    const res = check(c.answer, v)
    setR(res)
    if (res.ok) setShow(true)
  }
  return (
    <div className="mt-4 rounded-xl border border-sky-500/25 bg-sky-500/[0.05] p-3.5">
      <div className="text-xs font-semibold uppercase tracking-wide text-sky-300">Kurz geprüft</div>
      <Tex className="mt-1 text-[15px] text-white">{c.frage}</Tex>
      <div className="mt-2">
        <AnswerInput answer={c.answer} value={v} onChange={(x) => { setV(x); setR(null) }} onSubmit={submit} status={r ? (r.ok ? 'ok' : r.invalid || r.empty ? null : 'bad') : null} disabled={show} />
      </div>
      {!show && (
        <div className="mt-2 flex flex-wrap gap-2">
          <Btn small onClick={submit}>
            Prüfen
          </Btn>
          {r && !r.ok && !r.invalid && !r.empty && (
            <Btn small variant="ghost" onClick={() => setShow(true)}>
              Auflösung zeigen
            </Btn>
          )}
        </div>
      )}
      {r && !r.ok && !show && <div className="mt-2 text-sm text-rose-300">{r.invalid || r.empty ? r.msg ?? 'Gib eine Antwort ein.' : 'Noch nicht – denk an das, was oben steht, und versuch es nochmal.'}</div>}
      {show && (
        <div className="fade-in mt-2 text-[15px]">
          <span className={r?.ok ? 'font-semibold text-emerald-300' : 'font-semibold text-amber-300'}>{r?.ok ? 'Richtig! ' : 'Lösung: '}</span>
          {!r?.ok && <TexI>{answerTex(c.answer) + ' – '}</TexI>}
          <TexI>{c.loesung}</TexI>
        </div>
      )}
    </div>
  )
}
