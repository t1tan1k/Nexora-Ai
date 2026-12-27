import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import './Markdown.scss'

// A small, safe Markdown renderer for AI answers: builds React elements, never raw HTML.
// Supports fenced code, headings, bullet/numbered lists, quotes, rules, **bold**, *italic*, `code` and links.

const INLINE_RE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|\*[^*\s][^*\n]*\*)/g

function inline(text, keyBase) {
  const parts = text.split(INLINE_RE)
  return parts.map((part, i) => {
    const key = `${keyBase}-${i}`
    if (!part) return null
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return <code key={key}>{part.slice(1, -1)}</code>
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={key}>{inline(part.slice(2, -2), key)}</strong>
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/)
    if (link)
      return (
        <a key={key} href={link[2]} target="_blank" rel="noopener noreferrer">
          {inline(link[1], key)}
        </a>
      )
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={key}>{inline(part.slice(1, -1), key)}</em>
    return part
  })
}

function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="md-code">
      <div className="md-code-top">
        <span>{lang || 'code'}</span>
        <button
          type="button"
          onClick={() =>
            navigator.clipboard?.writeText(code).then(() => {
              setCopied(true)
              setTimeout(() => setCopied(false), 1500)
            })
          }
        >
          {copied ? <Check /> : <Copy />}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  )
}

function parse(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const fence = line.match(/^\s*```\s*([\w+#.-]*)/)
    if (fence) {
      const code = []
      i++
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++])
      i++ // closing fence (missing while still streaming)
      blocks.push({ type: 'code', lang: fence[1], code: code.join('\n') })
      continue
    }
    if (!line.trim()) {
      i++
      continue
    }
    const heading = line.match(/^(#{1,4})\s+(.*)/)
    if (heading) {
      blocks.push({ type: 'h', level: heading[1].length, text: heading[2] })
      i++
      continue
    }
    if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(line)) {
      blocks.push({ type: 'hr' })
      i++
      continue
    }
    const listRe = /^\s*([-*•]|\d+[.)])\s+(.*)/
    if (listRe.test(line)) {
      const ordered = /^\s*\d/.test(line)
      const items = []
      while (i < lines.length && listRe.test(lines[i]) && /^\s*\d/.test(lines[i]) === ordered) {
        items.push(lines[i].match(listRe)[2])
        i++
      }
      blocks.push({ type: ordered ? 'ol' : 'ul', items })
      continue
    }
    if (/^\s*>/.test(line)) {
      const quote = []
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ''))
      blocks.push({ type: 'quote', text: quote.join('\n') })
      continue
    }
    const para = []
    while (i < lines.length && lines[i].trim() && !/^\s*(```|#{1,4}\s|>|[-*•]\s|\d+[.)]\s)/.test(lines[i])) para.push(lines[i++])
    if (!para.length) para.push(lines[i++])
    blocks.push({ type: 'p', text: para.join('\n') })
  }
  return blocks
}

function Markdown({ text }) {
  return (
    <div className="md">
      {parse(text).map((b, i) => {
        switch (b.type) {
          case 'code':
            return <CodeBlock key={i} lang={b.lang} code={b.code} />
          case 'h': {
            const Tag = `h${Math.min(b.level + 2, 6)}`
            return <Tag key={i}>{inline(b.text, i)}</Tag>
          }
          case 'hr':
            return <hr key={i} />
          case 'ul':
          case 'ol': {
            const Tag = b.type
            return (
              <Tag key={i}>
                {b.items.map((item, j) => (
                  <li key={j}>{inline(item, `${i}-${j}`)}</li>
                ))}
              </Tag>
            )
          }
          case 'quote':
            return <blockquote key={i}>{inline(b.text, i)}</blockquote>
          default:
            return <p key={i}>{inline(b.text, i)}</p>
        }
      })}
    </div>
  )
}

export default Markdown
