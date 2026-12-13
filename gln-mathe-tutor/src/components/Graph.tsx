import { useId, useMemo, useRef, useState } from 'react'
import type { GraphSpec } from '../data/types'
import { fmt } from '../lib/check'

const W = 640
const COLORS = ['#2dd4bf', '#fb923c', '#60a5fa', '#f472b6', '#facc15', '#a78bfa']

function niceStep(range: number, target = 10) {
  const raw = range / target
  const steps = [0.25, 0.5, 1, 2, 5, 10, 20, 25, 50, 100]
  return steps.find((s) => s >= raw) ?? 100
}

function ticks(min: number, max: number, step: number) {
  const out: number[] = []
  const start = Math.ceil(min / step) * step
  for (let v = start; v <= max + 1e-9; v += step) out.push(Math.round(v * 1000) / 1000)
  return out
}

export function Graph({ spec, className }: { spec: GraphSpec; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const [zoom, setZoom] = useState(1)
  const cx = (spec.x[0] + spec.x[1]) / 2
  const cy = (spec.y[0] + spec.y[1]) / 2
  const hx = ((spec.x[1] - spec.x[0]) / 2) * zoom
  const hy = ((spec.y[1] - spec.y[0]) / 2) * zoom
  const xmin = cx - hx,
    xmax = cx + hx,
    ymin = cy - hy,
    ymax = cy + hy
  const H = spec.height ?? 400
  const pad = 8
  const X = (x: number) => pad + ((x - xmin) / (xmax - xmin)) * (W - 2 * pad)
  const Y = (y: number) => pad + ((ymax - y) / (ymax - ymin)) * (H - 2 * pad)
  const invX = (px: number) => xmin + ((px - pad) / (W - 2 * pad)) * (xmax - xmin)

  const trace = spec.trace
  const traceCurve = trace ? spec.curves[trace.curve] : undefined
  const [tx, setTx] = useState<number>(() => (trace ? Math.round(((spec.x[0] + spec.x[1]) / 2) * 2) / 2 : 0))
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)

  const gx = spec.grid?.[0] ?? niceStep(xmax - xmin, 12)
  const gy = spec.grid?.[1] ?? niceStep(ymax - ymin, 10)
  const lx = gx * (xmax - xmin > 24 * gx ? 4 : xmax - xmin > 12 * gx ? 2 : 1)
  const ly = gy * (ymax - ymin > 24 * gy ? 4 : ymax - ymin > 12 * gy ? 2 : 1)

  const paths = useMemo(
    () =>
      spec.curves.map((c) => {
        const a = Math.max(c.from ?? -Infinity, xmin)
        const b = Math.min(c.to ?? Infinity, xmax)
        if (a >= b) return ''
        const n = 500
        let d = ''
        let pen = false
        const lim = (ymax - ymin) * 4
        for (let i = 0; i <= n; i++) {
          const x = a + ((b - a) * i) / n
          const y = c.f(x)
          if (!Number.isFinite(y) || y > ymax + lim || y < ymin - lim) {
            pen = false
            continue
          }
          d += (pen ? 'L' : 'M') + X(x).toFixed(2) + ' ' + Y(y).toFixed(2)
          pen = true
        }
        return d
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [spec, zoom],
  )

  const areas = useMemo(
    () =>
      (spec.areas ?? []).map((ar) => {
        const n = 200
        const top: string[] = []
        const bot: string[] = []
        for (let i = 0; i <= n; i++) {
          const x = ar.from + ((ar.to - ar.from) * i) / n
          top.push(`${X(x).toFixed(2)},${Y(ar.top(x)).toFixed(2)}`)
          bot.push(`${X(x).toFixed(2)},${Y(ar.bottom ? ar.bottom(x) : 0).toFixed(2)}`)
        }
        return top.concat(bot.reverse()).join(' ')
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [spec, zoom],
  )

  function pointerX(e: React.PointerEvent) {
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    const x = invX(px)
    const a = Math.max(traceCurve?.from ?? -Infinity, xmin)
    const b = Math.min(traceCurve?.to ?? Infinity, xmax)
    setTx(Math.round(Math.min(b, Math.max(a, x)) * 20) / 20)
  }

  const ty = traceCurve ? traceCurve.f(tx) : 0
  const tm = trace ? trace.deriv(tx) : 0

  return (
    <figure className={'graph ' + (className ?? '')}>
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full touch-pan-y select-none rounded-xl bg-[#0d141c]"
          role="img"
          aria-label={spec.caption ?? 'Funktionsgraph'}
          onPointerDown={(e) => {
            if (!trace) return
            dragging.current = true
            ;(e.target as Element).setPointerCapture?.(e.pointerId)
            pointerX(e)
          }}
          onPointerMove={(e) => {
            if (trace && dragging.current) pointerX(e)
          }}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          <defs>
            <clipPath id={'clip' + uid}>
              <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} />
            </clipPath>
            <marker id={'ar' + uid} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#64748b" />
            </marker>
          </defs>
          {/* grid */}
          {ticks(xmin, xmax, gx).map((v) => (
            <line key={'gx' + v} x1={X(v)} x2={X(v)} y1={pad} y2={H - pad} stroke="#1c2733" strokeWidth={1} />
          ))}
          {ticks(ymin, ymax, gy).map((v) => (
            <line key={'gy' + v} y1={Y(v)} y2={Y(v)} x1={pad} x2={W - pad} stroke="#1c2733" strokeWidth={1} />
          ))}
          {/* axes */}
          {ymin <= 0 && ymax >= 0 && (
            <line x1={pad} x2={W - pad} y1={Y(0)} y2={Y(0)} stroke="#64748b" strokeWidth={1.5} markerEnd={`url(#ar${uid})`} />
          )}
          {xmin <= 0 && xmax >= 0 && (
            <line y1={H - pad} y2={pad} x1={X(0)} x2={X(0)} stroke="#64748b" strokeWidth={1.5} markerEnd={`url(#ar${uid})`} />
          )}
          {ticks(xmin, xmax, lx)
            .filter((v) => v !== 0 && X(v) > pad + 10 && X(v) < W - pad - 14)
            .map((v) => (
              <text
                key={'tx' + v}
                x={X(v)}
                y={Math.min(H - pad - 4, Math.max(pad + 14, (ymin <= 0 && ymax >= 0 ? Y(0) : H - pad) + 16))}
                fontSize={13}
                fill="#8aa0b6"
                textAnchor="middle"
              >
                {fmt(v, 2)}
              </text>
            ))}
          {ticks(ymin, ymax, ly)
            .filter((v) => v !== 0 && Y(v) > pad + 8 && Y(v) < H - pad - 8)
            .map((v) => (
              <text
                key={'ty' + v}
                x={Math.max(pad + 2, Math.min(W - 40, (xmin <= 0 && xmax >= 0 ? X(0) : pad) - 6))}
                y={Y(v) + 4}
                fontSize={13}
                fill="#8aa0b6"
                textAnchor={xmin <= 0 && xmax >= 0 && X(0) > 40 ? 'end' : 'start'}
              >
                {fmt(v, 2)}
              </text>
            ))}
          {spec.xLabel && (
            <text x={W - pad - 4} y={Math.min(H - 30, Y(Math.max(ymin, Math.min(0, ymax))) - 8)} fontSize={13} fill="#8aa0b6" textAnchor="end">
              {spec.xLabel}
            </text>
          )}
          {spec.yLabel && (
            <text x={X(Math.max(xmin, Math.min(0, xmax))) + 8} y={pad + 14} fontSize={13} fill="#8aa0b6">
              {spec.yLabel}
            </text>
          )}
          <g clipPath={`url(#clip${uid})`}>
            {areas.map((pts, i) => (
              <polygon
                key={'a' + i}
                points={pts}
                fill={spec.areas![i].color ?? '#3b82f6'}
                fillOpacity={0.32}
                stroke="none"
              />
            ))}
            {(spec.vlines ?? []).map((v, i) => (
              <line
                key={'v' + i}
                x1={X(v.x)}
                x2={X(v.x)}
                y1={pad}
                y2={H - pad}
                stroke={v.color ?? '#facc15'}
                strokeDasharray="6 5"
                strokeWidth={1.5}
              />
            ))}
            {paths.map((d, i) => (
              <path
                key={'c' + i}
                d={d}
                fill="none"
                stroke={spec.curves[i].color ?? COLORS[i % COLORS.length]}
                strokeWidth={3}
                strokeDasharray={spec.curves[i].dashed ? '8 6' : undefined}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            {trace && traceCurve && Number.isFinite(ty) && (
              <>
                <line
                  x1={X(xmin)}
                  y1={Y(ty + tm * (xmin - tx))}
                  x2={X(xmax)}
                  y2={Y(ty + tm * (xmax - tx))}
                  stroke="#facc15"
                  strokeWidth={2}
                />
                <circle cx={X(tx)} cy={Y(ty)} r={7} fill="#facc15" stroke="#0b0f14" strokeWidth={2} />
              </>
            )}
            {(spec.points ?? []).map((p, i) => (
              <g key={'p' + i}>
                <circle cx={X(p.x)} cy={Y(p.y)} r={5.5} fill={p.color ?? '#e2e8f0'} stroke="#0b0f14" strokeWidth={2} />
                {p.label && (
                  <text
                    x={X(p.x) + (X(p.x) > W - 120 ? -8 : 8)}
                    y={Y(p.y) + (Y(p.y) < 30 ? 18 : -9)}
                    fontSize={14}
                    fontWeight={600}
                    fill={p.color ?? '#e2e8f0'}
                    textAnchor={X(p.x) > W - 120 ? 'end' : 'start'}
                    paintOrder="stroke"
                    stroke="#0d141c"
                    strokeWidth={4}
                  >
                    {p.label}
                  </text>
                )}
              </g>
            ))}
          </g>
          {/* curve labels */}
          {spec.curves.map((c, i) => {
            if (!c.label) return null
            // find a visible spot near the right end
            const a = Math.max(c.from ?? -Infinity, xmin)
            const b = Math.min(c.to ?? Infinity, xmax)
            for (let k = 0; k <= 40; k++) {
              const x = b - ((b - a) * (k + 3)) / 50
              const y = c.f(x)
              if (y < ymax - (ymax - ymin) * 0.06 && y > ymin + (ymax - ymin) * 0.06) {
                return (
                  <text
                    key={'l' + i}
                    x={X(x) + 6}
                    y={Y(y) - 10}
                    fontSize={16}
                    fontWeight={700}
                    fill={c.color ?? COLORS[i % COLORS.length]}
                    paintOrder="stroke"
                    stroke="#0d141c"
                    strokeWidth={4}
                  >
                    {c.label}
                  </text>
                )
              }
            }
            return null
          })}
        </svg>
        <div className="absolute right-2 top-2 flex gap-1">
          <button className="zoom-btn" aria-label="Hineinzoomen" onClick={() => setZoom((z) => Math.max(0.25, z / 1.5))}>
            +
          </button>
          <button className="zoom-btn" aria-label="Herauszoomen" onClick={() => setZoom((z) => Math.min(6, z * 1.5))}>
            −
          </button>
          {zoom !== 1 && (
            <button className="zoom-btn" aria-label="Zoom zurücksetzen" onClick={() => setZoom(1)}>
              ⟲
            </button>
          )}
        </div>
      </div>
      {trace && traceCurve && (
        <div className="mt-3 rounded-xl bg-[#111a24] p-3">
          <label className="block text-sm text-slate-400" htmlFor={'sl' + uid}>
            Ziehe auf dem Graphen oder nutze den Regler: Die gelbe Linie ist die Tangente.
          </label>
          <input
            id={'sl' + uid}
            type="range"
            min={Math.max(traceCurve.from ?? -Infinity, spec.x[0])}
            max={Math.min(traceCurve.to ?? Infinity, spec.x[1])}
            step={0.05}
            value={tx}
            onChange={(e) => setTx(Number(e.target.value))}
            className="mt-2 w-full accent-teal-400"
          />
          <div className="mt-2 grid grid-cols-3 gap-2 text-center text-sm">
            <div>
              <div className="text-slate-400">x</div>
              <div className="font-semibold text-white">{fmt(tx, 2)}</div>
            </div>
            <div>
              <div className="text-slate-400">{trace.label ?? 'f(x)'}</div>
              <div className="font-semibold text-white">{fmt(ty, 2)}</div>
            </div>
            <div>
              <div className="text-slate-400">Steigung</div>
              <div className={'font-semibold ' + (Math.abs(tm) < 0.03 ? 'text-yellow-300' : tm > 0 ? 'text-teal-300' : 'text-orange-300')}>
                {fmt(tm, 2)} {Math.abs(tm) < 0.03 ? '(waagerecht)' : tm > 0 ? '(steigt)' : '(fällt)'}
              </div>
            </div>
          </div>
        </div>
      )}
      {spec.caption && <figcaption className="mt-2 text-sm text-slate-400">{spec.caption}</figcaption>}
    </figure>
  )
}
