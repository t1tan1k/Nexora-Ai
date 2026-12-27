import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, LifeBuoy, MessageCircle, Search } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import '../Public.scss'

function Help() {
  const { t } = useApp()
  const h = t.help
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const [open, setOpen] = useState(0)

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    return h.faq
      .map(([c, q2, a], i) => ({ id: i, cat: c, q: q2, a }))
      .filter((f) => (cat === 'all' || f.cat === cat) && (!q || `${f.q} ${f.a}`.toLowerCase().includes(q)))
  }, [h.faq, query, cat])

  return (
    <div className="pub">
      <header className="pub-hero">
        <span className="pub-badge">
          <LifeBuoy /> {h.badge}
        </span>
        <h1>{h.title}</h1>
        <label className="help-search glass">
          <Search />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={h.search} aria-label={h.search} />
        </label>
      </header>

      <div className="chip-row">
        {['all', ...Object.keys(h.cats)].map((c) => (
          <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
            {c === 'all' ? t.blog.all : h.cats[c]}
          </button>
        ))}
      </div>

      <div className="faq-list">
        {items.map((f) => (
          <div key={f.id} className={`faq-item glass ${open === f.id ? 'open' : ''}`}>
            <button className="faq-q" onClick={() => setOpen(open === f.id ? null : f.id)} aria-expanded={open === f.id}>
              <span>{f.q}</span>
              <ChevronDown />
            </button>
            <div className="faq-a">
              <p>{f.a}</p>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="pub-empty">{h.noResults}</p>}
      </div>

      <section className="glass pub-cta">
        <h2>{h.stillNeed}</h2>
        <Link to="/contact" className="btn btn-primary">
          <MessageCircle /> {h.write}
        </Link>
      </section>
    </div>
  )
}

export default Help
