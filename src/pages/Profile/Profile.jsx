import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, Crown, Flower2, KeyRound, Leaf, LogOut, Mail, MessageSquare, Receipt, Send, Snowflake, Star, Sun, UserRound } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import CountUp from '../../components/CountUp/CountUp'
import PasswordField from '../Auth/PasswordField'
import { supabase } from '../../lib/supabase'
import { initials, shortDate } from '../../utils/helpers'
import SeasonCanvas from './SeasonCanvas'
import './Profile.scss'

const SEASON_ICONS = { winter: Snowflake, spring: Flower2, summer: Sun, autumn: Leaf }

function seasonByMonth(m) {
  if (m === 11 || m <= 1) return 'winter'
  if (m <= 4) return 'spring'
  if (m <= 7) return 'summer'
  return 'autumn'
}

function ProfileForm({ user, onSave, p, me }) {
  const [form, setForm] = useState({ name: user.name, bio: user.bio ?? '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const dirty = form.name !== user.name || form.bio !== (user.bio ?? '')

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.name.trim().length < 2) return setError(p.errName)
    setError('')
    setSaving(true)
    const res = await onSave({ name: form.name.trim(), bio: form.bio.trim() })
    setSaving(false)
    if (res?.error) setError(me.saveError)
  }

  return (
    <form className="profile-form glass" onSubmit={handleSubmit}>
      <h2>{p.edit}</h2>
      <div className="form-grid">
        <label>
          <span>{p.name}</span>
          <input className="input" value={form.name} maxLength={60} onChange={set('name')} />
        </label>
        <label>
          <span>{p.email}</span>
          <input className="input" type="email" value={user.email} disabled title={me.emailLocked} />
        </label>
        <label className="full">
          <span>{p.about}</span>
          <textarea className="input" rows={3} maxLength={300} value={form.bio} onChange={set('bio')} placeholder={p.aboutPh} />
          <small>{form.bio.length}/300</small>
        </label>
      </div>
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="btn btn-primary" disabled={!dirty || saving}>
        {saving ? me.saving : p.saveBtn}
      </button>
    </form>
  )
}

function PasswordCard({ me, t }) {
  const { changePassword, logout, showToast } = useApp()
  const navigate = useNavigate()
  const [pass, setPass] = useState('')
  const [again, setAgain] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (pass.length < 8) return setError(t.auth.errors.password)
    if (pass !== again) return setError(t.otp.errors.mismatch)
    setBusy(true)
    const res = await changePassword(pass)
    setBusy(false)
    if (res.error) return setError(t.otp.errors[res.error] ?? t.otp.errors.unknown)
    setError('')
    setPass('')
    setAgain('')
    showToast(t.otp.passwordSaved)
  }

  return (
    <form className="profile-card glass" onSubmit={submit}>
      <h2>
        <KeyRound /> {me.security}
      </h2>
      <PasswordField label={me.newPassword} value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="new-password" />
      <PasswordField label={me.repeat} value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" />
      {error && <p className="form-error">{error}</p>}
      <div className="row-btns">
        <button className="btn btn-primary btn-sm" disabled={busy || !pass}>
          {me.changePassword}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={async () => {
            await logout()
            showToast(t.auth.toastLogout)
            navigate('/login')
          }}
        >
          <LogOut /> {me.logoutAll}
        </button>
      </div>
    </form>
  )
}

/** GitHub-style grid of messages per day for the last 12 weeks. */
function Heatmap({ chats, me, locale }) {
  const [hover, setHover] = useState(null)
  const cells = useMemo(() => {
    const counts = new Map()
    for (const c of chats)
      for (const m of c.messages)
        if (m.sender === 'user') {
          const k = new Date(m.createdAt).toDateString()
          counts.set(k, (counts.get(k) ?? 0) + 1)
        }
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const start = new Date(today)
    start.setDate(start.getDate() - 83 - ((today.getDay() + 6) % 7)) // start on a Monday
    const out = []
    for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) out.push({ date: new Date(d), n: counts.get(d.toDateString()) ?? 0 })
    return out
  }, [chats])
  const max = Math.max(1, ...cells.map((c) => c.n))
  const level = (n) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)))

  return (
    <section className="profile-card glass heat-card">
      <h2>{me.activity}</h2>
      <p className="muted">{hover ? me.msgsOn(hover.n, hover.date.toLocaleDateString(locale, { day: 'numeric', month: 'long' })) : me.activitySub}</p>
      <div className="heatmap" onPointerLeave={() => setHover(null)}>
        {cells.map((c) => (
          <span key={c.date.toISOString()} className={`l${level(c.n)}`} onPointerEnter={() => setHover(c)} />
        ))}
      </div>
      <div className="heat-legend">
        {me.less}
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`l${l}`} />
        ))}
        {me.more}
      </div>
    </section>
  )
}

