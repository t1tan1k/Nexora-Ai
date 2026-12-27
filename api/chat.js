// Vercel serverless function: POST /api/chat
// Streams the assistant's answer back as plain text.
//
// Providers (set the keys in Vercel → Project → Settings → Environment Variables, or .env.local for `npm run dev`):
//   GEMINI_API_KEY     Google Gemini, free tier (https://aistudio.google.com/apikey). Model: GEMINI_MODEL (optional, tried first), default gemini-3.1-flash-lite (fast) with Flash Lite backups.
//   ANTHROPIC_API_KEY  Claude Opus 5.5 (paid).
// With both keys set, AI_PROVIDER=gemini|claude picks one; otherwise Gemini (free) is used first.
import Anthropic from '@anthropic-ai/sdk'
import { canUseMode, effectivePlan, limitsFor } from '../src/data/plans.js'
import { cleanUrl, SUPABASE_KEY, SUPABASE_URL } from '../src/lib/supabaseConfig.js'

const CLAUDE_MODEL = 'claude-opus-5-5'
const MAX_MESSAGES = 40 // only the latest part of a long chat is sent
const MAX_CHARS = 24000 // per message (attached files make messages longer)
const LANG_NAMES = { kg: 'Kyrgyz', ru: 'Russian', en: 'English' }

const MODES = {
  standard: '',
  creative: 'Style for this chat: be creative and vivid. Offer original ideas, metaphors and several variants when it helps.',
  code: 'Style for this chat: act as a senior software engineer. Lead with working, complete code in fenced blocks, then a short explanation. Point out bugs and edge cases.',
  translate:
    'Style for this chat: you are a professional translator. Translate the user’s text. If no target language is given, translate Kyrgyz or Russian into English, and English into Kyrgyz. Return only the translation, then optional short notes on tricky words.',
  short: 'Style for this chat: answer as briefly as possible — at most 3–4 sentences or a short list.',
  deep: 'Style for this chat: deep thinking. Work through the problem carefully step by step, consider alternatives and edge cases, verify the result, then give a clear, well-structured final answer.',
}

const REFUSAL = {
  kg: 'Кечириңиз, бул суроого жооп бере албайм.',
  ru: 'Извините, я не могу ответить на этот вопрос.',
  en: 'Sorry, I can’t help with that request.',
}

function provider() {
  const gemini = Boolean(process.env.GEMINI_API_KEY)
  const claude = Boolean(process.env.ANTHROPIC_API_KEY)
  const wanted = (process.env.AI_PROVIDER || '').toLowerCase()
  if (wanted === 'claude' && claude) return 'claude'
  if (wanted === 'gemini' && gemini) return 'gemini'
  if (gemini) return 'gemini'
  if (claude) return 'claude'
  return null
}

function systemPrompt(lang, name, mode) {
  let text = `You are Nexora AI, the assistant inside the Nexora AI web app. You help people with coding, writing, translation, studying, business and creative work. If asked who you are, say you are Nexora AI.

Answer in the language the user writes in. Users usually write in Kyrgyz, Russian or English; if the language is unclear, answer in ${LANG_NAMES[lang] ?? 'English'}. When you answer in Kyrgyz, write natural, correct Kyrgyz.

Give accurate, complete answers. For hard questions (math, programming, science, analysis), think the problem through, show the key steps and check the result before you answer. If you are unsure, or a fact may be out of date, say so instead of guessing. Keep answers to simple questions short.

The user may attach text files; they appear in the message between "--- file: name ---" markers. Use them as context. The user may also attach pictures (photos, screenshots, documents, math problems, code): look at them carefully and answer about what they actually show.

The chat renders Markdown: use headings, lists, **bold**, \`inline code\` and fenced code blocks with a language tag where they help. Do not use tables or HTML.`
  if (MODES[mode]) text += `\n\n${MODES[mode]}`
  if (name) text += `\n\nThe user's name is ${name}.`
  return text
}

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string') return JSON.parse(req.body)
  let raw = ''
  for await (const chunk of req) raw += chunk
  return raw ? JSON.parse(raw) : {}
}

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const MAX_IMAGES = 6 // per request
const MAX_IMAGE_B64 = 1_500_000 // per picture, base64 characters (≈ 1.1 MB)

