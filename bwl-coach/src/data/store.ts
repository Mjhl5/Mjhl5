import { create } from "zustand";
import { buildLg5Worksheet, LG5_WORKSHEET_ID } from "../content/lg5/worksheet";
import { uid } from "../lib/id";
import { localPersistence, type Persistence } from "./persistence";
import type {
  ActivityEntry,
  AreaId,
  ChatMessage,
  ExamResult,
  Mistake,
  PersistedState,
  Settings,
  Task,
  TopicLesson,
  TopicStat,
  Worksheet,
} from "./types";

export const STATE_VERSION = 1;

export const DEFAULT_SETTINGS: Settings = {
  name: "",
  theme: "system",
  aiMode: "auto",
  accessCode: "",
  serverUrl: "",
  level: "normal",
  effort: "medium",
};

export function initialState(): PersistedState {
  return {
    version: STATE_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    worksheets: [buildLg5Worksheet()],
    topics: {},
    mistakes: [],
    activity: [],
    exams: [],
    chat: [],
    lessons: {},
  };
}

/** Leitner intervals in ms for boxes 0..4 */
const REVIEW_INTERVALS = [0, 1, 3, 7, 14].map((d) => d * 24 * 3600 * 1000);

export interface ResultInput {
  topicId: string;
  topicName: string;
  area: AreaId;
  correct: boolean;
  kind: ActivityEntry["kind"];
  label: string;
  mistake?: { question: string; studentAnswer: string; correction: string };
}

interface Actions {
  hydrated: boolean;
  hydrate: (p?: Persistence) => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => void;
  addWorksheet: (ws: Worksheet) => void;
  updateWorksheet: (id: string, patch: Partial<Worksheet>) => void;
  removeWorksheet: (id: string) => void;
  updateTask: (wsId: string, taskId: string, fn: (t: Task) => Task) => void;
  addTask: (wsId: string, task: Task) => void;
  removeTask: (wsId: string, taskId: string) => void;
  recordResult: (r: ResultInput) => void;
  markLearned: (topicId: string, topicName: string, area: AreaId) => void;
  logActivity: (e: Omit<ActivityEntry, "ts">) => void;
  reviewMistake: (id: string, correct: boolean) => void;
  removeMistake: (id: string) => void;
  addExam: (r: ExamResult) => void;
  setChat: (msgs: ChatMessage[]) => void;
  saveLesson: (key: string, lesson: TopicLesson) => void;
  resetProgress: () => void;
  resetAll: () => void;
  importState: (s: PersistedState) => void;
}

export type AppStore = PersistedState & Actions;

let persistence: Persistence = localPersistence;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let lastChangeAt = 0;
let hadSavedState = false;

function snapshot(s: AppStore): PersistedState {
  return {
    version: STATE_VERSION,
    settings: s.settings,
    worksheets: s.worksheets,
    topics: s.topics,
    mistakes: s.mistakes,
    activity: s.activity,
    exams: s.exams,
    chat: s.chat,
    lessons: s.lessons,
    savedAt: lastChangeAt,
  };
}

/** The current state as it is saved (also used by the Claude-account sync). */
export function currentSnapshot(): PersistedState {
  return snapshot(useStore.getState());
}

/** Whether this device had a saved state at start, and when the state last changed. */
export function saveInfo() {
  return { hadSavedState, savedAt: lastChangeAt };
}

/** Replace the state with a copy from elsewhere (e.g. the Claude account) and keep that copy's time stamp. */
export function applyExternalState(s: PersistedState) {
  const { accessCode, serverUrl } = useStore.getState().settings;
  useStore.setState({ ...migrate({ ...s, settings: { ...s.settings, accessCode, serverUrl } }) });
  lastChangeAt = s.savedAt ?? Date.now();
  scheduleSave();
}

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    void persistence.save(snapshot(useStore.getState()));
  }, 400);
}

/** Flush pending writes (e.g. before the page is hidden). */
export function flushSave() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
    void persistence.save(snapshot(useStore.getState()));
  }
}

/** Merge a loaded state with the current built-in content (keeps progress, refreshes built-in task content). */
export function migrate(loaded: PersistedState): PersistedState {
  const base = initialState();
  const s: PersistedState = {
    ...base,
    ...loaded,
    settings: { ...base.settings, ...(loaded.settings || {}) },
    worksheets: Array.isArray(loaded.worksheets) ? loaded.worksheets : base.worksheets,
    topics: loaded.topics || {},
    mistakes: loaded.mistakes || [],
    activity: loaded.activity || [],
    exams: loaded.exams || [],
    chat: loaded.chat || [],
    lessons: loaded.lessons || {},
    version: STATE_VERSION,
  };
  // refresh built-in worksheet content but keep the student's progress
  const fresh = buildLg5Worksheet();
  const existing = s.worksheets.find((w) => w.id === LG5_WORKSHEET_ID);
  if (existing) {
    s.worksheets = s.worksheets.map((w) =>
      w.id !== LG5_WORKSHEET_ID
        ? w
        : {
            ...fresh,
            tasks: fresh.tasks.map((ft) => {
              const old = existing.tasks.find((t) => t.id === ft.id);
              return old
                ? {
                    ...ft,
                    progress: old.progress,
                    status: old.status,
                    lesson: { ...old.lesson, steps: ft.lesson.steps, solution: ft.lesson.solution },
                  }
                : ft;
            }),
          },
    );
  }
  return s;
}

