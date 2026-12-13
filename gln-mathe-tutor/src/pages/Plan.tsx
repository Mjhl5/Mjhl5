import { Icon } from '../components/icons'
import { Badge, Bar, Btn, Card, PageHead } from '../components/ui'
import { PLAN } from '../data/plan'
import { go } from '../lib/route'
import { mastery, update, useStore } from '../lib/store'

export default function Plan() {
  const s = useStore((x) => x)
  const isDone = (id: string, mod?: string) => !!s.plan[id] || (mod ? mastery(s.mod[mod as keyof typeof s.mod]) >= 0.75 : false)
  const total = PLAN.reduce((a, b) => a + b.minutes, 0)
  const left = PLAN.filter((b) => !isDone(b.id, b.module)).reduce((a, b) => a + b.minutes, 0)
  const toggle = (id: string) => update((x) => ({ ...x, plan: { ...x.plan, [id]: !x.plan[id] } }))

  return (
    <div>
      <PageHead title="Lernplan für heute" sub="Die Reihenfolge baut aufeinander auf: zuerst Ableiten, dann die Themen, zum Schluss die Prüfung." />
      <Card className="mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-mute">
            Noch etwa <b className="text-white">{Math.round(left / 6) / 10} h</b> von {Math.round(total / 6) / 10} h
          </span>
          <span className="text-mute">{PLAN.filter((b) => isDone(b.id, b.module)).length} / {PLAN.length} erledigt</span>
        </div>
        <Bar value={1 - left / total} className="mt-2" />
        <p className="mt-3 text-sm text-mute">
          Wenig Zeit? Mach zuerst alle Blöcke mit <Badge tone="bad">Pflicht</Badge>. Plane Pausen ein (alle 45 min 5 min) und schlaf genug – das bringt mehr als eine Nachtschicht.
        </p>
      </Card>
      <ol className="space-y-3">
        {PLAN.map((b, i) => {
          const d = isDone(b.id, b.module)
          return (
            <li key={b.id}>
              <Card className={'flex gap-3 ' + (d ? 'opacity-60' : '')}>
                <button
                  type="button"
                  onClick={() => toggle(b.id)}
                  aria-label={d ? 'Als offen markieren' : 'Als erledigt markieren'}
                  className={'mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border ' + (d ? 'border-emerald-400 bg-emerald-500 text-slate-950' : 'border-line bg-panel2 text-mute')}
                >
                  {d ? <Icon name="check" className="h-4 w-4" /> : <span className="text-xs">{i + 1}</span>}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white">{b.title}</span>
                    <Badge tone={b.prio === 'Pflicht' ? 'bad' : b.prio === 'Wichtig' ? 'acc' : 'mute'}>{b.prio}</Badge>
                    <Badge>{b.minutes} min</Badge>
                  </div>
                  <p className="mt-1 text-sm text-mute">{b.what}</p>
                </div>
                <Btn small variant="soft" onClick={() => go(b.link)} className="self-center">
                  Los
                </Btn>
              </Card>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
