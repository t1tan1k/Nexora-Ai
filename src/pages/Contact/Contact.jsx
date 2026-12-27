import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, Globe, LifeBuoy, Mail, Send } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { supabase } from '../../lib/supabase'
import { EMAIL_RE } from '../../utils/helpers'
import '../Public.scss'

const CARD_ICONS = [Clock, Globe, LifeBuoy]

function Contact() {
  const { t, user } = useApp()
  const c = t.contact
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', topic: 0, message: '', website: '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    if (form.website) return setState('sent') // bots fill the hidden field
    const next = {}
    if (form.name.trim().length < 2) next.name = c.errors.name
    if (!EMAIL_RE.test(form.email.trim())) next.email = c.errors.email
    if (form.message.trim().length < 10) next.message = c.errors.message
    setErrors(next)
    if (Object.keys(next).length) return
    setState('sending')
    const { error } = await supabase.from('contact_messages').insert({
      name: form.name.trim().slice(0, 80),
      email: form.email.trim().toLowerCase().slice(0, 200),
      message: `[${c.topics[form.topic]}] ${form.message.trim()}`.slice(0, 4000),
    })
    setState(error ? 'error' : 'sent')
  }

  return (
    <div className="pub">
      <header className="pub-hero">
        <span className="pub-badge">
          <Mail /> {c.badge}
        </span>
        <h1>{c.title}</h1>
        <p>{c.sub}</p>
      </header>

      <div className="contact-grid">
        <div className="contact-cards stagger">
          {c.cards.map(([title, text], i) => {
            const Icon = CARD_ICONS[i]
            const body = (
              <>
                <span className="value-icon">
                  <Icon />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </>
            )
            return i === 2 ? (
              <Link key={title} to="/help" className="glass contact-card">
                {body}
              </Link>
            ) : (
              <div key={title} className="glass contact-card">
                {body}
              </div>
            )
          })}
        </div>

        <section className="glass pub-card contact-form-card">
          {state === 'sent' ? (
            <div className="contact-done">
              <CheckCircle2 />
              <h2>{c.sent}</h2>
              <p>{c.sentText}</p>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setForm((f) => ({ ...f, message: '' }))
                  setState('idle')
                }}
              >
                {c.again}
              </button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={submit} noValidate>
              <div className="form-2">
                <label className={errors.name ? 'has-error' : ''}>
                  <span>{c.name}</span>
                  <input className="input" value={form.name} maxLength={80} onChange={set('name')} autoComplete="name" />
                  {errors.name && <small>{errors.name}</small>}
                </label>
                <label className={errors.email ? 'has-error' : ''}>
                  <span>{c.email}</span>
                  <input className="input" type="email" value={form.email} maxLength={200} onChange={set('email')} autoComplete="email" />
                  {errors.email && <small>{errors.email}</small>}
                </label>
              </div>
              <div className="topic-row" role="radiogroup" aria-label={c.topic}>
                {c.topics.map((topic, i) => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={form.topic === i}
                    key={topic}
                    className={`chip ${form.topic === i ? 'active' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, topic: i }))}
                  >
                    {topic}
                  </button>
                ))}
              </div>
              <label className={errors.message ? 'has-error' : ''}>
                <span>{c.message}</span>
                <textarea className="input" rows={6} maxLength={3800} value={form.message} onChange={set('message')} placeholder={c.messagePh} />
                {errors.message && <small>{errors.message}</small>}
              </label>
              <input className="hp-field" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} aria-hidden="true" />
              {state === 'error' && <p className="form-error">{c.error}</p>}
              <button className="btn btn-primary" disabled={state === 'sending'}>
                {state === 'sending' ? <span className="spinner" /> : <Send />} {c.send}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}

export default Contact
