import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  Code2,
  Globe,
  Languages,
  Lock,
  Menu,
  MessageSquare,
  PenLine,
  Shield,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'
import Background from '../../components/Background/Background'
import ParticleNetwork from '../../components/ParticleNetwork/ParticleNetwork'
import CountUp from '../../components/CountUp/CountUp'
import { useReveal } from '../../hooks/useReveal'
import { spotlightMove } from '../../utils/helpers'
import './Home.scss'

const WORDS = ['write code', 'learn faster', 'create content', 'translate text', 'find ideas']

const FEATURES = [
  { icon: MessageSquare, title: 'Smart chat', text: 'Natural conversations that keep the context of your chat.' },
  { icon: Code2, title: 'Code assistant', text: 'Explain, debug and write code in JavaScript, Python and more.' },
  { icon: Languages, title: 'Kyrgyz · Russian · English', text: 'Write and translate in the languages you actually use.' },
  { icon: PenLine, title: 'Content writer', text: 'Posts, articles and emails ready in seconds.' },
  { icon: Zap, title: 'Ready-made tools', text: '12 tools with prompts built for everyday tasks.' },
  { icon: Shield, title: 'Private by default', text: 'Your chats are saved on your own device.' },
]

const STEPS = [
  { n: '01', title: 'Create an account', text: 'Sign up in seconds — no card needed.' },
  { n: '02', title: 'Pick a tool or ask', text: 'Start from a ready tool or type your own question.' },
  { n: '03', title: 'Get your result', text: 'Copy, refine and come back to your chats any time.' },
]

const STATS = [
  { value: 12, label: 'AI tools' },
  { value: 3, label: 'Languages' },
  { value: 24, suffix: '/7', label: 'Always available' },
  { value: 100, suffix: '%', label: 'Free to start' },
]

const MARQUEE = ['Coding', 'Writing', 'Translation', 'Studying', 'Marketing', 'Emails', 'Ideas', 'Resumes', 'Stories', 'SQL', 'Summaries', 'Image prompts']

function TypeRotator({ words }) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = words[index]
    let delay = deleting ? 45 : 90
    if (!deleting && text === word) delay = 1700
    if (deleting && text === '') delay = 350
    const t = setTimeout(() => {
      if (!deleting && text === word) setDeleting(true)
      else if (deleting && text === '') {
        setDeleting(false)
        setIndex((index + 1) % words.length)
      } else setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1))
    }, delay)
    return () => clearTimeout(t)
  }, [text, deleting, index, words])

  return (
    <span className="type-rotator">
      <span className="gradient-text">{text}</span>
      <span className="caret" />
    </span>
  )
}

function tilt(e) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  el.style.setProperty('--ry', `${x * 10}deg`)
  el.style.setProperty('--rx', `${-y * 10}deg`)
}

function resetTilt(e) {
  e.currentTarget.style.setProperty('--ry', '0deg')
  e.currentTarget.style.setProperty('--rx', '0deg')
}

function Home() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  useReveal()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="home">
      <Background />

      <nav className={`home-nav ${scrolled ? 'scrolled' : ''}`}>
        <Link to="/" className="home-logo">
          <span className="logo-icon">
            <BrainCircuit />
          </span>
          Nexora <span className="gradient-text">AI</span>
        </Link>

        <div className={`home-links ${menuOpen ? 'open' : ''}`}>
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#how" onClick={() => setMenuOpen(false)}>How it works</a>
          <Link to="/pricing">Pricing</Link>
          <Link to="/tools">Tools</Link>
          <div className="home-links-auth">
            <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
            <Link to="/signup" className="btn btn-primary btn-sm">Get started</Link>
          </div>
        </div>

        <button className="icon-btn home-menu" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu">
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      <section className="hero">
        <ParticleNetwork className="hero-canvas" />

        <div className="hero-content">
          <span className="hero-badge">
            <Sparkles /> Your new AI workspace
          </span>
          <h1>
            The AI assistant that helps you
            <br />
            <TypeRotator words={WORDS} />
          </h1>
          <p>
            Nexora AI brings chat, ready-made tools and your history together in one beautiful place — in Kyrgyz,
            Russian and English.
          </p>
          <div className="hero-cta">
            <Link to="/signup" className="btn btn-primary">
              Start for free <ArrowRight />
            </Link>
            <Link to="/chat" className="btn btn-ghost">
              <MessageSquare /> Try the chat
            </Link>
          </div>
        </div>

        <div className="hero-visual" onMouseMove={tilt} onMouseLeave={resetTilt}>
          <div className="mock-window glass">
            <div className="mock-top">
              <span />
              <span />
              <span />
              <p>Nexora AI</p>
            </div>
            <div className="mock-body">
              <div className="mock-msg user">Write a post about my new coffee shop ☕</div>
              <div className="mock-msg ai">
                <Bot />
                <div>
                  <p>☕ Fresh beans, warm vibes and your new favourite corner in town!</p>
                  <p>Opening this Friday — first cup is on us. 💜</p>
                </div>
              </div>
              <div className="mock-typing">
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="mock-input">
              Message Nexora AI… <span className="mock-send"><ArrowRight /></span>
            </div>
          </div>

          <div className="float-chip chip-1">
            <Zap /> 12 AI tools
          </div>
          <div className="float-chip chip-2">
            <Globe /> KG · RU · EN
          </div>
          <div className="float-chip chip-3">
            <Lock /> Saved on your device
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((item, i) => (
            <span key={i}>
              <Sparkles /> {item}
            </span>
          ))}
        </div>
      </div>

      <section className="section" id="features">
        <div className="section-head reveal">
          <span className="eyebrow">Features</span>
          <h2>Everything you need, in one place</h2>
          <p>From quick questions to full articles and code — Nexora AI keeps it simple.</p>
        </div>
        <div className="features-grid">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className="feature-card glass spotlight reveal"
              style={{ '--delay': `${i * 80}ms` }}
              onMouseMove={spotlightMove}
            >
              <span className="feature-icon">
                <Icon />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="how">
        <div className="section-head reveal">
          <span className="eyebrow">How it works</span>
          <h2>Three steps to your first answer</h2>
        </div>
        <div className="steps">
          {STEPS.map((s, i) => (
            <div key={s.n} className="step reveal" style={{ '--delay': `${i * 120}ms` }}>
              <span className="step-n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="stats-band glass reveal">
          {STATS.map((s) => (
            <div key={s.label} className="stat">
              <strong className="gradient-text">
                <CountUp end={s.value} suffix={s.suffix} />
              </strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="cta-band gradient-border reveal">
          <div className="cta-glow" />
          <h2>Ready to work smarter?</h2>
          <p>Create your free account and start your first chat in under a minute.</p>
          <div className="hero-cta">
            <Link to="/signup" className="btn btn-primary">
              Create free account <ArrowRight />
            </Link>
            <Link to="/pricing" className="btn btn-ghost">
              See pricing
            </Link>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <Link to="/" className="home-logo">
          <span className="logo-icon">
            <BrainCircuit />
          </span>
          Nexora <span className="gradient-text">AI</span>
        </Link>
        <div className="footer-links">
          <Link to="/tools">Tools</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/chat">Chat</Link>
          <Link to="/login">Log in</Link>
        </div>
        <p>© {new Date().getFullYear()} Nexora AI. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default Home
