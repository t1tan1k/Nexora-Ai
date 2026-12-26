import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Mail, MessageSquare, Send, Star, UserRound } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import CountUp from '../../components/CountUp/CountUp'
import { EMAIL_RE, initials } from '../../utils/helpers'
import './Profile.scss'

function ProfileForm({ user, onSave, p }) {
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    bio: user.bio ?? '',
  })
  const [error, setError] = useState('')
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const dirty = form.name !== user.name || form.email !== user.email || form.bio !== (user.bio ?? '')

  function handleSubmit(e) {
    e.preventDefault()
    if (form.name.trim().length < 2) return setError('errName')
    if (!EMAIL_RE.test(form.email)) return setError('errEmail')
    setError('')
    onSave({
      name: form.name.trim(),
      email: form.email.trim(),
      bio: form.bio.trim(),
    })
  }

  return (
    <form className="profile-form glass" onSubmit={handleSubmit}>
      <h2>{p.edit}</h2>
      <div className="form-grid">
        <label>
          <span>{p.name}</span>
          <input className="input" value={form.name} onChange={set('name')} />
        </label>
        <label>
          <span>{p.email}</span>
          <input className="input" type="email" value={form.email} onChange={set('email')} />
        </label>
        <label className="full">
          <span>{p.about}</span>
          <textarea className="input" rows={3} maxLength={200} value={form.bio} onChange={set('bio')} placeholder={p.aboutPh} />
          <small>{form.bio.length}/200</small>
        </label>
      </div>
      {error && <p className="form-error">{p[error]}</p>}
      <button type="submit" className="btn btn-primary" disabled={!dirty}>
        {p.saveBtn}
      </button>
    </form>
  )
}

function Profile() {
  const { user, chats, favorites, updateProfile, showToast, t } = useApp()
  const p = t.profile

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
  const joined = user.joinedAt
    ? new Date(user.joinedAt).toLocaleDateString(t.locale, {
        month: 'long',
        year: 'numeric',
      })
    : '—'

  return (
    <div className="profile">
      <div className="profile-hero glass">
        <div className="profile-banner" />
        <div className="profile-info">
          <div className="profile-avatar">{initials(user.name)}</div>
          <div className="profile-text">
            <h1>{user.name}</h1>
            <p>
              <Mail /> {user.email}
            </p>
            <p>
              <CalendarDays /> {p.member(joined)}
            </p>
          </div>
        </div>
        {user.bio && <p className="profile-bio">{user.bio}</p>}
      </div>

      <div className="profile-stats stagger">
        {[
          { icon: MessageSquare, label: p.chats, value: chats.length },
          { icon: Send, label: p.sent, value: messages },
          { icon: Star, label: p.saved, value: favorites.length },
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

      <ProfileForm
        key={`${user.name}|${user.email}|${user.bio}`}
        user={user}
        p={p}
        onSave={(patch) => {
          updateProfile(patch)
          showToast(p.updated)
        }}
      />
    </div>
  )
}

export default Profile