function Orders({ userId, me, t }) {
  const [orders, setOrders] = useState(null)
  useEffect(() => {
    let alive = true
    supabase
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => alive && setOrders(data ?? []))
    return () => {
      alive = false
    }
  }, [userId])

  return (
    <section className="profile-card glass">
      <h2>
        <Receipt /> {me.orders}
      </h2>
      {orders === null && <span className="spinner" />}
      {orders?.length === 0 && <p className="muted">{me.noOrders}</p>}
      <ul className="order-list">
        {orders?.map((o) => (
          <li key={o.id}>
            <span className={`plan-pill ${o.plan}`}>{o.plan}</span>
            <span>{shortDate(o.created_at, t.locale)}</span>
            <b>${Number(o.amount)}</b>
            <em>{t.admin.methods[o.method] ?? o.method} · test</em>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Profile() {
  const { user, chats, favorites, updateProfile, showToast, t } = useApp()
  const p = t.profile
  const me = t.me
  const [choice, setChoice] = useState(() => localStorage.getItem('nexora:season') || 'auto')
  const [now] = useState(() => Date.now())
  const season = choice === 'auto' ? seasonByMonth(new Date().getMonth()) : choice

  if (!user) {
    return (
      <div className="empty-state glass">
        <UserRound />
        <h3>{p.notSignedIn}</h3>
        <p>{p.notSignedText}</p>
        <Link to="/login" className="btn btn-primary">
          {t.common.signIn}
        </Link>
      </div>
    )
  }

  const messages = chats.reduce((sum, c) => sum + c.messages.filter((m) => m.sender === 'user').length, 0)
  const joined = user.joinedAt ? new Date(user.joinedAt).toLocaleDateString(t.locale, { month: 'long', year: 'numeric' }) : '—'
  const daysWithUs = user.joinedAt ? Math.max(1, Math.ceil((now - user.joinedAt) / 864e5)) : 1
  const SeasonIcon = SEASON_ICONS[season]

  function pick(next) {
    setChoice(next)
    localStorage.setItem('nexora:season', next)
  }

  return (
    <div className={`profile season-${season}`}>
      <SeasonCanvas key={season} season={season} />

      <div className="profile-hero glass">
        <div className="profile-banner">
          <span className="season-greet">
            <SeasonIcon /> {me.greet[season]}
          </span>
          <div className="season-picker" role="radiogroup" aria-label={me.seasonLabel}>
            {['auto', 'winter', 'spring', 'summer', 'autumn'].map((s) => {
              const Icon = SEASON_ICONS[s]
              return (
                <button key={s} role="radio" aria-checked={choice === s} className={choice === s ? 'active' : ''} onClick={() => pick(s)} title={me.seasons[s]}>
                  {Icon ? <Icon /> : 'A'}
                  <span>{me.seasons[s]}</span>
                </button>
              )
            })}
          </div>
        </div>
        <div className="profile-info">
          <div className="profile-avatar">
            <span>{initials(user.name)}</span>
          </div>
          <div className="profile-text">
            <h1>
              {user.name}
              <span className={`plan-pill ${user.plan}`}>
                {user.plan !== 'free' && <Crown />} {user.plan}
              </span>
            </h1>
            <p>
              <Mail /> {user.email}
            </p>
            <p>
              <CalendarDays /> {p.member(joined)}
              {user.planUntil && user.plan !== 'free' && <> · {me.planUntil(shortDate(user.planUntil, t.locale))}</>}
            </p>
          </div>
          {user.plan === 'free' && (
            <Link to="/pricing" className="btn btn-primary btn-sm upgrade-btn">
              <Crown /> {me.upgrade}
            </Link>
          )}
        </div>
        {user.bio && <p className="profile-bio">{user.bio}</p>}
      </div>

      <div className="profile-stats stagger">
        {[
          { icon: MessageSquare, label: p.chats, value: chats.length },
          { icon: Send, label: p.sent, value: messages },
          { icon: Star, label: p.saved, value: favorites.length },
          { icon: CalendarDays, label: me.days, value: daysWithUs },
        ].map(({ icon: Icon, label, value }, i) => (
          <div className="p-stat glass" key={i}>
            <Icon />
            <strong>
              <CountUp end={value} duration={900} />
            </strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <Heatmap chats={chats} me={me} locale={t.locale} />

      <div className="profile-columns">
        <ProfileForm
          key={`${user.name}|${user.bio}`}
          user={user}
          p={p}
          me={me}
          onSave={async (patch) => {
            const res = await updateProfile(patch)
            if (!res.error) showToast(p.updated)
            return res
          }}
        />
        <div className="profile-side">
          <PasswordCard me={me} t={t} />
          <Orders userId={user.id} me={me} t={t} />
        </div>
      </div>
    </div>
  )
}

export default Profile
