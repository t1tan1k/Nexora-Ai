import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Search, SearchX, Star } from 'lucide-react'
import { CATEGORIES, TOOLS } from '../../data/tools'
import { useApp } from '../../hooks/useApp'
import { spotlightMove } from '../../utils/helpers'
import './Tools.scss'

function Tools() {
  const { favorites, toggleFavorite } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState(location.state?.q ?? '')
  const [category, setCategory] = useState(location.state?.saved ? 'Saved' : 'All')

  const q = query.trim().toLowerCase()
  const list = TOOLS.filter((t) => {
    if (category === 'Saved' && !favorites.includes(t.id)) return false
    if (category !== 'All' && category !== 'Saved' && t.category !== category) return false
    return !q || `${t.name} ${t.desc} ${t.category}`.toLowerCase().includes(q)
  })

  function openTool(tool) {
    navigate('/chat', { state: { prompt: tool.prompt, newChat: true } })
  }

  return (
    <div className="tools">
      <div className="page-head">
        <h1>
          AI <span className="gradient-text">Tools</span>
        </h1>
        <p>Pick a tool — it opens the chat with a ready-made prompt.</p>
      </div>

      <div className="tools-toolbar">
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c === 'Saved' && <Star className="chip-star" />}
              {c}
            </button>
          ))}
        </div>
        <div className="tools-search">
          <Search />
          <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tools..." />
        </div>
      </div>

      {list.length === 0 ? (
        <div className="empty-state glass">
          <SearchX />
          <h3>{category === 'Saved' && !q ? 'No saved tools yet' : 'Nothing found'}</h3>
          <p>{category === 'Saved' && !q ? 'Tap the star on any tool to save it here.' : 'Try another word or category.'}</p>
        </div>
      ) : (
        <div className="tools-grid stagger" key={category + q}>
          {list.map((tool) => {
            const Icon = tool.icon
            const fav = favorites.includes(tool.id)
            return (
              <div
                key={tool.id}
                className="tool-card glass spotlight"
                style={{ '--tool': tool.color }}
                onMouseMove={spotlightMove}
                onClick={() => openTool(tool)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openTool(tool)}
              >
                <div className="tool-head">
                  <span className="tool-icon">
                    <Icon />
                  </span>
                  <button
                    className={`fav-btn ${fav ? 'on' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleFavorite(tool.id)
                    }}
                    aria-label={fav ? 'Remove from saved' : 'Save tool'}
                  >
                    <Star />
                  </button>
                </div>
                <span className="tool-cat">{tool.category}</span>
                <h3>{tool.name}</h3>
                <p>{tool.desc}</p>
                <span className="tool-use">
                  Use tool <ArrowRight />
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Tools
