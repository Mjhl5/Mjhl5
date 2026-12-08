// Interactive AI tutor chat (streaming). Used on the tutor page and inside a task (with the task as context).
import { useEffect, useRef, useState } from "react";
import { AiError, useAi } from "../ai/provider";
import { tutorChat, type ChatContext } from "../ai/tutor";
import type { ChatMessage } from "../data/types";
import { useStore } from "../data/store";
import { href, paths } from "../router";
import { Icon } from "./Icon";
import { Md, Spinner } from "./ui";

export function ChatPanel({
  messages,
  setMessages,
  ctx,
  suggestions = [],
  placeholder = "Stell deine Frage …",
  maxHeight = 460,
  pending,
  onPendingHandled,
}: {
  messages: ChatMessage[];
  setMessages: (m: ChatMessage[]) => void;
  ctx: ChatContext;
  suggestions?: string[];
  placeholder?: string;
  maxHeight?: number | string;
  pending?: string | null; // a question to send automatically (e.g. from "Tutor fragen")
  onPendingHandled?: () => void;
}) {
  const ai = useAi();
  const level = useStore((s) => s.settings.level);
  const logActivity = useStore((s) => s.logActivity);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState<string | null>(null);
  const [error, setError] = useState("");
  const ctl = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const msgsRef = useRef(messages);
  msgsRef.current = messages;

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, streaming]);

  useEffect(() => () => ctl.current?.abort(), []);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || streaming !== null) return;
    if (ai.state !== "ready") {
      setError(ai.message || "Die KI ist gerade nicht verfügbar.");
      return;
    }
    setError("");
    setInput("");
    const history: ChatMessage[] = [...msgsRef.current, { role: "user", content: q, ts: Date.now() }];
    setMessages(history);
    setStreaming("");
    ctl.current = new AbortController();
    try {
      const answer = await tutorChat(history, ctx, level, (t) => setStreaming(t), ctl.current.signal);
      setMessages([...history, { role: "assistant", content: answer, ts: Date.now() }]);
      logActivity({ kind: "chat", topicId: ctx.task?.topicId ?? "chat", label: "Frage an den Tutor" });
    } catch (e) {
      const partial = e instanceof AiError ? e.partial : "";
      if (partial) setMessages([...history, { role: "assistant", content: partial + "\n\n_(abgebrochen)_", ts: Date.now() }]);
      if (!(e instanceof AiError && e.code === "cancelled")) setError(e instanceof Error ? e.message : "Fehler bei der Anfrage.");
    } finally {
      setStreaming(null);
      ctl.current = null;
    }
  };

  useEffect(() => {
    if (pending && ai.state === "ready") {
      void send(pending);
      onPendingHandled?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending, ai.state]);

  if (ai.state !== "ready") {
    return (
      <div className="callout">
        <div className="callout-title">
          <Icon name="info" size={18} /> KI-Tutor nicht verfügbar
        </div>
        <p style={{ margin: 0 }}>
          {ai.state === "checking" ? "Verbindung wird geprüft …" : ai.message} <a href={href(paths.settings())}>Einstellungen öffnen</a>
        </p>
      </div>
    );
  }

  return (
    <div className="chat">
      <div className="chat-log" ref={logRef} style={{ maxHeight }} aria-live="polite">
        {messages.length === 0 && streaming === null && (
          <div className="bubble assistant">
            Hallo! Ich bin dein BWL-Tutor. Frag mich alles – ich erkläre Schritt für Schritt und gebe dir lieber Tipps als fertige Lösungen. 😊
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={"bubble " + m.role}>
            {m.role === "assistant" ? <Md text={m.content} /> : <span style={{ whiteSpace: "pre-wrap" }}>{m.content}</span>}
          </div>
        ))}
        {streaming !== null && (
          <div className="bubble assistant">
            {streaming ? (
              <Md text={streaming} />
            ) : (
              <span className="thinking">
                <Spinner /> denkt nach …
              </span>
            )}
          </div>
        )}
      </div>
      {error && <div className="callout bad small">{error}</div>}
      {suggestions.length > 0 && streaming === null && (
        <div className="chips">
          {suggestions.map((s) => (
            <button key={s} className="chip" onClick={() => send(s)}>
              {s}
            </button>
          ))}
        </div>
      )}
      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
      >
        <textarea
          className="input"
          rows={1}
          value={input}
          placeholder={placeholder}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send(input);
            }
          }}
          aria-label="Nachricht an den Tutor"
        />
        {streaming !== null ? (
          <button type="button" className="btn" onClick={() => ctl.current?.abort()} aria-label="Stopp">
            <Icon name="stop" size={18} />
          </button>
        ) : (
          <button type="submit" className="btn primary" disabled={!input.trim()} aria-label="Senden">
            <Icon name="send" size={18} />
          </button>
        )}
      </form>
    </div>
  );
}
