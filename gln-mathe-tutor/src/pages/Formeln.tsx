import { M, Tex } from '../components/Tex'
import { Btn, Card, PageHead } from '../components/ui'
import { FORMULAS } from '../data/formulas'
import { go } from '../lib/route'

export default function Formeln() {
  return (
    <div>
      <PageHead title="Formelsammlung" sub="Alles Wichtige auf einen Blick – ideal für die letzte Wiederholung morgen früh." />
      <div className="space-y-4">
        {FORMULAS.map((s) => (
          <Card key={s.title}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-white">{s.title}</h2>
              {s.module && (
                <Btn small variant="ghost" onClick={() => go('modul-' + s.module)}>
                  Zum Thema
                </Btn>
              )}
            </div>
            <div className="divide-y divide-line">
              {s.items.map((it) => (
                <div key={it.name} className="grid gap-1 py-2.5 sm:grid-cols-[11rem_1fr] sm:items-center sm:gap-4">
                  <div className="text-sm font-medium text-sky-300">{it.name}</div>
                  <div className="min-w-0">
                    <div className="overflow-x-auto text-white">
                      <M>{it.tex}</M>
                    </div>
                    {it.note && <Tex className="text-sm text-mute">{it.note}</Tex>}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
        <Card>
          <h2 className="mb-2 text-lg font-semibold text-white">Taschenrechner-Tipps</h2>
          <ul className="list-disc space-y-1 pl-5 text-[15px] text-ink">
            <li>Winkel: Modus auf <b>DEG</b> (Grad) stellen, nicht RAD.</li>
            <li>Negative Zahlen immer in Klammern einsetzen: <M>{'(-2)^2 = 4'}</M>, aber <M>{'-2^2 = -4'}</M>.</li>
            <li>Mit Brüchen rechnen (Bruchtaste) und erst am Ende runden.</li>
            <li>Flächen immer mit Einheit angeben: FE (Flächeneinheiten).</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
