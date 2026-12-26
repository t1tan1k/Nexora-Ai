import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, History as HistoryIcon, MessageSquare, Plus, Search, Trash2 } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { timeAgo } from '../../utils/helpers'
import './History.scss'

function History() {
  const { chats, deleteChat, clearChats, showToast } = useApp()
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const list = [...chats]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .filter((c) => !q || c.title.toLowerCase().includes(q) || c.messages.some((m) => m.text.toLowerCase().includes(q)))

  function handleClear() {
    if (window.confirm('Delete all chats? This cannot be undone.')) {
      clearChats()
      showToast('History cleared')
    }
  }

  return (
    <div className="history">
      <div className="history-head">
        <div className="page-head">
          <h1>
            Chat <span className="gradient-text">History</span>
          </h1>
          <p>{chats.length ? `${chats.length} conversation${chats.length > 1 ? 's' : ''} saved on this device.` : 'Your conversations will appear here.'}</p>
        </div>
        {chats.length > 0 && (
          <button className="btn btn-danger btn-sm" onClick={handleClear}>
            <Trash2 /> Clear all
          </button>
        )}
      </div>

      {chats.length > 0 && (
        <div className="history-search">
          <Search />
          <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search in chats..." />
        </div>
      )}

      {list.length === 0 ? (
        <div className="empty-state glass">
          <HistoryIcon />
          <h3>{chats.length ? 'No matching chats' : 'No chats yet'}</h3>
          <p>{chats.length ? 'Try another search.' : 'Start a conversation and it will be saved here.'}</p>
          {!chats.length && (
            <Link to="/chat" state={{ newChat: true }} className="btn btn-primary">
              <Plus /> Start a chat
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
                    <h3>{chat.title}</h3>
                    <p>{last ? last.text : 'Empty chat'}</p>
                  </div>
                  <div className="h-side">
                    <span className="h-count">{chat.messages.length} msgs</span>
                    <span className="h-time">{timeAgo(chat.updatedAt)}</span>
                  </div>
                  <ChevronRight className="h-arrow" />
                </Link>
                <button
                  className="h-delete"
                  onClick={() => {
                    deleteChat(chat.id)
                    showToast('Chat deleted')
                  }}
                  aria-label="Delete chat"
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
