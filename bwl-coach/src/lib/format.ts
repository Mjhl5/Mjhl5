const nf = (digits: number) =>
  new Intl.NumberFormat("de-DE", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** 2500 -> "2.500", 12.5 -> "12,5" (up to 2 decimals, trailing zeros dropped). */
export function num(v: number, maxDigits = 2): string {
  if (!Number.isFinite(v)) return "–";
  return new Intl.NumberFormat("de-DE", { maximumFractionDigits: maxDigits }).format(v);
}

/** 50000 -> "50.000,00 €" */
export function euro(v: number): string {
  return nf(2).format(v) + " €";
}

/** Same as euro() but escaped for KaTeX/markdown formulas: "50.000{,}00\ €" */
export function euroTex(v: number): string {
  return nf(2).format(v).replace(/,/g, "{,}") + "\\ €";
}

/** Number for use inside LaTeX: 12.5 -> "12{,}5", 2500 -> "2.500" */
export function numTex(v: number, maxDigits = 2): string {
  return num(v, maxDigits).replace(/,/g, "{,}");
}

export function pct(v: number, digits = 1): string {
  return new Intl.NumberFormat("de-DE", { maximumFractionDigits: digits }).format(v) + " %";
}

export function relTime(ts: number, now = Date.now()): string {
  const d = Math.round((now - ts) / 60000);
  if (d < 1) return "gerade eben";
  if (d < 60) return `vor ${d} Min.`;
  const h = Math.round(d / 60);
  if (h < 24) return `vor ${h} Std.`;
  const days = Math.round(h / 24);
  if (days === 1) return "gestern";
  if (days < 7) return `vor ${days} Tagen`;
  return new Date(ts).toLocaleDateString("de-DE");
}

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Future time as text: "heute", "morgen", "in 3 Tagen". */
export function inTime(ts: number, now = Date.now()): string {
  const days = Math.round((ts - now) / 86400000);
  if (days <= 0) return "heute";
  if (days === 1) return "morgen";
  return `in ${days} Tagen`;
}