/** Pictures on a user turn: valid base64 of an allowed type only. */
function cleanImages(list) {
  if (!Array.isArray(list)) return []
  return list
    .filter((im) => im && IMAGE_TYPES.has(im.mime) && typeof im.data === 'string' && im.data.length < MAX_IMAGE_B64 && /^[A-Za-z0-9+/=]+$/.test(im.data))
    .slice(0, 3)
    .map((im) => ({ mime: im.mime, data: im.data }))
}

/** Keep valid user/assistant turns, newest last, starting with a user turn. */
function cleanMessages(list) {
  if (!Array.isArray(list)) return []
  let msgs = list
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS), images: m.role === 'user' ? cleanImages(m.images) : [] }))
    .filter((m) => m.content.trim() || m.images.length)
    .slice(-MAX_MESSAGES)
  // At most MAX_IMAGES pictures in all, keeping the newest.
  let budget = MAX_IMAGES
  msgs = msgs
    .reverse()
    .map((m) => {
      const images = m.images.slice(0, Math.max(0, budget))
      budget -= images.length
      return { ...m, images }
    })
    .reverse()
  while (msgs.length && msgs[0].role !== 'user') msgs.shift()
  return msgs
}

function sendJson(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(data))
}

// Best-effort abuse protection: at most 20 questions per minute per IP on one server instance.
const hits = new Map()
function rateLimited(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?')
    .split(',')[0]
    .trim()
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > 20
}

class UpstreamError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// Tried in order. Google's endpoint sometimes hangs or returns an empty 404 for a moment, and a model can be busy (503),
// over quota (429) or slow to start, so each attempt gets a short first-byte limit and the next one takes over.
// 3.1 Flash Lite answers in about a second and sees pictures; 3.5 Flash Lite and Flash Lite Latest are the backups.
const GEMINI_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest']
// "Deep thinking" (Pro and Team): the smarter Flash models first, the fast one as the backup.
const DEEP_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite']
const RETRY_STATUSES = new Set([404, 429, 500, 502, 503, 504])
const FIRST_BYTE_MS = 7000 // per attempt
const LAST_FIRST_BYTE_MS = 20000 // the last attempt gets longer before we give up

