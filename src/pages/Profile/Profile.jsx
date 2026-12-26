import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Mail, MessageSquare, Send, Star, UserRound } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import CountUp from '../../components/CountUp/CountUp'
import { EMAIL_RE, initials } from '../../utils/helpers'
import './Profile.scss'

function ProfileForm({ user, onSave }) {
  const [form, setForm] = useState({ name: user.name, email: user.email, bio: user.bio ?? '' })
  const [error, setError] = useState('')
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const dirty = form.name !== user.name || form.email !== user.email || form.bio !== (user.bio ?? '')

  function handleSubmit(e) {
    e.preventDefault()
    if (form.name.trim().length < 2) return setError('Name is too short')
    if (!EMAIL_RE.test(form.email)) return setError('Enter a valid email')
    setError('')
    onSave({ name: form.name.trim(), email: form.email.trim(), bio: form.bio.trim() })
  }

  return (
    <form className="profile-form glass" onSubmit={handleSubmit}>
      <h2>Edit profile</h2>
      <div className="form-grid">
        <label>
          <span>Name</span>
          <input className="input" value={form.name} onChange={set('name')} />
        </label>
        <label>
          <span>Email</span>
          <input className="input" type="email" value={form.email} onChange={set('email')} />
        </label>
        <label className="full">
          <span>About you</span>
          <textarea className="input" rows={3} maxLength={200} value={form.bio} onChange={set('bio')} placeholder="A few words about yourself…" />
          <small>{form.bio.length}/200</small>
        </label>
      </div>
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="btn btn-primary" disabled={!dirty}>
        Save changes
      </button>
    </form>
  )
}

function Profile() {
  const { user, chats, favorites, updateProfile, showToast } = useApp()

  if (!user) {
    return (
      <div className="empty-state glass">
        <UserRound />
        <h3>You are not signed in</h3>
        <p>Sign in or create an account to see your profile.</p>
        <Link to="/login" className="btn btn-primary">
          Sign in
        </Link>
      </div>
    )
  }

  const messages = chats.reduce((sum, c) => sum + c.messages.filter((m) => m.sender === 'user').length, 0)
  const joined = user.joinedAt ? new Date(user.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'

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
              <CalendarDays /> Member since {joined}
            </p>
          </div>
        </div>
        {user.bio && <p className="profile-bio">{user.bio}</p>}
      </div>

      <div className="profile-stats stagger">
        {[
          { icon: MessageSquare, label: 'Chats', value: chats.length },
          { icon: Send, label: 'Messages sent', value: messages },
          { icon: Star, label: 'Saved tools', value: favorites.length },
        ].map(({ icon: Icon, label, value }) => (
          <div className="p-stat glass" key={label}>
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
        onSave={(patch) => {
          updateProfile(patch)
          showToast('Profile updated')
        }}
      />
    </div>
  )
}

export default Profile
