import { useState } from 'react'
import { GEN_FOR_ERROR, type Drill, type Generator } from '../data/generators'
import type { ErrorType } from '../data/types'
import { getState, recordDrill, update } from '../lib/store'
import { Graph } from './Graph'
import { Icon } from './icons'
import { StepQuestion, type Outcome } from './StepQuestion'
import { Tex } from './Tex'
import { Bar, Btn, Callout, Card } from './ui'

function newDrill(g: Generator): Drill {
  // a generator could in theory produce a degenerate case – try again then
  for (let k = 0; k < 20; k++) {
    try {
      const d = g.make()
      if (d.chk()) return d
    } catch {
      /* try again */
    }
  }
  return g.make()
}

/** mark the oldest open error that this exercise type trains as resolved */
function resolveByDrill(genId: string) {
  const types = (Object.keys(GEN_FOR_ERROR) as ErrorType[]).filter((t) => GEN_FOR_ERROR[t].includes(genId))
  const open = getState()
    .errors.filter((e) => !e.resolved && types.includes(e.type))
    .sort((a, b) => a.ts - b.ts)[0]
  if (open) update((s) => ({ ...s, errors: s.errors.map((e) => (e.id === open.id ? { ...e, resolved: true } : e)) }))
  return !!open
}

export function DrillPlayer({ gen }: { gen: Generator }) {
  const [drill, setDrill] = useState(() => newDrill(gen))
  const [n, setN] = useState(0) // drill counter (for keys)
  const [i, setI] = useState(0)
  const [outs, setOuts] = useState<Outcome[]>([])
  const [fixed, setFixed] = useState(false)
  const finished = i >= drill.steps.length
  const resolved = outs[i] !== undefined

  const again = () => {
    setDrill(newDrill(gen))
    setN((x) => x + 1)
    setI(0)
    setOuts([])
    setFixed(false)
  }

  const next = () => {
    const ni = i + 1
    setI(ni)
    if (ni >= drill.steps.length) {
      const perfect = outs.every((o) => o === 'first')
      recordDrill(gen.id, perfect)
      if (perfect) setFixed(resolveByDrill(gen.id))
    }
  }

  const st = drill.steps[Math.min(i, drill.steps.length - 1)]
  return (
    <div className="space-y-4">
      <Card key={n} className="fade-in">
        <Tex className="text-[16px] text-white">{drill.text}</Tex>
        {drill.graph && <Graph spec={drill.graph} className="mt-3" />}
      </Card>

      {!finished ? (
        <>
          <div className="flex items-center gap-3">
            <Bar value={i / drill.steps.length} />
            <span className="shrink-0 text-sm text-mute">
              {i + 1}/{drill.steps.length}
            </span>
          </div>
          <Card key={`${n}-${i}`} className="fade-in">
            <StepQuestion
              frage={st.frage}
              answer={st.answer}
              errType={st.errType}
              known={st.known}
              hints={st.tipp ? [{ label: 'Tipp', text: st.tipp }] : []}
              solution=""
              ctx={{ module: gen.module, source: 'Übung', ref: `uebung-${gen.id}`, step: String(i) }}
              onResolved={(o) =>
                setOuts((arr) => {
                  const c = [...arr]
                  c[i] = o
                  return c
                })
              }
            />
          </Card>
          {resolved && (
            <Btn onClick={next} className="pop">
              {i + 1 >= drill.steps.length ? 'Fertig' : 'Weiter'} <Icon name="arrow" className="h-4 w-4" />
            </Btn>
          )}
        </>
      ) : (
        <>
          <Card className="pop">
            <div className="text-lg font-bold text-white">
              {outs.filter((o) => o === 'first').length} von {drill.steps.length} beim ersten Versuch richtig
            </div>
            {fixed && <p className="mt-1 text-sm text-emerald-300">Super – ein offener Fehler in der Fehleranalyse ist jetzt als behoben markiert.</p>}
          </Card>
          <Callout tone="ok" title="Komplette Lösung">
            <Tex>{drill.loesung}</Tex>
          </Callout>
          <Btn onClick={again}>
            Neue Aufgabe <Icon name="arrow" className="h-4 w-4" />
          </Btn>
        </>
      )}
    </div>
  )
}
