// Turns recognised tasks into a worksheet. Tasks whose topic matches built-in content get the offline
// explanation, example and quiz right away (no AI cost); everything else is prepared by the AI on demand.
import type { Extraction, ExtractedTask } from "../ai/normalize";
import { normalizeArea } from "../content/areas";
import { matchBuiltinTopic, TOPIC_BY_ID } from "../content/lg5/topics";
import { emptyProgress } from "../content/lg5/worksheet";
import type { AreaId, Task, Worksheet } from "../data/types";
import { uid } from "../lib/id";

export function builtinLessonFor(topicId: string | null, seed = 0): Task["lesson"] {
  const tp = topicId ? TOPIC_BY_ID[topicId] : null;
  if (!tp) return {};
  return { explanation: tp.explanation, example: tp.example(seed), quiz: tp.quiz(seed) };
}

export function taskFromExtracted(t: ExtractedTask, worksheetId: string): Task {
  const match = matchBuiltinTopic(`${t.topicName} ${t.title}`);
  return {
    id: uid("t-"),
    worksheetId,
    number: t.number,
    title: t.title,
    statement: t.statement,
    context: t.context,
    area: match ? match.area : t.area,
    topicId: match ? match.id : null,
    topicName: match ? match.name : t.topicName,
    kind: t.kind,
    givens: t.givens,
    unclear: t.unclear,
    chart: t.chart,
    builtIn: false,
    lesson: builtinLessonFor(match ? match.id : null, 1),
    progress: emptyProgress(),
    status: "neu",
  };
}

export function worksheetFromExtraction(ex: Extraction, source: string): Worksheet {
  const id = uid("ws-");
  const notes = [
    ...ex.notes,
    ...ex.unreadable.map((u) => `Unleserlich/unklar: ${u}`),
    ...ex.questions.map((q) => `Rückfrage: ${q}`),
  ];
  return {
    id,
    title: ex.title || "Hochgeladenes Material",
    subject: ex.subject,
    createdAt: Date.now(),
    source,
    builtIn: false,
    notes,
    tasks: ex.tasks.map((t) => taskFromExtracted(t, id)),
  };
}

/**
 * Offline fallback (no AI): splits pasted text at "Aufgabe 3", "Übung 12.1", "3.)" or "a)" style headings.
 * Each block becomes a task; the topic is guessed from keywords.
 */
export function splitTextIntoTasks(text: string): ExtractedTask[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const head = /^\s*((?:Aufgabe|Übung|Uebung|Ü)\s*\d+(?:[.,]\d+)*\s*[a-z]?\)?|\d+(?:\.\d+)*\s*[.)]|[a-h]\))\s*/i;
  const blocks: { number: string; lines: string[] }[] = [];
  let intro: string[] = [];
  for (const line of lines) {
    const m = line.match(head);
    if (m && line.trim().length > 1) {
      blocks.push({ number: m[1].replace(/[.)]\s*$/, "").trim(), lines: [line.slice(m[0].length)] });
    } else if (blocks.length) {
      blocks[blocks.length - 1].lines.push(line);
    } else {
      intro.push(line);
    }
  }
  const context = intro.join("\n").trim();
  if (!blocks.length) {
    intro = [];
    blocks.push({ number: "1", lines });
  }
  return blocks
    .map((b, i) => {
      const statement = b.lines.join("\n").trim();
      const match = matchBuiltinTopic(statement);
      const area: AreaId = match ? match.area : normalizeArea(statement);
      return {
        number: b.number || String(i + 1),
        title: statement.split(/[.?!\n]/)[0].slice(0, 60) || `Aufgabe ${i + 1}`,
        statement,
        context: blocks.length > 1 ? context : "",
        area,
        topicName: match ? match.name : "Allgemeine BWL",
        kind: /berechn|ermittl|rechne|bestimm/i.test(statement) ? ("rechnen" as const) : ("erklaeren" as const),
        givens: [],
        unclear: [],
        chart: null,
      };
    })
    .filter((t) => t.statement);
}
