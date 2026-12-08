// PDF reading with pdf.js: page count, per-page text (keeps line structure) and rendering pages to JPEG.
// pdf.js is loaded lazily so it does not slow down the app start.
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

type PdfJs = typeof import("pdfjs-dist");
type PdfDoc = Awaited<ReturnType<PdfJs["getDocument"]>["promise"]>;

let lib: Promise<PdfJs> | null = null;
function pdfjs(): Promise<PdfJs> {
  if (!lib) {
    lib = import("pdfjs-dist").then((m) => {
      m.GlobalWorkerOptions.workerSrc = workerUrl;
      return m;
    });
  }
  return lib;
}

export interface PdfFile {
  name: string;
  numPages: number;
  pageText(n: number): Promise<string>;
  renderPage(n: number, maxDim?: number, quality?: number): Promise<Blob>;
  thumbnail(n: number): Promise<string>; // object URL
  destroy(): void;
}

export async function openPdf(file: File | Blob, name = "Dokument.pdf"): Promise<PdfFile> {
  const m = await pdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  const assetBase = new URL("pdfjs/", document.baseURI).href;
  let doc: PdfDoc;
  try {
    doc = await m.getDocument({
      data,
      wasmUrl: assetBase + "wasm/",
      standardFontDataUrl: assetBase + "standard_fonts/",
    }).promise;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/password/i.test(msg)) throw new Error("Die PDF ist passwortgeschützt. Entferne den Schutz und lade sie erneut hoch.");
    throw new Error("Die PDF konnte nicht gelesen werden. Ist die Datei beschädigt?");
  }
  const thumbs = new Map<number, string>();

  async function pageText(n: number): Promise<string> {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    // Group text items into lines by their y position, then sort by x.
    const lines: { y: number; items: { x: number; s: string }[] }[] = [];
    for (const it of content.items) {
      if (!("str" in it)) continue;
      const s = it.str;
      if (!s) continue;
      const x = it.transform[4];
      const y = it.transform[5];
      let line = lines.find((l) => Math.abs(l.y - y) < 3);
      if (!line) {
        line = { y, items: [] };
        lines.push(line);
      }
      line.items.push({ x, s });
    }
    lines.sort((a, b) => b.y - a.y);
    return lines
      .map((l) =>
        l.items
          .sort((a, b) => a.x - b.x)
          .map((i) => i.s)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim(),
      )
      .filter(Boolean)
      .join("\n");
  }

  async function renderToCanvas(n: number, maxDim: number): Promise<HTMLCanvasElement> {
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(maxDim / Math.max(base.width, base.height), 3);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    return canvas;
  }

  return {
    name,
    numPages: doc.numPages,
    pageText,
    async renderPage(n, maxDim = 1500, quality = 0.8) {
      const canvas = await renderToCanvas(n, maxDim);
      return canvasToJpeg(canvas, quality);
    },
    async thumbnail(n) {
      const cached = thumbs.get(n);
      if (cached) return cached;
      const canvas = await renderToCanvas(n, 220);
      const url = URL.createObjectURL(await canvasToJpeg(canvas, 0.7));
      thumbs.set(n, url);
      return url;
    },
    destroy() {
      for (const u of thumbs.values()) URL.revokeObjectURL(u);
      void doc.loadingTask.destroy();
    },
  };
}

export function canvasToJpeg(canvas: HTMLCanvasElement, quality = 0.8): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Bild konnte nicht erzeugt werden."))), "image/jpeg", quality),
  );
}

/** Parses "1-3, 5, 8-9" into a sorted list of page numbers within 1..max. */
export function parsePageRange(input: string, max: number): number[] {
  const out = new Set<number>();
  for (const part of input.split(/[,;\s]+/)) {
    if (!part) continue;
    const m = part.match(/^(\d+)\s*[-–]\s*(\d+)$/);
    if (m) {
      let a = Number(m[1]);
      let b = Number(m[2]);
      if (a > b) [a, b] = [b, a];
      for (let i = Math.max(1, a); i <= Math.min(max, b); i++) out.add(i);
    } else if (/^\d+$/.test(part)) {
      const v = Number(part);
      if (v >= 1 && v <= max) out.add(v);
    }
  }
  return [...out].sort((a, b) => a - b);
}

/** Compact range string for a list of pages: [1,2,3,5] → "1–3, 5". */
export function formatPageRange(pages: number[]): string {
  const sorted = [...pages].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const start = sorted[i];
    let end = start;
    while (i + 1 < sorted.length && sorted[i + 1] === end + 1) end = sorted[++i];
    parts.push(start === end ? String(start) : `${start}–${end}`);
  }
  return parts.join(", ");
}
