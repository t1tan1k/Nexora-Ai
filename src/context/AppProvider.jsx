import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { AppContext } from './AppContext'
import { ACCENTS, DEFAULT_ACCENT, accentFor } from '../data/accents'
import { effectivePlan, limitsFor } from '../data/plans'
import { BACKGROUNDS } from '../components/Background/backgrounds'
import { readGuestUsage } from '../utils/usage'
import { uid } from '../utils/helpers'
import { supabase } from '../lib/supabase'
import { DICTS, LANGS, detectLang } from '../i18n'
import ConfirmDialog from '../components/System/ConfirmDialog'

const DEFAULT_SETTINGS = {
  accent: DEFAULT_ACCENT,
  backdrop: 'calm',
  look: 4, // 2 = Nomad, 3 = black felt, 4 = warm & calm (see migrateSettings)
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

function usePersistentState(key, fallback, migrate) {
  const [value, setValue] = useState(() => (migrate ? migrate(read(key, fallback)) : read(key, fallback)))
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage full (usually pictures in chats): keep only their small thumbnails and try again.
      try {
        localStorage.setItem(
          key,
          JSON.stringify(value, (k, v) => (k === 'data' && typeof v === 'string' && v.length > 2000 ? undefined : v)),
        )
      } catch {
        /* still full, or storage disabled */
      }
    }
  }, [key, value])
  return [value, setValue]
}

/** Settings saved before the Nomad redesign get its palette and background once; later choices are kept. */
function migrateSettings(saved) {
  const s = { ...DEFAULT_SETTINGS, ...saved }
  // look 4, the warm & calm redesign: everyone gets its colors and background once; later choices are kept.
  if ((saved?.look ?? 0) < 4) return { ...s, accent: DEFAULT_ACCENT, backdrop: BACKGROUNDS[0], look: DEFAULT_SETTINGS.look }
  // Backgrounds and colors that were removed fall back to the defaults.
  if (!BACKGROUNDS.includes(s.backdrop)) s.backdrop = BACKGROUNDS[0]
  if (!ACCENTS[s.accent]) s.accent = DEFAULT_ACCENT
  return s
}

/** Turns a Supabase auth error into a short code the pages translate. */
function authError(error) {
  if (!error) return null
  const m = (error.message || '').toLowerCase()
  // Supabase could not send the email: SMTP settings or the sender address are wrong.
  if (m.includes('sending') && m.includes('email')) return 'emailSend'
  if (m.includes('invalid login')) return 'invalidLogin'
  if (m.includes('not confirmed')) return 'notConfirmed'
  if (m.includes('already registered') || m.includes('already been registered')) return 'exists'
  if (m.includes('rate') || m.includes('security purposes') || error.status === 429) return 'rateLimit'
  if (m.includes('weak') || m.includes('password should')) return 'weakPassword'
  if (m.includes('same') && m.includes('password')) return 'samePassword'
  if (m.includes('expired') || m.includes('invalid') || m.includes('otp') || m.includes('token')) return 'badCode'
  if (m.includes('fetch') || m.includes('network')) return 'network'
  return 'unknown'
}

function makeTitle(text) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > 40 ? clean.slice(0, 40) + '…' : clean
}

// The warm & calm redesign starts in the light theme once, also for people who had the old dark default.
try {
  if (Number(localStorage.getItem('nexora:design')) < 4) {
    localStorage.setItem('nexora:theme', JSON.stringify('light'))
    localStorage.setItem('nexora:design', '4')
  }
} catch {
  /* storage disabled */
}

