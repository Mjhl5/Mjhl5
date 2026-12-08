// Offline task recognition (no AI). Reads plain text from a script, worksheet or pasted text and finds
// the tasks in it by their headings: "Übungsaufgabe 12", "Aufgabe 3", "4.", "a)" or "a.".
// Theory sections ("5.5.5.1 Erlösfunktion") and printed solutions are recognised and left out, worked
// examples ("Beispiel:") are offered but not ticked. It is a best effort: the review screen lets the
// student correct everything before saving.
import type { ExtractedTask } from "../ai/normalize";
import { normalizeArea } from "../content/areas";
import { matchBuiltinTopic, type BuiltinTopic } from "../content/lg5/topics";
import type { AreaId } from "../data/types";

export interface OfflineSplit {
  tasks: ExtractedTask[];
  /** Suggested selection: real exercises ticked, worked examples not. */
  include: boolean[];
  /** The text contains the exercises that are already built into the app (LG 5, Übung 12/13). */
  knownBuiltin: boolean;
}

type GroupKind = "none" | "exercise" | "example";

interface Block {
  number: string;
  lines: string[];
  group: Group;
  parent: Block | null; // the numbered item a lettered sub-task belongs to
  children: number;
  letter: string;
  solution: boolean;
}

interface Group {
  kind: GroupKind;
  label: string; // "12", "Beispiel" or ""
  context: string[];
}

const RE_EXERCISE = /^(?:übungsaufgabe|uebungsaufgabe|aufgabe|übung|uebung)\s*(\d+(?:[.,]\d+)*)\b\s*[:.)]?\s*(.*)$/i;
const RE_EXAMPLE = /^(?:beispielaufgabe|beispiel)\b\s*(\d+)?\s*:?\s*(.*)$/i;
const RE_SECTION = /^(\d{1,2}(?:\.\d{1,2})+)\s+(\S.*)$/;
const RE_NUMBERED = /^(\d{1,2})[.)]\s+(.*)$/;
const RE_LETTER = /^([a-h])[.)](?:\s+(.*)|\s*)$/;
const RE_SOLUTION = /^(?:lösung|lösungen|loesung|lösungsvorschlag)\b\s*:?\s*$/i;

