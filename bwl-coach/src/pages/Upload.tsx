// Upload: files (PDF with page picker, photos, screenshots, Word, text) or pasted text → AI detects and sorts
// all tasks → the student checks/edits the list → saved as a worksheet.
import { useEffect, useRef, useState } from "react";
import { AiError, useAi } from "../ai/provider";
import { aiExtract, type ExtractPage } from "../ai/tutor";
import type { Extraction, ExtractedTask } from "../ai/normalize";
import { Icon } from "../components/Icon";
import { Callout, Md, Thinking } from "../components/ui";
import { AREAS, normalizeArea } from "../content/areas";
import { useStore } from "../data/store";
import type { AreaId } from "../data/types";
import { uid } from "../lib/id";
import { href, navigate, paths } from "../router";
import { fileKind, prepareImage, readDocx, readTextFile, type FileKind } from "../upload/files";
import { formatPageRange, openPdf, parsePageRange, type PdfFile } from "../upload/pdf";
import { worksheetFromExtraction } from "../upload/toWorksheet";
import { cleanFileTitle, splitOffline } from "../upload/offlineSplit";

interface Item {
  id: string;
  file: File;
  kind: FileKind;
  pdf?: PdfFile;
  pages: number[]; // selected pdf pages
  preview?: string; // object URL for images
  error?: string;
}

type Phase = "select" | "processing" | "review";

