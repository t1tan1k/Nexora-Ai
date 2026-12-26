// Vercel serverless function: POST /api/chat
// Streams a Claude answer back as plain text. Needs ANTHROPIC_API_KEY in the
// environment (Vercel → Project → Settings → Environment Variables, or .env.local for `npm run dev`).
import Anthropic from '@anthropic-ai/sdk'

const MODEL = 'claude-opus-5-5'
const MAX_MESSAGES = 40 // only the latest part of a long chat is sent
const MAX_CHARS = 12000 // per message
const LANG_NAMES = { kg: 'Kyrgyz', ru: 'Russian', en: 'English' }

const REFUSAL = {
  kg: 'Кечириңиз, бул суроого жооп бере албайм.',
  ru: 'Извините, я не могу ответить на этот вопрос.',
  en: 'Sorry, I can’t help with that request.',
}

function systemPrompt(lang, name) {
  let text = `You are Nexora AI, the assistant inside the Nexora AI web app. You help people with coding, writing, translation, studying, business and creative work.

Answer in the language the user writes in. Users usually write in Kyrgyz, Russian or English; if the language is unclear, answer in ${LANG_NAMES[lang] ?? 'English'}. When you answer in Kyrgyz, write natural, correct Kyrgyz.

Give accurate, complete answers. For hard questions (math, programming, science, analysis), think the problem through, show the key steps and check the result before you answer. If you are unsure, or a fact may be out of date, say so instead of guessing. Keep answers to simple questions short.

The chat renders Markdown: use headings, lists, **bold**, \`inline code\` and fenced code blocks with a language tag where they help. Do not use tables or HTML.`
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

/** Keep valid user/assistant turns, newest last, starting with a user turn. */
function cleanMessages(list) {
  if (!Array.isArray(list)) return []
  const msgs = list
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    .slice(-MAX_MESSAGES)
  while (msgs.length && msgs[0].role !== 'user') msgs.shift()
  return msgs
}

function sendJson(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(data))
}

export default async function handler(req, res) {
  // GET tells the chat page whether the real AI is switched on.
  if (req.method === 'GET') return sendJson(res, 200, { ready: Boolean(process.env.ANTHROPIC_API_KEY) })
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'method_not_allowed' })
  if (!process.env.ANTHROPIC_API_KEY) return sendJson(res, 503, { error: 'not_configured' })

  let body
  try {
    body = await readJson(req)
  } catch {
    return sendJson(res, 400, { error: 'bad_json' })
  }

  const lang = LANG_NAMES[body.lang] ? body.lang : 'en'
  const name = typeof body.name === 'string' ? body.name.slice(0, 60) : ''
  const messages = cleanMessages(body.messages)
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return sendJson(res, 400, { error: 'no_question' })
  }

  const client = new Anthropic()
  const controller = new AbortController()
  // Stop generating (and paying) if the visitor closes the page.
  res.on('close', () => {
    if (!res.writableEnded) controller.abort()
  })

  try {
    const stream = client.beta.messages.stream(
      {
        model: MODEL,
        max_tokens: 64000,
        output_config: { effort: 'medium' },
        // If Claude Opus 5.5 declines, the API retries on a fallback model in the same call.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: systemPrompt(lang, name),
        messages,
      },
      { signal: controller.signal },
    )

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        if (!res.headersSent) {
          res.statusCode = 200
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.setHeader('Cache-Control', 'no-cache, no-transform')
          res.setHeader('X-Accel-Buffering', 'no')
        }
        res.write(event.delta.text)
      }
    }

    const final = await stream.finalMessage()
    if (final.stop_reason === 'refusal') {
      if (!res.headersSent) res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.write((res.headersSent ? '\n\n' : '') + REFUSAL[lang])
    }
    res.end()
  } catch (error) {
    if (controller.signal.aborted) return
    console.error('[api/chat]', error instanceof Anthropic.APIError ? `${error.status} ${error.message}` : error)
    if (!res.headersSent) {
      if (error instanceof Anthropic.AuthenticationError) return sendJson(res, 503, { error: 'not_configured' })
      if (error instanceof Anthropic.RateLimitError) return sendJson(res, 429, { error: 'rate_limited' })
      return sendJson(res, 502, { error: 'upstream' })
    }
    res.end()
  }
}