export const useStore = create<AppStore>()((set, get) => {
  const mut = (fn: (s: AppStore) => Partial<AppStore>) => {
    set((s) => fn(s));
    lastChangeAt = Date.now();
    scheduleSave();
  };

  const touchTopic = (topics: Record<string, TopicStat>, topicId: string, topicName: string, area: AreaId): TopicStat =>
    topics[topicId] ?? { topicId, topicName, area, mastery: 0, attempts: 0, correct: 0, learned: false, lastSeen: 0 };

  return {
    ...initialState(),
    hydrated: false,

    async hydrate(p) {
      if (p) persistence = p;
      const loaded = await persistence.load();
      hadSavedState = !!loaded;
      lastChangeAt = loaded?.savedAt ?? (loaded ? 1 : 0);
      if (loaded) set({ ...migrate(loaded), hydrated: true });
      else set({ hydrated: true });
    },

    updateSettings: (patch) => mut((s) => ({ settings: { ...s.settings, ...patch } })),

    addWorksheet: (ws) => mut((s) => ({ worksheets: [ws, ...s.worksheets.filter((w) => w.id !== ws.id)] })),
    updateWorksheet: (id, patch) => mut((s) => ({ worksheets: s.worksheets.map((w) => (w.id === id ? { ...w, ...patch } : w)) })),
    removeWorksheet: (id) => mut((s) => ({ worksheets: s.worksheets.filter((w) => w.id !== id) })),

    updateTask: (wsId, taskId, fn) =>
      mut((s) => ({
        worksheets: s.worksheets.map((w) =>
          w.id !== wsId ? w : { ...w, tasks: w.tasks.map((t) => (t.id === taskId ? fn(t) : t)) },
        ),
      })),
    addTask: (wsId, task) =>
      mut((s) => ({ worksheets: s.worksheets.map((w) => (w.id === wsId ? { ...w, tasks: [...w.tasks, task] } : w)) })),
    removeTask: (wsId, taskId) =>
      mut((s) => ({
        worksheets: s.worksheets.map((w) => (w.id === wsId ? { ...w, tasks: w.tasks.filter((t) => t.id !== taskId) } : w)),
      })),

    recordResult: (r) =>
      mut((s) => {
        const now = Date.now();
        const old = touchTopic(s.topics, r.topicId, r.topicName, r.area);
        const target = r.correct ? 1 : 0;
        const mastery = old.attempts === 0 ? (r.correct ? 0.6 : 0.2) : old.mastery + 0.25 * (target - old.mastery);
        const topic: TopicStat = {
          ...old,
          topicName: r.topicName || old.topicName,
          mastery: Math.max(0, Math.min(1, mastery)),
          attempts: old.attempts + 1,
          correct: old.correct + (r.correct ? 1 : 0),
          lastSeen: now,
        };
        let mistakes = s.mistakes;
        if (!r.correct && r.mistake) {
          const dup = mistakes.find((m) => !m.resolved && m.question === r.mistake!.question);
          if (dup) {
            mistakes = mistakes.map((m) => (m.id === dup.id ? { ...m, box: 0, nextReview: now, studentAnswer: r.mistake!.studentAnswer } : m));
          } else {
            const m: Mistake = {
              id: uid("m-"),
              topicId: r.topicId,
              topicName: r.topicName,
              area: r.area,
              question: r.mistake.question,
              studentAnswer: r.mistake.studentAnswer,
              correction: r.mistake.correction,
              createdAt: now,
              box: 0,
              nextReview: now,
              resolved: false,
            };
            mistakes = [m, ...mistakes].slice(0, 300);
          }
        }
        const entry: ActivityEntry = { ts: now, kind: r.kind, topicId: r.topicId, correct: r.correct, label: r.label };
        return { topics: { ...s.topics, [r.topicId]: topic }, mistakes, activity: [...s.activity, entry].slice(-600) };
      }),

    markLearned: (topicId, topicName, area) =>
      mut((s) => {
        const old = touchTopic(s.topics, topicId, topicName, area);
        const entry: ActivityEntry = { ts: Date.now(), kind: "explain", topicId, label: `Thema gelernt: ${topicName}` };
        return {
          topics: { ...s.topics, [topicId]: { ...old, learned: true, lastSeen: Date.now() } },
          activity: [...s.activity, entry].slice(-600),
        };
      }),

    logActivity: (e) => mut((s) => ({ activity: [...s.activity, { ...e, ts: Date.now() }].slice(-600) })),

    reviewMistake: (id, correct) =>
      mut((s) => ({
        mistakes: s.mistakes.map((m) => {
          if (m.id !== id) return m;
          const now = Date.now();
          if (!correct) return { ...m, box: 0, nextReview: now + 10 * 60 * 1000 };
          const box = Math.min(4, m.box + 1);
          return { ...m, box, nextReview: now + REVIEW_INTERVALS[box], resolved: m.box >= 3 };
        }),
      })),
    removeMistake: (id) => mut((s) => ({ mistakes: s.mistakes.filter((m) => m.id !== id) })),

    addExam: (r) => mut((s) => ({ exams: [r, ...s.exams].slice(0, 50) })),

    setChat: (msgs) => mut(() => ({ chat: msgs.slice(-60) })),
    saveLesson: (key, lesson) =>
      mut((s) => {
        const entries = Object.entries({ ...s.lessons, [key]: lesson });
        // keep the 40 most recent lessons
        entries.sort((a, b) => b[1].createdAt - a[1].createdAt);
        return { lessons: Object.fromEntries(entries.slice(0, 40)) };
      }),

    resetProgress: () =>
      mut((s) => {
        const fresh = buildLg5Worksheet();
        return {
          topics: {},
          mistakes: [],
          activity: [],
          exams: [],
          chat: [],
          worksheets: s.worksheets.map((w) =>
            w.id === LG5_WORKSHEET_ID
              ? fresh
              : { ...w, tasks: w.tasks.map((t) => ({ ...t, status: "neu" as const, progress: fresh.tasks[0].progress })) },
          ),
        };
      }),

    resetAll: () => {
      const settings = get().settings;
      mut(() => ({ ...initialState(), settings: { ...DEFAULT_SETTINGS, theme: settings.theme } }));
    },

    importState: (s) => mut(() => ({ ...migrate(s) })),
  };
});

