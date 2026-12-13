import { useState } from 'react'
import { Icon } from '../components/icons'
import { SolveAlone, StepPlayer, TaskHeader, WorkedView } from '../components/TaskViews'
import { TexI } from '../components/Tex'
import { taskById } from '../data/tasks'
import { go } from '../lib/route'

const MODES = [
  { id: 'B', label: 'Vorrechnen', desc: 'Ich rechne vor und erkläre jeden Schritt.' },
  { id: 'C', label: 'Schritt für Schritt', desc: 'Du rechnest, ich prüfe jeden Schritt.' },
  { id: 'D', label: 'Alleine lösen', desc: 'Ohne Hilfe – danach Auswertung.' },
] as const

export default function Aufgabe({ id }: { id: string }) {
  const t = taskById[id]
  const [mode, setMode] = useState<'B' | 'C' | 'D'>('C')
  const [part, setPart] = useState<string>('all')
  if (!t) return <p className="text-mute">Aufgabe nicht gefunden.</p>
  const parts = part === 'all' ? t.parts : t.parts.filter((p) => p.id === part)

  return (
    <div className="space-y-4">
      <button type="button" onClick={() => go('aufgaben')} className="inline-flex items-center gap-1.5 text-sm text-mute hover:text-ink">
        <Icon name="back" className="h-4 w-4" /> Alle Aufgaben
      </button>
      <TaskHeader task={t} />

      {t.parts.length > 1 && (
        <div>
          <div className="mb-1.5 text-sm text-mute">Teilaufgabe</div>
          <div className="flex flex-wrap gap-2">
            {[{ id: 'all', label: 'Alle' }, ...t.parts.map((p) => ({ id: p.id, label: p.label }))].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPart(p.id)}
                className={'rounded-full border px-3 py-1 text-sm ' + (part === p.id ? 'border-sky-400/60 bg-sky-500/15 text-white' : 'border-line text-mute hover:text-ink')}
              >
                {p.label}
              </button>
            ))}
          </div>
          {part !== 'all' && (
            <p className="mt-2 text-[15px] text-ink">
              <TexI>{t.parts.find((p) => p.id === part)!.frage}</TexI>
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-panel p-1.5">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={'rounded-xl px-2 py-2 text-center text-sm transition ' + (mode === m.id ? 'bg-gradient-to-r from-sky-500 to-teal-400 font-semibold text-slate-950' : 'text-mute hover:text-ink')}
          >
            {m.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-mute">{MODES.find((m) => m.id === mode)!.desc}</p>

      <div key={mode + part}>
        {mode === 'B' && <WorkedView task={t} parts={parts} />}
        {mode === 'C' && <StepPlayer task={t} parts={parts} source="Originalaufgabe" />}
        {mode === 'D' && <SolveAlone task={t} parts={parts} source="Originalaufgabe" />}
      </div>
    </div>
  )
}
