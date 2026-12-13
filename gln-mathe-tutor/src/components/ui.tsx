import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Tex } from './Tex'

export function Card({ children, className = '', id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <div id={id} className={'rounded-2xl border border-line bg-panel p-4 sm:p-5 ' + className}>
      {children}
    </div>
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'soft' | 'ghost' | 'ok' | 'danger'; small?: boolean }

export function Btn({ variant = 'primary', small, className = '', ...p }: BtnProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100 ' +
    (small ? 'px-3 py-1.5 text-sm ' : 'px-4 py-2.5 text-[15px] ')
  const v = {
    primary: 'bg-gradient-to-r from-sky-500 to-teal-400 text-slate-950 shadow-lg shadow-sky-900/30 hover:brightness-110',
    soft: 'border border-line bg-panel2 text-ink hover:border-acc/60',
    ghost: 'text-mute hover:text-ink hover:bg-panel2',
    ok: 'bg-emerald-500 text-slate-950 hover:brightness-110',
    danger: 'bg-rose-500/90 text-white hover:bg-rose-500',
  }[variant]
  return <button type="button" className={base + v + ' ' + className} {...p} />
}

export function Badge({ children, tone = 'mute' }: { children: ReactNode; tone?: 'mute' | 'acc' | 'tq' | 'ok' | 'bad' | 'warn' }) {
  const t = {
    mute: 'bg-panel2 text-mute border-line',
    acc: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
    tq: 'bg-teal-500/10 text-teal-300 border-teal-500/30',
    ok: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    bad: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    warn: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  }[tone]
  return <span className={'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ' + t}>{children}</span>
}

export function Bar({ value, className = '' }: { value: number; className?: string }) {
  const v = Math.max(0, Math.min(1, value))
  return (
    <div className={'h-2 w-full overflow-hidden rounded-full bg-panel2 ' + className}>
      <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-400 transition-all duration-500" style={{ width: `${v * 100}%` }} />
    </div>
  )
}

export function Ring({ value, size = 120, label }: { value: number; size?: number; label?: string }) {
  const v = Math.max(0, Math.min(1, value))
  const r = size / 2 - 9
  const c = 2 * Math.PI * r
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id="ringgrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#2dd4bf" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#16202b" strokeWidth="10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ringgrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-2xl font-bold text-white">{Math.round(v * 100)}%</div>
        {label && <div className="text-xs text-mute">{label}</div>}
      </div>
    </div>
  )
}

export function Callout({ tone = 'info', title, children }: { tone?: 'info' | 'warn' | 'ok' | 'bad' | 'tip'; title?: string; children: ReactNode }) {
  const t = {
    info: 'border-sky-500/30 bg-sky-500/[0.07]',
    tip: 'border-teal-500/30 bg-teal-500/[0.07]',
    warn: 'border-amber-500/30 bg-amber-500/[0.07]',
    ok: 'border-emerald-500/35 bg-emerald-500/[0.08]',
    bad: 'border-rose-500/35 bg-rose-500/[0.08]',
  }[tone]
  const tc = { info: 'text-sky-300', tip: 'text-teal-300', warn: 'text-amber-300', ok: 'text-emerald-300', bad: 'text-rose-300' }[tone]
  return (
    <div className={'rounded-xl border p-3.5 ' + t}>
      {title && <div className={'mb-1 text-sm font-semibold ' + tc}>{title}</div>}
      <div className="text-[15px] text-ink/95">{children}</div>
    </div>
  )
}

export function PageHead({ title, sub, right }: { title: string; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
        {sub && <div className="mt-1 text-[15px] text-mute">{sub}</div>}
      </div>
      {right}
    </div>
  )
}

/** labelled explanation row used in worked examples */
export function QA({ q, a, color = 'text-sky-300' }: { q: string; a?: string; color?: string }) {
  if (!a) return null
  return (
    <div>
      <div className={'text-xs font-semibold uppercase tracking-wide ' + color}>{q}</div>
      <Tex className="mt-0.5 text-[15px]">{a}</Tex>
    </div>
  )
}

export function fmtMin(sec: number) {
  const m = Math.round(sec / 60)
  if (m < 60) return `${m} min`
  return `${Math.floor(m / 60)} h ${m % 60} min`
}
