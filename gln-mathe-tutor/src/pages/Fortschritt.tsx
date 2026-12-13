import { useState } from 'react'
import { Icon } from '../components/icons'
import { Badge, Bar, Btn, Card, fmtMin, PageHead } from '../components/ui'
import { generators } from '../data/generators'
import { modules } from '../data/modules'
import { PHASES, overall, phaseDone } from '../lib/recommend'
import { go } from '../lib/route'
import { mastery, resetAll, storageOk, useStore } from '../lib/store'

export default function Fortschritt() {
  const s = useStore((x) => x)
  const [confirm, setConfirm] = useState(false)
  const days = Object.entries(s.time.days).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7)
  return (
    <div className="space-y-4">
      <PageHead title="Lernfortschritt" sub={`Insgesamt ${Math.round(overall(s) * 100)} % beherrscht · Lernzeit ${fmtMin(s.time.total)}`} />
      <Card>
        <h2 className="mb-3 font-semibold text-white">Themen und Phasen</h2>
        <div className="space-y-4">
          {modules.map((m) => {
            const p = s.mod[m.id]
            return (
              <div key={m.id}>
                <div className="flex items-center justify-between gap-2">
                  <button type="button" onClick={() => go('modul-' + m.id)} className="text-left text-[15px] text-ink hover:text-sky-300">
                    {m.nr}. {m.title}
                  </button>
                  <span className="text-sm text-mute">{Math.round(mastery(p) * 100)} %</span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {PHASES.map((ph) => {
                    const v = p?.[ph.id]
                    const d = phaseDone(p, ph.id)
                    return (
                      <Badge key={ph.id} tone={d ? (typeof v === 'number' && v < 0.6 ? 'warn' : 'ok') : 'mute'}>
                        {ph.id} {ph.label}
                        {typeof v === 'number' ? ` ${Math.round(v * 100)}%` : ''}
                      </Badge>
                    )
                  })}
                </div>
                <div className="mt-1 text-xs text-mute">Lernzeit: {fmtMin(s.time.mods[m.id] ?? 0)}</div>
              </div>
            )
          })}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-semibold text-white">Lernzeit pro Tag</h2>
          {days.length === 0 ? (
            <p className="text-sm text-mute">Noch keine Lernzeit gemessen.</p>
          ) : (
            <div className="space-y-2">
              {days.map(([d, sec]) => (
                <div key={d} className="grid grid-cols-[6rem_1fr_4.5rem] items-center gap-2 text-sm">
                  <span className="text-mute">{new Date(d + 'T12:00').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })}</span>
                  <Bar value={sec / Math.max(...days.map(([, v]) => v))} />
                  <span className="text-right text-ink">{fmtMin(sec)}</span>
                </div>
              ))}
            </div>
          )}
          <p className="mt-3 text-xs text-mute">Gezählt wird nur, wenn die App sichtbar ist und du in den letzten 2 Minuten etwas gemacht hast.</p>
        </Card>
        <Card>
          <h2 className="mb-2 font-semibold text-white">Übungen</h2>
          <div className="space-y-1.5 text-sm">
            {generators.filter((g) => s.drills[g.id]).length === 0 && <p className="text-mute">Noch keine Übungen gemacht.</p>}
            {generators
              .filter((g) => s.drills[g.id])
              .map((g) => (
                <div key={g.id} className="flex justify-between">
                  <span className="text-ink">{g.title}</span>
                  <span className="text-mute">
                    {s.drills[g.id].ok} von {s.drills[g.id].n} fehlerfrei
                  </span>
                </div>
              ))}
          </div>
          <h2 className="mb-2 mt-4 font-semibold text-white">Prüfungen</h2>
          {s.exams.length === 0 ? (
            <p className="text-sm text-mute">Noch keine Prüfungssimulation.</p>
          ) : (
            <div className="space-y-1.5 text-sm">
              {s.exams.slice(0, 5).map((e) => (
                <div key={e.ts} className="flex justify-between">
                  <span className="text-mute">Variante {e.variant}</span>
                  <span className="text-ink">
                    {e.pct} % · Note ≈ {e.grade}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="font-semibold text-white">Daten</h2>
        <p className="mt-1 text-sm text-mute">
          Dein Fortschritt wird nur in diesem Browser auf diesem Gerät gespeichert (localStorage). Nichts wird an einen Server gesendet.
          {!storageOk && ' Achtung: Speichern ist hier gerade nicht möglich.'}
        </p>
        {!confirm ? (
          <Btn variant="soft" className="mt-3" onClick={() => setConfirm(true)}>
            <Icon name="x" className="h-4 w-4" /> Fortschritt zurücksetzen
          </Btn>
        ) : (
          <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/[0.07] p-3">
            <p className="text-sm text-rose-200">Wirklich alles löschen? Fortschritt, Fehler, Lernzeit und Prüfungen gehen verloren.</p>
            <div className="mt-2 flex gap-2">
              <Btn
                variant="danger"
                small
                onClick={() => {
                  resetAll()
                  setConfirm(false)
                }}
              >
                Ja, alles löschen
              </Btn>
              <Btn variant="soft" small onClick={() => setConfirm(false)}>
                Abbrechen
              </Btn>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
