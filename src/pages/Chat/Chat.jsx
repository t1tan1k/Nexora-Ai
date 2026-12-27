import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Tunduk } from '../../components/Nomad/Ornaments'
import { Check, Crown, Code2, Copy, FileText, Languages, Lightbulb, MessageSquare, PanelLeft, PenLine, Plus, Trash2 } from 'lucide-react'
import Markdown from '../../components/Markdown/Markdown'
import { useApp } from '../../hooks/useApp'
import { askAI, checkAI, LimitError, NotConfiguredError } from '../../utils/aiClient'
import { writeGuestUsage } from '../../utils/usage'
import { canUseMode } from '../../data/plans'
import { getFakeReply } from '../../utils/fakeAI'
import { initials, makeMessage, timeAgo } from '../../utils/helpers'
import { trackChatMessage } from '../../utils/track'
import Composer from './Composer'
import './Chat.scss'

const SUGGESTION_ICONS = [Code2, PenLine, Languages, Lightbulb]

function Message({ sender, text, kind, attachments, time, userName, streaming, copied, onCopy, labels }) {
  const isUser = sender === 'user'
  const images = attachments?.filter((f) => f.kind === 'image') ?? []
  const docs = attachments?.filter((f) => f.kind !== 'image') ?? []
  return (
    <div className={`msg ${isUser ? 'user' : 'ai'}`}>
      <span className="msg-avatar">{isUser ? initials(userName) : <Tunduk />}</span>
      <div className="msg-body">
        <div className="bubble">
          {images.length > 0 && (
            <div className="msg-images">
              {images.map((f, i) => (
                <img key={f.name + i} src={`data:image/jpeg;base64,${f.thumb || f.data}`} alt={f.name} loading="lazy" />
              ))}
            </div>
          )}
          {isUser ? text : <Markdown text={text} />}
          {streaming && <span className="cursor" />}
          {kind === 'limit' && (
            <Link to="/pricing" className="btn btn-primary btn-sm limit-btn">
              <Crown /> {labels.upgrade}
            </Link>
          )}
          {docs.length > 0 && (
            <div className="msg-files">
              {docs.map((f) => (
                <span key={f.name} className="file-chip">
                  <FileText /> {f.name} <em>{Math.max(1, Math.round(f.size / 1024))} KB</em>
                </span>
              ))}
            </div>
          )}
        </div>
        {!streaming && (
          <div className="msg-meta">
            <span>{time}</span>
            {!isUser && (
              <button className="copy-btn" onClick={onCopy}>
                {copied ? <Check /> : <Copy />} {copied ? labels.copied : labels.copy}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function Chat() {
  const { chats, user, plan, accessToken, setUsage, settings, createChat, addMessage, deleteChat, t, lang } = useApp()
  const c = t.chat
  const location = useLocation()

  const [activeId, setActiveId] = useState(() => {
    const s = location.state
    if (s?.chatId) return s.chatId
    if (s?.newChat || s?.prompt) return null
    return chats[0]?.id ?? null
  })
  const [input, setInput] = useState(location.state?.prompt ?? '')
  const [typingFor, setTypingFor] = useState(null)
  const [stream, setStream] = useState(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const [aiMode, setAiMode] = useState('unknown') // 'live' | 'demo'
  const [provider, setProvider] = useState(null)
  const [savedMode, setMode] = useState(() => localStorage.getItem('nexora:chat-mode') || 'standard')
  const mode = canUseMode(plan, savedMode) ? savedMode : 'standard' // a locked mode falls back (e.g. after a plan ends)

  const messagesRef = useRef(null)
  const inputRef = useRef(null)
  const timers = useRef({ timeout: 0, interval: 0 })
  const pending = useRef(null)
  const abortRef = useRef(null)

  const activeChat = chats.find((c) => c.id === activeId) ?? null
  const messages = activeChat?.messages ?? []
  const busy = typingFor !== null || stream !== null
  const typingHere = typingFor !== null && typingFor === activeId
  const streamHere = stream !== null && stream.chatId === activeId

  // Keep the newest message in view.
  useEffect(() => {
    const el = messagesRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length, stream?.text, typingHere, activeId])

  // Is the real AI switched on (API key on the server)?
  useEffect(() => {
    const controller = new AbortController()
    checkAI(controller.signal).then((which) => {
      if (controller.signal.aborted) return
      setAiMode(which ? 'live' : 'demo')
      setProvider(which)
    })
    return () => controller.abort()
  }, [])

  // If the page closes mid-answer, save what we have instead of losing it.
  useEffect(() => {
    const t = timers.current
    return () => {
      clearTimeout(t.timeout)
      clearInterval(t.interval)
      abortRef.current?.abort()
      const p = pending.current
      pending.current = null
      if (p?.reply) addMessage(p.chatId, makeMessage('ai', p.reply))
    }
  }, [addMessage])

  function finish() {
    const p = pending.current
    if (!p) return
    pending.current = null
    abortRef.current = null
    if (p.reply) addMessage(p.chatId, { ...makeMessage('ai', p.reply), ...(p.kind ? { kind: p.kind } : {}) })
    setStream(null)
    setTypingFor(null)
  }

  /** Stop the answer: keep the part already shown. */
  function stop() {
    clearTimeout(timers.current.timeout)
    clearInterval(timers.current.interval)
    abortRef.current?.abort()
    const p = pending.current
    if (p?.demo) p.reply = stream?.chatId === p.chatId ? stream.text : ''
    finish()
  }

  function changeMode(next) {
    setMode(next)
    localStorage.setItem('nexora:chat-mode', next)
  }

  async function send(textArg, files = []) {
    const text = (textArg ?? input).trim()
    if ((!text && !files.length) || busy) return

    let chatId = activeChat ? activeChat.id : null
    if (!chatId) {
      chatId = createChat()
      setActiveId(chatId)
    }
    const docNames = files.filter((f) => f.kind !== 'image').map((f) => f.name)
    const userMsg = { ...makeMessage('user', text || docNames.join(', ')), ...(files.length ? { attachments: files } : {}) }
    trackChatMessage(user?.id)
    const history = [...(activeChat?.messages ?? []), userMsg]
    addMessage(chatId, userMsg)
    setInput('')
    setTypingFor(chatId)
    const firstName = user?.name?.split(' ')[0]

    // Always try the real AI first: an earlier failed check (server restarting, network blip) must not leave the chat in demo mode.
    {
      const controller = new AbortController()
      abortRef.current = controller
      pending.current = { chatId, reply: '' }
      try {
        const reply = await askAI({
          messages: history,
          lang,
          name: firstName,
          mode,
          token: accessToken,
          signal: controller.signal,
          onProvider: setProvider,
          onUsage: (u) => {
            setUsage(u)
            if (!user) writeGuestUsage(u)
          },
          onText: (soFar) => {
            if (pending.current?.chatId !== chatId) return
            pending.current.reply = soFar
            if (!settings.streaming) return // keep the typing dots, show the answer when it is complete
            setTypingFor(null)
            setStream({ chatId, text: soFar })
          },
        })
        setAiMode('live')
        if (pending.current?.chatId === chatId) {
          pending.current.reply = reply.trim() || c.emptyReply
          finish()
        }
        return
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof LimitError) {
          if (error.usage.messages != null) setUsage(error.usage)
          if (pending.current?.chatId === chatId) {
            pending.current.reply = t.composer.limits[error.reason] ?? t.composer.limits.messages
            if (error.reason !== 'blocked') pending.current.kind = 'limit' // blocked users get no upgrade button
            finish()
          }
          return
        }
        if (!(error instanceof NotConfiguredError)) {
          if (pending.current?.chatId === chatId) {
            const soFar = pending.current.reply
            const note = error.code === 'rate_limited' ? t.composer.rateLimited : c.error
            pending.current.reply = soFar ? `${soFar}\n\n⚠️ ${note}` : `⚠️ ${note}`
            finish()
          }
          return
        }
        abortRef.current = null
        setAiMode('demo')
      }
    }

    // Demo answers (no AI key on the server).
    const reply = getFakeReply(text, firstName, lang)
    pending.current = { chatId, reply, demo: true }

    timers.current.timeout = setTimeout(
      () => {
        if (!settings.streaming) return finish()
        setTypingFor(null)
        let i = 0
        const step = Math.max(1, Math.round(reply.length / 110))
        timers.current.interval = setInterval(() => {
          i += step
          if (i >= reply.length) {
            clearInterval(timers.current.interval)
            finish()
          } else {
            setStream({ chatId, text: reply.slice(0, i) })
          }
        }, 18)
      },
      700 + Math.min(text.length * 6, 800),
    )
  }

  function newChat() {
    setActiveId(null)
    setInput('')
    setPanelOpen(false)
    inputRef.current?.focus()
  }

  function handleDelete(id) {
    deleteChat(id)
    if (id === activeId) setActiveId(null)
  }

  function copy(id, text) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id)
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1500)
    })
  }

  const sortedChats = [...chats].sort((a, b) => b.updatedAt - a.updatedAt)

  return (
    <div className="chat">
      <aside className={`chat-panel glass ${panelOpen ? 'open' : ''}`}>
        <button className="btn btn-primary new-chat" onClick={newChat}>
          <Plus /> {t.common.newChat}
        </button>
        <h4>{c.recent}</h4>
        <div className="chat-list">
          {sortedChats.length === 0 && <p className="chat-list-empty">{c.empty}</p>}
          {sortedChats.map((item) => (
            <div
              key={item.id}
              className={`chat-list-item ${item.id === activeId ? 'active' : ''}`}
              onClick={() => {
                setActiveId(item.id)
                setPanelOpen(false)
              }}
            >
              <MessageSquare />
              <div className="meta">
                <span className="title">{item.title || t.common.newChat}</span>
                <span className="time">{timeAgo(item.updatedAt, t)}</span>
              </div>
              <button
                className="del"
                aria-label={c.deleteChat}
                onClick={(e) => {
                  e.stopPropagation()
                  handleDelete(item.id)
                }}
              >
                <Trash2 />
              </button>
            </div>
          ))}
        </div>
      </aside>
      {panelOpen && <div className="chat-overlay" onClick={() => setPanelOpen(false)} />}

      <section className="chat-main glass">
        <header className="chat-top">
          <button className="icon-btn panel-btn" onClick={() => setPanelOpen(true)} aria-label={c.showChats}>
            <PanelLeft />
          </button>
          <div className="chat-title">
            <span className="bot-avatar">
              <Tunduk spin={Boolean(typingHere || streamHere)} />
            </span>
            <div>
              <h2>{activeChat?.title || t.common.newChat}</h2>
              <p>
                <span className="online-dot" /> Nexora AI · {typingHere || streamHere ? c.typing : c.online}
              </p>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={newChat}>
            <Plus /> {t.common.new}
          </button>
        </header>

        <div className="chat-messages" ref={messagesRef}>
          {messages.length === 0 && !typingHere && !streamHere ? (
            <div className="chat-welcome">
              <div className="orb">
                <Tunduk spin />
              </div>
              <h1>{c.help(user?.name.split(' ')[0])}</h1>
              <p>{c.helpSub}</p>
              <div className="suggestions stagger" key={lang}>
                {c.suggestions.map(({ title, prompt }, i) => {
                  const Icon = SUGGESTION_ICONS[i]
                  return (
                    <button key={i} className="suggestion" onClick={() => send(prompt)}>
                      <Icon />
                      <span>{title}</span>
                      <small>{prompt}</small>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : (
            <>
              {messages.map((m) => (
                <Message
                  key={m.id}
                  sender={m.sender}
                  text={m.text}
                  kind={m.kind}
                  attachments={m.attachments}
                  time={timeAgo(m.createdAt, t)}
                  userName={user?.name ?? c.you}
                  labels={{ ...t.common, upgrade: t.composer.upgrade }}
                  copied={copiedId === m.id}
                  onCopy={() => copy(m.id, m.text)}
                />
              ))}
              {streamHere && <Message sender="ai" text={stream.text} streaming />}
              {typingHere && (
                <div className="msg ai">
                  <span className="msg-avatar">
                    <Tunduk spin />
                  </span>
                  <div className="bubble typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="chat-input-wrap">
          <Composer
            value={input}
            onChange={setInput}
            onSend={send}
            onStop={stop}
            busy={busy}
            mode={mode}
            onMode={changeMode}
            inputRef={inputRef}
            enterToSend={settings.enterToSend}
            status={{
              live: aiMode === 'live',
              label: aiMode === 'live' ? t.composer.poweredBy(provider === 'gemini' ? 'Gemini' : provider === 'claude' ? 'Claude' : 'AI') : t.composer.demo,
            }}
          />
        </div>
      </section>
    </div>
  )
}

export default Chat
