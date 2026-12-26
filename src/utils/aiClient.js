/**
 * Ask the real AI (api/chat.js). Calls onText with the full answer so far as it streams in.
 * Resolves with the final text, or throws NotConfiguredError when the server has no AI
 * (no API key / no server), so the caller can fall back to demo answers.
 */
export class NotConfiguredError extends Error {}

/** true = real AI is on, false = demo only (no key or no server). */
export async function checkAI(signal) {
  try {
    const res = await fetch('/api/chat', { signal })
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) return false
    const data = await res.json()
    return data.ready === true
  } catch {
    return false
  }
}

export async function askAI({ messages, lang, name, signal, onText }) {
  let res
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang,
        name,
        messages: messages.map((m) => ({ role: m.sender === 'user' ? 'user' : 'assistant', content: m.text })),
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
    // 404 = no server function (e.g. `vite preview`); 503 = no API key.
    if (res.status === 404 || res.status === 405 || data.error === 'not_configured' || !type.includes('json')) {
      throw new NotConfiguredError(data.error ?? String(res.status))
    }
    throw new Error(data.error ?? `HTTP ${res.status}`)
  }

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
