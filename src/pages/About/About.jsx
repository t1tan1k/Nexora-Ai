import { Link } from 'react-router-dom'
import { ArrowRight, Eye, Globe, Heart, Lock, Sparkles } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { useReveal } from '../../hooks/useReveal'
import '../Public.scss'

const VALUE_ICONS = [Globe, Lock, Eye, Heart]

function About() {
  const { t, user } = useApp()
  const a = t.about
  useReveal()

  return (
    <div className="pub">
      <header className="pub-hero">
        <span className="pub-badge">
          <Sparkles /> {a.badge}
        </span>
        <h1>
          {a.title1} <span className="gradient-text">{a.title2}</span>
        </h1>
        <p>{a.sub}</p>
      </header>

      <div className="about-stats stagger">
        {a.stats.map(([n, label]) => (
          <div key={label} className="glass about-stat">
            <strong className="gradient-text">{n}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <section className="glass pub-card mission reveal">
        <h2>{a.missionTitle}</h2>
        <p>{a.mission}</p>
      </section>

      <div className="values-grid stagger">
        {a.values.map(([title, text], i) => {
          const Icon = VALUE_ICONS[i]
          return (
            <div key={title} className="glass value-card">
              <span className="value-icon">
                <Icon />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          )
        })}
      </div>

      <section className="pub-card reveal">
        <h2>{a.timelineTitle}</h2>
        <ol className="timeline">
          {a.timeline.map(([when, what]) => (
            <li key={when}>
              <span className="tl-dot" />
              <b>{when}</b>
              <p>{what}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="glass pub-cta reveal">
        <h2>{a.cta}</h2>
        <Link to={user ? '/chat' : '/signup'} className="btn btn-primary">
          {t.common.getStarted} <ArrowRight />
        </Link>
      </section>
    </div>
  )
}

export default About