// ---------------------------------------------------------------- selectors / derived stats

export function findTask(worksheets: Worksheet[], wsId: string, taskId: string): { ws: Worksheet; task: Task } | null {
  const ws = worksheets.find((w) => w.id === wsId);
  const task = ws?.tasks.find((t) => t.id === taskId);
  return ws && task ? { ws, task } : null;
}

export function dueMistakes(mistakes: Mistake[], now = Date.now()): Mistake[] {
  return mistakes.filter((m) => !m.resolved && m.nextReview <= now);
}

export function streakDays(activity: ActivityEntry[], now = Date.now()): number {
  const days = new Set(activity.map((a) => new Date(a.ts).toDateString()));
  let streak = 0;
  const d = new Date(now);
  // today may not have activity yet – then count from yesterday
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  while (days.has(d.toDateString())) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function overallStats(s: PersistedState) {
  const tasks = s.worksheets.flatMap((w) => w.tasks);
  const solved = tasks.filter((t) => t.status === "geloest" || t.status === "mit-hilfe").length;
  const solvedAlone = tasks.filter((t) => t.status === "geloest").length;
  const graded = s.activity.filter((a) => a.correct !== undefined);
  const correct = graded.filter((a) => a.correct).length;
  const accuracy = graded.length ? correct / graded.length : 0;
  const topics = Object.values(s.topics);
  const weak = topics.filter((t) => t.attempts >= 2 && t.mastery < 0.55).sort((a, b) => a.mastery - b.mastery);
  const strong = topics.filter((t) => t.mastery >= 0.8);
  return { tasks: tasks.length, solved, solvedAlone, accuracy, answers: graded.length, weak, strong, topics };
}

/** Mastery per area (average over topics with attempts, weighted by attempts). */
export function areaMastery(topics: Record<string, TopicStat>): Partial<Record<AreaId, { mastery: number; attempts: number; topics: number }>> {
  const out: Partial<Record<AreaId, { sum: number; w: number; attempts: number; topics: number }>> = {};
  for (const t of Object.values(topics)) {
    const a = (out[t.area] ??= { sum: 0, w: 0, attempts: 0, topics: 0 });
    const w = Math.max(1, Math.min(t.attempts, 10));
    if (t.attempts > 0) {
      a.sum += t.mastery * w;
      a.w += w;
    }
    a.attempts += t.attempts;
    a.topics += 1;
  }
  const res: Partial<Record<AreaId, { mastery: number; attempts: number; topics: number }>> = {};
  for (const [k, v] of Object.entries(out)) {
    res[k as AreaId] = { mastery: v!.w ? v!.sum / v!.w : 0, attempts: v!.attempts, topics: v!.topics };
  }
  return res;
}
