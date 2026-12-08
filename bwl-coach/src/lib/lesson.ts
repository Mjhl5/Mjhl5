// Resolves lesson content for a task: built-in topic content (offline) or AI-generated content stored on the task.
import { hash } from "../content/builders";
import { TOPIC_BY_ID, type BuiltinTopic } from "../content/lg5/topics";
import type { AreaId, Task } from "../data/types";
import { topicKey } from "./id";

export function builtinTopicOf(task: Pick<Task, "topicId">): BuiltinTopic | null {
  return task.topicId ? (TOPIC_BY_ID[task.topicId] ?? null) : null;
}

/** Key under which progress for the task's topic is tracked. */
export function topicIdOf(task: Pick<Task, "topicId" | "topicName">): string {
  return task.topicId && TOPIC_BY_ID[task.topicId] ? task.topicId : topicKey(task.topicName || "Allgemein");
}

export function seedOf(id: string): number {
  return hash(id) % 997;
}

export interface TopicRef {
  id: string;
  name: string;
  area: AreaId;
}

export function topicRefOf(task: Task): TopicRef {
  return { id: topicIdOf(task), name: task.topicName, area: task.area };
}
