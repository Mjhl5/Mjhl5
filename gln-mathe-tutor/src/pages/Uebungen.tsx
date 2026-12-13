import { DrillPlayer } from '../components/DrillPlayer'
import { Icon } from '../components/icons'
import { Badge, Card, PageHead } from '../components/ui'
import { generatorById, generators } from '../data/generators'
import { moduleById } from '../data/modules'
import { go } from '../lib/route'
import { useStore } from '../lib/store'

export default function Uebungen({ gen }: { gen?: string }) {
  const drills = useStore((s) => s.drills)
  const g = gen ? generatorById[gen] : undefined
  if (g)
    return (
      <div>
        <button type="button" onClick={() => go('uebungen')} className="mb-3 inline-flex items-center gap-1.5 text-sm text-mute hover:text-ink">
          <Icon name="back" className="h-4 w-4" /> Alle Übungen
        </button>
        <PageHead title={g.title} sub={`${g.desc} · Modul ${moduleById[g.module].nr}. Jede Aufgabe hat neue Zahlen.`} />
        <DrillPlayer key={g.id} gen={g} />
      </div>
    )
  return (
    <div>
      <PageHead title="Übungen" sub="Unbegrenzt neue Aufgaben mit zufälligen Zahlen – alle Lösungen werden exakt berechnet. Ideal zum Festigen." />
      <div className="grid gap-2 sm:grid-cols-2">
        {generators.map((x) => {
          const d = drills[x.id]
          return (
            <button key={x.id} type="button" onClick={() => go('uebung-' + x.id)} className="text-left">
              <Card className="flex h-full items-center gap-3 !p-3.5 transition hover:border-acc/50">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-panel2 text-sm font-bold text-sky-300">{moduleById[x.module].nr}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-white">{x.title}</div>
                  <div className="text-sm text-mute">{x.desc}</div>
                </div>
                {d && <Badge tone={d.ok / d.n >= 0.7 ? 'ok' : 'acc'}>{d.ok}/{d.n}</Badge>}
              </Card>
            </button>
          )
        })}
      </div>
    </div>
  )
}
