import { Icon } from '../components/icons'
import { Badge, Card, PageHead } from '../components/ui'
import { allTasks } from '../data/tasks'
import type { Task } from '../data/types'
import { go } from '../lib/route'
import { useStore } from '../lib/store'

const GROUPS: { title: string; sub: string; test: (t: Task) => boolean }[] = [
  { title: 'ILA-Woche 3', sub: 'S. 101–108', test: (t) => t.id.startsWith('ila-') },
  { title: 'Script Mathe – Flächen zwischen Graphen', sub: 'S. 109–113', test: (t) => /^s[123]/.test(t.id) },
  { title: 'Script Mathe – Integralrechnung im Sachzusammenhang', sub: 'S. 114–119', test: (t) => t.id.startsWith('s-') },
  { title: 'Ergänzte Fragen zu Original-Funktionen', sub: 'Die Funktion stammt aus deinen Unterlagen, die Frage wurde ergänzt.', test: (t) => t.id.startsWith('x-') },
  { title: 'Neue Aufgaben im GLN-Stil', sub: 'Erst nach den Originalen bearbeiten.', test: (t) => t.id.startsWith('n-') },
]

export default function Aufgaben() {
  const tasks = useStore((s) => s.tasks)
  return (
    <div>
      <PageHead title="Originalaufgaben" sub="Alle Aufgaben aus deinen Unterlagen – mit Originalzahlen. Jede Aufgabe kannst du vorrechnen lassen, Schritt für Schritt lösen oder alleine lösen." />
      <div className="space-y-6">
        {GROUPS.map((g) => (
          <section key={g.title}>
            <h2 className="font-semibold text-white">{g.title}</h2>
            <p className="mb-2 text-sm text-mute">{g.sub}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {allTasks.filter(g.test).map((t) => {
                const sc = Object.entries(tasks)
                  .filter(([k]) => k === t.id || k.startsWith(t.id + '#'))
                  .reduce((a, [, v]) => Math.max(a, v.score), -1)
                return (
                  <button key={t.id} type="button" onClick={() => go('aufgabe-' + t.id)} className="text-left">
                    <Card className="flex h-full items-center gap-3 !p-3.5 transition hover:border-acc/50">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-white">{t.title}</div>
                        <div className="truncate text-xs text-mute">{t.quelle}</div>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          <Badge>Modul {t.module.slice(1)}</Badge>
                          {t.hinweis && <Badge tone="warn">Hinweis</Badge>}
                          {sc >= 0 && <Badge tone={sc >= 0.75 ? 'ok' : 'acc'}>{Math.round(sc * 100)} %</Badge>}
                        </div>
                      </div>
                      <Icon name="arrow" className="h-5 w-5 shrink-0 text-mute" />
                    </Card>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
