import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, History as HistoryIcon, MessageSquare, Plus, Search, Trash2 } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { timeAgo } from '../../utils/helpers'
import './History.scss'

function History() {
  const { chats, deleteChat, clearChats, showToast, confirmAction, t } = useApp()
  const h = t.history
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const list = [...chats]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .filter((c) => !q || (c.title || t.common.newChat).toLowerCase().includes(q) || c.messages.some((m) => m.text.toLowerCase().includes(q)))

  async function handleClear() {
    if (await confirmAction({ message: h.confirm, danger: true, confirmLabel: t.common.delete })) {
      clearChats()
      showToast(h.cleared)
    }
  }

  return (
    <div className="history">
      <div className="history-head">
        <div className="page-head">
          <h1>
            {h.title1} <span className="gradient-text">{h.title2}</span>
          </h1>
          <p>{chats.length ? h.count(chats.length) : h.emptyHint}</p>
        </div>
        {chats.length > 0 && (
          <button className="btn btn-danger btn-sm" onClick={handleClear}>
            <Trash2 /> {h.clearAll}
          </button>
        )}
      </div>

      {chats.length > 0 && (
        <div className="history-search">
          <Search />
          <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={h.search} />
        </div>
      )}

      {list.length === 0 ? (
        <div className="empty-state glass">
          <HistoryIcon />
          <h3>{chats.length ? h.noMatch : h.noChats}</h3>
          <p>{chats.length ? h.noMatchText : h.noChatsText}</p>
          {!chats.length && (
            <Link to="/chat" state={{ newChat: true }} className="btn btn-primary">
              <Plus /> {h.start}
            </Link>
          )}
        </div>
      ) : (
        <div className="history-list stagger" key={q}>
          {list.map((chat) => {
            const last = chat.messages[chat.messages.length - 1]
            return (
              <div className="history-item glass" key={chat.id}>
                <Link to="/chat" state={{ chatId: chat.id }} className="history-link">
                  <span className="h-icon">
                    <MessageSquare />
                  </span>
                  <div className="h-meta">
                    <h3>{chat.title || t.common.newChat}</h3>
                    <p>{last ? last.text : h.emptyChat}</p>
                  </div>
                  <div className="h-side">
                    <span className="h-count">{h.msgs(chat.messages.length)}</span>
                    <span className="h-time">{timeAgo(chat.updatedAt, t)}</span>
                  </div>
                  <ChevronRight className="h-arrow" />
                </Link>
                <button
                  className="h-delete"
                  onClick={() => {
                    deleteChat(chat.id)
                    showToast(h.deleted)
                  }}
                  aria-label={t.chat.deleteChat}
                >
                  <Trash2 />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default History