export function AppProvider({ children }) {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [account, setAccount] = useState(null)
  const [theme, setTheme] = usePersistentState('nexora:theme', 'light')
  const [settings, setSettings] = usePersistentState('nexora:settings', DEFAULT_SETTINGS, migrateSettings)
  const [chats, setChats] = usePersistentState('nexora:chats', [])
  const [favorites, setFavorites] = usePersistentState('nexora:favorites', [])
  const [lang, setLangState] = usePersistentState('nexora:lang', detectLang())
  const [toasts, setToasts] = useState([])
  // Today's usage, as the chat server counted it ({ messages, images }). Guests keep a local count.
  const [usage, setUsage] = useState({ messages: 0, images: 0 })

  const t = DICTS[lang] ?? DICTS.en
  const setLang = useCallback((code) => DICTS[code] && setLangState(code), [setLangState])

  // Signed-in user: Supabase session + their row in `profiles`.
  const sessionUser = session?.user ?? null
  const user = useMemo(() => {
    if (!sessionUser) return null
    const row = account?.id === sessionUser.id ? account : null
    return {
      id: sessionUser.id,
      email: row?.email ?? sessionUser.email,
      name: row?.name || sessionUser.user_metadata?.name || sessionUser.email?.split('@')[0] || '',
      bio: row?.bio ?? '',
      plan: effectivePlan(row?.plan, row?.plan_until),
      paidPlan: row?.plan ?? 'free',
      planUntil: row?.plan_until ? Date.parse(row.plan_until) : null,
      isAdmin: row?.is_admin === true,
      joinedAt: Date.parse(row?.created_at ?? sessionUser.created_at),
      loaded: Boolean(row),
    }
  }, [sessionUser, account])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthReady(true)
    })
    // Only set state here: calling Supabase inside this callback can deadlock the client.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setAuthReady(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = sessionUser?.id
  const loadAccount = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
    if (data) setAccount(data)
  }, [userId])

  useEffect(() => {
    if (!userId) return
    let alive = true
    supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => alive && data && setAccount(data))
    supabase.rpc('touch_last_seen').then(
      () => {},
      () => {},
    )
    return () => {
      alive = false
    }
  }, [userId])

  // Theme + accent color live on <html>, so every page and the background follow them.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = LANGS.find((l) => l.code === lang)?.html ?? 'en'
  }, [lang])

  useEffect(() => {
    const accent = accentFor(ACCENTS[settings.accent] ?? ACCENTS[DEFAULT_ACCENT], theme)
    const root = document.documentElement.style
    root.setProperty('--primary', accent.primary)
    root.setProperty('--secondary', accent.secondary)
    root.setProperty('--gold', accent.secondary)
    root.setProperty('--on-primary', accent.on)
    root.setProperty('--primary-soft', accent.soft)
  }, [settings.accent, theme])

  // In-app confirm: `if (await confirmAction({ message, danger: true })) ...`
  const [dialog, setDialog] = useState(null)
  const dialogResolve = useRef(null)
  const confirmAction = useCallback((opts) => {
    dialogResolve.current?.(false)
    return new Promise((resolve) => {
      dialogResolve.current = resolve
      setDialog(typeof opts === 'string' ? { message: opts } : opts)
    })
  }, [])
  const closeDialog = useCallback((ok) => {
    dialogResolve.current?.(ok)
    dialogResolve.current = null
    setDialog(null)
  }, [])

  const showToast = useCallback((message) => {
    const id = uid()
    setToasts((t) => [...t, { id, message }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }, [])

  // ---- Auth (Supabase). Each returns { error } with a short code the pages translate. ----
  const signUp = useCallback(async ({ name, email, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name }, emailRedirectTo: `${location.origin}/dashboard` },
    })
    // Supabase hides "already registered" behind a user with no identities.
    if (!error && data.user && data.user.identities?.length === 0) return { error: 'exists' }
    return { error: authError(error), needsCode: !error && !data.session }
  }, [])

  const verifyEmailCode = useCallback(async ({ email, token }) => {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: token.trim(),
      type: 'signup',
    })

    return { error: authError(error) }
  }, [])

  const resendSignupCode = useCallback(async (email) => {
    const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: `${location.origin}/dashboard` } })
    return { error: authError(error) }
  }, [])

  const signIn = useCallback(async ({ email, password }) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: authError(error) }
  }, [])

  const requestPasswordReset = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/reset` })
    return { error: authError(error) }
  }, [])

  const verifyResetCode = useCallback(async ({ email, token }) => {
    const { error } = await supabase.auth.verifyOtp({ email, token, type: 'recovery' })
    return { error: authError(error) }
  }, [])

  const changePassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password })
    return { error: authError(error) }
  }, [])

  const plan = user?.plan ?? 'free'
  const limits = limitsFor(plan)
  const accessToken = session?.access_token ?? null

  /** Today's usage from the database (signed in) or this browser (guest). */
  const refreshUsage = useCallback(async () => {
    if (!userId) return setUsage(readGuestUsage())
    const { data, error } = await supabase.rpc('my_usage')
    if (!error && data) setUsage({ messages: data.messages ?? 0, images: data.images ?? 0 })
  }, [userId])

  useEffect(() => {
    let alive = true
    if (!userId) {
      Promise.resolve().then(() => alive && setUsage(readGuestUsage()))
    } else {
      supabase.rpc('my_usage').then(({ data, error }) => alive && !error && data && setUsage({ messages: data.messages ?? 0, images: data.images ?? 0 }))
    }
    return () => {
      alive = false
    }
  }, [userId])

  const cancelPlan = useCallback(async () => {
    const { error } = await supabase.rpc('cancel_plan')
    if (error) return { error: error.code === 'PGRST202' ? 'setup' : 'failed' }
    await loadAccount()
    return { error: null }
  }, [loadAccount])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setAccount(null)
  }, [])

  const updateProfile = useCallback(
    async (patch) => {
      if (!userId) return { error: 'unknown' }
      const clean = { name: patch.name?.trim().slice(0, 60), bio: patch.bio?.slice(0, 300) }
      const { data, error } = await supabase.from('profiles').update(clean).eq('id', userId).select().maybeSingle()
      if (data) setAccount(data)
      return { error: error ? 'unknown' : null }
    },
    [userId],
  )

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
      plan,
      limits,
      accessToken,
      usage,
      setUsage,
      refreshUsage,
      cancelPlan,
      authReady,
      lang,
      setLang,
      t,
      theme,
      settings,
      chats,
      favorites,
      signUp,
      verifyEmailCode,
      resendSignupCode,
      signIn,
      requestPasswordReset,
      verifyResetCode,
      changePassword,
      logout,
      updateProfile,
      loadAccount,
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
      confirmAction,
    }),
    [
      user,
      plan,
      limits,
      accessToken,
      usage,
      refreshUsage,
      cancelPlan,
      authReady,
      lang,
      setLang,
      t,
      theme,
      settings,
      chats,
      favorites,
      signUp,
      verifyEmailCode,
      resendSignupCode,
      signIn,
      requestPasswordReset,
      verifyResetCode,
      changePassword,
      logout,
      updateProfile,
      loadAccount,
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
      confirmAction,
    ],
  )

  return (
    <AppContext.Provider value={value}>
      {children}
      <ConfirmDialog dialog={dialog} onClose={closeDialog} labels={t.common} />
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
