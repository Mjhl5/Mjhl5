// Central data model of the learning system.
// All "md" fields are Markdown that may contain KaTeX formulas in $...$ or $$...$$.

export type AreaId =
  | "rechnungswesen"
  | "klr"
  | "buchfuehrung"
  | "bilanz-guv"
  | "finanzierung"
  | "investition"
  | "marketing"
  | "personal"
  | "beschaffung-produktion"
  | "unternehmensfuehrung"
  | "kennzahlen"
  | "kalkulation"
  | "zinsrechnung"
  | "sonstiges";

/** Step 1: topic explanation. */
export interface Explanation {
  title: string;
  intro: string; // md
  keyTerms: { term: string; definition: string }[];
  formulas: { name: string; formula: string; meaning: string }[]; // formula: LaTeX without $
  everydayExample: string; // md
  companyExample: string; // md
  howTo: string[]; // md – general procedure for this kind of task
  summary: string; // md – "Merksatz"
  commonMistakes: string[]; // md
}

/** Step 2: worked example with different numbers. */
export interface WorkedExample {
  title: string;
  statement: string; // md
  givens: string[]; // md
  steps: { title: string; explanation: string; calculation: string; why: string }[]; // md
  result: string; // md
  takeaway: string; // md
}

export type QuestionType = "mc" | "number" | "text";

/** Step 3: knowledge check question. */
export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string; // md
  options: string[]; // mc only
  correctIndex: number; // mc only, else -1
  answer: number | null; // number only
  tolerance: number; // absolute tolerance for numbers
  unit: string;
  modelAnswer: string; // md
  explanation: string; // md – why the answer is right / typical misconception
  keywords: string[]; // text only – offline fallback check
}

export type StepKind = "number" | "choice" | "text" | "function";

/** Step 4: one guided step of solving the original task. */
export interface GuidedStep {
  id: string;
  prompt: string; // md – question to the student for this step
  kind: StepKind;
  answer: number | null; // number
  tolerance: number;
  unit: string;
  options: string[]; // choice
  correctIndex: number; // choice
  fn: { slope: number; intercept: number } | null; // function: y = slope·x + intercept
  modelAnswer: string; // md – what a correct answer to this step looks like
  hints: string[]; // md – increasing help, last one almost gives it away
  wrongPatterns: { value: number; feedback: string }[]; // number: typical wrong results
  keywords: string[]; // text: offline fallback check
}

export interface Solution {
  learning: string; // md – detailed "Lernlösung"
  short: string; // md – clean "Arbeitsblatt-Lösung"
}

/** Optional chart attached to a task (break-even diagrams etc.). */
export interface ChartSpec {
  kind: "break-even" | "unit-costs" | "kinked-costs";
  p?: number;
  kv?: number;
  kf?: number;
  xmax?: number;
  xNormal?: number;
  kvNew?: number;
  xUnit?: string;
}

export type TaskStatus = "neu" | "in-arbeit" | "geloest" | "mit-hilfe";

/** A self-contained practice task (generated with numbers or by the AI). */
export interface PracticeItem {
  id: string;
  topicId: string;
  topicName: string;
  area: AreaId;
  title: string;
  statement: string; // md
  steps: GuidedStep[];
  solution: Solution;
  chart: ChartSpec | null;
}

export interface TaskLesson {
  explanation?: Explanation;
  example?: WorkedExample;
  quiz?: QuizQuestion[];
  steps?: GuidedStep[];
  solution?: Solution;
}

export interface TaskProgress {
  currentStep: number; // 0..4
  quizDone: boolean;
  quizScore: number; // 0..1
  stepIndex: number; // current guided step
  stepsDone: string[]; // ids of guided steps solved
  hintsUsed: number;
  wrongAttempts: number;
  solutionRevealed: boolean;
  ownAnswer: string; // free answer field
  updatedAt: number;
}

export interface Task {
  id: string;
  worksheetId: string;
  number: string; // e.g. "12.4 a"
  title: string;
  statement: string; // md – verbatim task text
  context: string; // md – shared context (e.g. company data for all sub-tasks)
  area: AreaId;
  topicId: string | null; // built-in topic id if known
  topicName: string;
  kind: "rechnen" | "erklaeren" | "zeichnen" | "zuordnen" | "gemischt";
  givens: string[];
  unclear: string[]; // parts the AI could not read
  chart: ChartSpec | null;
  builtIn: boolean; // content shipped with the app (no AI needed)
  lesson: TaskLesson;
  progress: TaskProgress;
  status: TaskStatus;
}

export interface Worksheet {
  id: string;
  title: string;
  subject: string;
  createdAt: number;
  source: string; // e.g. "PDF: Skript.pdf (S. 41–51)"
  builtIn: boolean;
  notes: string[];
  tasks: Task[];
}

/** A mistake the student made – used by "Wiederholen". */
export interface Mistake {
  id: string;
  topicId: string; // topic key (built-in id or normalized name)
  topicName: string;
  area: AreaId;
  question: string; // md
  studentAnswer: string;
  correction: string; // md
  createdAt: number;
  box: number; // Leitner box 0..4
  nextReview: number; // timestamp
  resolved: boolean;
}

export interface TopicStat {
  topicId: string;
  topicName: string;
  area: AreaId;
  mastery: number; // 0..1 (exponential moving average)
  attempts: number;
  correct: number;
  learned: boolean; // explanation read
  lastSeen: number;
}

export interface ActivityEntry {
  ts: number;
  kind: "explain" | "example" | "quiz" | "step" | "task-solved" | "practice" | "exam" | "review" | "chat";
  topicId: string;
  correct?: boolean;
  label: string;
}

export interface ExamResult {
  id: string;
  ts: number;
  title: string;
  points: number;
  maxPoints: number;
  notenpunkte: number; // 0..15
  note: string; // "1+" .. "6"
  durationSec: number;
  items: { question: string; answer: string; points: number; maxPoints: number; feedback: string }[];
}

export type ThemePref = "system" | "light" | "dark";

export interface Settings {
  name: string;
  theme: ThemePref;
  aiMode: "auto" | "server" | "artifact" | "off";
  accessCode: string;
  serverUrl: string; // "" = same origin
  level: "einsteiger" | "normal" | "fortgeschritten";
  effort: "low" | "medium" | "high";
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  ts: number;
}

/** AI-generated lesson for a free topic (cached so it is not paid for twice). */
export interface TopicLesson {
  topicName: string;
  area: AreaId;
  explanation: Explanation;
  example: WorkedExample;
  quiz: QuizQuestion[];
  createdAt: number;
}

export interface PersistedState {
  version: number;
  settings: Settings;
  worksheets: Worksheet[];
  topics: Record<string, TopicStat>;
  mistakes: Mistake[];
  activity: ActivityEntry[];
  exams: ExamResult[];
  chat: ChatMessage[];
  lessons: Record<string, TopicLesson>;
  /** When the state last changed (ms). Decides which copy wins when two copies meet (browser vs. Claude account). */
  savedAt?: number;
}
