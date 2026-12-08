// Step 5: model solution in two versions – detailed "Lernlösung" and short "Arbeitsblatt-Lösung".
import { useState } from "react";
import type { Solution } from "../data/types";
import { isFramed } from "../lib/embed";
import { markdownToPlain } from "../lib/markdown";
import { Icon } from "./Icon";
import { copyText, Md, Tabs } from "./ui";

export function SolutionView({ solution, title, initial = "learning" }: { solution: Solution; title: string; initial?: "learning" | "short" }) {
  const [tab, setTab] = useState<"learning" | "short">(initial);
  const text = tab === "learning" ? solution.learning : solution.short;
  return (
    <div className="card">
      <div className="no-print">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "learning", label: "📖 Lernlösung (ausführlich)" },
            { value: "short", label: "📝 Arbeitsblatt-Lösung (kurz)" },
          ]}
        />
      </div>
      <h3 className="print-only">{title}</h3>
      <Md text={text || "_Keine Lösung vorhanden._"} />
      <div className="row no-print" style={{ marginTop: 16 }}>
        <button className="btn sm" onClick={() => copyText(markdownToPlain(text))}>
          <Icon name="copy" size={16} /> Kopieren
        </button>
        {!isFramed() && (
          <button className="btn sm" onClick={() => window.print()}>
            <Icon name="print" size={16} /> Drucken / PDF
          </button>
        )}
      </div>
    </div>
  );
}
