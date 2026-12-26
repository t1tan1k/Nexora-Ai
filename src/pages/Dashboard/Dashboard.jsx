import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bot, CalendarDays, CreditCard, Lightbulb, MessageSquare, Plus, Send, Sparkles, Star, Wand2 } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import CountUp from '../../components/CountUp/CountUp'
import { TOOLS } from '../../data/tools'
import { getGreeting, messagesByDay, timeAgo, todayLabel } from '../../utils/helpers'
import './Dashboard.scss'

const QUICK = [
  { to: '/chat', state: { newChat: true }, icon: Plus },
  { to: '/tools', icon: Wand2 },
  { to: '/tools', state: { saved: true }, icon: Star },
  { to: '/pricing', icon: CreditCard },
]

function Dashboard() {
  const { user, chats, favorites, t } = useApp()
  const d = t.dash
  const name = user?.name?.split(' ')[0] ?? d.guest

  const sent = chats.reduce((s, c) => s + c.messages.filter((m) => m.sender === 'user').length, 0)
  const replies = chats.reduce((s, c) => s + c.messages.filter((m) => m.sender === 'ai').length, 0)
  const week = useMemo(() => messagesByDay(chats, t.locale), [chats, t.locale])
  const max = Math.max(1, ...week.map((day) => day.count))
  const recent = [...chats].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4)

  const stats = [
    {
      label: d.stats.chats,
      value: chats.length,
      sub: d.stats.chatsSub,
      icon: MessageSquare,
      color: '#8b5cf6',
    },
    {
      label: d.stats.sent,
      value: sent,
      sub: d.stats.sentSub,
      icon: Send,
      color: '#22d3ee',
    },
    {
      label: d.stats.replies,
      value: replies,
      sub: d.stats.repliesSub,
      icon: Bot,
      color: '#ec4899',
    },
    {
      label: d.stats.saved,
      value: favorites.length,
      sub: d.stats.savedSub(TOOLS.length),
      icon: Star,
      color: '#f59e0b',
    },
  ]

  return (
    <div className="dashboard">
      <div className="dash-hero">
        <div>
          <p className="date">
            <CalendarDays /> {todayLabel(t.locale)}
          </p>
          <h1>
            {d.greet[getGreeting()]}, <span className="gradient-text">{name}</span> <span className="wave">👋</span>
          </h1>
          <p className="sub">{d.sub}</p>
        </div>
        <Link to="/chat" state={{ newChat: true }} className="btn btn-primary">
          <Sparkles /> {d.ask}
        </Link>
      </div>

      <div className="stats-grid stagger">
        {stats.map(({ label, value, sub, icon: Icon, color }, i) => (
          <div className="stat-card glass" key={i} style={{ '--accent': color }}>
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
            <h2>{d.activity}</h2>
            <span className="panel-note">{d.messages(week.reduce((s, day) => s + day.count, 0))}</span>
          </div>
          <div className="week-chart">
            {week.map((day, i) => (
              <div className={`bar-col ${day.today ? 'today' : ''}`} key={day.from}>
                <div className="bar-track" data-count={day.count}>
                  <div
                    className="bar"
                    style={{
                      height: `${(day.count / max) * 100}%`,
                      animationDelay: `${i * 70}ms`,
                    }}
                  />
                </div>
                <span className="bar-label">{day.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel glass">
          <div className="panel-head">
            <h2>{d.quick}</h2>
          </div>
          <div className="quick-list">
            {QUICK.map(({ to, state, icon: Icon }, i) => (
              <Link key={i} to={to} state={state} className="quick-card">
                <span className="q-icon">
                  <Icon />
                </span>
                <h3>{d.quickItems[i].title}</h3>
                <p>{d.quickItems[i].text}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel glass">
          <div className="panel-head">
            <h2>{d.recent}</h2>
            {chats.length > 0 && (
              <Link to="/history">
                {d.viewAll} <ArrowRight />
              </Link>
            )}
          </div>
          {recent.length === 0 ? (
            <div className="empty-state small">
              <MessageSquare />
              <h3>{d.noChats}</h3>
              <p>{d.noChatsText}</p>
              <Link to="/chat" state={{ newChat: true }} className="btn btn-primary btn-sm">
                <Plus /> {d.startChatting}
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
                    <h3>{c.title || t.common.newChat}</h3>
                    <p>{t.history.msgs(c.messages.length)}</p>
                  </div>
                  <span className="r-time">{timeAgo(c.updatedAt, t)}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="panel glass tip-card">
          <div className="tip-glow" />
          <Lightbulb className="tip-icon" />
          <h2>{d.tipTitle}</h2>
          <p>{d.tipText}</p>
          <Link to="/tools" className="btn btn-ghost btn-sm">
            {d.openTools} <ArrowRight />
          </Link>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
