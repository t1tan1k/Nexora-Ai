import { Link } from 'react-router-dom'
import { Bell, Database, Download, MessageSquare, Moon, Palette, RotateCcw, Sun, Trash2, UserRound } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { ACCENTS } from '../../data/accents'
import './Settings.scss'

function Toggle({ on, onChange, label }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)} />
}

function Settings() {
  const { theme, setTheme, settings, updateSettings, resetSettings, chats, clearChats, user, showToast } = useApp()

  function change(patch) {
    updateSettings(patch)
    showToast('Settings saved')
  }

  function exportChats() {
    const blob = new Blob([JSON.stringify(chats, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'nexora-chats.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleClear() {
    if (window.confirm('Delete all chats? This cannot be undone.')) {
      clearChats()
      showToast('History cleared')
    }
  }

  return (
    <div className="settings">
      <div className="page-head">
        <h1>Settings</h1>
        <p>Make Nexora AI look and work the way you like.</p>
      </div>

      <div className="settings-grid stagger">
        <section className="settings-card glass">
          <h2>
            <Palette /> Appearance
          </h2>

          <p className="label">Theme</p>
          <div className="theme-options">
            {[
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'light', label: 'Light', icon: Sun },
            ].map(({ id, label, icon: Icon }) => (
              <button key={id} className={`theme-option ${id} ${theme === id ? 'active' : ''}`} onClick={() => setTheme(id)}>
                <span className="preview">
                  <span />
                  <span />
                  <span />
                </span>
                <span className="theme-name">
                  <Icon /> {label}
                </span>
              </button>
            ))}
          </div>

          <p className="label">Accent color</p>
          <div className="accents">
            {Object.entries(ACCENTS).map(([id, a]) => (
              <button
                key={id}
                className={`accent ${settings.accent === id ? 'active' : ''}`}
                style={{ background: `linear-gradient(135deg, ${a.primary}, ${a.secondary})` }}
                onClick={() => change({ accent: id })}
                title={a.name}
                aria-label={a.name}
              />
            ))}
          </div>
        </section>

        <section className="settings-card glass">
          <h2>
            <MessageSquare /> Chat
          </h2>
          <div className="setting-row">
            <div>
              <h3>Typing animation</h3>
              <p>Show AI answers letter by letter.</p>
            </div>
            <Toggle label="Typing animation" on={settings.streaming} onChange={(v) => change({ streaming: v })} />
          </div>
          <div className="setting-row">
            <div>
              <h3>Send with Enter</h3>
              <p>Shift + Enter adds a new line.</p>
            </div>
            <Toggle label="Send with Enter" on={settings.enterToSend} onChange={(v) => change({ enterToSend: v })} />
          </div>
        </section>

        <section className="settings-card glass">
          <h2>
            <Bell /> Notifications
          </h2>
          <div className="setting-row">
            <div>
              <h3>Notification badge</h3>
              <p>Show the red dot on the bell icon.</p>
            </div>
            <Toggle label="Notification badge" on={settings.notifications} onChange={(v) => change({ notifications: v })} />
          </div>
        </section>

        <section className="settings-card glass">
          <h2>
            <UserRound /> Account
          </h2>
          {user ? (
            <div className="setting-row">
              <div>
                <h3>{user.name}</h3>
                <p>{user.email}</p>
              </div>
              <Link to="/profile" className="btn btn-ghost btn-sm">
                Edit profile
              </Link>
            </div>
          ) : (
            <div className="setting-row">
              <div>
                <h3>You are not signed in</h3>
                <p>Sign in to personalise your workspace.</p>
              </div>
              <Link to="/login" className="btn btn-primary btn-sm">
                Sign in
              </Link>
            </div>
          )}
        </section>

        <section className="settings-card glass wide">
          <h2>
            <Database /> Data
          </h2>
          <div className="setting-row">
            <div>
              <h3>Export chats</h3>
              <p>Download all {chats.length} chats as a JSON file.</p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={exportChats} disabled={!chats.length}>
              <Download /> Export
            </button>
          </div>
          <div className="setting-row">
            <div>
              <h3>Reset settings</h3>
              <p>Go back to the default theme and options.</p>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                resetSettings()
                showToast('Settings reset')
              }}
            >
              <RotateCcw /> Reset
            </button>
          </div>
          <div className="setting-row">
            <div>
              <h3>Delete chat history</h3>
              <p>Removes every chat from this device.</p>
            </div>
            <button className="btn btn-danger btn-sm" onClick={handleClear} disabled={!chats.length}>
              <Trash2 /> Delete
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Settings
