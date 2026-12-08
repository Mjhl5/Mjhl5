import { ChatPanel } from "../components/ChatPanel";
import { Icon } from "../components/Icon";
import { confirmDialog } from "../components/ui";
import { useStore } from "../data/store";

export function TutorPage() {
  const chat = useStore((s) => s.chat);
  const setChat = useStore((s) => s.setChat);
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>KI-Tutor</h1>
          <p>Frag alles zu BWL – dein Tutor erklärt Schritt für Schritt, mit Beispielen und Rückfragen.</p>
        </div>
        {chat.length > 0 && (
          <button className="btn ghost" onClick={async () => (await confirmDialog("Gespräch löschen?", { okLabel: "Löschen", danger: true })) && setChat([])}>
            <Icon name="trash" size={18} /> Neues Gespräch
          </button>
        )}
      </div>
      <div className="card">
        <ChatPanel
          messages={chat}
          setMessages={setChat}
          ctx={{}}
          maxHeight="calc(100vh - 360px)"
          suggestions={[
            "Was ist der Unterschied zwischen Erlös und Gewinn?",
            "Erklär mir den Break-Even-Point mit einem Alltagsbeispiel",
            "Was bedeutet quantitative Anpassung?",
            "Wie berechne ich den Beschäftigungsgrad?",
          ]}
        />
      </div>
      <p className="tiny muted" style={{ marginTop: 10 }}>
        Der Verlauf wird nur auf deinem Gerät gespeichert. Gib keine persönlichen Daten ein, die nicht zur Aufgabe gehören.
      </p>
    </div>
  );
}
