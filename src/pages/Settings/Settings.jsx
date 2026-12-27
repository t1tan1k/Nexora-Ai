import { Link } from 'react-router-dom'
import { Bell, Database, Download, Globe, MessageSquare, Moon, Palette, RotateCcw, Sun, Trash2, UserRound } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { ACCENTS } from '../../data/accents'
import { BACKGROUNDS } from '../../components/Background/backgrounds'
import { LANGS } from '../../i18n'
import './Settings.scss'

function Toggle({ on, onChange, label }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)} />
}

function Settings() {
  const { theme, setTheme, settings, updateSettings, resetSettings, chats, clearChats, user, showToast, confirmAction, t, lang, setLang } = useApp()
  const s = t.settings

  function change(patch) {
    updateSettings(patch)
    showToast(s.saved)
  }

  function exportChats() {
    const blob = new Blob([JSON.stringify(chats, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'nexora-chats.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleClear() {
    if (await confirmAction({ message: t.history.confirm, danger: true, confirmLabel: t.common.delete })) {
      clearChats()
      showToast(t.history.cleared)
    }
  }

  return (
    <div className="settings">
      <div className="page-head">
        <h1>{s.title}</h1>
        <p>{s.sub}</p>
      </div>

      <div className="settings-grid stagger">
        <section className="settings-card glass">
          <h2>
            <Palette /> {s.appearance}
          </h2>

          <p className="label">{s.theme}</p>
          <div className="theme-options">
            {[
              { id: 'dark', icon: Moon },
              { id: 'light', icon: Sun },
            ].map(({ id, icon: Icon }) => (
              <button key={id} className={`theme-option ${id} ${theme === id ? 'active' : ''}`} onClick={() => setTheme(id)}>
                <span className="preview">
                  <span />
                  <span />
                  <span />
                </span>
                <span className="theme-name">
                  <Icon /> {s[id]}
                </span>
              </button>
            ))}
          </div>

          <p className="label">{s.background}</p>
          <div className="bg-options">
            {BACKGROUNDS.map((id) => (
              <button
                key={id}
                className={`bg-option ${(BACKGROUNDS.includes(settings.backdrop) ? settings.backdrop : BACKGROUNDS[0]) === id ? 'active' : ''}`}
                onClick={() => change({ backdrop: id })}
              >
                <span className={`bg-preview ${id}`} />
                <span className="bg-name">{s.backgrounds[id]}</span>
              </button>
            ))}
          </div>

          <p className="label">{s.accent}</p>
          <div className="accents">
            {Object.entries(ACCENTS).map(([id, a]) => (
              <button
                key={id}
                className={`accent ${settings.accent === id ? 'active' : ''}`}
                style={{
                  background: `linear-gradient(135deg, ${a.primary}, ${a.secondary})`,
                }}
                onClick={() => change({ accent: id })}
                title={s.accents[id]}
                aria-label={s.accents[id]}
              />
            ))}
          </div>
          <p className="accent-name">{s.accents[settings.accent] ?? s.accents.terra}</p>
        </section>

        <section className="settings-card glass">
          <h2>
            <Globe /> {s.language}
          </h2>
          <p className="card-text">{s.languageText}</p>
          <div className="lang-options">
            {LANGS.map((l) => (
              <button key={l.code} className={`lang-option ${lang === l.code ? 'active' : ''}`} onClick={() => setLang(l.code)}>
                <span className="flag">{l.flag}</span>
                <span className="lang-name">{l.label}</span>
                <span className="lang-code">{l.short}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="settings-card glass">
          <h2>
            <MessageSquare /> {s.chat}
          </h2>
          <div className="setting-row">
            <div>
              <h3>{s.streaming}</h3>
              <p>{s.streamingText}</p>
            </div>
            <Toggle label={s.streaming} on={settings.streaming} onChange={(v) => change({ streaming: v })} />
          </div>
          <div className="setting-row">
            <div>
              <h3>{s.enter}</h3>
              <p>{s.enterText}</p>
            </div>
            <Toggle label={s.enter} on={settings.enterToSend} onChange={(v) => change({ enterToSend: v })} />
          </div>
        </section>

        <section className="settings-card glass">
          <h2>
            <Bell /> {s.notifications}
          </h2>
          <div className="setting-row">
            <div>
              <h3>{s.badge}</h3>
              <p>{s.badgeText}</p>
            </div>
            <Toggle label={s.badge} on={settings.notifications} onChange={(v) => change({ notifications: v })} />
          </div>
        </section>

        <section className="settings-card glass wide">
          <h2>
            <UserRound /> {s.account}
          </h2>
          {user ? (
            <div className="setting-row">
              <div>
                <h3>{user.name}</h3>
                <p>{user.email}</p>
              </div>
              <Link to="/profile" className="btn btn-ghost btn-sm">
                {s.editProfile}
              </Link>
            </div>
          ) : (
            <div className="setting-row">
              <div>
                <h3>{s.notSignedIn}</h3>
                <p>{s.notSignedText}</p>
              </div>
              <Link to="/login" className="btn btn-primary btn-sm">
                {t.common.signIn}
              </Link>
            </div>
          )}
        </section>

        <section className="settings-card glass wide">
          <h2>
            <Database /> {s.data}
          </h2>
          <div className="setting-row">
            <div>
              <h3>{s.exportTitle}</h3>
              <p>{s.exportText(chats.length)}</p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={exportChats} disabled={!chats.length}>
              <Download /> {s.exportBtn}
            </button>
          </div>
          <div className="setting-row">
            <div>
              <h3>{s.resetTitle}</h3>
              <p>{s.resetText}</p>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                resetSettings()
                showToast(s.resetDone)
              }}
            >
              <RotateCcw /> {s.resetBtn}
            </button>
          </div>
          <div className="setting-row">
            <div>
              <h3>{s.deleteTitle}</h3>
              <p>{s.deleteText}</p>
            </div>
            <button className="btn btn-danger btn-sm" onClick={handleClear} disabled={!chats.length}>
              <Trash2 /> {s.deleteBtn}
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Settings
