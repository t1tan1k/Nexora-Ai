/**
 * Ask the real AI (api/chat.js). Calls onText with the full answer so far as it streams in.
 * Resolves with the final text, or throws NotConfiguredError when the server has no AI
 * (no API key / no server), so the caller can fall back to demo answers.
 */
export class NotConfiguredError extends Error {}

/** The plan does not allow this question (daily limit, mode or too many pictures). `reason` says which. */
export class LimitError extends Error {
  constructor(data) {
    super('limit')
    this.reason = data.reason
    this.plan = data.plan
    this.usage = { messages: data.messages, images: data.images }
  }
}

/** "12/2" (messages/pictures today) from the server, or null. */
function readUsage(res) {
  const m = /^(\d+)\/(\d+)$/.exec(res.headers.get('X-Usage') || '')
  return m ? { messages: Number(m[1]), images: Number(m[2]) } : null
}

/** 'gemini' | 'claude' when the real AI is on, null = demo only (no key or no server). */
export async function checkAI(signal) {
  try {
    const res = await fetch('/api/chat', { signal })
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) return null
    const data = await res.json()
    return data.ready === true ? data.provider || 'ai' : null
  } catch {
    return null
  }
}

/** What the AI sees for one message: the text plus any attached text files. */
export function messageContent(m) {
  const files = (m.attachments ?? []).filter((f) => f.kind !== 'image').map((f) => `--- file: ${f.name} ---\n${f.content}\n--- end of ${f.name} ---`)
  return [m.text, ...files].filter(Boolean).join('\n\n')
}

const IMAGE_TURNS = 2 // pictures are sent only from the latest few user messages, to keep requests small

/** Pictures attached to one message, as { mime, data } (the full size if we still have it, else the thumbnail). */
function messageImages(m) {
  return (m.attachments ?? []).filter((f) => f.kind === 'image' && (f.data || f.thumb)).map((f) => ({ mime: 'image/jpeg', data: f.data || f.thumb }))
}

export async function askAI({ messages, lang, name, mode, token, signal, onText, onProvider, onUsage }) {
  const userTurns = messages.map((m, i) => (m.sender === 'user' ? i : -1)).filter((i) => i >= 0)
  const withImages = new Set(userTurns.slice(-IMAGE_TURNS))
  let res
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({
        lang,
        name,
        mode,
        messages: messages.map((m, i) => {
          const images = withImages.has(i) ? messageImages(m) : []
          const content = messageContent(m) || (images.length ? '' : '[image]')
          return { role: m.sender === 'user' ? 'user' : 'assistant', content, ...(images.length ? { images } : {}) }
        }),
      }),
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new NotConfiguredError('network')
  }

  const type = res.headers.get('content-type') ?? ''
  if (!res.ok || !type.startsWith('text/plain') || !res.body) {
    const data = type.includes('json') ? await res.json().catch(() => ({})) : {}
    if (res.status === 402 && data.error === 'limit') throw new LimitError(data)
    // 404 = no server function (e.g. `vite preview`); 503 = no API key.
    if (res.status === 404 || res.status === 405 || data.error === 'not_configured' || !type.includes('json')) {
      throw new NotConfiguredError(data.error ?? String(res.status))
    }
    const err = new Error(data.error ?? `HTTP ${res.status}`)
    err.code = data.error
    throw err
  }

  onProvider?.(res.headers.get('X-AI-Provider') || null)
  const usage = readUsage(res)
  if (usage) onUsage?.(usage)
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    text += decoder.decode(value, { stream: true })
    onText?.(text)
  }
  text += decoder.decode()
  return text
}
