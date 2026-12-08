// Turns recognised tasks into a worksheet. Tasks whose topic matches built-in content get the offline
// explanation, example and quiz right away (no AI cost); everything else is prepared by the AI on demand.
import type { Extraction, ExtractedTask } from "../ai/normalize";
import { offlineBreakEvenPlan } from "../content/lg5/fromText";
import { matchBuiltinTopic, TOPIC_BY_ID } from "../content/lg5/topics";
import { emptyProgress } from "../content/lg5/worksheet";
import type { Task, Worksheet } from "../data/types";
import { uid } from "../lib/id";

export function builtinLessonFor(topicId: string | null, seed = 0): Task["lesson"] {
  const tp = topicId ? TOPIC_BY_ID[topicId] : null;
  if (!tp) return {};
  return { explanation: tp.explanation, example: tp.example(seed), quiz: tp.quiz(seed) };
}

/**
 * offline: no AI is connected, so break-even style tasks get guided steps computed from the numbers in
 * their text right away. With AI the plan is generated for the exact wording of the task instead.
 */
export function taskFromExtracted(t: ExtractedTask, worksheetId: string, offline = false): Task {
  const match = matchBuiltinTopic(`${t.topicName} ${t.title}`);
  const id = uid("t-");
  const plan = offline ? offlineBreakEvenPlan(id, t.statement, t.context) : null;
  const lesson = builtinLessonFor(match ? match.id : null, 1);
  if (plan) {
    lesson.steps = plan.steps;
    lesson.solution = plan.solution;
  }
  return {
    id,
    worksheetId,
    number: t.number,
    title: t.title,
    statement: t.statement,
    context: t.context,
    area: match ? match.area : t.area,
    topicId: match ? match.id : null,
    topicName: match ? match.name : t.topicName,
    kind: t.kind,
    givens: t.givens.length ? t.givens : (plan?.givens ?? []),
    unclear: t.unclear,
    chart: t.chart ?? plan?.chart ?? null,
    builtIn: false,
    lesson,
    progress: emptyProgress(),
    status: "neu",
  };
}

export function worksheetFromExtraction(ex: Extraction, source: string, offline = false): Worksheet {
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
    tasks: ex.tasks.map((t) => taskFromExtracted(t, id, offline)),
  };
}
