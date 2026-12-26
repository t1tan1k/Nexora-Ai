import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Bot, Check, Code2, Copy, Languages, Lightbulb, MessageSquare, PanelLeft, PenLine, Plus, Send, Sparkles, Square, Trash2 } from 'lucide-react'
import Markdown from '../../components/Markdown/Markdown'
import { useApp } from '../../hooks/useApp'
import { askAI, checkAI, NotConfiguredError } from '../../utils/aiClient'
import { getFakeReply } from '../../utils/fakeAI'
import { initials, makeMessage, timeAgo } from '../../utils/helpers'
import './Chat.scss'

const SUGGESTION_ICONS = [Code2, PenLine, Languages, Lightbulb]

function Message({ sender, text, time, userName, streaming, copied, onCopy, labels }) {
  const isUser = sender === 'user'
  return (
    <div className={`msg ${isUser ? 'user' : 'ai'}`}>
      <span className="msg-avatar">{isUser ? initials(userName) : <Bot />}</span>
      <div className="msg-body">
        <div className="bubble">
          {isUser ? text : <Markdown text={text} />}
          {streaming && <span className="cursor" />}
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
  const { chats, user, settings, createChat, addMessage, deleteChat, t, lang } = useApp()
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

  // Grow the textarea with its content.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [input])

  // Is the real AI switched on (API key on the server)?
  useEffect(() => {
    const controller = new AbortController()
    checkAI(controller.signal).then((ready) => {
      if (!controller.signal.aborted) setAiMode(ready ? 'live' : 'demo')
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
    if (p.reply) addMessage(p.chatId, makeMessage('ai', p.reply))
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

  async function send(textArg) {
    const text = (textArg ?? input).trim()
    if (!text || busy) return

    let chatId = activeChat ? activeChat.id : null
    if (!chatId) {
      chatId = createChat()
      setActiveId(chatId)
    }
    const userMsg = makeMessage('user', text)
    const history = [...(activeChat?.messages ?? []), userMsg]
    addMessage(chatId, userMsg)
    setInput('')
    setTypingFor(chatId)
    const firstName = user?.name?.split(' ')[0]

    if (aiMode !== 'demo') {
      const controller = new AbortController()
      abortRef.current = controller
      pending.current = { chatId, reply: '' }
      try {
        const reply = await askAI({
          messages: history,
          lang,
          name: firstName,
          signal: controller.signal,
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
        if (!(error instanceof NotConfiguredError)) {
          if (pending.current?.chatId === chatId) {
            const soFar = pending.current.reply
            pending.current.reply = soFar ? `${soFar}\n\n⚠️ ${c.error}` : `⚠️ ${c.error}`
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

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey && settings.enterToSend) {
      e.preventDefault()
      send()
    }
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
              <Bot />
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
                <Sparkles />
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
                  time={timeAgo(m.createdAt, t)}
                  userName={user?.name ?? c.you}
                  labels={t.common}
                  copied={copiedId === m.id}
                  onCopy={() => copy(m.id, m.text)}
                />
              ))}
              {streamHere && <Message sender="ai" text={stream.text} streaming />}
              {typingHere && (
                <div className="msg ai">
                  <span className="msg-avatar">
                    <Bot />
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
          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              autoFocus
              placeholder={c.placeholder}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            {busy ? (
              <button type="button" className="send-btn stop" onClick={stop} aria-label={c.stop} title={c.stop}>
                <Square />
              </button>
            ) : (
              <button type="submit" className="send-btn" disabled={!input.trim()} aria-label={c.send}>
                <Send />
              </button>
            )}
          </form>
          <p className="chat-hint">{aiMode === 'demo' ? c.hint : c.hintLive}</p>
        </div>
      </section>
    </div>
  )
}

export default Chat
