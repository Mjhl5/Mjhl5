import { lazy, Suspense, useEffect, useState } from "react";
import { useAi } from "./ai/provider";
import { Icon } from "./components/Icon";
import { Dialogs, Spinner, Toasts } from "./components/ui";
import { dueMistakes, useStore } from "./data/store";
import { Dashboard } from "./pages/Dashboard";
import { href, paths, useRoute, type Route } from "./router";

// Pages other than the start page are loaded on first use (smaller first download; the PWA caches all of them).
const ExamPage = lazy(() => import("./pages/Exam").then((m) => ({ default: m.ExamPage })));
const LearnPage = lazy(() => import("./pages/Learn").then((m) => ({ default: m.LearnPage })));
const TopicPage = lazy(() => import("./pages/Learn").then((m) => ({ default: m.TopicPage })));
const PracticePage = lazy(() => import("./pages/Practice").then((m) => ({ default: m.PracticePage })));
const ReviewPage = lazy(() => import("./pages/Review").then((m) => ({ default: m.ReviewPage })));
const SettingsPage = lazy(() => import("./pages/Settings").then((m) => ({ default: m.SettingsPage })));
const SimulatorPage = lazy(() => import("./pages/Simulator").then((m) => ({ default: m.SimulatorPage })));
const TaskFlowPage = lazy(() => import("./pages/TaskFlow").then((m) => ({ default: m.TaskFlowPage })));
const TutorPage = lazy(() => import("./pages/Tutor").then((m) => ({ default: m.TutorPage })));
const UploadPage = lazy(() => import("./pages/Upload").then((m) => ({ default: m.UploadPage })));
const WorksheetList = lazy(() => import("./pages/Worksheets").then((m) => ({ default: m.WorksheetList })));
const WorksheetDetail = lazy(() => import("./pages/Worksheets").then((m) => ({ default: m.WorksheetDetail })));

const NAV = [
  { to: paths.dashboard(), label: "Start", icon: "home", match: [""] },
  { to: paths.worksheets(), label: "Aufgaben", icon: "sheets", match: ["blaetter", "blatt", "aufgabe"] },
  { to: paths.upload(), label: "Hochladen", icon: "upload", match: ["hochladen"] },
  { to: paths.learn(), label: "Lernen", icon: "learn", match: ["lernen"] },
  { to: paths.practice(), label: "Üben", icon: "practice", match: ["ueben"] },
  { to: paths.exam(), label: "Prüfung", icon: "exam", match: ["pruefung"] },
  { to: paths.review(), label: "Wiederholen", icon: "review", match: ["wiederholen"] },
  { to: paths.tutor(), label: "KI-Tutor", icon: "chat", match: ["tutor"] },
  { to: paths.simulator(), label: "Simulator", icon: "chart", match: ["simulator"] },
  { to: paths.settings(), label: "Einstellungen", icon: "settings", match: ["einstellungen"] },
];
const MOBILE_MAIN = ["Start", "Aufgaben", "Hochladen", "Lernen"];

function isActive(route: Route, match: string[]) {
  return match.includes(route.path[0] ?? "");
}

function Page({ route }: { route: Route }) {
  const [a, b, c] = route.path;
  const q = route.query;
  switch (a) {
    case undefined:
      return <Dashboard />;
    case "blaetter":
      return <WorksheetList />;
    case "blatt":
      return b ? <WorksheetDetail wsId={b} /> : <WorksheetList />;
    case "aufgabe": {
      const s = Number(q.get("schritt"));
      return b && c ? <TaskFlowPage wsId={b} taskId={c} startStep={s >= 1 && s <= 5 ? s - 1 : undefined} /> : <WorksheetList />;
    }
    case "hochladen":
      return <UploadPage />;
    case "lernen":
      return b ? <TopicPage key={b} topicKeyParam={b} name={q.get("name") ?? undefined} area={q.get("bereich") ?? undefined} /> : <LearnPage />;
    case "ueben":
      return <PracticePage key={q.get("thema") ?? ""} topicParam={q.get("thema") ?? undefined} name={q.get("name") ?? undefined} area={q.get("bereich") ?? undefined} />;
    case "pruefung":
      return <ExamPage />;
    case "wiederholen":
      return <ReviewPage />;
    case "tutor":
      return <TutorPage />;
    case "simulator":
      return <SimulatorPage />;
    case "einstellungen":
      return <SettingsPage />;
    default:
      return (
        <div className="card">
          <h2>Seite nicht gefunden</h2>
          <a className="btn" href={href("/")}>
            Zur Startseite
          </a>
        </div>
      );
  }
}