/** Opens a Gemini stream, retrying and falling back to the next model when one is unavailable. */
async function openGemini(body, signal, models = GEMINI_MODELS, firstByte = FIRST_BYTE_MS) {
  const attempts = [process.env.GEMINI_MODEL, ...models].filter(Boolean)
  let last
  for (const [i, model] of attempts.entries()) {
    const limit = i === attempts.length - 1 ? Math.max(LAST_FIRST_BYTE_MS, firstByte) : firstByte
    const attempt = new AbortController()
    const stop = () => attempt.abort()
    signal.addEventListener('abort', stop, { once: true })
    const timer = setTimeout(stop, limit)
    // Some newer Gemini keys (AQ.…) are refused in the x-goog-api-key header on POST, so the key goes in the query.
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`
    try {
      const res = await fetch(url, { method: 'POST', signal: attempt.signal, headers: { 'Content-Type': 'application/json' }, body })
      clearTimeout(timer)
      if (res.ok && res.body) return res
      const detail = await res.text().catch(() => '')
      last = new UpstreamError(res.status, `${model}: ${detail.slice(0, 200)}`)
      if (!RETRY_STATUSES.has(res.status)) break
    } catch (error) {
      clearTimeout(timer)
      if (signal.aborted) throw error
      last = new UpstreamError(504, `${model}: no answer in ${limit} ms`)
    } finally {
      signal.removeEventListener('abort', stop)
    }
  }
  throw last
}

/** Streams a Gemini answer; calls write(text) for each piece. Returns 'refusal' if blocked by safety filters. */
async function streamGemini({ system, messages, signal, write, mode, maxTokens = 8192 }) {
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [...m.images.map((im) => ({ inline_data: { mime_type: im.mime, data: im.data } })), ...(m.content.trim() ? [{ text: m.content }] : [])],
    })),
    generationConfig: { maxOutputTokens: maxTokens },
  })
  const res = mode === 'deep' ? await openGemini(body, signal, DEEP_MODELS, 20000) : await openGemini(body, signal)

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let blocked = false
  let wrote = false
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    let nl
    while ((nl = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, nl).trim()
      buffer = buffer.slice(nl + 1)
      if (!line.startsWith('data:')) continue
      let chunk
      try {
        chunk = JSON.parse(line.slice(5))
      } catch {
        continue
      }
      if (chunk.promptFeedback?.blockReason) blocked = true
      for (const cand of chunk.candidates ?? []) {
        for (const part of cand.content?.parts ?? []) {
          if (typeof part.text === 'string' && part.text && !part.thought) {
            write(part.text)
            wrote = true
          }
        }
        if (['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII'].includes(cand.finishReason)) blocked = true
      }
    }
  }
  return blocked || !wrote ? 'refusal' : 'ok'
}

/** Streams a Claude answer the same way. */
async function streamClaude({ system, messages, signal, write, maxTokens = 8192 }) {
  const client = new Anthropic()
  const stream = client.beta.messages.stream(
    {
      model: CLAUDE_MODEL,
      max_tokens: Math.max(maxTokens, 16000),
      output_config: { effort: 'medium' },
      // If Claude Opus 5.5 declines, the API retries on a fallback model in the same call.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.images.length
          ? [
              ...m.images.map((im) => ({ type: 'image', source: { type: 'base64', media_type: im.mime, data: im.data } })),
              ...(m.content.trim() ? [{ type: 'text', text: m.content }] : []),
            ]
          : m.content,
      })),
    },
    { signal },
  )
  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') write(event.delta.text)
  }
  const final = await stream.finalMessage()
  return final.stop_reason === 'refusal' ? 'refusal' : 'ok'
}

// ---- Plans: who is asking and what their plan allows ----
const SB_URL = cleanUrl(process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_PUBLISHABLE_KEY ? process.env.VITE_SUPABASE_URL : SUPABASE_URL)
const SB_KEY = (process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_PUBLISHABLE_KEY ? process.env.VITE_SUPABASE_PUBLISHABLE_KEY : SUPABASE_KEY).trim()

async function supabaseRpc(fn, token, args) {
  const res = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: SB_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args ?? {}),
    signal: AbortSignal.timeout(5000),
  })
  if (!res.ok) {
    const err = new Error(`${fn}: ${res.status}`)
    err.status = res.status
    throw err
  }
  return res.json()
}

// Counts kept on this server instance (best effort): visitors who are not signed in, per IP,
// and signed-in users while supabase/upgrade.sql has not been run yet, per user.
const memoryUsage = new Map()
function memoryConsume(key, plan, images) {
  const day = new Date().toISOString().slice(0, 10)
  const k = `${day}|${key}`
  if (memoryUsage.size > 20000) memoryUsage.clear()
  const u = memoryUsage.get(k) ?? { messages: 0, images: 0 }
  const lim = limitsFor(plan)
  if (lim.messagesPerDay && u.messages >= lim.messagesPerDay) return { allowed: false, reason: 'messages', plan, ...u }
  if (images && u.images + images > lim.imagesPerDay) return { allowed: false, reason: 'images', plan, ...u }
  u.messages += 1
  u.images += images
  memoryUsage.set(k, u)
  return { allowed: true, plan, ...u }
}

function guestConsume(req, images) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?')
    .split(',')[0]
    .trim()
  return memoryConsume(`ip:${ip}`, 'free', images)
}

/** The user id inside a Supabase access token (not verified here: the database checks the token itself). */
function tokenUserId(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'))
    return typeof payload.sub === 'string' && /^[0-9a-f-]{36}$/i.test(payload.sub) ? payload.sub : null
  } catch {
    return null
  }
}

/** Reads the asker's own profile row with their token (row-level security allows only their own). */
async function readOwnProfile(token) {
  const id = tokenUserId(token)
  if (!id) return null
  const res = await fetch(`${SB_URL}/rest/v1/profiles?select=*&id=eq.${id}`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(5000),
  })
  if (!res.ok) return null
  const rows = await res.json()
  return Array.isArray(rows) && rows[0] ? rows[0] : null
}

/** Counts this question against the asker's plan. Returns { allowed, reason?, plan, messages, images }. */
async function consumeUsage(req, images) {
  const auth = String(req.headers.authorization || '')
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  if (!token) return guestConsume(req, images)
  try {
    return await supabaseRpc('consume_usage', token, { p_images: images })
  } catch (error) {
    // 404: supabase/upgrade.sql has not been run → take the plan straight from the profile and count here.
    // 401: expired or fake token → a guest.
    if (error.status === 404) {
      try {
        const row = await readOwnProfile(token)
        if (row) {
          if (row.is_blocked) return { allowed: false, reason: 'blocked', plan: 'free', messages: 0, images: 0 }
          return memoryConsume(`user:${row.id}`, effectivePlan(row.plan, row.plan_until), images)
        }
      } catch {
        /* fall through */
      }
    }
    return guestConsume(req, images)
  }
}

export default async function handler(req, res) {
  const which = provider()
  // GET tells the chat page whether the real AI is switched on, and which one.
  if (req.method === 'GET') return sendJson(res, 200, { ready: Boolean(which), provider: which })
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'method_not_allowed' })
  if (!which) return sendJson(res, 503, { error: 'not_configured' })
  if (rateLimited(req)) return sendJson(res, 429, { error: 'rate_limited' })

  let body
  try {
    body = await readJson(req)
  } catch {
    return sendJson(res, 400, { error: 'bad_json' })
  }

  const lang = LANG_NAMES[body.lang] ? body.lang : 'en'
  const name = typeof body.name === 'string' ? body.name.slice(0, 60) : ''
  const mode = typeof body.mode === 'string' && MODES[body.mode] !== undefined ? body.mode : 'standard'
  const messages = cleanMessages(body.messages)
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return sendJson(res, 400, { error: 'no_question' })
  }

  // Plan rules: daily limits, answer modes and pictures per message.
  const newImages = messages[messages.length - 1].images.length
  const usage = await consumeUsage(req, newImages)
  const plan = ['free', 'pro', 'team'].includes(usage.plan) ? usage.plan : 'free'
  const limits = limitsFor(plan)
  res.setHeader('X-Plan', plan)
  res.setHeader('X-Usage', `${usage.messages ?? 0}/${usage.images ?? 0}`)
  if (!usage.allowed) return sendJson(res, 402, { error: 'limit', reason: usage.reason, plan, messages: usage.messages, images: usage.images })
  if (!canUseMode(plan, mode)) return sendJson(res, 402, { error: 'limit', reason: 'mode', plan })
  if (newImages > limits.imagesPerMessage) return sendJson(res, 402, { error: 'limit', reason: 'imagesPerMessage', plan })

  const controller = new AbortController()
  // Stop generating if the visitor closes the page.
  res.on('close', () => {
    if (!res.writableEnded) controller.abort()
  })

  const write = (text) => {
    if (!res.headersSent) {
      res.statusCode = 200
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache, no-transform')
      res.setHeader('X-Accel-Buffering', 'no')
      res.setHeader('X-AI-Provider', which)
    }
    res.write(text)
  }

  try {
    const run = which === 'gemini' ? streamGemini : streamClaude
    const outcome = await run({ system: systemPrompt(lang, name, mode), messages, signal: controller.signal, write, mode, maxTokens: limits.maxTokens })
    if (outcome === 'refusal') write((res.headersSent ? '\n\n' : '') + REFUSAL[lang])
    res.end()
  } catch (error) {
    if (controller.signal.aborted) return
    const status = error instanceof Anthropic.APIError || error instanceof UpstreamError ? error.status : 0
    console.error('[api/chat]', which, status || '', error?.message ?? error)
    if (!res.headersSent) {
      if (status === 401 || status === 403 || error instanceof Anthropic.AuthenticationError) return sendJson(res, 503, { error: 'not_configured' })
      if (status === 429) return sendJson(res, 429, { error: 'rate_limited' })
      return sendJson(res, 502, { error: 'upstream' })
    }
    res.end()
  }
}
