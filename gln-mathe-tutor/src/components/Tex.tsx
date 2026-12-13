import katex from 'katex'
import { Fragment, memo, type ReactNode } from 'react'

const cache = new Map<string, string>()

function prep(src: string): string {
  // German decimal comma: 2,5 -> 2{,}5 (no extra space after the comma)
  return src.replace(/(\d),(\d)/g, '$1{,}$2')
}

export function katexHtml(src: string, display = false): string {
  const key = (display ? 'D' : 'I') + src
  let html = cache.get(key)
  if (!html) {
    html = katex.renderToString(prep(src), {
      displayMode: display,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    })
    cache.set(key, html)
  }
  return html
}

export const M = memo(function M({ children, d }: { children: string; d?: boolean }) {
  return (
    <span
      className={d ? 'tex-block' : 'tex-inline'}
      dangerouslySetInnerHTML={{ __html: katexHtml(children, d) }}
    />
  )
})

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = []
  // $$..$$, $..$, **..**
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$|\*\*([^*]+?)\*\*/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1] !== undefined) out.push(<M key={keyBase + i++} d>{m[1]}</M>)
    else if (m[2] !== undefined) out.push(<M key={keyBase + i++}>{m[2]}</M>)
    else out.push(<strong key={keyBase + i++} className="font-semibold text-white">{inline(m[3], keyBase + 'b' + i)}</strong>)
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** Renders our mini-markdown with KaTeX math. */
export const Tex = memo(function Tex({ children, className }: { children: string; className?: string }) {
  const paras = children.trim().split(/\n\s*\n/)
  return (
    <div className={'tex ' + (className ?? '')}>
      {paras.map((p, pi) => {
        const lines = p.split('\n')
        if (lines.every((l) => /^\s*- /.test(l))) {
          return (
            <ul key={pi} className="list-disc space-y-1 pl-5">
              {lines.map((l, li) => (
                <li key={li}>{inline(l.replace(/^\s*- /, ''), `${pi}-${li}-`)}</li>
              ))}
            </ul>
          )
        }
        if (lines.every((l) => /^\s*\d+\. /.test(l))) {
          return (
            <ol key={pi} className="list-decimal space-y-1 pl-5">
              {lines.map((l, li) => (
                <li key={li}>{inline(l.replace(/^\s*\d+\. /, ''), `${pi}-${li}-`)}</li>
              ))}
            </ol>
          )
        }
        return (
          <p key={pi}>
            {lines.map((l, li) => (
              <Fragment key={li}>
                {li > 0 && <br />}
                {inline(l, `${pi}-${li}-`)}
              </Fragment>
            ))}
          </p>
        )
      })}
    </div>
  )
})

/** single-line inline variant (no paragraphs) */
export const TexI = memo(function TexI({ children, className }: { children: string; className?: string }) {
  return <span className={'tex ' + (className ?? '')}>{inline(children, 'i')}</span>
})
