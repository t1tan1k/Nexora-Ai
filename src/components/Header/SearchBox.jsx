import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, CreditCard, History, LayoutDashboard, MessageCircle, MessageSquare, Search, Settings, Sparkles, UserRound } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { TOOLS } from '../../data/tools'
import { timeAgo } from '../../utils/helpers'

const PAGES = [
  { key: 'dashboard', to: '/dashboard', icon: LayoutDashboard, extra: 'dashboard home панель башкы' },
  { key: 'chat', to: '/chat', icon: MessageCircle, extra: 'chat ai ask чат суроо' },
  { key: 'tools', to: '/tools', icon: Sparkles, extra: 'tools инструменты куралдар' },
  { key: 'history', to: '/history', icon: History, extra: 'history история тарых' },
  { key: 'pricing', to: '/pricing', icon: CreditCard, extra: 'pricing plans pro тарифы баа' },
  { key: 'settings', to: '/settings', icon: Settings, extra: 'settings theme language тема язык тил' },
  { key: 'profile', to: '/profile', icon: UserRound, extra: 'profile account профиль аккаунт' },
]

const MAX_PER_GROUP = 4

/** Lower-case and fold ё/ң/ү/ө so "уйрон" still finds "үйрөн". */
function norm(s) {
  return s.toLowerCase().replace(/ё/g, 'е').replace(/ң/g, 'н').replace(/ү/g, 'у').replace(/ө/g, 'о')
}

/** Text around the first match, for chat results. */
function snippet(text, q) {
  const i = norm(text).indexOf(q)
  if (i < 0) return text.slice(0, 70)
  const start = Math.max(0, i - 24)
  return (start > 0 ? '…' : '') + text.slice(start, start + 80).replace(/\s+/g, ' ')
}

function Highlight({ text, q }) {
  const i = q ? norm(text).indexOf(q) : -1
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

function SearchBox() {
  const { t, chats } = useApp()
  const s = t.search
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const wrapRef = useRef(null)
  const inputRef = useRef(null)
  const q = norm(query.trim())

  const groups = useMemo(() => {
    if (!q) return []
    const words = q.split(/\s+/)
    const hit = (hay) => {
      const h = norm(hay)
      return words.every((w) => h.includes(w))
    }

    const pages = PAGES.filter((p) => hit(`${t.nav[p.key]} ${p.extra}`))
      .slice(0, MAX_PER_GROUP)
      .map((p) => ({ id: `p-${p.key}`, icon: p.icon, title: t.nav[p.key], sub: p.to, go: () => navigate(p.to) }))

    const tools = TOOLS.filter((tool) => {
      const item = t.tools.items[tool.id]
      return hit(`${item.name} ${item.desc} ${t.tools.categories[tool.category]} ${tool.category}`)
    })
      .slice(0, MAX_PER_GROUP)
      .map((tool) => {
        const item = t.tools.items[tool.id]
        return {
          id: `t-${tool.id}`,
          icon: tool.icon,
          color: tool.color,
          title: item.name,
          sub: item.desc,
          go: () => navigate('/chat', { state: { prompt: item.prompt, newChat: true } }),
        }
      })

    const chatHits = [...chats]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((chat) => {
        const title = chat.title || t.common.newChat
        if (hit(title)) return { chat, title, sub: timeAgo(chat.updatedAt, t) }
        const m = chat.messages.find((msg) => hit(msg.text))
        return m ? { chat, title, sub: snippet(m.text, words[0]) } : null
      })
      .filter(Boolean)
      .slice(0, MAX_PER_GROUP)
      .map(({ chat, title, sub }) => ({
        id: `c-${chat.id}`,
        icon: MessageSquare,
        title,
        sub,
        go: () => navigate('/chat', { state: { chatId: chat.id } }),
      }))

    return [
      { label: s.pages, items: pages },
      { label: s.tools, items: tools },
      { label: s.chats, items: chatHits },
    ]
      .filter((g) => g.items.length)
      .map((g, gi, all) => {
        const offset = all.slice(0, gi).reduce((n, x) => n + x.items.length, 0)
        return { ...g, items: g.items.map((item, ii) => ({ ...item, index: offset + ii })) }
      })
  }, [q, t, chats, navigate, s])

  const flat = groups.flatMap((g) => g.items)
  const activeIndex = Math.min(active, Math.max(0, flat.length - 1))

  // Ctrl/⌘ + K focuses the search from anywhere.
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
        setOpen(true)
      }
    }
    function onDown(e) {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [])

  function choose(item) {
    item.go()
    setQuery('')
    setOpen(false)
    document.activeElement?.blur()
  }

  function onSubmit(e) {
    e.preventDefault()
    if (flat.length) return choose(flat[activeIndex])
    if (query.trim()) {
      navigate('/chat', { state: { prompt: query.trim(), newChat: true } })
      setQuery('')
      setOpen(false)
    }
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown' && flat.length) {
      e.preventDefault()
      setOpen(true)
      setActive((activeIndex + 1) % flat.length)
    } else if (e.key === 'ArrowUp' && flat.length) {
      e.preventDefault()
      setActive((activeIndex - 1 + flat.length) % flat.length)
    } else if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
    }
  }

  return (
    <form className="header-search" onSubmit={onSubmit} ref={wrapRef} role="search">
      <Search />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={t.header.search}
        aria-label={t.header.search}
        aria-expanded={open && Boolean(q)}
        aria-controls="search-results"
        autoComplete="off"
      />
      <kbd>⌘K</kbd>

      {open && q && (
        <div className="search-menu" id="search-results" role="listbox">
          {flat.length === 0 ? (
            <button type="submit" className="search-empty">
              <MessageCircle />
              <span>
                <strong>{s.noResults}</strong>
                <small>{s.askAI(query.trim())}</small>
              </span>
            </button>
          ) : (
            groups.map((g) => (
              <div className="search-group" key={g.label}>
                <p className="search-label">{g.label}</p>
                {g.items.map((item) => {
                  const i = item.index
                  const Icon = item.icon
                  return (
                    <button
                      type="button"
                      key={item.id}
                      role="option"
                      aria-selected={i === activeIndex}
                      className={`search-item ${i === activeIndex ? 'active' : ''}`}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(item)}
                    >
                      <span className="search-icon" style={item.color ? { '--c': item.color } : undefined}>
                        <Icon />
                      </span>
                      <span className="search-text">
                        <strong>
                          <Highlight text={item.title} q={q} />
                        </strong>
                        <small>{item.sub}</small>
                      </span>
                      {i === activeIndex && <CornerDownLeft className="search-enter" />}
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>
      )}
    </form>
  )
}

export default SearchBox
