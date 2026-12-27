import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Ban,
  Check,
  CreditCard,
  Download,
  Eye,
  Image,
  Mail,
  Megaphone,
  MessageCircle,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldOff,
  Trash2,
  UserPlus,
  Users,
  Wifi,
} from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { supabase } from '../../lib/supabase'
import { shortDate, timeAgo } from '../../utils/helpers'
import './Admin.scss'

const PERIODS = [7, 30, 90]
const PLAN_DAYS = 30 // a plan given from the admin panel lasts this long

/** Saves rows as a CSV file (opens in Excel / Google Sheets). */
function downloadCsv(name, rows) {
  if (!rows.length) return
  const cols = Object.keys(rows[0])
  const cell = (v) => {
    const text = v === null || v === undefined ? '' : String(v)
    return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n')
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Questions per day as small bars, with the number on hover. */
function UsageBars({ days, locale }) {
  const max = Math.max(1, ...days.map((d) => d.messages))
  return (
    <div className="usage-bars">
      {days.map((d) => (
        <span key={d.day} className="ub" title={`${shortDate(d.day, locale)}: ${d.messages} · 🖼 ${d.images}`}>
          <span className="ub-fill" style={{ height: `${(d.messages / max) * 100}%` }} />
        </span>
      ))}
    </div>
  )
}

/** Two-series area chart (views and visitors) in plain SVG. */
function DailyChart({ days, a, locale }) {
  const [hover, setHover] = useState(null)
  if (!days.length) return null
  const W = 720
  const H = 220
  const pad = 26
  const max = Math.max(1, ...days.map((d) => d.views))
  const x = (i) => pad + (i * (W - pad * 2)) / Math.max(1, days.length - 1)
  const y = (v) => H - pad - (v / max) * (H - pad * 2)
  const line = (key) => days.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join(' ')
  const area = (key) => `${line(key)} L${x(days.length - 1)},${H - pad} L${x(0)},${H - pad} Z`
  const h = hover !== null ? days[hover] : null
  const label = (d) => new Date(d.day).toLocaleDateString(locale, { day: 'numeric', month: 'short' })

  return (
    <div className="daily-chart">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={a.chart}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const px = ((e.clientX - r.left) / r.width) * W
          setHover(Math.max(0, Math.min(days.length - 1, Math.round(((px - pad) / (W - pad * 2)) * (days.length - 1)))))
        }}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="gViews" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--primary)" stopOpacity="0.45" />
            <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={pad} x2={W - pad} y1={y(max * f)} y2={y(max * f)} className="grid" />
        ))}
        <path d={area('views')} fill="url(#gViews)" />
        <path d={line('views')} className="l-views" />
        <path d={line('visitors')} className="l-visitors" />
        {h && (
          <>
            <line x1={x(hover)} x2={x(hover)} y1={pad} y2={H - pad} className="cursor-line" />
            <circle cx={x(hover)} cy={y(h.views)} r="4.5" className="dot-views" />
            <circle cx={x(hover)} cy={y(h.visitors)} r="4.5" className="dot-visitors" />
          </>
        )}
        <text x={pad} y={H - 6} className="axis">
          {label(days[0])}
        </text>
        <text x={W - pad} y={H - 6} className="axis" textAnchor="end">
          {label(days[days.length - 1])}
        </text>
      </svg>
      <div className="chart-legend">
        <span className="k-views">{a.views}</span>
        <span className="k-visitors">{a.visitors}</span>
        {h && (
          <span className="chart-tip">
            {label(h)} · {a.views}: <b>{h.views}</b> · {a.visitors}: <b>{h.visitors}</b> · {a.signups}: <b>{h.signups}</b>
          </span>
        )}
      </div>
    </div>
  )
}

function Bars({ items, total }) {
  const max = Math.max(1, total ?? Math.max(...items.map((i) => i.value)))
  return (
    <ul className="bars">
      {items.map((it) => (
        <li key={it.label}>
          <span className="bar-label" title={it.label}>
            {it.label}
          </span>
          <span className="bar-track">
            <span className="bar-fill" style={{ width: `${(it.value / max) * 100}%` }} />
          </span>
          <b>{it.value}</b>
        </li>
      ))}
    </ul>
  )
}

