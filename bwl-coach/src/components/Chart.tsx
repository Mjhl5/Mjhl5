// SVG charts for linear cost/revenue models: break-even diagram, unit-cost curve, kinked cost curve.
// Responsive (viewBox), with crosshair tooltip on hover/touch, legend + direct labels, light/dark via CSS roles.
import { useMemo, useRef, useState, type PointerEvent } from "react";
import type { ChartSpec } from "../data/types";
import { num } from "../lib/format";

interface Series {
  key: string;
  label: string;
  color: string; // CSS color / var()
  dashed?: boolean;
  fn: (x: number) => number | null;
  from?: number;
}

interface Marker {
  x: number;
  y: number;
  label: string;
  anchor?: "start" | "end";
}

interface LineChartProps {
  title: string;
  xmax: number;
  ymax: number;
  series: Series[];
  markers?: Marker[];
  vlines?: { x: number; label: string }[];
  zones?: { from: number; to: number; upper: (x: number) => number; lower: (x: number) => number; fill: string; label: string }[];
  xLabel: string;
  yLabel: string;
  yUnit?: string;
}

const W = 640;
const H = 380;
const M = { l: 66, r: 18, t: 30, b: 46 };

function niceStep(max: number, target = 5): number {
  if (max <= 0) return 1;
  const raw = max / target;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  const step = n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10;
  return step * mag;
}

function compact(v: number): string {
  if (Math.abs(v) >= 1_000_000) return num(v / 1_000_000, 1) + " Mio.";
  return num(v, 0);
}

