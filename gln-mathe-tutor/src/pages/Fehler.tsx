import { useState } from 'react'
import { Icon } from '../components/icons'
import { TexI, Tex } from '../components/Tex'
import { Badge, Btn, Callout, Card, PageHead } from '../components/ui'
import { GEN_FOR_ERROR, generatorById } from '../data/generators'
import { moduleById } from '../data/modules'
import { taskById } from '../data/tasks'
import { ERROR_LABEL, ERROR_TIP, type ErrorType } from '../data/types'
import { go } from '../lib/route'
import { update, useStore } from '../lib/store'

export default function Fehler() {
  const errors = useStore((s) => s.errors)
  const [filter, setFilter] = useState<'open' | 'all'>('open')
  const open = errors.filter((e) => !e.resolved)
  const counts = new Map<ErrorType, { open: number; all: number }>()
  for (const e of errors) {
    const c = counts.get(e.type) ?? { open: 0, all: 0 }
    c.all++
    if (!e.resolved) c.open++
    counts.set(e.type, c)
  }
  const types = [...counts.entries()].sort((a, b) => b[1].open - a[1].open || b[1].all - a[1].all)
  const maxAll = Math.max(1, ...types.map(([, c]) => c.all))
  const list = (filter === 'open' ? open : errors).slice(0, 60)
  const resolve = (id: string) => update((s) => ({ ...s, errors: s.errors.map((e) => (e.id === id ? { ...e, resolved: true } : e)) }))

  return (
    <div>
      <PageHead title="Fehleranalyse" sub="Jeder Fehler wird eingeordnet und lokal gespeichert. Übe gezielt – ein Fehler gilt als behoben, wenn du eine passende Aufgabe fehlerfrei löst." />
      {errors.length === 0 ? (
        <Callout tone="info" title="Noch keine Fehler">
          Sobald du in einer Aufgabe etwas Falsches eingibst, erscheint es hier mit Erklärung und passenden Wiederholungsaufgaben.
        </Callout>
      ) : (
        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 font-semibold text-white">Deine Fehlertypen</h2>
            <div className="space-y-3">
              {types.map(([t, c]) => (
                <div key={t}>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-ink">{ERROR_LABEL[t]}</span>
                    <span className="text-mute">
                      {c.open} offen · {c.all} gesamt
                    </span>
                  </div>
                  <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-panel2">
                    <div className="h-full bg-rose-400" style={{ width: `${(c.open / maxAll) * 100}%` }} />
                    <div className="h-full bg-emerald-500/60" style={{ width: `${((c.all - c.open) / maxAll) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-4 text-xs text-mute">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-400" /> offen</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500/60" /> behoben</span>
            </div>
          </Card>

          {types.some(([, c]) => c.open > 0) && (
            <Card>
              <h2 className="mb-1 font-semibold text-white">Wiederholungsaufgaben für dich</h2>
              <p className="mb-3 text-sm text-mute">Passend zu deinen häufigsten offenen Fehlern.</p>
              <div className="space-y-3">
                {types
                  .filter(([, c]) => c.open > 0)
                  .slice(0, 4)
                  .map(([t]) => (
                    <div key={t} className="rounded-xl bg-panel2 p-3">
                      <div className="font-medium text-white">{ERROR_LABEL[t]}</div>
                      <Tex className="mt-1 text-sm text-mute">{ERROR_TIP[t]}</Tex>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {GEN_FOR_ERROR[t].map((gid) => (
                          <Btn key={gid} small variant="soft" onClick={() => go('uebung-' + gid)}>
                            <Icon name="dumbbell" className="h-4 w-4" /> {generatorById[gid].title}
                          </Btn>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </Card>
          )}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold text-white">Fehlerliste</h2>
              <div className="flex gap-1 rounded-xl border border-line bg-panel p-1 text-sm">
                {(['open', 'all'] as const).map((f) => (
                  <button key={f} type="button" onClick={() => setFilter(f)} className={'rounded-lg px-2.5 py-1 ' + (filter === f ? 'bg-panel2 text-white' : 'text-mute')}>
                    {f === 'open' ? `Offen (${open.length})` : `Alle (${errors.length})`}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              {list.map((e) => {
                const t = taskById[e.ref]
                const where = t ? t.title : e.ref.startsWith('quiz-') ? `Test ${moduleById[e.ref.slice(5) as keyof typeof moduleById]?.title ?? ''}` : e.ref.startsWith('uebung-') ? `Übung ${generatorById[e.ref.slice(7)]?.title ?? ''}` : e.ref
                return (
                  <Card key={e.id} className="!p-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={e.resolved ? 'ok' : 'bad'}>{ERROR_LABEL[e.type]}</Badge>
                      <span className="text-xs text-mute">
                        {e.source} · {where} · {new Date(e.ts).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                    </div>
                    <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                      <div>
                        <span className="text-mute">Deine Antwort: </span>
                        <TexI className="text-rose-200">{e.input}</TexI>
                      </div>
                      <div>
                        <span className="text-mute">Richtig: </span>
                        <TexI className="text-emerald-200">{e.expected}</TexI>
                      </div>
                    </div>
                    {e.msg && <Tex className="mt-1 text-sm text-ink/90">{e.msg}</Tex>}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {t && (
                        <Btn small variant="soft" onClick={() => go('aufgabe-' + t.id)}>
                          Aufgabe nochmal
                        </Btn>
                      )}
                      {GEN_FOR_ERROR[e.type][0] && (
                        <Btn small variant="soft" onClick={() => go('uebung-' + GEN_FOR_ERROR[e.type][0])}>
                          Ähnlich üben
                        </Btn>
                      )}
                      {!e.resolved && (
                        <Btn small variant="ghost" onClick={() => resolve(e.id)}>
                          <Icon name="check" className="h-4 w-4" /> Verstanden
                        </Btn>
                      )}
                    </div>
                  </Card>
                )
              })}
              {list.length === 0 && <p className="text-sm text-mute">Keine offenen Fehler. Stark!</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
