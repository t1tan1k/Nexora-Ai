import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bot, Code2, Globe, Languages, Lock, Menu, MessageSquare, PenLine, Shield, Sparkles, X, Zap } from 'lucide-react'
import LogoMark from '../../components/Logo/LogoMark'
import Background from '../../components/Background/Background'
import ParticleNetwork from '../../components/ParticleNetwork/ParticleNetwork'
import CountUp from '../../components/CountUp/CountUp'
import LangSwitch from '../../components/LangSwitch/LangSwitch'
import { useApp } from '../../hooks/useApp'
import { useReveal } from '../../hooks/useReveal'
import { spotlightMove } from '../../utils/helpers'
import './Home.scss'

const FEATURE_ICONS = [MessageSquare, Code2, Languages, PenLine, Zap, Shield]
const CHIP_ICONS = [Zap, Globe, Lock]
const STAT_VALUES = [{ value: 12 }, { value: 3 }, { value: 24, suffix: '/7' }, { value: 100, suffix: '%' }]

function TypeRotator({ words }) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = words[index]
    let delay = deleting ? 45 : 90
    if (!deleting && text === word) delay = 1700
    if (deleting && text === '') delay = 350
    const timer = setTimeout(() => {
      if (!deleting && text === word) setDeleting(true)
      else if (deleting && text === '') {
        setDeleting(false)
        setIndex((index + 1) % words.length)
      } else setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1))
    }, delay)
    return () => clearTimeout(timer)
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

function Logo() {
  return (
    <Link to="/" className="home-logo">
      <span className="logo-icon">
        <LogoMark />
      </span>
      Nexora <span className="gradient-text">AI</span>
    </Link>
  )
}

function Home() {
  const { t, lang } = useApp()
  const h = t.home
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
        <Logo />

        <div className={`home-links ${menuOpen ? 'open' : ''}`}>
          <a href="#features" onClick={() => setMenuOpen(false)}>
            {t.nav.features}
          </a>
          <a href="#how" onClick={() => setMenuOpen(false)}>
            {t.nav.how}
          </a>
          <Link to="/pricing">{t.nav.pricing}</Link>
          <Link to="/tools">{t.nav.tools}</Link>
          <div className="home-links-auth">
            <Link to="/login" className="btn btn-ghost btn-sm">
              {t.common.logIn}
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm">
              {t.common.getStarted}
            </Link>
          </div>
        </div>

        <div className="home-nav-tools">
          <LangSwitch />
          <button className="icon-btn home-menu" onClick={() => setMenuOpen((o) => !o)} aria-label={t.header.openMenu}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <section className="hero">
        <ParticleNetwork className="hero-canvas" />

        <div className="hero-content" key={lang}>
          <span className="hero-badge">
            <Sparkles /> {h.badge}
          </span>
          <h1>
            {h.titleStart}
            <br />
            <TypeRotator words={h.words} />
          </h1>
          <p>{h.subtitle}</p>
          <div className="hero-cta">
            <Link to="/signup" className="btn btn-primary">
              {h.start} <ArrowRight />
            </Link>
            <Link to="/chat" className="btn btn-ghost">
              <MessageSquare /> {h.tryChat}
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
            <div className="mock-body" key={lang}>
              <div className="mock-msg user">{h.mockUser}</div>
              <div className="mock-msg ai">
                <Bot />
                <div>
                  <p>{h.mockAi1}</p>
                  <p>{h.mockAi2}</p>
                </div>
              </div>
              <div className="mock-typing">
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="mock-input">
              {h.mockInput}{' '}
              <span className="mock-send">
                <ArrowRight />
              </span>
            </div>
          </div>

          {h.chips.map((chip, i) => {
            const Icon = CHIP_ICONS[i]
            return (
              <div key={i} className={`float-chip chip-${i + 1}`}>
                <Icon /> {chip}
              </div>
            )
          })}
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...h.marquee, ...h.marquee].map((item, i) => (
            <span key={i}>
              <Sparkles /> {item}
            </span>
          ))}
        </div>
      </div>

      <section className="section" id="features">
        <div className="section-head reveal">
          <span className="eyebrow">{h.featuresEyebrow}</span>
          <h2>{h.featuresTitle}</h2>
          <p>{h.featuresText}</p>
        </div>
        <div className="features-grid">
          {h.features.map(({ title, text }, i) => {
            const Icon = FEATURE_ICONS[i]
            return (
              <div key={i} className="feature-card glass spotlight reveal" style={{ '--delay': `${i * 80}ms` }} onMouseMove={spotlightMove}>
                <span className="feature-icon">
                  <Icon />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="section" id="how">
        <div className="section-head reveal">
          <span className="eyebrow">{h.howEyebrow}</span>
          <h2>{h.howTitle}</h2>
        </div>
        <div className="steps">
          {h.steps.map((s, i) => (
            <div key={i} className="step reveal" style={{ '--delay': `${i * 120}ms` }}>
              <span className="step-n">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="stats-band glass reveal">
          {STAT_VALUES.map((s, i) => (
            <div key={i} className="stat">
              <strong className="gradient-text">
                <CountUp end={s.value} suffix={s.suffix} />
              </strong>
              <span>{h.stats[i]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="cta-band gradient-border reveal">
          <div className="cta-glow" />
          <h2>{h.ctaTitle}</h2>
          <p>{h.ctaText}</p>
          <div className="hero-cta">
            <Link to="/signup" className="btn btn-primary">
              {h.ctaButton} <ArrowRight />
            </Link>
            <Link to="/pricing" className="btn btn-ghost">
              {h.seePricing}
            </Link>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <Logo />
        <div className="footer-links">
          <Link to="/tools">{t.nav.tools}</Link>
          <Link to="/pricing">{t.nav.pricing}</Link>
          <Link to="/chat">{t.nav.chat}</Link>
          <Link to="/login">{t.common.logIn}</Link>
        </div>
        <p>
          © {new Date().getFullYear()} Nexora AI. {h.rights}
        </p>
      </footer>
    </div>
  )
}

export default Home
