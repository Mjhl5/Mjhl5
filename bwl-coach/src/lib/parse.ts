// Parsing of student input written the German way ("2.500", "87,5 %", "K(x) = 30x + 50.000").

const UNIT_RE = /(€|eur(o)?|stück|stk\.?|me\b|%|prozent|cm|kg|h\b|std\.?|stunden|tage?|jahre?|monate?)/gi;

/** Parse a single German-formatted number. Returns null if the input holds no clear number. */
export function parseNumber(raw: string): number | null {
  if (raw == null) return null;
  let s = String(raw)
    .trim()
    .replace(/ | /g, " ")
    .replace(/[−–—]/g, "-")
    .replace(UNIT_RE, "");
  // "x = 2.500", "K(4000) = 170.000", "50000 / 20 = 2500" -> take what follows the last "=".
  if (s.includes("=")) s = s.split("=").pop() || "";
  s = s.replace(/(\d)\s+(?=\d{3}\b)/g, "$1").trim(); // "2 500" -> "2500"
  if (!s) return null;
  if (!/^[-+]?[\d.,]+$/.test(s.replace(/\s+/g, ""))) {
    // A sentence like "bei 2500 Stück" – accept it only if it holds exactly one number.
    const tokens = s.match(/-?\d[\d.,]*/g) || [];
    if (tokens.length !== 1) return null;
    s = tokens[0].replace(/[.,]$/, "");
  }
  s = s.replace(/\s+/g, "");
  return parsePlainNumber(s);
}

function parsePlainNumber(input: string): number | null {
  let s = input;
  if (!/^[-+]?[\d.,]+$/.test(s)) return null;
  const neg = s.startsWith("-");
  s = s.replace(/^[-+]/, "");
  let value: number;
  if (s.includes(",")) {
    // German: comma = decimal separator, dots = thousands separators
    const [intPart, ...rest] = s.split(",");
    if (rest.length > 1) return null;
    value = Number(intPart.replace(/\./g, "") + "." + rest[0]);
  } else if (s.includes(".")) {
    const parts = s.split(".");
    const thousands = parts.length > 1 && parts[0] !== "0" && parts.slice(1).every((p) => p.length === 3);
    value = thousands ? Number(parts.join("")) : parts.length === 2 ? Number(s) : NaN;
  } else {
    value = Number(s);
  }
  if (!Number.isFinite(value)) return null;
  return neg ? -value : value;
}

export interface LinearFn {
  slope: number;
  intercept: number;
}

/**
 * Parse a linear function like "K(x) = 30x + 50.000", "E(x)=50·x", "G(x) = 20x – 50000",
 * "50000 + 30x". Returns null if it is not a linear function in x.
 */
export function parseLinear(raw: string): LinearFn | null {
  if (!raw) return null;
  let s = String(raw)
    .toLowerCase()
    .replace(/ | /g, " ")
    .replace(/[−–—]/g, "-")
    .replace(/[·*×⋅]/g, "")
    .replace(/€|eur(o)?/g, "")
    .replace(/\s+/g, "");
  // drop the left side "k(x)=", "y=", "e(x)=" …
  if (s.includes("=")) {
    const parts = s.split("=");
    if (parts.length !== 2) return null;
    s = parts[1];
  }
  if (!s) return null;
  if (!/^[-+0-9.,x]+$/.test(s)) return null;
  // split into signed terms
  const terms = s.match(/[-+]?[^-+]+/g);
  if (!terms) return null;
  let slope = 0;
  let intercept = 0;
  let sawX = false;
  for (const term of terms) {
    if (term.includes("x")) {
      if ((term.match(/x/g) || []).length > 1) return null;
      const coefRaw = term.replace("x", "");
      let coef: number | null;
      if (coefRaw === "" || coefRaw === "+") coef = 1;
      else if (coefRaw === "-") coef = -1;
      else coef = parseNumber(coefRaw);
      if (coef == null) return null;
      slope += coef;
      sawX = true;
    } else {
      const c = parseNumber(term);
      if (c == null) return null;
      intercept += c;
    }
  }
  if (!sawX && intercept === 0) return null;
  return { slope, intercept };
}

/** Normalize free text for keyword matching. */
export function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
