import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { AppContext } from './AppContext'
import { ACCENTS, hexToRgba } from '../data/accents'
import { nameFromEmail, uid } from '../utils/helpers'
import { DICTS, LANGS, detectLang } from '../i18n'

const DEFAULT_SETTINGS = {
  accent: 'violet',
  streaming: true,
  enterToSend: true,
  notifications: true,
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function usePersistentState(key, fallback) {
  const [value, setValue] = useState(() => read(key, fallback))
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage full or disabled */
    }
  }, [key, value])
  return [value, setValue]
}

function makeTitle(text) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > 40 ? clean.slice(0, 40) + '…' : clean
}

export function AppProvider({ children }) {
  const [profile, setProfile] = usePersistentState('nexora:profile', null)
  const [signedIn, setSignedIn] = usePersistentState('nexora:signed-in', false)
  const [theme, setTheme] = usePersistentState('nexora:theme', 'dark')
  const [settings, setSettings] = usePersistentState('nexora:settings', DEFAULT_SETTINGS)
  const [chats, setChats] = usePersistentState('nexora:chats', [])
  const [favorites, setFavorites] = usePersistentState('nexora:favorites', [])
  const [lang, setLangState] = usePersistentState('nexora:lang', detectLang())
  const [toasts, setToasts] = useState([])

  const t = DICTS[lang] ?? DICTS.en
  const setLang = useCallback((code) => DICTS[code] && setLangState(code), [setLangState])

  const user = signedIn ? profile : null

  // Theme + accent color live on <html>, so every page and the background follow them.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = LANGS.find((l) => l.code === lang)?.html ?? 'en'
  }, [lang])

  useEffect(() => {
    const accent = ACCENTS[settings.accent] ?? ACCENTS.violet
    const root = document.documentElement.style
    root.setProperty('--primary', accent.primary)
    root.setProperty('--secondary', accent.secondary)
    root.setProperty('--primary-soft', hexToRgba(accent.primary, 0.16))
  }, [settings.accent])

  const showToast = useCallback((message) => {
    const id = uid()
    setToasts((t) => [...t, { id, message }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }, [])

  const login = useCallback(
    ({ email, name }) => {
      setProfile((prev) =>
        prev && prev.email === email
          ? { ...prev, name: name || prev.name }
          : {
              name: name || nameFromEmail(email),
              email,
              bio: '',
              joinedAt: Date.now(),
            },
      )
      setSignedIn(true)
    },
    [setProfile, setSignedIn],
  )

  const logout = useCallback(() => setSignedIn(false), [setSignedIn])

  const updateProfile = useCallback((patch) => setProfile((p) => ({ ...p, ...patch })), [setProfile])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [setTheme])

  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), [setSettings])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    setTheme('dark')
  }, [setSettings, setTheme])

  const createChat = useCallback(() => {
    const now = Date.now()
    const chat = {
      id: uid(),
      title: '',
      messages: [],
      createdAt: now,
      updatedAt: now,
    }
    setChats((prev) => [chat, ...prev])
    return chat.id
  }, [setChats])

  const addMessage = useCallback(
    (chatId, message) => {
      setChats((prev) =>
        prev.map((c) =>
          c.id !== chatId
            ? c
            : {
                ...c,
                title: c.messages.length === 0 && message.sender === 'user' ? makeTitle(message.text) : c.title,
                messages: [...c.messages, message],
                updatedAt: message.createdAt,
              },
        ),
      )
    },
    [setChats],
  )

  const deleteChat = useCallback((id) => setChats((prev) => prev.filter((c) => c.id !== id)), [setChats])
  const clearChats = useCallback(() => setChats([]), [setChats])

  const toggleFavorite = useCallback((toolId) => setFavorites((f) => (f.includes(toolId) ? f.filter((x) => x !== toolId) : [...f, toolId])), [setFavorites])

  const value = useMemo(
    () => ({
      user,
      profile,
      lang,
      setLang,
      t,
      theme,
      settings,
      chats,
      favorites,
      login,
      logout,
      updateProfile,
      toggleTheme,
      setTheme,
      updateSettings,
      resetSettings,
      createChat,
      addMessage,
      deleteChat,
      clearChats,
      toggleFavorite,
      showToast,
    }),
    [
      user,
      profile,
      lang,
      setLang,
      t,
      theme,
      settings,
      chats,
      favorites,
      login,
      logout,
      updateProfile,
      toggleTheme,
      setTheme,
      updateSettings,
      resetSettings,
      createChat,
      addMessage,
      deleteChat,
      clearChats,
      toggleFavorite,
      showToast,
    ],
  )

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div className="toast" key={t.id}>
            <CheckCircle2 /> {t.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  )
}
