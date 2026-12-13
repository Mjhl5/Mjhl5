import { Icon } from '../components/icons'
import { TexI } from '../components/Tex'
import { Badge, Bar, Btn, Card, fmtMin, Ring } from '../components/ui'
import { modules } from '../data/modules'
import { ERROR_LABEL } from '../data/types'
import { moduleErrorCounts, overall, recommend } from '../lib/recommend'
import { go } from '../lib/route'
import { mastery, moduleDone, today, useStore } from '../lib/store'

export default function Dashboard() {
  const s = useStore((x) => x)
  const ov = overall(s)
  const done = modules.filter((m) => moduleDone(s.mod[m.id])).length
  const reco = recommend(s)
  const errCount = moduleErrorCounts(s)
  const hard = modules
    .filter((m) => errCount[m.id] > 0)
    .sort((a, b) => errCount[b.id] - errCount[a.id])
    .slice(0, 3)
  const lastErrors = s.errors.slice(0, 4)
  const open = s.errors.filter((e) => !e.resolved).length

  return (
    <div className="space-y-5">
      <div className="fade-in">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Hallo! Morgen ist GLN.</h1>
        <p className="mt-1 text-mute">Wir gehen Schritt für Schritt vor. Verstehen kommt vor Auswendiglernen.</p>
      </div>

      {/* next step */}
      <Card className="fade-in relative overflow-hidden border-sky-500/30">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="text-xs font-semibold uppercase tracking-wider text-teal-300">Als Nächstes empfohlen</div>
        <div className="mt-1 text-xl font-bold text-white">{reco.title}</div>
        <p className="mt-1 text-mute">{reco.why}</p>
        <Btn className="mt-4" onClick={() => go(reco.link)}>
          <Icon name="play" className="h-4 w-4" /> Jetzt starten
        </Btn>
      </Card>

      <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
        <Card className="flex items-center justify-center sm:px-8">
          <Ring value={ov} label="beherrscht" size={132} />
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Themen abgeschlossen" value={`${done} / 7`} />
          <Stat label="Lernzeit heute" value={fmtMin(s.time.days[today()] ?? 0)} sub={`gesamt ${fmtMin(s.time.total)}`} />
          <Stat label="Offene Fehler" value={String(open)} onClick={() => go('fehler')} />
          <Stat label="Prüfungen" value={String(s.exams.length)} sub={s.exams[0] ? `zuletzt ${s.exams[0].pct} %` : 'noch keine'} onClick={() => go('pruefung')} />
        </div>
      </div>

      <Card>
        <div className="mb-1 flex items-center justify-between">
          <h2 className="font-semibold text-white">Gesamtfortschritt</h2>
          <span className="text-sm text-mute">{Math.round(ov * 100)} %</span>
        </div>
        <Bar value={ov} />
        <div className="mt-4 grid gap-2">
          {modules.map((m) => {
            const v = mastery(s.mod[m.id])
            return (
              <button key={m.id} type="button" onClick={() => go(`modul-${m.id}`)} className="group grid grid-cols-[1.8rem_1fr_3rem] items-center gap-3 rounded-xl px-1 py-1.5 text-left hover:bg-panel2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-panel2 text-sm font-bold text-sky-300 group-hover:bg-sky-500/20">{m.nr}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[15px] text-ink">{m.title}</span>
                  <Bar value={v} className="mt-1 h-1.5" />
                </span>
                <span className="text-right text-sm text-mute">{Math.round(v * 100)}%</span>
              </button>
            )
          })}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold text-white">Schwierige Themen</h2>
          {hard.length === 0 ? (
            <p className="text-sm text-mute">Noch keine offenen Fehler. Sobald du dich verrechnest, siehst du hier, wo du üben solltest.</p>
          ) : (
            <div className="space-y-2">
              {hard.map((m) => (
                <button key={m.id} type="button" onClick={() => go(`modul-${m.id}`)} className="flex w-full items-center justify-between rounded-xl bg-panel2 px-3 py-2.5 text-left hover:ring-1 hover:ring-rose-500/40">
                  <span className="text-[15px]">
                    {m.nr}. {m.title}
                  </span>
                  <Badge tone="bad">{errCount[m.id]} Fehler</Badge>
                </button>
              ))}
            </div>
          )}
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-white">Letzte Fehler</h2>
            {lastErrors.length > 0 && (
              <Btn small variant="ghost" onClick={() => go('fehler')}>
                Alle ansehen
              </Btn>
            )}
          </div>
          {lastErrors.length === 0 ? (
            <p className="text-sm text-mute">Noch keine Fehler gespeichert.</p>
          ) : (
            <div className="space-y-2">
              {lastErrors.map((e) => (
                <div key={e.id} className="rounded-xl bg-panel2 px-3 py-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={e.resolved ? 'ok' : 'bad'}>{ERROR_LABEL[e.type]}</Badge>
                    <span className="text-xs text-mute">{e.source}</span>
                  </div>
                  <div className="mt-1 truncate text-mute">
                    Deine Antwort: <span className="text-ink">{e.input}</span> · richtig: <TexI className="text-ink">{e.expected}</TexI>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

function Stat({ label, value, sub, onClick }: { label: string; value: string; sub?: string; onClick?: () => void }) {
  const C = onClick ? 'button' : 'div'
  return (
    <C type={onClick ? 'button' : undefined} onClick={onClick} className="rounded-2xl border border-line bg-panel p-4 text-left transition hover:border-acc/40">
      <div className="text-xs text-mute">{label}</div>
      <div className="mt-1 text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-mute">{sub}</div>}
    </C>
  )
}
