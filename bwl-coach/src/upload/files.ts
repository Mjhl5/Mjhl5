// Reading photos, screenshots, Word and text files in the browser (nothing is uploaded until the AI is asked).
import { canvasToJpeg } from "./pdf";

export type FileKind = "pdf" | "image" | "docx" | "text" | "unsupported";

export function fileKind(f: File): FileKind {
  const n = f.name.toLowerCase();
  if (f.type === "application/pdf" || n.endsWith(".pdf")) return "pdf";
  if (f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|heic|heif|bmp)$/.test(n)) return "image";
  if (n.endsWith(".docx") || f.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return "docx";
  if (f.type.startsWith("text/") || /\.(txt|md|csv)$/.test(n)) return "text";
  return "unsupported";
}

/** Downscales a photo/screenshot to a JPEG (max. maxDim px on the long side), applying EXIF orientation. */
export async function prepareImage(file: Blob, maxDim = 1600, quality = 0.82): Promise<Blob> {
  let bitmap: ImageBitmap | HTMLImageElement;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    bitmap = await loadImageElement(file);
  }
  const w = "naturalWidth" in bitmap ? bitmap.naturalWidth : bitmap.width;
  const h = "naturalHeight" in bitmap ? bitmap.naturalHeight : bitmap.height;
  if (!w || !h) throw new Error("Das Bild konnte nicht gelesen werden.");
  const scale = Math.min(1, maxDim / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if ("close" in bitmap) bitmap.close();
  return canvasToJpeg(canvas, quality);
}

function loadImageElement(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Dieses Bildformat wird von deinem Browser nicht unterstützt (z. B. HEIC). Mach bitte einen Screenshot oder speichere es als JPG."));
    };
    img.src = url;
  });
}

/** Converts mammoth's HTML into readable text; tables become Markdown tables. */
export function htmlToText(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const out: string[] = [];
  const walk = (el: Element) => {
    for (const node of Array.from(el.children)) {
      const tag = node.tagName.toLowerCase();
      if (tag === "table") {
        const rows = Array.from(node.querySelectorAll("tr")).map((tr) =>
          Array.from(tr.querySelectorAll("th,td")).map((c) => (c.textContent || "").replace(/\s+/g, " ").replace(/\|/g, "/").trim()),
        );
        if (rows.length) {
          const cols = Math.max(...rows.map((r) => r.length));
          const pad = (r: string[]) => [...r, ...Array(cols - r.length).fill("")];
          out.push("| " + pad(rows[0]).join(" | ") + " |");
          out.push("|" + " --- |".repeat(cols));
          for (const r of rows.slice(1)) out.push("| " + pad(r).join(" | ") + " |");
          out.push("");
        }
      } else if (tag === "ul" || tag === "ol") {
        Array.from(node.children).forEach((li, i) => out.push(`${tag === "ol" ? `${i + 1}.` : "-"} ${(li.textContent || "").trim()}`));
        out.push("");
      } else if (/^h[1-6]$/.test(tag)) {
        out.push("#".repeat(Number(tag[1])) + " " + (node.textContent || "").trim(), "");
      } else if (tag === "p") {
        const t = (node.textContent || "").trim();
        if (t) out.push(t);
      } else {
        walk(node);
      }
    }
  };
  walk(doc.body);
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Reads a .docx: text (with tables) plus embedded images (max. `maxImages`). */
export async function readDocx(file: File, maxImages = 8): Promise<{ text: string; images: Blob[] }> {
  const mammoth = await import("mammoth");
  const images: Blob[] = [];
  const result = await mammoth.convertToHtml(
    { arrayBuffer: await file.arrayBuffer() },
    {
      convertImage: mammoth.images.imgElement(async (image) => {
        if (images.length < maxImages && /^image\/(png|jpe?g|gif|webp)$/.test(image.contentType)) {
          const b64 = await image.read("base64");
          const bin = atob(b64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          try {
            images.push(await prepareImage(new Blob([bytes], { type: image.contentType })));
          } catch {
            /* skip unreadable image */
          }
        }
        return { src: "" };
      }),
    },
  );
  return { text: htmlToText(result.value), images };
}

export async function readTextFile(file: File): Promise<string> {
  return (await file.text()).replace(/\r\n/g, "\n");
}
