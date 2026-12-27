import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, Search, SearchX, Star } from 'lucide-react'
import { CATEGORIES, TOOLS } from '../../data/tools'
import { canUseTool } from '../../data/plans'
import { useApp } from '../../hooks/useApp'
import { spotlightMove } from '../../utils/helpers'
import './Tools.scss'

function Tools() {
  const { favorites, toggleFavorite, t, plan, showToast } = useApp()
  const tt = t.tools
  const location = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState(location.state?.q ?? '')
  const [category, setCategory] = useState(location.state?.saved ? 'Saved' : 'All')

  const q = query.trim().toLowerCase()
  const list = TOOLS.filter((t) => {
    if (category === 'Saved' && !favorites.includes(t.id)) return false
    if (category !== 'All' && category !== 'Saved' && t.category !== category) return false
    const item = tt.items[t.id]
    return !q || `${item.name} ${item.desc} ${tt.categories[t.category]}`.toLowerCase().includes(q)
  })

  function openTool(tool) {
    if (!canUseTool(plan, tool.id)) {
      showToast(t.planUi.toolLocked(tt.items[tool.id].name))
      return navigate('/pricing')
    }
    navigate('/chat', {
      state: { prompt: tt.items[tool.id].prompt, newChat: true },
    })
  }

  return (
    <div className="tools">
      <div className="page-head">
        <h1>
          {tt.title1} <span className="gradient-text">{tt.title2}</span>
        </h1>
        <p>{tt.sub}</p>
      </div>

      <div className="tools-toolbar">
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c === 'Saved' && <Star className="chip-star" />}
              {tt.categories[c]}
            </button>
          ))}
        </div>
        <div className="tools-search">
          <Search />
          <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tt.search} />
        </div>
      </div>

      {list.length === 0 ? (
        <div className="empty-state glass">
          <SearchX />
          <h3>{category === 'Saved' && !q ? tt.noSaved : tt.nothing}</h3>
          <p>{category === 'Saved' && !q ? tt.noSavedText : tt.nothingText}</p>
        </div>
      ) : (
        <div className="tools-grid stagger" key={category + q}>
          {list.map((tool) => {
            const Icon = tool.icon
            const fav = favorites.includes(tool.id)
            const item = tt.items[tool.id]
            const locked = !canUseTool(plan, tool.id)
            return (
              <div
                key={tool.id}
                className={`tool-card glass spotlight ${locked ? 'locked' : ''}`}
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
                    aria-label={fav ? tt.unsave : tt.save}
                  >
                    <Star />
                  </button>
                </div>
                <span className="tool-cat">
                  {tt.categories[tool.category]}
                  {locked && (
                    <em className="pro-badge">
                      <Lock /> Pro
                    </em>
                  )}
                </span>
                <h3>{item.name}</h3>
                <p>{item.desc}</p>
                <span className="tool-use">
                  {tt.use} <ArrowRight />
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