function Admin() {
  const { user, authReady, showToast, confirmAction, t } = useApp()
  const a = t.admin
  const [days, setDays] = useState(30)
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('users')
  const [query, setQuery] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [planFilter, setPlanFilter] = useState('all')
  const [notice, setNotice] = useState({ text: '', tone: 'info', active: false })
  const [busyId, setBusyId] = useState(null)
  const isAdmin = user?.isAdmin === true

  const load = useCallback(async () => {
    setLoading(true)
    const [stats, users, orders, messages, views, usage, siteNotice] = await Promise.all([
      supabase.rpc('admin_stats', { p_days: days }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('page_views').select('id,visitor_id,user_id,path,device,lang,created_at').order('created_at', { ascending: false }).limit(60),
      supabase.rpc('admin_usage', { p_days: days }),
      supabase.from('site_notice').select('text,tone,active').eq('id', 1).maybeSingle(),
    ])
    setLoading(false)
    if (stats.error) return setError(true)
    setError(false)
    setData({
      stats: stats.data,
      users: users.data ?? [],
      orders: orders.data ?? [],
      messages: messages.data ?? [],
      views: views.data ?? [],
      usage: usage.error ? null : usage.data, // null until supabase/upgrade.sql is run
    })
    if (siteNotice.data) setNotice(siteNotice.data)
    setUpdatedAt(Date.now())
  }, [days])

  useEffect(() => {
    if (!isAdmin) return
    let alive = true
    const run = () => alive && load()
    const first = setTimeout(run, 0)
    const timer = setInterval(run, 60_000) // live numbers
    return () => {
      alive = false
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [isAdmin, load])

  const names = useMemo(() => new Map((data?.users ?? []).map((u) => [u.id, u.name || u.email])), [data])

  if (!authReady || (user && !user.loaded)) {
    return (
      <div className="page-loader">
        <span className="spinner" />
      </div>
    )
  }
  if (!isAdmin) {
    return (
      <div className="empty-state glass">
        <ShieldAlert />
        <h3>{a.noAccess}</h3>
        <p>{a.noAccessText}</p>
      </div>
    )
  }

  const s = data?.stats
  const fmt = (n) => Number(n ?? 0).toLocaleString(t.locale)
  const cards = s
    ? [
        { icon: Wifi, label: a.stats.online, value: fmt(s.online_now), live: true },
        { icon: Users, label: a.stats.visitorsToday, value: fmt(s.visitors_today) },
        { icon: Eye, label: a.stats.viewsToday, value: fmt(s.views_today) },
        { icon: Activity, label: a.stats.visitorsPeriod, value: fmt(s.visitors_period), sub: a.period(days) },
        { icon: UserPlus, label: a.stats.users, value: fmt(s.users_total), sub: a.stats.newUsers(s.users_period) },
        { icon: CreditCard, label: a.stats.paid, value: fmt(s.paid_users), sub: `$${fmt(s.revenue_test)} · test` },
        { icon: MessageCircle, label: a.stats.chats, value: fmt(s.chat_messages), sub: a.period(days) + ': ' + fmt(s.chat_messages_period) },
        { icon: Mail, label: a.tabs.messages, value: fmt(s.messages_total) },
      ]
    : []

  const x = a.x
  const q = query.trim().toLowerCase()
  const users = (data?.users ?? []).filter((u) => {
    if (q && !`${u.name} ${u.email}`.toLowerCase().includes(q)) return false
    if (planFilter === 'blocked') return u.is_blocked
    return planFilter === 'all' || u.plan === planFilter
  })
  const usage = data?.usage
  const unread = (data?.messages ?? []).filter((m) => m.is_read === false).length

  /** Runs an admin action, shows the result and reloads the numbers. */
  async function act(id, run) {
    setBusyId(id)
    const { error: err } = await run()
    setBusyId(null)
    if (err) {
      const m = err.message || ''
      return showToast(m.includes('not_yourself') ? x.notYourself : err.code === 'PGRST202' ? x.setupNeeded : x.failed)
    }
    showToast(x.saved)
    load()
  }

  const givePlan = (u, plan) => act(u.id, () => supabase.rpc('admin_set_plan', { p_user: u.id, p_plan: plan, p_days: PLAN_DAYS }))
  const toggleAdmin = async (u) => {
    if (!u.is_admin && !(await confirmAction({ message: x.confirmAdmin(u.name || u.email) }))) return
    act(u.id, () => supabase.rpc('admin_set_flag', { p_user: u.id, p_flag: 'admin', p_value: !u.is_admin }))
  }
  const toggleBlock = async (u) => {
    if (!u.is_blocked && !(await confirmAction({ message: x.confirmBlock(u.name || u.email), danger: true }))) return
    act(u.id, () => supabase.rpc('admin_set_flag', { p_user: u.id, p_flag: 'blocked', p_value: !u.is_blocked }))
  }
  const toggleRead = (m) => act(`m${m.id}`, () => supabase.from('contact_messages').update({ is_read: !m.is_read }).eq('id', m.id))
  const saveNotice = () => act('notice', () => supabase.rpc('admin_set_notice', { p_text: notice.text, p_tone: notice.tone, p_active: notice.active }))

  function exportTab() {
    if (tab === 'users')
      downloadCsv(
        'nexora-users',
        users.map(({ id, email, name, plan, plan_until, is_admin, is_blocked, created_at, last_seen_at }) => ({
          id,
          email,
          name,
          plan,
          plan_until,
          is_admin,
          is_blocked,
          created_at,
          last_seen_at,
        })),
      )
    if (tab === 'orders')
      downloadCsv(
        'nexora-payments',
        data.orders.map((o) => ({ ...o, user: names.get(o.user_id) ?? '' })),
      )
    if (tab === 'messages') downloadCsv('nexora-messages', data.messages)
  }
  const deviceTotal = Object.values(s?.devices ?? {}).reduce((x, y) => x + y, 0)
  const langTotal = Object.values(s?.langs ?? {}).reduce((x, y) => x + y, 0)
  const date = (v) => (v ? new Date(v).toLocaleString(t.locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—')

  async function removeMessage(id) {
    const { error: err } = await supabase.from('contact_messages').delete().eq('id', id)
    if (err) return showToast(a.loadError)
    showToast(a.deleted)
    setData((d) => ({ ...d, messages: d.messages.filter((m) => m.id !== id) }))
  }

  return (
    <div className="admin">
      <header className="page-head admin-head">
        <div>
          <h1>{a.title}</h1>
          <p>{a.sub}</p>
        </div>
        <div className="admin-controls">
          <div className="seg">
            {PERIODS.map((d) => (
              <button key={d} className={d === days ? 'active' : ''} onClick={() => setDays(d)}>
                {a.period(d)}
              </button>
            ))}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
            <RefreshCw className={loading ? 'spin' : ''} /> {a.refresh}
          </button>
        </div>
      </header>
      {updatedAt && <p className="admin-updated">{a.updated(new Date(updatedAt).toLocaleTimeString(t.locale))}</p>}
      {error && <p className="form-error">{a.loadError}</p>}

      {!s && !error && (
        <div className="page-loader">
          <span className="spinner" />
        </div>
      )}

      {s && (
        <>
          <div className="admin-stats stagger">
            {cards.map(({ icon: Icon, label, value, sub, live }) => (
              <div key={label} className="admin-stat glass">
                <span className={`stat-icon ${live ? 'live' : ''}`}>
                  <Icon />
                </span>
                <div>
                  <p>{label}</p>
                  <h3>{value}</h3>
                  {sub && <small>{sub}</small>}
                </div>
              </div>
            ))}
          </div>

          <div className="admin-grid">
            <section className="glass admin-card wide">
              <h2>{a.chart}</h2>
              <DailyChart days={s.daily ?? []} a={a} locale={t.locale} />
            </section>
            <section className="glass admin-card">
              <h2>{a.topPages}</h2>
              {s.top_pages?.length ? <Bars items={s.top_pages.map((p) => ({ label: p.path, value: p.views }))} /> : <p className="muted">{a.empty}</p>}
            </section>
            <section className="glass admin-card">
              <h2>{a.devices}</h2>
              {deviceTotal ? (
                <Bars items={Object.entries(s.devices).map(([k, v]) => ({ label: a.deviceNames[k] ?? k, value: v }))} total={deviceTotal} />
              ) : (
                <p className="muted">{a.empty}</p>
              )}
              <h2 className="mt">{a.langs}</h2>
              {langTotal ? (
                <Bars items={Object.entries(s.langs).map(([k, v]) => ({ label: k.toUpperCase(), value: v }))} total={langTotal} />
              ) : (
                <p className="muted">{a.empty}</p>
              )}
            </section>
            <section className="glass admin-card">
              <h2>{a.referrers}</h2>
              {s.referrers?.length ? <Bars items={s.referrers.map((r) => ({ label: r.referrer, value: r.views }))} /> : <p className="muted">{a.direct}</p>}
            </section>
          </div>

          <section className="glass admin-card admin-usage">
            <h2>{x.usageTitle}</h2>
            {!usage ? (
              <p className="muted setup-note">{x.setupNeeded}</p>
            ) : (
              <>
                <div className="usage-cards">
                  <div>
                    <MessageCircle />
                    <b>{fmt(usage.today_messages)}</b>
                    <span>{x.todayMessages}</span>
                  </div>
                  <div>
                    <Image />
                    <b>{fmt(usage.today_images)}</b>
                    <span>{x.todayImages}</span>
                  </div>
                  <div>
                    <Users />
                    <b>{fmt(usage.active_today)}</b>
                    <span>{x.activeToday}</span>
                  </div>
                  <div>
                    <Activity />
                    <b>{fmt(usage.period_messages)}</b>
                    <span>
                      {x.periodMessages} · {a.period(days)}
                    </span>
                  </div>
                </div>
                <div className="usage-grid">
                  <div>
                    <h3>{x.daily}</h3>
                    <UsageBars days={usage.daily ?? []} locale={t.locale} />
                  </div>
                  <div>
                    <h3>{x.plansTitle}</h3>
                    <Bars
                      items={[
                        { label: 'Free', value: usage.plans?.free ?? 0 },
                        { label: 'Pro', value: usage.plans?.pro ?? 0 },
                        { label: 'Team', value: usage.plans?.team ?? 0 },
                        { label: x.blocked, value: usage.plans?.blocked ?? 0 },
                      ]}
                    />
                  </div>
                  <div>
                    <h3>{x.topUsers}</h3>
                    {usage.top_users?.length ? (
                      <Bars items={usage.top_users.map((u) => ({ label: u.name || u.email, value: u.messages }))} />
                    ) : (
                      <p className="muted">{a.empty}</p>
                    )}
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="glass admin-card admin-notice">
            <h2>
              <Megaphone /> {x.noticeTitle}
            </h2>
            <p className="muted">{x.noticeText}</p>
            <div className="notice-form">
              <input
                className="input"
                maxLength={300}
                placeholder={x.noticePlaceholder}
                value={notice.text}
                onChange={(e) => setNotice((n) => ({ ...n, text: e.target.value }))}
              />
              <select className="input" value={notice.tone} onChange={(e) => setNotice((n) => ({ ...n, tone: e.target.value }))}>
                {Object.entries(x.tones).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
              <label className="notice-toggle">
                <button
                  type="button"
                  className={`switch ${notice.active ? 'on' : ''}`}
                  aria-pressed={notice.active}
                  aria-label={x.noticeOn}
                  onClick={() => setNotice((n) => ({ ...n, active: !n.active }))}
                />
                {x.noticeOn}
              </label>
              <button className="btn btn-primary btn-sm" onClick={saveNotice} disabled={busyId === 'notice'}>
                <Check /> {x.save}
              </button>
            </div>
          </section>

          <section className="glass admin-card admin-tables">
            <div className="admin-tabs">
              {Object.entries(a.tabs).map(([id, label]) => (
                <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
                  {label}
                  <em>
                    {id === 'users' ? data.users.length : id === 'orders' ? data.orders.length : id === 'messages' ? data.messages.length : data.views.length}
                  </em>
                  {id === 'messages' && unread > 0 && (
                    <em className="unread">
                      {x.unread} {unread}
                    </em>
                  )}
                </button>
              ))}
              <div className="admin-tools">
                {tab === 'users' && (
                  <>
                    <select className="input admin-filter" value={planFilter} onChange={(e) => setPlanFilter(e.target.value)}>
                      <option value="all">{x.allPlans}</option>
                      <option value="free">Free</option>
                      <option value="pro">Pro</option>
                      <option value="team">Team</option>
                      <option value="blocked">{x.onlyBlocked}</option>
                    </select>
                    <input className="input admin-search" placeholder={a.search} value={query} onChange={(e) => setQuery(e.target.value)} />
                  </>
                )}
                {tab !== 'live' && (
                  <button className="btn btn-ghost btn-sm" onClick={exportTab}>
                    <Download /> {x.exportCsv}
                  </button>
                )}
              </div>
            </div>

            <div className="table-wrap">
              {tab === 'users' && (
                <table>
                  <thead>
                    <tr>
                      <th>{a.cols.name}</th>
                      <th>{a.cols.email}</th>
                      <th>{a.cols.plan}</th>
                      <th>{a.cols.joined}</th>
                      <th>{a.cols.seen}</th>
                      <th>{x.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className={u.is_blocked ? 'is-blocked' : ''}>
                        <td>
                          {u.name || '—'} {u.is_admin && <span className="tag">{a.admin}</span>}
                          {u.is_blocked && <span className="tag danger">{x.blocked}</span>}
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`plan-tag ${u.plan}`}>{u.plan}</span>
                          {u.plan !== 'free' && u.plan_until && <small className="until">{x.planUntil(shortDate(u.plan_until, t.locale))}</small>}
                        </td>
                        <td>{date(u.created_at)}</td>
                        <td>{u.last_seen_at ? timeAgo(Date.parse(u.last_seen_at), t) : '—'}</td>
                        <td>
                          <div className="row-actions">
                            <select
                              className="input mini"
                              value={u.plan}
                              disabled={busyId === u.id}
                              title={`${x.givePlan} (${x.days(PLAN_DAYS)})`}
                              aria-label={x.givePlan}
                              onChange={(e) => givePlan(u, e.target.value)}
                            >
                              <option value="free">Free</option>
                              <option value="pro">Pro · {x.days(PLAN_DAYS)}</option>
                              <option value="team">Team · {x.days(PLAN_DAYS)}</option>
                            </select>
                            <button
                              className="icon-btn"
                              disabled={busyId === u.id || u.id === user.id}
                              title={u.is_admin ? x.removeAdmin : x.makeAdmin}
                              aria-label={u.is_admin ? x.removeAdmin : x.makeAdmin}
                              onClick={() => toggleAdmin(u)}
                            >
                              {u.is_admin ? <ShieldOff /> : <Shield />}
                            </button>
                            <button
                              className={`icon-btn ${u.is_blocked ? 'on' : 'danger'}`}
                              disabled={busyId === u.id || u.id === user.id}
                              title={u.is_blocked ? x.unblock : x.block}
                              aria-label={u.is_blocked ? x.unblock : x.block}
                              onClick={() => toggleBlock(u)}
                            >
                              {u.is_blocked ? <Check /> : <Ban />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {tab === 'orders' && (
                <>
                  <p className="muted small">{a.testNote}</p>
                  <table>
                    <thead>
                      <tr>
                        <th>{a.cols.who}</th>
                        <th>{a.cols.plan}</th>
                        <th>{a.cols.amount}</th>
                        <th>{a.cols.method}</th>
                        <th>{a.cols.date}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.orders.map((o) => (
                        <tr key={o.id}>
                          <td>{names.get(o.user_id) ?? '—'}</td>
                          <td>
                            <span className={`plan-tag ${o.plan}`}>{o.plan}</span> · {o.period}
                          </td>
                          <td>${Number(o.amount).toLocaleString(t.locale)}</td>
                          <td>{a.methods[o.method] ?? o.method}</td>
                          <td>{date(o.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
              {tab === 'messages' && (
                <ul className="msg-list">
                  {data.messages.map((m) => (
                    <li key={m.id} className={m.is_read === false ? 'unread' : ''}>
                      <div className="msg-head">
                        {m.is_read === false && <span className="tag">{x.unread}</span>}
                        <b>{m.name}</b> <a href={`mailto:${m.email}`}>{m.email}</a> <span>{date(m.created_at)}</span>
                        {'is_read' in m && (
                          <button
                            className="icon-btn"
                            disabled={busyId === `m${m.id}`}
                            aria-label={m.is_read ? x.markUnread : x.markRead}
                            title={m.is_read ? x.markUnread : x.markRead}
                            onClick={() => toggleRead(m)}
                          >
                            {m.is_read ? <Mail /> : <Check />}
                          </button>
                        )}
                        <button className="icon-btn" aria-label={a.deleteMsg} title={a.deleteMsg} onClick={() => removeMessage(m.id)}>
                          <Trash2 />
                        </button>
                      </div>
                      <p>{m.message}</p>
                    </li>
                  ))}
                </ul>
              )}
              {tab === 'live' && (
                <table>
                  <thead>
                    <tr>
                      <th>{a.cols.who}</th>
                      <th>{a.cols.page}</th>
                      <th>{a.cols.device}</th>
                      <th>{a.cols.date}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.views.map((v) => (
                      <tr key={v.id}>
                        <td>{v.user_id ? (names.get(v.user_id) ?? '—') : `${a.guest} #${v.visitor_id.slice(0, 5)}`}</td>
                        <td>
                          <code>{v.path}</code>
                        </td>
                        <td>
                          {a.deviceNames[v.device] ?? v.device} · {(v.lang ?? '').toUpperCase()}
                        </td>
                        <td>{timeAgo(Date.parse(v.created_at), t)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {((tab === 'users' && !users.length) ||
                (tab === 'orders' && !data.orders.length) ||
                (tab === 'messages' && !data.messages.length) ||
                (tab === 'live' && !data.views.length)) && <p className="muted center">{a.empty}</p>}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default Admin
