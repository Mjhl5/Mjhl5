// Settings: profile, theme, learning level, AI connection (with access code), data export/import/reset.
import { useEffect, useRef, useState } from "react";
import { detectAi, inArtifact, useAi } from "../ai/provider";
import { Icon } from "../components/Icon";
import { alertDialog, Callout, confirmDialog, copyText, Seg, toast } from "../components/ui";
import { useSync } from "../data/artifactSync";
import { isFramed } from "../lib/embed";
import { exportState } from "../data/persistence";
import { useStore } from "../data/store";
import type { PersistedState, Settings } from "../data/types";

interface DownloadsCap {
  save(req: { filename: string; data: Blob | string }): Promise<unknown>;
}

export function SettingsPage() {
  const settings = useStore((s) => s.settings);
  const update = useStore((s) => s.updateSettings);
  const resetProgress = useStore((s) => s.resetProgress);
  const resetAll = useStore((s) => s.resetAll);
  const importState = useStore((s) => s.importState);
  const ai = useAi();
  const [code, setCode] = useState(settings.accessCode);
  const [url, setUrl] = useState(settings.serverUrl);
  const fileRef = useRef<HTMLInputElement>(null);
  const art = inArtifact();
  const sync = useSync();
  const showServer = !art || settings.aiMode === "server";
  // In a Claude artifact files are saved through the platform (asked for early, so a click can save at once).
  const downloads = useRef<DownloadsCap | null>(null);
  useEffect(() => {
    if (!art) return;
    void (window.claude?.use("downloads") as Promise<DownloadsCap | null> | undefined)?.then(
      (d) => (downloads.current = d ?? null),
      () => (downloads.current = null),
    );
  }, [art]);

  const recheck = () => void detectAi(() => useStore.getState().settings);
  // "Verbindung testen" also saves a code or address that was typed but not saved yet.
  const testConnection = () => {
    const patch: Partial<Settings> = {};
    if (code.trim() !== settings.accessCode) patch.accessCode = code.trim();
    if (url.trim() !== settings.serverUrl) patch.serverUrl = url.trim();
    if (Object.keys(patch).length) update(patch);
    setTimeout(recheck, 0);
  };
  const set = (patch: Partial<Settings>, recheckAi = false) => {
    update(patch);
    if (recheckAi) setTimeout(recheck, 0);
  };

  const doExport = async () => {
    const blob = exportState(useStore.getState());
    const filename = `bwl-coach-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
    if (downloads.current) {
      try {
        await downloads.current.save({ filename, data: blob });
        toast("Sicherung gespeichert");
      } catch (e) {
        const code = (e as { code?: string })?.code;
        if (code === "declined") return;
        if (code === "rate_limited") return toast("Bitte kurz warten und noch einmal tippen");
        await copyBackup(blob);
      }
      return;
    }
    // Embedded views block normal downloads: offer the backup as text instead.
    if (isFramed()) return copyBackup(blob);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const copyBackup = async (blob: Blob) => {
    await copyText(await blob.text());
    void alertDialog("Herunterladen geht hier nicht. Die Sicherung wurde stattdessen kopiert: Füge sie in eine Notiz oder Textdatei ein und speichere sie als .json-Datei.");
  };

  const doImport = async (f: File) => {
    try {
      const data = JSON.parse(await f.text()) as PersistedState;
      if (!data || !Array.isArray(data.worksheets) || typeof data.settings !== "object") throw new Error("format");
      if (!(await confirmDialog("Sicherung laden? Dein aktueller Stand wird ersetzt.", { okLabel: "Laden" }))) return;
      importState({ ...data, settings: { ...data.settings, accessCode: settings.accessCode } });
      toast("Sicherung geladen");
    } catch {
      void alertDialog("Diese Datei ist keine gültige BWL-Coach-Sicherung.");
    }
  };

  const statusText =
    ai.state === "ready"
      ? `✅ Verbunden: ${ai.provider?.label}`
      : ai.state === "checking"
        ? "⏳ Wird geprüft …"
        : ai.state === "off"
          ? "⏸️ Ausgeschaltet"
          : ai.state === "needs-code"
            ? "🔑 Zugangscode erforderlich"
            : "⚠️ Nicht verbunden";

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Einstellungen</h1>
          <p>{art && sync.state === "on" ? "Dein Fortschritt wird privat in deinem Claude-Konto gespeichert." : "Alles wird nur auf diesem Gerät gespeichert."}</p>
        </div>
      </div>

      <div className="stack">
        <div className="card">
          <h2>👤 Profil & Darstellung</h2>
          <div className="field">
            <label htmlFor="st-name">Dein Vorname (optional, für die Begrüßung)</label>
            <input id="st-name" className="input" value={settings.name} onChange={(e) => set({ name: e.target.value.slice(0, 40) })} autoComplete="given-name" />
          </div>
          <div className="field">
            <span className="label">Design</span>
            <Seg
              label="Design"
              value={settings.theme}
              onChange={(v) => set({ theme: v })}
              options={[
                { value: "system", label: "Automatisch" },
                { value: "light", label: "☀️ Hell" },
                { value: "dark", label: "🌙 Dunkel" },
              ]}
            />
          </div>
          <div className="field">
            <span className="label">Wie sicher bist du in BWL?</span>
            <Seg
              label="Niveau"
              value={settings.level}
              onChange={(v) => set({ level: v })}
              options={[
                { value: "einsteiger", label: "Erklär mir alles ganz genau" },
                { value: "normal", label: "Normal" },
                { value: "fortgeschritten", label: "Ich bin schon fit" },
              ]}
            />
            <span className="hint">Die KI passt ihre Erklärungen daran an.</span>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <h2>🤖 KI-Verbindung</h2>
            <span className={"badge " + (ai.state === "ready" ? "good" : ai.state === "checking" ? "" : "warn")}>{statusText}</span>
          </div>
          {ai.message && ai.state !== "ready" && <p className="small muted">{ai.message}</p>}
          <div className="field">
            <span className="label">Modus</span>
            <Seg
              label="KI-Modus"
              value={settings.aiMode}
              onChange={(v) => set({ aiMode: v }, true)}
              options={[
                { value: "auto", label: "Automatisch" },
                { value: "server", label: "Eigener Server" },
                ...(inArtifact() ? [{ value: "artifact" as const, label: "Claude-Konto" }] : []),
                { value: "off", label: "Aus (nur offline)" },
              ]}
            />
          </div>
          {art && settings.aiMode !== "server" && (
            <p className="small muted">Hier in Claude nutzt die App dein Claude-Konto. Du brauchst keinen Schlüssel und keinen Zugangscode.</p>
          )}
          {showServer && (
            <div className="field">
              <label htmlFor="st-code">Zugangscode</label>
              <div className="row" style={{ flexWrap: "nowrap" }}>
                <input
                  id="st-code"
                  className="input"
                  type="password"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && set({ accessCode: code.trim() }, true)}
                  autoComplete="current-password"
                  placeholder="Den Code aus APP_ACCESS_CODE"
                />
                <button className="btn" onClick={() => set({ accessCode: code.trim() }, true)}>
                  Speichern
                </button>
              </div>
              <span className="hint">Schützt deinen Server, damit niemand sonst auf deine Kosten die KI nutzt.</span>
            </div>
          )}
          <details>
            <summary className="small muted" style={{ cursor: "pointer" }}>
              Erweitert
            </summary>
            {showServer && (
              <div className="field" style={{ marginTop: 10 }}>
                <label htmlFor="st-url">Server-Adresse (leer = diese Seite)</label>
                <div className="row" style={{ flexWrap: "nowrap" }}>
                  <input id="st-url" className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://mein-bwl-coach.vercel.app" inputMode="url" />
                  <button className="btn" onClick={() => set({ serverUrl: url.trim() }, true)}>
                    Speichern
                  </button>
                </div>
              </div>
            )}
            <div className="field">
              <span className="label">Gründlichkeit der KI</span>
              <Seg
                label="Gründlichkeit"
                value={settings.effort}
                onChange={(v) => set({ effort: v })}
                options={[
                  { value: "low", label: "Schnell & günstig" },
                  { value: "medium", label: "Ausgewogen" },
                  { value: "high", label: "Sehr gründlich" },
                ]}
              />
            </div>
          </details>
          <div className="row" style={{ marginTop: 6 }}>
            <button className="btn sm" onClick={testConnection}>
              <Icon name="refresh" size={16} /> Verbindung testen
            </button>
          </div>
          {showServer && (
            <div style={{ marginTop: 14 }}>
              <Callout title="So richtest du die KI ein" icon="info">
                <ol className="small" style={{ margin: 0, paddingLeft: "1.2em" }}>
                  <li>
                    Die App auf Vercel (kostenlos) oder lokal mit <code>npm start</code> betreiben – Anleitung in der README.
                  </li>
                  <li>
                    Am eigenen PC: einmal <code>ant auth login</code> ausführen und den Server neu starten. Auf Vercel: <code>ANTHROPIC_API_KEY</code> und einen
                    selbst gewählten <code>APP_ACCESS_CODE</code> eintragen.
                  </li>
                  <li>Hier den gleichen Zugangscode eingeben (lokal am PC nicht nötig) – fertig.</li>
                </ol>
                <p className="small" style={{ margin: "8px 0 0" }}>
                  Ohne KI funktionieren die eingebauten Aufgaben (Übung 12 + 13) und alle LG-5-Themen trotzdem vollständig.
                </p>
              </Callout>
            </div>
          )}
        </div>

        <div className="card">
          <h2>💾 Daten</h2>
          {art && sync.state !== "off" ? (
            <p className="small muted">
              {sync.state === "on"
                ? "✅ Dein Fortschritt wird privat in deinem Claude-Konto gespeichert. Nur du siehst ihn, auch in der Claude-App auf dem iPhone."
                : sync.state === "loading"
                  ? "⏳ Dein Claude-Speicher wird geladen …"
                  : "⚠️ " + sync.note}
              {sync.state === "on" && sync.note && <><br />{sync.note}</>}
            </p>
          ) : (
            <p className="small muted">
              Dein Fortschritt liegt nur in diesem Browser. Mit einer Sicherung kannst du ihn auf ein anderes Gerät mitnehmen (z. B. vom PC aufs iPhone).
            </p>
          )}
          <div className="row">
            <button className="btn" onClick={() => void doExport()}>
              <Icon name="download" size={18} /> Sicherung herunterladen
            </button>
            <button className="btn" onClick={() => fileRef.current?.click()}>
              <Icon name="upload" size={18} /> Sicherung laden
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void doImport(f);
                e.target.value = "";
              }}
            />
          </div>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn ghost danger" onClick={async () => (await confirmDialog("Fortschritt zurücksetzen? Deine Uploads bleiben erhalten.", { okLabel: "Zurücksetzen", danger: true })) && (resetProgress(), toast("Fortschritt zurückgesetzt"))}>
              Fortschritt zurücksetzen
            </button>
            <button className="btn ghost danger" onClick={async () => (await confirmDialog("Wirklich ALLES löschen (Uploads, Fortschritt, Einstellungen)?", { okLabel: "Alles löschen", danger: true })) && (resetAll(), toast("Alles gelöscht"))}>
              Alles löschen
            </button>
          </div>
        </div>

        <div className="card">
          <h2>🔒 Datenschutz</h2>
          <ul className="small" style={{ margin: 0, paddingLeft: "1.2em" }}>
            {art ? (
              <>
                <li>Keine Werbung, kein Tracking. Dein Fortschritt liegt in deinem privaten Bereich dieser App in deinem Claude-Konto – auch wer dir die App teilt, kann ihn nicht sehen.</li>
                <li>Nur wenn du die KI nutzt, werden die nötigen Texte/Bilder an Claude geschickt – über dein eigenes Konto.</li>
              </>
            ) : (
              <>
                <li>Kein Konto, keine Werbung, kein Tracking. Alle Daten bleiben auf deinem Gerät.</li>
                <li>Nur wenn du die KI nutzt, werden die nötigen Texte/Bilder an die KI geschickt (über deinen Server, verschlüsselt). Der Server speichert nichts.</li>
                <li>Der API-Schlüssel liegt nur auf dem Server – nie im Browser.</li>
              </>
            )}
            <li>Lade keine Dokumente mit fremden persönlichen Daten hoch.</li>
          </ul>
        </div>
        <p className="tiny muted center">BWL-Coach · Version 1.0</p>
      </div>
    </div>
  );
}