/** True if a block reads like an instruction or a question rather than theory or a printed solution. */
export function looksLikeTask(text: string): boolean {
  if (/\?/.test(text)) return true;
  if (/\b[A-ZÄÖÜ][a-zäöüß]+(?:en|ern|eln)\s+Sie\b/.test(text)) return true;
  return /(?:^|[\s(])(?:berechne|bestimme|ermittle|erstelle|zeichne|erkläre|erläutere|nenne|begründe|beschreibe|skizziere|ergänze|ordne|prüfe|vergleiche|beurteile|gib|stelle|löse|entscheide)\b/i.test(text);
}

/** "c5035ded-LG_5_Skript_-_SuS_3.pdf" → "LG 5 Skript – SuS 3" */
export function cleanFileTitle(name: string): string {
  return (
    name
      .replace(/\.[a-z0-9]{2,5}$/i, "")
      .replace(/^[0-9a-f]{6,}[-_ ]+/i, "")
      .replace(/_/g, " ")
      .replace(/\s+-\s+/g, " – ")
      .replace(/\s+/g, " ")
      .trim() || "Hochgeladenes Material"
  );
}

function joinLines(lines: string[]): string {
  return lines
    .join("\n")
    .replace(/([A-Za-zÄÖÜäöüß])-\n(?=[a-zäöüß])/g, "$1") // "Ge-\nwinn" → "Gewinn"
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function shortTitle(text: string, fallback: string): string {
  const first = text.replace(/\s+/g, " ").split(/(?<=[.?!])\s|\n/)[0].replace(/[.:]$/, "").trim();
  if (!first) return fallback;
  if (first.length <= 70) return first;
  const cut = first.slice(0, 70);
  return cut.slice(0, cut.lastIndexOf(" ") > 40 ? cut.lastIndexOf(" ") : 70) + " …";
}

/** Drops running headers/footers (lines repeated on many pages), page numbers and end markers. */
function cleanLines(text: string): string[] {
  const raw = text.replace(/\r\n?/g, "\n").split("\n").map((l) => l.replace(/\s+/g, " ").trim());
  const freq = new Map<string, number>();
  for (const l of raw) if (l) freq.set(l, (freq.get(l) ?? 0) + 1);
  return raw.filter((l) => {
    if (!l) return true;
    const heading = RE_LETTER.test(l) || RE_EXERCISE.test(l) || RE_EXAMPLE.test(l) || RE_SOLUTION.test(l);
    if (l.length >= 12 && l.length < 90 && (freq.get(l) ?? 0) >= 3 && !heading) return false;
    if (/^(?:seite\s*)?\d{1,3}(?:\s*(?:von|\/)\s*\d{1,3})?$/i.test(l)) return false;
    if (/^\W*e\s?n\s?d\s?e\W*$/i.test(l)) return false;
    return true;
  });
}

export function splitOffline(text: string): OfflineSplit {
  const lines = cleanLines(text);
  const knownBuiltin = /elektronik-ag/i.test(text) && /holzwurm|sporty kg/i.test(text);

  const blocks: Block[] = [];
  const none: Group = { kind: "none", label: "", context: [] };
  let group: Group = none;
  let current: Block | null = null; // block that receives continuation lines
  let numbered: Block | null = null; // last numbered item in the current group
  let theory = false; // inside a theory section: continuation lines are ignored
  let solution = false;
  let lastLetter = "";

  // An exercise without numbered or lettered parts ("Aufgabe 2" + text) is one task on its own.
  const closeGroup = () => {
    if (group.kind !== "none" && group.label && !blocks.some((b) => b.group === group) && group.context.some(Boolean)) {
      blocks.push({ number: group.label, lines: group.context, group: { ...group, context: [] }, parent: null, children: 0, letter: "", solution: false });
    }
  };
  const startGroup = (kind: GroupKind, label: string, rest: string) => {
    closeGroup();
    group = { kind, label, context: rest ? [rest] : [] };
    current = null;
    numbered = null;
    theory = false;
    solution = false;
    lastLetter = "";
  };

  for (const line of lines) {
    if (!line) {
      if (current) current.lines.push("");
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = line.match(RE_EXERCISE))) {
      startGroup("exercise", m[1].replace(",", "."), m[2]);
      continue;
    }
    if ((m = line.match(RE_EXAMPLE)) && (m[2] === "" || line.length < 40 || /:/.test(line.slice(0, 20)))) {
      startGroup("example", m[1] ? `Beispiel ${m[1]}` : "Beispiel", m[2]);
      continue;
    }
    if ((m = line.match(RE_SECTION)) && /^[A-ZÄÖÜ]/.test(m[2])) {
      startGroup("none", "", "");
      theory = true;
      continue;
    }
    if (RE_SOLUTION.test(line)) {
      solution = true;
      current = null;
      continue;
    }
    if ((m = line.match(RE_NUMBERED)) && (group.kind !== "none" || looksLikeTask(m[2]))) {
      const n = m[1];
      const number = group.label && !group.label.startsWith("Beispiel") ? `${group.label}.${n}` : n;
      const b: Block = { number, lines: [m[2]], group, parent: null, children: 0, letter: "", solution };
      blocks.push(b);
      current = numbered = b;
      theory = false;
      lastLetter = "";
      continue;
    }
    if ((m = line.match(RE_LETTER)) && (group.kind !== "none" || numbered || lastLetter || looksLikeTask(m[2] ?? ""))) {
      const letter = m[1].toLowerCase();
      // A letter that starts over (… e, f, then a again) begins the printed solutions.
      if (lastLetter && letter <= lastLetter) solution = true;
      lastLetter = letter;
      const parent: Block | null = numbered;
      const base = parent ? parent.number : group.label || "";
      const b: Block = { number: base ? `${base} ${letter}` : letter, lines: [m[2] ?? ""], group, parent, children: 0, letter, solution };
      if (parent && !solution) parent.children++;
      blocks.push(b);
      current = b;
      theory = false;
      continue;
    }
    if (current) current.lines.push(line);
    else if (!theory && group.kind !== "none") group.context.push(line);
  }
  closeGroup();

  const tasks: ExtractedTask[] = [];
  const include: boolean[] = [];
  let lastMatch: { group: Group; topic: BuiltinTopic } | null = null;
  for (const b of blocks) {
    if (b.solution) continue;
    const statement = joinLines(b.lines);
    if (b.children > 0) continue; // a numbered item with sub-tasks is the context of those sub-tasks
    if (!statement || !looksLikeTask(statement)) continue;
    const context = [joinLines(b.group.context), b.parent ? joinLines(b.parent.lines) : ""].filter(Boolean).join("\n\n");
    // No keyword of its own? Then it most likely belongs to the same topic as the task before it in this exercise.
    const match: BuiltinTopic | null = matchBuiltinTopic(statement) ?? matchBuiltinTopic(context) ?? (lastMatch && lastMatch.group === b.group && b.group.kind !== "none" ? lastMatch.topic : null);
    if (match) lastMatch = { group: b.group, topic: match };
    const area: AreaId = match ? match.area : normalizeArea(statement);
    tasks.push({
      number: b.group.kind === "example" && !b.number.startsWith("Beispiel") ? `Beispiel ${b.number}` : b.number,
      title: shortTitle(statement, `Aufgabe ${b.number}`),
      statement,
      context,
      area,
      topicName: match ? match.name : "Allgemeine BWL",
      kind: /berechn|ermittl|rechne|bestimm|wie (?:hoch|viel)|zeichn|skizz|erstell|aufstell|stellen sie .*funktion/i.test(statement) ? "rechnen" : "erklaeren",
      givens: [],
      unclear: [],
      chart: null,
    });
    include.push(b.group.kind !== "example");
  }

  if (!tasks.length) {
    // Nothing that looks like a task: keep the whole text as one task so nothing is lost.
    const statement = joinLines(lines);
    if (statement) {
      const match = matchBuiltinTopic(statement);
      tasks.push({
        number: "1",
        title: shortTitle(statement, "Aufgabe 1"),
        statement,
        context: "",
        area: match ? match.area : normalizeArea(statement),
        topicName: match ? match.name : "Allgemeine BWL",
        kind: "erklaeren",
        givens: [],
        unclear: [],
        chart: null,
      });
      include.push(true);
    }
  }
  if (include.length && !include.some(Boolean)) include.fill(true);
  return { tasks, include, knownBuiltin };
}
