import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bot,
  CalendarDays,
  CreditCard,
  Lightbulb,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Star,
  Wand2,
} from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import CountUp from '../../components/CountUp/CountUp'
import { TOOLS } from '../../data/tools'
import { getGreeting, messagesByDay, timeAgo, todayLabel } from '../../utils/helpers'
import './Dashboard.scss'

const QUICK = [
  { to: '/chat', state: { newChat: true }, icon: Plus, title: 'New chat', text: 'Start a new conversation' },
  { to: '/tools', icon: Wand2, title: 'Explore tools', text: 'Ready-made AI prompts' },
  { to: '/tools', state: { saved: true }, icon: Star, title: 'Saved tools', text: 'Your favourite tools' },
  { to: '/pricing', icon: CreditCard, title: 'Upgrade', text: 'Unlock everything' },
]

function Dashboard() {
  const { user, chats, favorites } = useApp()
  const name = user?.name?.split(' ')[0] ?? 'Guest'

  const sent = chats.reduce((s, c) => s + c.messages.filter((m) => m.sender === 'user').length, 0)
  const replies = chats.reduce((s, c) => s + c.messages.filter((m) => m.sender === 'ai').length, 0)
  const week = useMemo(() => messagesByDay(chats), [chats])
  const max = Math.max(1, ...week.map((d) => d.count))
  const recent = [...chats].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4)

  const stats = [
    { label: 'Total chats', value: chats.length, sub: 'All conversations', icon: MessageSquare, color: '#8b5cf6' },
    { label: 'Messages sent', value: sent, sub: 'Your questions', icon: Send, color: '#22d3ee' },
    { label: 'AI replies', value: replies, sub: 'Answers received', icon: Bot, color: '#ec4899' },
    { label: 'Saved tools', value: favorites.length, sub: `of ${TOOLS.length} tools`, icon: Star, color: '#f59e0b' },
  ]

  return (
    <div className="dashboard">
      <div className="dash-hero">
        <div>
          <p className="date">
            <CalendarDays /> {todayLabel()}
          </p>
          <h1>
            {getGreeting()}, <span className="gradient-text">{name}</span> <span className="wave">👋</span>
          </h1>
          <p className="sub">Your AI workspace at a glance.</p>
        </div>
        <Link to="/chat" state={{ newChat: true }} className="btn btn-primary">
          <Sparkles /> Ask Nexora AI
        </Link>
      </div>

      <div className="stats-grid stagger">
        {stats.map(({ label, value, sub, icon: Icon, color }) => (
          <div className="stat-card glass" key={label} style={{ '--accent': color }}>
            <div className="stat-top">
              {label}
              <span className="stat-icon">
                <Icon />
              </span>
            </div>
            <div className="stat-value">
              <CountUp end={value} />
            </div>
            <div className="stat-sub">{sub}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <section className="panel glass">
          <div className="panel-head">
            <h2>Activity this week</h2>
            <span className="panel-note">{week.reduce((s, d) => s + d.count, 0)} messages</span>
          </div>
          <div className="week-chart">
            {week.map((d, i) => (
              <div className={`bar-col ${d.today ? 'today' : ''}`} key={d.from}>
                <div className="bar-track" data-count={d.count}>
                  <div className="bar" style={{ height: `${(d.count / max) * 100}%`, animationDelay: `${i * 70}ms` }} />
                </div>
                <span className="bar-label">{d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel glass">
          <div className="panel-head">
            <h2>Quick actions</h2>
          </div>
          <div className="quick-list">
            {QUICK.map(({ to, state, icon: Icon, title, text }) => (
              <Link key={title} to={to} state={state} className="quick-card">
                <span className="q-icon">
                  <Icon />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel glass">
          <div className="panel-head">
            <h2>Recent chats</h2>
            {chats.length > 0 && (
              <Link to="/history">
                View all <ArrowRight />
              </Link>
            )}
          </div>
          {recent.length === 0 ? (
            <div className="empty-state small">
              <MessageSquare />
              <h3>No chats yet</h3>
              <p>Your conversations will show up here.</p>
              <Link to="/chat" state={{ newChat: true }} className="btn btn-primary btn-sm">
                <Plus /> Start chatting
              </Link>
            </div>
          ) : (
            <div className="recent-list">
              {recent.map((c) => (
                <Link key={c.id} to="/chat" state={{ chatId: c.id }} className="recent-item">
                  <span className="r-icon">
                    <MessageSquare />
                  </span>
                  <div className="r-meta">
                    <h3>{c.title}</h3>
                    <p>{c.messages.length} messages</p>
                  </div>
                  <span className="r-time">{timeAgo(c.updatedAt)}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="panel glass tip-card">
          <div className="tip-glow" />
          <Lightbulb className="tip-icon" />
          <h2>Pro tip</h2>
          <p>Start from a ready-made tool — it fills in a good prompt for you, so you only add the details.</p>
          <Link to="/tools" className="btn btn-ghost btn-sm">
            Open tools <ArrowRight />
          </Link>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
