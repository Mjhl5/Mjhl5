import { useState } from 'react'
import type { Answer, ErrorType, KnownError, ModuleId } from '../data/types'
import { ERROR_TIP } from '../data/types'
import type { CheckResult } from '../lib/check'
import { AnswerInput, answerTex, checkAndLog, Feedback } from './AnswerInput'
import { Tex, TexI } from './Tex'
import { Btn, Callout } from './ui'
import { Icon } from './icons'

export type Outcome = 'first' | 'later' | 'revealed'

/**
 * One interactive step: the learner answers, gets immediate feedback,
 * can ask for hints, and after 3 mistakes gets a simpler explanation.
 * The full solution of the step is only shown after solving it – or on request
 * after 3 mistakes.
 */
export function StepQuestion({
  frage,
  answer,
  errType,
  known,
  hints,
  alt,
  solution,
  ctx,
  onResolved,
}: {
  frage: string
  answer: Answer
  errType?: ErrorType
  known?: KnownError[]
  hints: { label: string; text: string }[]
  alt?: string
  solution: string
  ctx: { module?: ModuleId; source: string; ref: string; step: string }
  onResolved: (o: Outcome) => void
}) {
  const [input, setInput] = useState('')
  const [res, setRes] = useState<CheckResult | null>(null)
  const [wrong, setWrong] = useState(0)
  const [hint, setHint] = useState(0)
  const [done, setDone] = useState<Outcome | null>(null)
  const [lastType, setLastType] = useState<ErrorType | undefined>(errType)

  const submit = () => {
    if (done) return
    const r = checkAndLog({ answer, errType, known }, input, ctx)
    setRes(r)
    if (r.ok) {
      const o: Outcome = wrong === 0 ? 'first' : 'later'
      setDone(o)
      onResolved(o)
    } else if (!r.invalid && !r.empty) {
      setWrong((w) => w + 1)
      if (r.type) setLastType(r.type)
    }
  }

  const reveal = () => {
    setDone('revealed')
    onResolved('revealed')
  }

  const simpler =
    alt ??
    [hints.map((h) => `**${h.label}** ${h.text}`).join('\n\n'), lastType ? `**Merke:** ${ERROR_TIP[lastType]}` : '']
      .filter(Boolean)
      .join('\n\n')

  return (
    <div>
      <Tex className="text-[16px] font-medium text-white">{frage}</Tex>
      <div className="mt-3">
        <AnswerInput
          answer={answer}
          value={input}
          onChange={(v) => {
            setInput(v)
            if (res && !res.ok) setRes(null)
          }}
          onSubmit={submit}
          disabled={!!done}
          status={done && done !== 'revealed' ? 'ok' : res && !res.ok && !res.invalid && !res.empty ? 'bad' : null}
        />
      </div>

      {!done && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn onClick={submit}>
            <Icon name="check" className="h-4 w-4" /> Prüfen
          </Btn>
          {hint < hints.length && (
            <Btn variant="soft" onClick={() => setHint((h) => h + 1)}>
              <Icon name="bulb" className="h-4 w-4" /> Tipp {hints.length > 1 ? `(${hint + 1}/${hints.length})` : ''}
            </Btn>
          )}
        </div>
      )}

      <Feedback r={res} />

      {!done && hint > 0 && (
        <div className="mt-3 space-y-2">
          {hints.slice(0, hint).map((h, i) => (
            <Callout key={i} tone="tip" title={h.label}>
              <Tex>{h.text}</Tex>
            </Callout>
          ))}
        </div>
      )}

      {!done && wrong >= 3 && (
        <div className="fade-in mt-3 space-y-3">
          <Callout tone="info" title="Ich erkläre es dir anders – ganz einfach:">
            <Tex>{simpler}</Tex>
          </Callout>
          <Btn variant="soft" onClick={reveal}>
            Lösung dieses Schritts zeigen
          </Btn>
        </div>
      )}

      {done && (
        <div className="fade-in mt-3">
          {done === 'revealed' && (
            <div className="mb-2 text-sm text-amber-300">
              Richtige Antwort: <TexI>{answerTex(answer)}</TexI>
            </div>
          )}
          {solution && (
            <Callout tone={done === 'revealed' ? 'warn' : 'ok'} title="So wird gerechnet">
              <Tex>{solution}</Tex>
            </Callout>
          )}
        </div>
      )}
    </div>
  )
}