export function LineChart({ title, xmax, ymax, series, markers = [], vlines = [], zones = [], xLabel, yLabel, yUnit = "€" }: LineChartProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const pw = W - M.l - M.r;
  const ph = H - M.t - M.b;
  const sx = (x: number) => M.l + (x / xmax) * pw;
  const sy = (y: number) => M.t + ph - (y / ymax) * ph;
  const xs = niceStep(xmax);
  const ys = niceStep(ymax);
  const xTicks: number[] = [];
  for (let v = 0; v <= xmax + 1e-9; v += xs) xTicks.push(v);
  const yTicks: number[] = [];
  for (let v = 0; v <= ymax + 1e-9; v += ys) yTicks.push(v);

  const paths = useMemo(
    () =>
      series.map((s) => {
        const n = 160;
        const from = s.from ?? 0;
        let d = "";
        let pen = false;
        for (let i = 0; i <= n; i++) {
          const x = from + ((xmax - from) * i) / n;
          const y = s.fn(x);
          if (y === null || !Number.isFinite(y) || y > ymax * 1.05 || y < -ymax * 0.05) {
            pen = false;
            continue;
          }
          d += `${pen ? "L" : "M"}${sx(x).toFixed(1)},${sy(Math.max(0, Math.min(y, ymax))).toFixed(1)}`;
          pen = true;
        }
        return d;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, xmax, ymax],
  );

  const zonePaths = zones.map((z) => {
    const n = 60;
    const top: string[] = [];
    const bot: string[] = [];
    for (let i = 0; i <= n; i++) {
      const x = z.from + ((z.to - z.from) * i) / n;
      top.push(`${sx(x).toFixed(1)},${sy(Math.min(ymax, Math.max(0, z.upper(x)))).toFixed(1)}`);
      bot.unshift(`${sx(x).toFixed(1)},${sy(Math.min(ymax, Math.max(0, z.lower(x)))).toFixed(1)}`);
    }
    return { d: `M${top.join("L")}L${bot.join("L")}Z`, fill: z.fill, label: z.label, cx: sx((z.from + z.to) / 2), cy: sy((z.upper((z.from + z.to) / 2) + z.lower((z.from + z.to) / 2)) / 2) };
  });

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const svg = ref.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const x = ((px - M.l) / pw) * xmax;
    setHoverX(x < 0 || x > xmax ? null : x);
  };

  // direct labels at the right end of each series
  const endLabels = series
    .map((s) => {
      const y = s.fn(xmax);
      return y === null || !Number.isFinite(y) ? null : { s, y: Math.min(ymax, Math.max(0, y)) };
    })
    .filter(Boolean) as { s: Series; y: number }[];
  endLabels.sort((a, b) => b.y - a.y);
  let lastY = -Infinity;
  const placed = endLabels.map((l) => {
    let py = sy(l.y) - 6;
    if (py - lastY < 15) py = lastY + 15;
    lastY = py;
    return { ...l, py };
  });

  const tip =
    hoverX !== null
      ? {
          left: (sx(hoverX) / W) * 100,
          rows: series.map((s) => ({ s, v: s.fn(hoverX) })).filter((r) => r.v !== null && Number.isFinite(r.v)),
        }
      : null;

  return (
    <figure className="chart" style={{ margin: 0 }}>
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={title}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHoverX(null)}
      >
        <rect x={0} y={0} width={W} height={H} fill="var(--viz-surface)" rx={10} />
        {yTicks.map((v) => (
          <g key={"y" + v}>
            <line x1={M.l} x2={W - M.r} y1={sy(v)} y2={sy(v)} stroke="var(--viz-grid)" strokeWidth={1} />
            <text x={M.l - 8} y={sy(v) + 4} textAnchor="end" fontSize={11.5} fill="var(--text-3)">
              {compact(v)}
            </text>
          </g>
        ))}
        {xTicks.map((v) => (
          <text key={"x" + v} x={sx(v)} y={H - M.b + 18} textAnchor="middle" fontSize={11.5} fill="var(--text-3)">
            {compact(v)}
          </text>
        ))}
        <line x1={M.l} x2={W - M.r} y1={sy(0)} y2={sy(0)} stroke="var(--viz-axis)" strokeWidth={1.2} />
        <line x1={M.l} x2={M.l} y1={M.t} y2={sy(0)} stroke="var(--viz-axis)" strokeWidth={1.2} />
        <text x={W - M.r} y={H - 8} textAnchor="end" fontSize={12} fill="var(--text-2)" fontWeight={600}>
          {xLabel}
        </text>
        <text x={M.l - 8} y={M.t - 12} fontSize={12} fill="var(--text-2)" fontWeight={600} textAnchor="end">
          {yLabel}
        </text>
        {zonePaths.map((z, i) => (
          <g key={"z" + i}>
            <path d={z.d} fill={z.fill} />
            <text x={z.cx} y={z.cy} textAnchor="middle" fontSize={11.5} fill="var(--text-2)" fontWeight={650}>
              {z.label}
            </text>
          </g>
        ))}
        {vlines.map((v) => (
          <g key={"v" + v.x}>
            <line x1={sx(v.x)} x2={sx(v.x)} y1={M.t} y2={sy(0)} stroke="var(--viz-axis)" strokeDasharray="4 4" strokeWidth={1.2} />
            <text x={sx(v.x) - 4} y={M.t + 12} textAnchor="end" fontSize={11} fill="var(--text-3)">
              {v.label}
            </text>
          </g>
        ))}
        {paths.map((d, i) => (
          <path
            key={series[i].key}
            d={d}
            fill="none"
            stroke={series[i].color}
            strokeWidth={2.4}
            strokeDasharray={series[i].dashed ? "7 5" : undefined}
            strokeLinecap="round"
          />
        ))}
        {placed.map((l) => (
          <text key={"l" + l.s.key} x={W - M.r - 4} y={l.py} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--text)">
            {l.s.label}
          </text>
        ))}
        {markers.map((m) => (
          <g key={"m" + m.label}>
            <line x1={sx(m.x)} x2={sx(m.x)} y1={sy(m.y)} y2={sy(0)} stroke="var(--text-3)" strokeDasharray="3 4" />
            <circle cx={sx(m.x)} cy={sy(m.y)} r={6} fill="var(--text)" stroke="var(--viz-surface)" strokeWidth={2} />
            <text
              x={sx(m.x) + (m.anchor === "end" ? -10 : 10)}
              y={sy(m.y) - 10}
              textAnchor={m.anchor === "end" ? "end" : "start"}
              fontSize={12}
              fontWeight={700}
              fill="var(--text)"
              paintOrder="stroke"
              stroke="var(--viz-surface)"
              strokeWidth={4}
            >
              {m.label}
            </text>
          </g>
        ))}
        {hoverX !== null && (
          <g pointerEvents="none">
            <line x1={sx(hoverX)} x2={sx(hoverX)} y1={M.t} y2={sy(0)} stroke="var(--text-3)" strokeWidth={1} />
            {tip?.rows.map((r) => (
              <circle key={r.s.key} cx={sx(hoverX)} cy={sy(Math.max(0, Math.min(ymax, r.v!)))} r={4.5} fill={r.s.color} stroke="var(--viz-surface)" strokeWidth={2} />
            ))}
          </g>
        )}
        <rect x={M.l} y={M.t} width={pw} height={ph} fill="transparent" />
      </svg>
      {tip && (
        <div className="chart-tip" style={{ left: `${tip.left}%`, top: 8, transform: tip.left > 60 ? "translateX(-105%)" : "translateX(8px)" }}>
          <b>
            {xLabel.split(" ")[0]} = {num(hoverX!, 0)}
          </b>
          {tip.rows.map((r) => (
            <div className="r" key={r.s.key}>
              <i style={{ background: r.s.color }} />
              {r.s.label}: {num(r.v!, 2)} {yUnit}
            </div>
          ))}
        </div>
      )}
      <figcaption className="chart-legend">
        {series.map((s) => (
          <span key={s.key}>
            <i className={s.dashed ? "dashed" : ""} style={{ borderColor: s.color }} />
            {s.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

export function BreakEvenChart({ p, kv, kf, xmax, xUnit = "Stück", showZones = true }: { p: number; kv: number; kf: number; xmax: number; xUnit?: string; showZones?: boolean }) {
  const db = p - kv;
  const xgs = db > 0 ? kf / db : null;
  const ymax = Math.max(p * xmax, kf + kv * xmax) * 1.08;
  const series: Series[] = [
    { key: "E", label: "E(x)", color: "var(--viz-1)", fn: (x) => p * x },
    { key: "K", label: "K(x)", color: "var(--viz-2)", fn: (x) => kf + kv * x },
    { key: "Kf", label: "Kf", color: "var(--viz-3)", dashed: true, fn: () => kf },
  ];
  const zones =
    showZones && xgs !== null && xgs < xmax
      ? [
          { from: 0, to: xgs, upper: (x: number) => kf + kv * x, lower: (x: number) => p * x, fill: "var(--viz-loss)", label: "Verlust" },
          { from: xgs, to: xmax, upper: (x: number) => p * x, lower: (x: number) => kf + kv * x, fill: "var(--viz-gain)", label: "Gewinn" },
        ]
      : [];
  return (
    <LineChart
      title={`Break-Even-Diagramm: E(x) = ${num(p)}·x, K(x) = ${num(kv)}·x + ${num(kf)}`}
      xmax={xmax}
      ymax={ymax}
      series={series}
      zones={zones}
      markers={xgs !== null && xgs <= xmax ? [{ x: xgs, y: p * xgs, label: `Gewinnschwelle (${num(xgs, 0)} | ${num(p * xgs, 0)} €)`, anchor: xgs > xmax * 0.6 ? "end" : "start" }] : []}
      xLabel={`x (${xUnit})`}
      yLabel="€"
    />
  );
}

export function UnitCostChart({ p, kv, kf, xmax, xUnit = "Stück" }: { p: number; kv: number; kf: number; xmax: number; xUnit?: string }) {
  const xmin = xmax * 0.04;
  const kAt = (x: number) => (x <= 0 ? null : kf / x + kv);
  const ymax = Math.max(p * 1.8, kv * 1.5, 1);
  const xgs = p > kv ? kf / (p - kv) : null;
  return (
    <LineChart
      title="Stückkosten und Preis"
      xmax={xmax}
      ymax={ymax}
      series={[
        { key: "k", label: "k(x)", color: "var(--viz-2)", fn: kAt, from: xmin },
        { key: "p", label: "p", color: "var(--viz-1)", fn: () => p },
        { key: "kv", label: "kv", color: "var(--viz-3)", dashed: true, fn: () => kv },
      ]}
      markers={xgs !== null && xgs <= xmax ? [{ x: xgs, y: p, label: `Gewinnschwelle (${num(xgs, 0)} ${xUnit})`, anchor: xgs > xmax * 0.6 ? "end" : "start" }] : []}
      xLabel={`x (${xUnit})`}
      yLabel="€ je Stück"
    />
  );
}

export function KinkedCostChart({ kf, kv, kvNew, xNormal, xmax, xUnit = "Stück" }: { kf: number; kv: number; kvNew: number; xNormal: number; xmax: number; xUnit?: string }) {
  const K = (x: number) => (x <= xNormal ? kf + kv * x : kf + kv * xNormal + kvNew * (x - xNormal));
  const ymax = K(xmax) * 1.08;
  return (
    <LineChart
      title="Gesamtkosten bei zeitlicher Anpassung (geknickte Kostenkurve)"
      xmax={xmax}
      ymax={ymax}
      series={[
        { key: "K", label: "K(x)", color: "var(--viz-2)", fn: K },
        { key: "Kalt", label: "ohne Zuschlag", color: "var(--viz-3)", dashed: true, fn: (x) => (x >= xNormal ? kf + kv * x : null), from: xNormal },
      ]}
      markers={[{ x: xNormal, y: K(xNormal), label: `Knick bei ${num(xNormal, 0)} ${xUnit}`, anchor: "end" }]}
      vlines={[]}
      xLabel={`x (${xUnit})`}
      yLabel="€"
    />
  );
}

export function TaskChart({ spec }: { spec: ChartSpec }) {
  if (spec.kind === "break-even" && spec.p !== undefined && spec.kv !== undefined && spec.kf !== undefined) {
    const xmax = spec.xmax ?? Math.ceil(((spec.kf / Math.max(spec.p - spec.kv, 0.01)) * 2) / 100) * 100;
    return <BreakEvenChart p={spec.p} kv={spec.kv} kf={spec.kf} xmax={xmax} xUnit={spec.xUnit} />;
  }
  if (spec.kind === "unit-costs" && spec.p !== undefined && spec.kv !== undefined && spec.kf !== undefined) {
    return <UnitCostChart p={spec.p} kv={spec.kv} kf={spec.kf} xmax={spec.xmax ?? 1000} xUnit={spec.xUnit} />;
  }
  if (spec.kind === "kinked-costs" && spec.kv !== undefined && spec.kf !== undefined && spec.kvNew !== undefined && spec.xNormal !== undefined) {
    return <KinkedCostChart kf={spec.kf} kv={spec.kv} kvNew={spec.kvNew} xNormal={spec.xNormal} xmax={spec.xmax ?? spec.xNormal * 1.3} xUnit={spec.xUnit} />;
  }
  return null;
}