export function App() {
  const route = useRoute();
  const ai = useAi();
  const due = useStore((s) => dueMistakes(s.mistakes).length);
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [route.raw]);
  const wide = route.path[0] === "simulator";

  return (
    <div className="app">
      <aside className="sidebar" aria-label="Navigation">
        <a className="brand" href={href("/")}>
          <img src="./icon.svg" alt="" />
          <span>
            BWL-Coach
            <small>Dein KI-Nachhilfelehrer</small>
          </span>
        </a>
        {NAV.map((n, i) => (
          <div key={n.to}>
            {i === 6 && <div className="nav-sep" />}
            <a className={"nav-link" + (isActive(route, n.match) ? " active" : "")} href={href(n.to)} aria-current={isActive(route, n.match) ? "page" : undefined}>
              <Icon name={n.icon} />
              {n.label}
              {n.label === "Wiederholen" && due > 0 && <span className="count">{due}</span>}
            </a>
          </div>
        ))}
        <div className="sidebar-foot">
          <span className={"badge " + (ai.state === "ready" ? "good" : "")}>
            {ai.state === "ready" ? "● KI verbunden" : ai.state === "checking" ? "KI wird geprüft …" : "○ Offline-Modus"}
          </span>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <a className="brand" href={href("/")}>
            <img src="./icon.svg" alt="" />
            <span>BWL-Coach</span>
          </a>
          <div className="row" style={{ gap: 6 }}>
            <a className="icon-btn" href={href(paths.tutor())} aria-label="KI-Tutor">
              <Icon name="chat" />
            </a>
            <a className="icon-btn" href={href(paths.settings())} aria-label="Einstellungen">
              <Icon name="settings" />
            </a>
          </div>
        </header>
        <main className={"content" + (wide ? " wide" : "")} id="main">
          <Suspense
            fallback={
              <div className="center" style={{ padding: 40 }}>
                <Spinner />
              </div>
            }
          >
            <Page route={route} />
          </Suspense>
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Navigation">
        {NAV.filter((n) => MOBILE_MAIN.includes(n.label)).map((n) => (
          <a key={n.to} href={href(n.to)} className={isActive(route, n.match) ? "active" : ""} aria-current={isActive(route, n.match) ? "page" : undefined}>
            <Icon name={n.icon} size={22} />
            {n.label}
          </a>
        ))}
        <button onClick={() => setMore(true)} className={NAV.filter((n) => !MOBILE_MAIN.includes(n.label)).some((n) => isActive(route, n.match)) ? "active" : ""} aria-haspopup="dialog">
          <Icon name="more" size={22} />
          Mehr
          {due > 0 && <span className="dot" />}
        </button>
      </nav>

      {more && (
        <div className="sheet-backdrop" onClick={() => setMore(false)} role="presentation">
          <div className="sheet" role="dialog" aria-label="Weitere Bereiche" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            {NAV.filter((n) => !MOBILE_MAIN.includes(n.label)).map((n) => (
              <a key={n.to} className={"nav-link" + (isActive(route, n.match) ? " active" : "")} href={href(n.to)}>
                <Icon name={n.icon} />
                {n.label}
                {n.label === "Wiederholen" && due > 0 && <span className="count">{due}</span>}
              </a>
            ))}
          </div>
        </div>
      )}
      <Toasts />
      <Dialogs />
    </div>
  );
}
