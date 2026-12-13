import { useRef } from 'react'
import type { Answer, ErrorType, KnownError, ModuleId } from '../data/types'
import { ERROR_LABEL, ERROR_TIP } from '../data/types'
import { INPUT_HELP, check, type CheckResult } from '../lib/check'
import { normalize } from '../lib/expr'
import { logError } from '../lib/store'
import { katexHtml, Tex, TexI } from './Tex'
import { answerText } from '../lib/check'

type Status = 'ok' | 'bad' | null

const KEYS: Record<'num' | 'nums' | 'expr', string[]> = {
  num: ['−', '/', ',', '√('],
  nums: ['−', ';', '/', ',', '√('],
  expr: ['x', 'x²', 'x³', '^', '/', '(', ')', '−'],
}

/** rough TeX preview of what the user typed */
function previewTex(raw: string): string | null {
  try {
    let s = normalize(raw)
    if (!s) return null
    s = s
      .replace(/sqrt\(([^()]*)\)/g, '\\sqrt{$1}')
      .replace(/(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)/g, '\\tfrac{$1}{$2}')
      .replace(/\^\(([^()]*)\)/g, '^{$1}')
      .replace(/\^(-?\d+)/g, '^{$1}')
      .replace(/\*/g, ' \\cdot ')
      .replace(/pi/g, '\\pi ')
      .replace(/\./g, ',')
    return s
  } catch {
    return null
  }
}

export function AnswerInput({
  answer,
  value,
  onChange,
  onSubmit,
  disabled,
  status,
  label,
}: {
  answer: Answer
  value: string
  onChange: (v: string) => void
  onSubmit?: () => void
  disabled?: boolean
  status?: Status
  label?: string
}) {
  const ref = useRef<HTMLInputElement>(null)

  if (answer.kind === 'choice' || answer.kind === 'tf') {
    const opts = answer.kind === 'tf' ? ['wahr', 'falsch'] : answer.options
    const vals = answer.kind === 'tf' ? ['wahr', 'falsch'] : answer.options.map((_, i) => String(i))
    return (
      <div className={answer.kind === 'tf' ? 'grid grid-cols-2 gap-2' : 'grid gap-2'} role="radiogroup" aria-label={label ?? 'Antwort'}>
        {opts.map((o, i) => {
          const sel = value === vals[i]
          const tone =
            sel && status === 'ok'
              ? 'border-emerald-400 bg-emerald-500/15'
              : sel && status === 'bad'
                ? 'border-rose-400 bg-rose-500/15'
                : sel
                  ? 'border-acc bg-sky-500/10'
                  : 'border-line bg-panel2 hover:border-acc/50'
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={sel}
              disabled={disabled}
              onClick={() => onChange(vals[i])}
              className={'min-h-11 rounded-xl border px-3.5 py-2.5 text-[15px] transition ' + tone + (answer.kind === 'tf' ? ' text-center font-semibold capitalize' : ' text-left')}
            >
              <Tex>{o}</Tex>
            </button>
          )
        })}
      </div>
    )
  }

  const insert = (k: string) => {
    const el = ref.current
    const t = k === '−' ? '-' : k
    if (!el) return onChange(value + t)
    const a = el.selectionStart ?? value.length
    const b = el.selectionEnd ?? value.length
    const nv = value.slice(0, a) + t + value.slice(b)
    onChange(nv)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(a + t.length, a + t.length)
    })
  }

  const prev = answer.kind === 'expr' && value.trim() ? previewTex(value) : null
  const border = status === 'ok' ? 'border-emerald-400' : status === 'bad' ? 'border-rose-400' : 'border-line focus:border-acc'

  return (
    <div>
      <input
        ref={ref}
        type="text"
        value={value}
        disabled={disabled}
        aria-label={label ?? 'Antwort'}
        placeholder={INPUT_HELP[answer.kind]}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="done"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            onSubmit?.()
          }
        }}
        className={'w-full rounded-xl border bg-[#0d141c] px-3.5 py-3 text-base text-white outline-none transition placeholder:text-slate-500 ' + border}
      />
      {!disabled && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {KEYS[answer.kind].map((k) => (
            <button
              key={k}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(k)}
              className="min-w-10 rounded-lg border border-line bg-panel2 px-2.5 py-1.5 font-mono text-sm text-ink hover:border-acc/60"
            >
              {k}
            </button>
          ))}
        </div>
      )}
      {prev && (
        <div className="mt-2 text-sm text-mute">
          Ich lese: <span className="text-ink" dangerouslySetInnerHTML={{ __html: katexHtml(prev) }} />
        </div>
      )}
    </div>
  )
}

export interface Checkable {
  answer: Answer
  errType?: ErrorType
  known?: KnownError[]
}

/** check an answer and store a wrong answer in the error log */
export function checkAndLog(
  item: Checkable,
  input: string,
  ctx: { module?: ModuleId; source: string; ref: string; step: string; log?: boolean },
): CheckResult {
  const r = check(item.answer, input, { errType: item.errType, known: item.known })
  if (!r.ok && !r.invalid && !r.empty && ctx.log !== false) {
    const shown =
      item.answer.kind === 'choice' ? item.answer.options[Number(input)] ?? input : input
    logError({
      module: ctx.module,
      source: ctx.source,
      ref: ctx.ref,
      step: ctx.step,
      type: r.type ?? item.errType ?? 'rechen',
      input: shown,
      expected: answerText(item.answer),
      msg: r.msg,
    })
  }
  return r
}

/** expected answer as Tex string for display */
export function answerTex(a: Answer): string {
  if (a.kind === 'expr') return a.show ?? `$${previewTex(a.expr) ?? a.expr}$`
  if (a.kind === 'num' && a.unit) return `${answerText(a)}`
  return answerText(a)
}

export function Feedback({ r, showTip = true }: { r: CheckResult | null; showTip?: boolean }) {
  if (!r) return null
  if (r.ok)
    return (
      <div className="pop mt-3 rounded-xl border border-emerald-500/35 bg-emerald-500/[0.08] p-3 text-[15px]">
        <span className="font-semibold text-emerald-300">Richtig! </span>
        {r.msg && <TexI>{r.msg}</TexI>}
      </div>
    )
  if (r.invalid || r.empty)
    return (
      <div className="pop mt-3 rounded-xl border border-amber-500/35 bg-amber-500/[0.08] p-3 text-[15px] text-amber-100">
        {r.empty ? 'Gib zuerst eine Antwort ein.' : r.msg}
      </div>
    )
  return (
    <div className="pop mt-3 rounded-xl border border-rose-500/35 bg-rose-500/[0.08] p-3 text-[15px]">
      <div className="font-semibold text-rose-300">
        Noch nicht richtig{r.type ? ` – ${ERROR_LABEL[r.type]}` : ''}
      </div>
      {r.msg && <Tex className="mt-1">{r.msg}</Tex>}
      {showTip && r.type && !r.msg && <Tex className="mt-1 text-ink/90">{ERROR_TIP[r.type]}</Tex>}
    </div>
  )
}