export function UploadPage() {
  const ai = useAi();
  const addWorksheet = useStore((s) => s.addWorksheet);
  const [items, setItems] = useState<Item[]>([]);
  const [text, setText] = useState("");
  const [hint, setHint] = useState("");
  const [withImages, setWithImages] = useState(true);
  const [phase, setPhase] = useState<Phase>("select");
  const [progress, setProgress] = useState({ done: 0, total: 0, preview: "", label: "" });
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ ex: Extraction; source: string; include: boolean[]; offline: boolean } | null>(null);
  const [over, setOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const camInput = useRef<HTMLInputElement>(null);
  const ctl = useRef<AbortController | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(
    () => () => {
      for (const it of itemsRef.current) {
        it.pdf?.destroy();
        if (it.preview) URL.revokeObjectURL(it.preview);
      }
      ctl.current?.abort();
    },
    [],
  );

  const addFiles = async (files: FileList | File[]) => {
    setError("");
    for (const file of Array.from(files)) {
      const kind = fileKind(file);
      const item: Item = { id: uid("f-"), file, kind, pages: [] };
      if (kind === "unsupported") item.error = "Dieses Dateiformat wird nicht unterstützt (PDF, Fotos, Word .docx oder Text).";
      if (kind === "image") item.preview = URL.createObjectURL(file);
      if (kind === "pdf") {
        try {
          item.pdf = await openPdf(file, file.name);
          item.pages = item.pdf.numPages <= 12 ? Array.from({ length: item.pdf.numPages }, (_, i) => i + 1) : [];
        } catch (e) {
          item.error = e instanceof Error ? e.message : "PDF konnte nicht gelesen werden.";
        }
      }
      setItems((list) => [...list, item]);
    }
  };

  // paste screenshots directly (Strg/Cmd+V)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (phase !== "select") return;
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
      if (files.length) {
        e.preventDefault();
        void addFiles(files.map((f, i) => new File([f], f.name && f.name !== "image.png" ? f.name : `Screenshot-${Date.now()}-${i + 1}.png`, { type: f.type })));
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const removeItem = (id: string) =>
    setItems((list) => {
      const it = list.find((x) => x.id === id);
      it?.pdf?.destroy();
      if (it?.preview) URL.revokeObjectURL(it.preview);
      return list.filter((x) => x.id !== id);
    });

  const setPages = (id: string, pages: number[]) => setItems((list) => list.map((x) => (x.id === id ? { ...x, pages } : x)));

  const usable = items.filter((i) => !i.error && (i.kind !== "pdf" || i.pages.length > 0));
  const hasInput = usable.length > 0 || text.trim().length > 0;
  const needsAiForImages = items.some((i) => i.kind === "image" && !i.error);
  const aiOk = ai.state === "ready";

  const sourceLabel = () => {
    const parts = usable.map((i) => (i.kind === "pdf" ? `${i.file.name} (S. ${formatPageRange(i.pages)})` : i.file.name));
    if (text.trim()) parts.push("eingefügter Text");
    return parts.join(", ");
  };

  const collectPages = async (): Promise<ExtractPage[]> => {
    const pages: ExtractPage[] = [];
    let n = 0;
    const total = usable.reduce((s, i) => s + (i.kind === "pdf" ? i.pages.length : 1), 0);
    for (const it of usable) {
      if (it.kind === "pdf" && it.pdf) {
        for (const p of it.pages) {
          setProgress({ done: n++, total, preview: "", label: `Lese ${it.file.name}, Seite ${p} …` });
          const t = await it.pdf.pageText(p);
          const image = aiOk && (withImages || t.trim().length < 200) ? await it.pdf.renderPage(p) : undefined;
          pages.push({ label: `${it.file.name} – Seite ${p}`, text: t, image });
        }
      } else if (it.kind === "image") {
        setProgress({ done: n++, total, preview: "", label: `Bereite ${it.file.name} vor …` });
        pages.push({ label: it.file.name, text: "", image: await prepareImage(it.file) });
      } else if (it.kind === "docx") {
        setProgress({ done: n++, total, preview: "", label: `Lese ${it.file.name} …` });
        const d = await readDocx(it.file);
        pages.push({ label: it.file.name, text: d.text });
        d.images.forEach((img, i) => pages.push({ label: `${it.file.name} – Bild ${i + 1}`, text: "", image: img }));
      } else if (it.kind === "text") {
        pages.push({ label: it.file.name, text: await readTextFile(it.file) });
      }
    }
    if (text.trim()) pages.push({ label: "Eingefügter Text", text: text.trim() });
    return pages;
  };

  const start = async () => {
    setError("");
    setPhase("processing");
    ctl.current = new AbortController();
    try {
      const pages = await collectPages();
      let ex: Extraction;
      let include: boolean[] | null = null;
      if (aiOk) {
        ex = await aiExtract(pages, {
          sourceLabel: sourceLabel(),
          hint,
          signal: ctl.current.signal,
          onProgress: (done, total, preview) =>
            setProgress({ done, total, preview, label: total > 1 ? `KI liest Teil ${Math.min(done + 1, total)} von ${total} …` : "KI liest dein Material und sortiert die Aufgaben …" }),
        });
      } else {
        const all = pages.map((p) => p.text).join("\n\n").trim();
        if (!all) throw new Error("Ohne KI kann ich Fotos nicht lesen. Verbinde die KI in den Einstellungen oder füge den Aufgabentext ein.");
        const split = splitOffline(all);
        const notes = ["Ohne KI erkannt: Die Aufgaben wurden anhand von Überschriften wie „Übungsaufgabe 12“, „4.“ oder „a)“ getrennt. Theorie-Abschnitte und abgedruckte Lösungen habe ich weggelassen, Beispiele aus dem Skript sind nicht angehakt. Bitte prüfe die Aufteilung."];
        if (split.knownBuiltin) notes.unshift("Übung 12 und 13 aus LG 5 sind schon fertig eingebaut – mit Schritt-für-Schritt-Hilfe auch ohne KI. Du findest sie unter „Aufgaben“.");
        ex = {
          title: items[0] ? cleanFileTitle(items[0].file.name) : "Eingefügte Aufgaben",
          subject: "",
          area: split.tasks[0]?.area ?? "sonstiges",
          notes,
          unreadable: [],
          questions: [],
          tasks: split.tasks,
        };
        include = split.include;
      }
      if (!ex.tasks.length) {
        throw new Error(
          ex.questions[0] ||
            ex.notes[0] ||
            "Ich habe keine Aufgaben gefunden. Prüfe, ob du die richtigen Seiten ausgewählt hast, oder füge den Aufgabentext direkt ein.",
        );
      }
      setResult({ ex, source: sourceLabel(), include: include ?? ex.tasks.map(() => true), offline: !aiOk });
      setPhase("review");
    } catch (e) {
      if (e instanceof AiError && e.code === "cancelled") setError("Abgebrochen.");
      else setError(e instanceof Error ? e.message : "Unbekannter Fehler.");
      setPhase("select");
    }
  };

  const save = () => {
    if (!result) return;
    const ex: Extraction = { ...result.ex, tasks: result.ex.tasks.filter((_, i) => result.include[i]) };
    const ws = worksheetFromExtraction(ex, result.source, result.offline);
    addWorksheet(ws);
    navigate(paths.worksheet(ws.id));
  };

  // ------------------------------------------------------------ review
  if (phase === "review" && result) {
    const upd = (i: number, patch: Partial<ExtractedTask>) =>
      setResult({ ...result, ex: { ...result.ex, tasks: result.ex.tasks.map((t, j) => (j === i ? { ...t, ...patch } : t)) } });
    const count = result.include.filter(Boolean).length;
    return (
      <div>
        <div className="page-head">
          <div>
            <h1>{result.ex.tasks.length} Aufgaben erkannt</h1>
            <p>Prüfe kurz, ob alles stimmt. Du kannst Texte korrigieren und Aufgaben abwählen.</p>
          </div>
        </div>
        <div className="card">
          <div className="field">
            <label htmlFor="ws-title">Titel</label>
            <input id="ws-title" className="input" value={result.ex.title} onChange={(e) => setResult({ ...result, ex: { ...result.ex, title: e.target.value } })} />
          </div>
          <div className="small muted">Quelle: {result.source}</div>
        </div>
        {(result.ex.questions.length > 0 || result.ex.unreadable.length > 0) && (
          <div style={{ marginTop: 14 }}>
            <Callout tone="warn" title="Bitte prüfen" icon="warn">
              <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
                {result.ex.unreadable.map((u, i) => (
                  <li key={"u" + i}>Unleserlich/unklar: {u}</li>
                ))}
                {result.ex.questions.map((q, i) => (
                  <li key={"q" + i}>{q}</li>
                ))}
              </ul>
              <div className="small" style={{ marginTop: 6 }}>
                Ich habe nichts dazuerfunden. Ergänze fehlende Angaben direkt im Aufgabentext unten.
              </div>
            </Callout>
          </div>
        )}
        {result.ex.notes.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <Callout title="Hinweise" icon="info">
              <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
                {result.ex.notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </Callout>
          </div>
        )}
        <div className="stack" style={{ marginTop: 14 }}>
          {result.ex.tasks.map((t, i) => (
            <ReviewTask
              key={i}
              t={t}
              included={result.include[i]}
              onToggle={() => setResult({ ...result, include: result.include.map((v, j) => (j === i ? !v : v)) })}
              onChange={(patch) => upd(i, patch)}
            />
          ))}
        </div>
        <div className="sticky-actions">
          <button className="btn" onClick={() => setPhase("select")}>
            <Icon name="arrowLeft" size={18} /> Zurück
          </button>
          <button className="btn primary lg" onClick={save} disabled={!count}>
            {count} Aufgaben speichern & loslegen <Icon name="arrowRight" size={18} />
          </button>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------ processing
  if (phase === "processing") {
    return (
      <div>
        <h1>Material wird ausgewertet</h1>
        <Thinking
          label={progress.label || "Wird vorbereitet …"}
          preview={progress.preview}
          onCancel={() => {
            ctl.current?.abort();
          }}
        />
        <p className="small muted" style={{ marginTop: 12 }}>
          Das dauert je nach Umfang 20 Sekunden bis wenige Minuten. Die KI liest Text, Tabellen, Diagramme und Handschrift und teilt alles in einzelne Aufgaben auf.
        </p>
      </div>
    );
  }

  // ------------------------------------------------------------ select
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Material hochladen</h1>
          <p>PDF, Fotos, Screenshots, Word-Dateien oder Text – ich erkenne die Aufgaben und sortiere sie für dich.</p>
        </div>
      </div>

      {!aiOk && (
        <Callout tone={ai.state === "checking" ? undefined : "warn"} title={ai.state === "checking" ? "KI-Verbindung wird geprüft …" : "Ohne KI nur eingeschränkt"} icon="info">
          {ai.state === "checking"
            ? "Einen Moment."
            : "Ohne KI kann ich nur Text (PDF mit Textebene, Word, eingefügter Text) anhand von Überschriften wie „Aufgabe 1“ aufteilen. Fotos und Handschrift brauchen die KI. "}
          {ai.state !== "checking" && <a href={href(paths.settings())}>KI einrichten</a>}
        </Callout>
      )}

      <div
        className={"dropzone" + (over ? " over" : "")}
        style={{ marginTop: 14 }}
        onClick={() => fileInput.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void addFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileInput.current?.click()}
      >
        <div className="big" aria-hidden="true">
          📎
        </div>
        <div style={{ fontWeight: 700 }}>Dateien auswählen oder hierher ziehen</div>
        <div className="small muted">PDF · JPG/PNG/HEIC · Screenshots (auch per Strg/Cmd+V) · Word (.docx) · Text</div>
        <input
          ref={fileInput}
          type="file"
          multiple
          hidden
          accept=".pdf,application/pdf,image/*,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.txt,.md,text/plain"
          onChange={(e) => {
            if (e.target.files) void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button className="btn" onClick={() => camInput.current?.click()}>
          <Icon name="camera" size={18} /> Foto aufnehmen
        </button>
        <input
          ref={camInput}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(e) => {
            if (e.target.files) void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {items.length > 0 && (
        <div className="stack" style={{ marginTop: 16 }}>
          {items.map((it) => (
            <div key={it.id} className="card">
              <div className="row between">
                <div className="row" style={{ minWidth: 0, flexWrap: "nowrap" }}>
                  {it.preview ? <img src={it.preview} alt="" style={{ width: 44, height: 44, objectFit: "cover", borderRadius: 6 }} /> : <Icon name="file" size={28} />}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 650, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.file.name}</div>
                    <div className="small muted">
                      {it.kind === "pdf" && it.pdf ? `PDF · ${it.pdf.numPages} Seiten · ${it.pages.length} ausgewählt` : it.kind === "image" ? "Bild" : it.kind === "docx" ? "Word-Dokument" : it.kind === "text" ? "Textdatei" : ""}
                    </div>
                  </div>
                </div>
                <button className="icon-btn" onClick={() => removeItem(it.id)} aria-label={`${it.file.name} entfernen`}>
                  <Icon name="x" size={18} />
                </button>
              </div>
              {it.error && <div className="callout bad small" style={{ marginTop: 10 }}>{it.error}</div>}
              {it.pdf && <PagePicker pdf={it.pdf} selected={it.pages} onChange={(p) => setPages(it.id, p)} />}
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginTop: 16 }}>
        <div className="field" style={{ marginBottom: 10 }}>
          <label htmlFor="paste">Oder Aufgabentext einfügen</label>
          <textarea id="paste" className="input" rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="z. B. Aufgabe 1: Ein Unternehmen hat Fixkosten von 12.000 € …" />
        </div>
        <div className="field" style={{ marginBottom: 6 }}>
          <label htmlFor="hint">Hinweis für die KI (optional)</label>
          <input id="hint" className="input" value={hint} onChange={(e) => setHint(e.target.value)} placeholder="z. B. Nur Übung 12 und 13 / ab 5.5.5.1 Erlösfunktion" />
        </div>
        {items.some((i) => i.kind === "pdf") && aiOk && (
          <label className="row small" style={{ gap: 8, marginTop: 8, cursor: "pointer" }}>
            <input type="checkbox" checked={withImages} onChange={(e) => setWithImages(e.target.checked)} />
            Seiten zusätzlich als Bild senden (empfohlen für Tabellen, Diagramme, Handschrift – etwas teurer)
          </label>
        )}
      </div>

      {error && (
        <div className="callout bad" style={{ marginTop: 14 }}>
          {error}
        </div>
      )}

      <p className="tiny muted" style={{ marginTop: 14 }}>
        🔒 Datenschutz: Deine Dateien bleiben auf deinem Gerät. Nur die ausgewählten Seiten bzw. Texte werden zur Auswertung an die KI geschickt – nichts davon wird
        auf einem Server gespeichert.
      </p>

      <div className="sticky-actions">
        <button className="btn primary lg" onClick={start} disabled={!hasInput || ai.state === "checking" || (needsAiForImages && !aiOk && !text.trim() && usable.every((i) => i.kind === "image"))}>
          <Icon name="sparkle" size={18} /> Aufgaben erkennen
        </button>
      </div>
    </div>
  );
}

function ReviewTask({ t, included, onToggle, onChange }: { t: ExtractedTask; included: boolean; onToggle: () => void; onChange: (p: Partial<ExtractedTask>) => void }) {
  const [edit, setEdit] = useState(false);
  return (
    <div className="card" style={{ opacity: included ? 1 : 0.55 }}>
      <div className="row between" style={{ alignItems: "flex-start" }}>
        <label className="row" style={{ cursor: "pointer", gap: 10, alignItems: "flex-start", flexWrap: "nowrap" }}>
          <input type="checkbox" checked={included} onChange={onToggle} style={{ marginTop: 5 }} aria-label={`Aufgabe ${t.number} übernehmen`} />
          <div>
            <div style={{ fontWeight: 700 }}>
              {t.number}: {t.title}
            </div>
            <div className="small muted">
              {t.topicName} · {AREAS.find((a) => a.id === t.area)?.short ?? t.area}
            </div>
          </div>
        </label>
        <button className="btn sm ghost" onClick={() => setEdit((v) => !v)}>
          <Icon name="edit" size={16} /> {edit ? "Fertig" : "Bearbeiten"}
        </button>
      </div>
      {edit ? (
        <div style={{ marginTop: 10 }}>
          <div className="grid cols-2" style={{ gap: 10 }}>
            <div className="field">
              <label>Nummer</label>
              <input className="input" value={t.number} onChange={(e) => onChange({ number: e.target.value })} />
            </div>
            <div className="field">
              <label>Titel</label>
              <input className="input" value={t.title} onChange={(e) => onChange({ title: e.target.value })} />
            </div>
            <div className="field">
              <label>Thema</label>
              <input className="input" value={t.topicName} onChange={(e) => onChange({ topicName: e.target.value })} />
            </div>
            <div className="field">
              <label>Bereich</label>
              <select className="input" value={t.area} onChange={(e) => onChange({ area: normalizeArea(e.target.value) as AreaId })}>
                {AREAS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {t.context !== undefined && (
            <div className="field">
              <label>Ausgangssituation</label>
              <textarea className="input" rows={3} value={t.context} onChange={(e) => onChange({ context: e.target.value })} />
            </div>
          )}
          <div className="field">
            <label>Aufgabentext</label>
            <textarea className="input" rows={6} value={t.statement} onChange={(e) => onChange({ statement: e.target.value })} />
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 10 }}>
          {t.context && (
            <details className="small" style={{ marginBottom: 6 }}>
              <summary className="muted">Ausgangssituation anzeigen</summary>
              <Md text={t.context} />
            </details>
          )}
          <Md text={t.statement} />
        </div>
      )}
      {t.unclear.length > 0 && (
        <div className="callout warn small" style={{ marginTop: 10 }}>
          ⚠️ Unklar: {t.unclear.join(" · ")}
        </div>
      )}
    </div>
  );
}

function PagePicker({ pdf, selected, onChange }: { pdf: PdfFile; selected: number[]; onChange: (p: number[]) => void }) {
  const [range, setRange] = useState(formatPageRange(selected).replace(/–/g, "-"));
  const all = Array.from({ length: pdf.numPages }, (_, i) => i + 1);
  const toggle = (n: number) => {
    const next = selected.includes(n) ? selected.filter((x) => x !== n) : [...selected, n].sort((a, b) => a - b);
    onChange(next);
    setRange(formatPageRange(next).replace(/–/g, "-"));
  };
  return (
    <div style={{ marginTop: 12 }}>
      <div className="row" style={{ marginBottom: 10 }}>
        <input
          className="input"
          style={{ maxWidth: 220 }}
          value={range}
          placeholder="Seiten, z. B. 41-51"
          aria-label="Seitenbereich"
          onChange={(e) => {
            setRange(e.target.value);
            onChange(parsePageRange(e.target.value, pdf.numPages));
          }}
        />
        <button
          className="btn sm"
          onClick={() => {
            onChange(all);
            setRange(`1-${pdf.numPages}`);
          }}
        >
          Alle
        </button>
        <button
          className="btn sm ghost"
          onClick={() => {
            onChange([]);
            setRange("");
          }}
        >
          Keine
        </button>
      </div>
      {pdf.numPages > 12 && selected.length === 0 && (
        <div className="small muted" style={{ marginBottom: 8 }}>
          Lange PDF: Wähle nur die Seiten mit deinen Aufgaben aus (spart Zeit und Kosten).
        </div>
      )}
      <div className="page-grid">
        {all.map((n) => (
          <Thumb key={n} pdf={pdf} n={n} selected={selected.includes(n)} onClick={() => toggle(n)} />
        ))}
      </div>
    </div>
  );
}

function Thumb({ pdf, n, selected, onClick }: { pdf: PdfFile; n: number; selected: boolean; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          pdf
            .thumbnail(n)
            .then((u) => !cancelled && setSrc(u))
            .catch(() => undefined);
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [pdf, n]);
  return (
    <button ref={ref} type="button" className={"page-thumb" + (selected ? " selected" : "")} onClick={onClick} aria-pressed={selected} aria-label={`Seite ${n}`}>
      {src ? <img src={src} alt="" /> : <div className="ph" />}
      {selected && (
        <span className="check">
          <Icon name="check" size={14} />
        </span>
      )}
      <div>S. {n}</div>
    </button>
  );
}
