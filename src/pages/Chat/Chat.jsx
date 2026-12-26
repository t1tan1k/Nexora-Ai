import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Bot, Check, Code2, Copy, Languages, Lightbulb, MessageSquare, PanelLeft, PenLine, Plus, Send, Sparkles, Trash2 } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { getFakeReply } from '../../utils/fakeAI'
import { initials, makeMessage, timeAgo } from '../../utils/helpers'
import './Chat.scss'

const SUGGESTIONS = [
  { icon: Code2, title: 'Explain React hooks', prompt: 'Explain React hooks with simple examples' },
  { icon: PenLine, title: 'Write a post', prompt: 'Write an Instagram post about my new website' },
  { icon: Languages, title: 'Translate', prompt: 'Translate "Good morning, how are you?" into Kyrgyz and Russian' },
  { icon: Lightbulb, title: 'Startup ideas', prompt: 'Give me 5 startup ideas for students' },
]

function Message({ sender, text, time, userName, streaming, copied, onCopy }) {
  const isUser = sender === 'user'
  return (
    <div className={`msg ${isUser ? 'user' : 'ai'}`}>
      <span className="msg-avatar">{isUser ? initials(userName) : <Bot />}</span>
      <div className="msg-body">
        <div className="bubble">
          {text}
          {streaming && <span className="cursor" />}
        </div>
        {!streaming && (
          <div className="msg-meta">
            <span>{time}</span>
            {!isUser && (
              <button className="copy-btn" onClick={onCopy}>
                {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function Chat() {
  const { chats, user, settings, createChat, addMessage, deleteChat } = useApp()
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

  const messagesRef = useRef(null)
  const inputRef = useRef(null)
  const timers = useRef({ timeout: 0, interval: 0 })
  const pending = useRef(null)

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

  // If the page closes mid-answer, save the full answer instead of losing it.
  useEffect(() => {
    const t = timers.current
    return () => {
      clearTimeout(t.timeout)
      clearInterval(t.interval)
      const p = pending.current
      if (p) addMessage(p.chatId, makeMessage('ai', p.reply))
    }
  }, [addMessage])

  function finish() {
    const p = pending.current
    if (!p) return
    pending.current = null
    addMessage(p.chatId, makeMessage('ai', p.reply))
    setStream(null)
    setTypingFor(null)
  }

  function send(textArg) {
    const text = (textArg ?? input).trim()
    if (!text || busy) return

    let chatId = activeChat ? activeChat.id : null
    if (!chatId) {
      chatId = createChat()
      setActiveId(chatId)
    }
    addMessage(chatId, makeMessage('user', text))
    setInput('')
    setTypingFor(chatId)

    const reply = getFakeReply(text, user?.name?.split(' ')[0])
    pending.current = { chatId, reply }

    timers.current.timeout = setTimeout(() => {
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
    }, 700 + Math.min(text.length * 6, 800))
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
          <Plus /> New chat
        </button>
        <h4>Recent chats</h4>
        <div className="chat-list">
          {sortedChats.length === 0 && <p className="chat-list-empty">No chats yet — say hi! 👋</p>}
          {sortedChats.map((c) => (
            <div
              key={c.id}
              className={`chat-list-item ${c.id === activeId ? 'active' : ''}`}
              onClick={() => {
                setActiveId(c.id)
                setPanelOpen(false)
              }}
            >
              <MessageSquare />
              <div className="meta">
                <span className="title">{c.title}</span>
                <span className="time">{timeAgo(c.updatedAt)}</span>
              </div>
              <button
                className="del"
                aria-label="Delete chat"
                onClick={(e) => {
                  e.stopPropagation()
                  handleDelete(c.id)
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
          <button className="icon-btn panel-btn" onClick={() => setPanelOpen(true)} aria-label="Show chats">
            <PanelLeft />
          </button>
          <div className="chat-title">
            <span className="bot-avatar">
              <Bot />
            </span>
            <div>
              <h2>{activeChat?.title ?? 'New chat'}</h2>
              <p>
                <span className="online-dot" /> Nexora AI · {typingHere || streamHere ? 'typing…' : 'online'}
              </p>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={newChat}>
            <Plus /> New
          </button>
        </header>

        <div className="chat-messages" ref={messagesRef}>
          {messages.length === 0 && !typingHere && !streamHere ? (
            <div className="chat-welcome">
              <div className="orb">
                <Sparkles />
              </div>
              <h1>How can I help you{user ? `, ${user.name.split(' ')[0]}` : ''}?</h1>
              <p>Ask anything, or pick one of these to get started.</p>
              <div className="suggestions stagger">
                {SUGGESTIONS.map(({ icon: Icon, title, prompt }) => (
                  <button key={title} className="suggestion" onClick={() => send(prompt)}>
                    <Icon />
                    <span>{title}</span>
                    <small>{prompt}</small>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((m) => (
                <Message
                  key={m.id}
                  sender={m.sender}
                  text={m.text}
                  time={timeAgo(m.createdAt)}
                  userName={user?.name ?? 'You'}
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
              placeholder="Message Nexora AI…"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button type="submit" className="send-btn" disabled={!input.trim() || busy} aria-label="Send">
              <Send />
            </button>
          </form>
          <p className="chat-hint">Demo mode — answers are sample replies until a real AI is connected.</p>
        </div>
      </section>
    </div>
  )
}

export default Chat
