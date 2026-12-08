import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { create } from "zustand";
import { renderMarkdown } from "../lib/markdown";
import { Icon } from "./Icon";

/** Markdown with KaTeX formulas. */
export const Md = memo(function Md({ text, inline, className }: { text: string; inline?: boolean; className?: string }) {
  const html = renderMarkdown(text || "", inline);
  if (inline) return <span className={"md " + (className ?? "")} dangerouslySetInnerHTML={{ __html: html }} />;
  return <div className={"md " + (className ?? "")} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** LaTeX formula (without $). */
export function Tex({ tex, display }: { tex: string; display?: boolean }) {
  return <Md text={display ? `$$${tex}$$` : `$${tex}$`} inline={!display} />;
}

export function Progress({ value, tone, label }: { value: number; tone?: "good" | "warn" | "bad"; label?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className={"progress " + (tone ?? "")} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

export function masteryTone(m: number): "good" | "warn" | "bad" {
  return m >= 0.75 ? "good" : m >= 0.45 ? "warn" : "bad";
}

export function Spinner() {
  return <span className="spinner" aria-hidden="true" />;
}

export function Thinking({ label = "Die KI denkt nach …", preview, onCancel }: { label?: string; preview?: string; onCancel?: () => void }) {
  return (
    <div className="card soft" role="status" aria-live="polite">
      <div className="row between">
        <div className="thinking">
          <Spinner />
          <span>{label}</span>
        </div>
        {onCancel && (
          <button className="btn sm ghost" onClick={onCancel}>
            <Icon name="stop" size={16} /> Abbrechen
          </button>
        )}
      </div>
      {preview ? <div className="stream-preview">{preview.slice(-600)}</div> : null}
    </div>
  );
}

export function Callout({ tone, title, icon, children }: { tone?: "good" | "warn" | "bad" | "primary"; title?: ReactNode; icon?: string; children?: ReactNode }) {
  return (
    <div className={"callout " + (tone ?? "")}>
      {title && (
        <div className="callout-title">
          {icon && <Icon name={icon} size={18} />}
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

export function Empty({ icon = "📭", title, children }: { icon?: string; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <div className="big" aria-hidden="true">
        {icon}
      </div>
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label?: string }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} className={value === o.value ? "active" : ""} onClick={() => onChange(o.value)} type="button">
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Tabs<T extends string>({ value, tabs, onChange }: { value: T; tabs: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.value} role="tab" aria-selected={value === t.value} className={value === t.value ? "active" : ""} onClick={() => onChange(t.value)} type="button">
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ------------------------------------------------------------ toasts

interface ToastState {
  items: { id: number; text: string }[];
  push: (text: string) => void;
}
let toastId = 0;
export const useToasts = create<ToastState>()((set) => ({
  items: [],
  push: (text) => {
    const id = ++toastId;
    set((s) => ({ items: [...s.items, { id, text }] }));
    setTimeout(() => set((s) => ({ items: s.items.filter((i) => i.id !== id) })), 2600);
  },
}));
export const toast = (text: string) => useToasts.getState().push(text);

export function Toasts() {
  const items = useToasts((s) => s.items);
  return (
    <div className="toast-wrap" aria-live="polite">
      {items.map((i) => (
        <div key={i.id} className="toast">
          {i.text}
        </div>
      ))}
    </div>
  );
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast("In die Zwischenablage kopiert");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      toast("In die Zwischenablage kopiert");
    } catch {
      toast("Kopieren nicht möglich");
    }
    ta.remove();
  }
}

/** Reveals content after a short delay to avoid flashing spinners for instant results. */
export function useDelayed(flag: boolean, ms = 250) {
  const [v, setV] = useState(false);
  useEffect(() => {
    if (!flag) {
      setV(false);
      return;
    }
    const t = setTimeout(() => setV(true), ms);
    return () => clearTimeout(t);
  }, [flag, ms]);
  return v;
}

// ------------------------------------------------------------ in-app dialogs
// Browser dialogs (confirm/alert) are blocked inside embedded views such as a Claude artifact,
// so the app uses its own. confirmDialog resolves true for "OK", false for cancel/Escape/backdrop.

interface DialogRequest {
  id: number;
  message: string;
  okLabel: string;
  cancelLabel: string | null;
  danger: boolean;
  resolve: (ok: boolean) => void;
}
interface DialogState {
  queue: DialogRequest[];
  open: (r: Omit<DialogRequest, "id">) => void;
  close: (id: number, ok: boolean) => void;
}
let dialogId = 0;
const useDialogs = create<DialogState>()((set, get) => ({
  queue: [],
  open: (r) => set((s) => ({ queue: [...s.queue, { ...r, id: ++dialogId }] })),
  close: (id, ok) => {
    const r = get().queue.find((d) => d.id === id);
    set((s) => ({ queue: s.queue.filter((d) => d.id !== id) }));
    r?.resolve(ok);
  },
}));

export function confirmDialog(message: string, opts: { okLabel?: string; cancelLabel?: string; danger?: boolean } = {}): Promise<boolean> {
  return new Promise((resolve) =>
    useDialogs.getState().open({ message, okLabel: opts.okLabel ?? "OK", cancelLabel: opts.cancelLabel ?? "Abbrechen", danger: !!opts.danger, resolve }),
  );
}

export function alertDialog(message: string): Promise<void> {
  return new Promise((resolve) => useDialogs.getState().open({ message, okLabel: "OK", cancelLabel: null, danger: false, resolve: () => resolve() }));
}

export function Dialogs() {
  const current = useDialogs((s) => s.queue[0]);
  const close = useDialogs((s) => s.close);
  const okRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!current) return;
    const prev = document.activeElement as HTMLElement | null;
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(current.id, false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [current, close]);
  if (!current) return null;
  return (
    <div className="dialog-backdrop" role="presentation" onClick={() => close(current.id, false)}>
      <div className="dialog" role={current.cancelLabel ? "alertdialog" : "dialog"} aria-modal="true" aria-labelledby="dlg-msg" onClick={(e) => e.stopPropagation()}>
        <p id="dlg-msg">{current.message}</p>
        <div className="row" style={{ justifyContent: "flex-end", gap: 8 }}>
          {current.cancelLabel && (
            <button className="btn ghost" type="button" onClick={() => close(current.id, false)}>
              {current.cancelLabel}
            </button>
          )}
          <button ref={okRef} className={"btn " + (current.danger ? "danger" : "primary")} type="button" onClick={() => close(current.id, true)}>
            {current.okLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
