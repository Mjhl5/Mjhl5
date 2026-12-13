import { Bar, Card, PageHead } from '../components/ui'
import { modules } from '../data/modules'
import { PHASES, phaseDone } from '../lib/recommend'
import { go } from '../lib/route'
import { mastery, useStore } from '../lib/store'

export default function Themen() {
  const mod = useStore((s) => s.mod)
  return (
    <div>
      <PageHead title="Themen lernen" sub="Jedes Thema hat 6 Phasen: verstehen → vorrechnen → mitmachen → alleine → neue Aufgabe → Test." />
      <div className="grid gap-3 sm:grid-cols-2">
        {modules.map((m) => {
          const p = mod[m.id]
          const v = mastery(p)
          return (
            <button key={m.id} type="button" onClick={() => go(`modul-${m.id}`)} className="text-left">
              <Card className="h-full transition hover:border-acc/50">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-500/25 to-teal-400/20 text-lg font-bold text-teal-200">{m.nr}</span>
                  <div className="min-w-0">
                    <div className="font-semibold text-white">{m.title}</div>
                    <div className="text-sm text-mute">{m.short}</div>
                  </div>
                </div>
                <div className="mt-3 flex gap-1">
                  {PHASES.map((ph) => (
                    <span key={ph.id} title={ph.label} className={'h-1.5 flex-1 rounded-full ' + (phaseDone(p, ph.id) ? 'bg-teal-400' : 'bg-panel2')} />
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <Bar value={v} />
                  <span className="text-sm text-mute">{Math.round(v * 100)}%</span>
                </div>
                <div className="mt-2 text-xs text-slate-500">{m.quellen}</div>
              </Card>
            </button>
          )
        })}
      </div>
    </div>
  )
}
