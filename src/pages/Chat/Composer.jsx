import { useEffect, useRef, useState } from 'react'
import { FileText, ImageIcon, Lock, Mic, MicOff, Paperclip, Send, SlidersHorizontal, Sparkles, Square, Wand2, X } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { imageAttachment, isImage } from '../../utils/images'
import { ALL_MODES, canUseMode } from '../../data/plans'
import { useNavigate } from 'react-router-dom'

const MAX_CHARS = 12000
const MAX_IMAGE = 15 * 1024 * 1024 // before shrinking
const ACCEPT_ALL =
  'image/*,text/*,.md,.csv,.json,.xml,.yml,.yaml,.html,.css,.scss,.js,.jsx,.ts,.tsx,.py,.java,.kt,.c,.cpp,.h,.cs,.go,.rs,.rb,.php,.sql,.sh,.swift,.dart,.vue,.svelte,.ini,.toml,.log'
const TEXT_EXT =
  /\.(txt|md|markdown|csv|tsv|json|xml|ya?ml|html?|css|scss|js|jsx|ts|tsx|py|java|kt|c|cc|cpp|h|cs|go|rs|rb|php|sql|sh|swift|dart|vue|svelte|ini|toml|env|log)$/i
const SPEECH_LANG = { kg: 'ky-KG', ru: 'ru-RU', en: 'en-US' }

const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null

/**
 * The message box: grows with its text, attaches pictures and text files (buttons, drag & drop or paste),
 * voice dictation, answer modes and prompt templates ("/" opens them too).
 */
function Composer({ value, onChange, onSend, onStop, busy, mode, onMode, inputRef, enterToSend, status }) {
  const { t, lang, showToast, plan, limits, usage } = useApp()
  const navigate = useNavigate()
  const c = t.composer
  const [files, setFiles] = useState([])
  const [menu, setMenu] = useState(null) // 'modes' | 'templates' | null
  const [dragging, setDragging] = useState(false)
  const [listening, setListening] = useState(false)
  const fileRef = useRef(null)
  const imageRef = useRef(null)
  const recRef = useRef(null)
  const boxRef = useRef(null)

  const slash = value.startsWith('/') && !value.includes('\n')
  const query = slash ? value.slice(1).toLowerCase() : ''
  const templates = c.list.filter(([title]) => !query || title.toLowerCase().includes(query))
  const showTemplates = menu === 'templates' || (slash && templates.length > 0)
  const canSend = (value.trim() || files.length) && value.length <= MAX_CHARS

  // Grow the textarea with its content.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
    el.style.overflowY = el.scrollHeight > 200 ? 'auto' : 'hidden'
  }, [value, inputRef])

  // Close menus on outside click.
  useEffect(() => {
    if (!menu) return
    const close = (e) => !boxRef.current?.contains(e.target) && setMenu(null)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [menu])

  useEffect(() => () => recRef.current?.abort(), [])

  async function addFiles(list) {
    const next = [...files]
    for (const file of list) {
      if (next.length >= 3) {
        showToast(c.tooManyFiles)
        break
      }
      if (isImage(file)) {
        if (next.filter((f) => f.kind === 'image').length >= limits.imagesPerMessage) {
          showToast(c.imagesPerMessage(limits.imagesPerMessage))
          continue
        }
        if (file.size > MAX_IMAGE) {
          showToast(c.imageTooBig(file.name))
          continue
        }
        try {
          next.push(await imageAttachment(file))
        } catch {
          showToast(c.imageError(file.name))
        }
        continue
      }
      if (!TEXT_EXT.test(file.name) && !file.type.startsWith('text/')) {
        showToast(c.fileType(file.name))
        continue
      }
      if (file.size > limits.fileKB * 1024) {
        showToast(c.fileTooBig(file.name))
        continue
      }
      next.push({ name: file.name.slice(0, 80), size: file.size, content: await file.text() })
    }
    setFiles(next)
  }

  function submit(e) {
    e?.preventDefault()
    if (busy || !canSend) return
    onSend(value.trim(), files)
    setFiles([])
    setMenu(null)
  }

  function applyTemplate(text) {
    onChange(text)
    setMenu(null)
    requestAnimationFrame(() => {
      const el = inputRef.current
      el?.focus()
      el?.setSelectionRange(text.length, text.length)
    })
  }

  function toggleVoice() {
    if (listening) return recRef.current?.stop()
    const rec = new Recognition()
    rec.lang = SPEECH_LANG[lang] ?? 'en-US'
    rec.interimResults = true
    rec.continuous = true
    const base = value ? value.replace(/\s*$/, ' ') : ''
    rec.onresult = (e) => {
      let said = ''
      for (const r of e.results) said += r[0].transcript
      onChange(base + said)
    }
    rec.onerror = (e) => {
      if (e.error !== 'aborted' && e.error !== 'no-speech') showToast(c.voiceError)
    }
    rec.onend = () => setListening(false)
    recRef.current = rec
    try {
      rec.start()
      setListening(true)
    } catch {
      showToast(c.voiceError)
    }
  }

  function handleKeyDown(e) {
    if (showTemplates && e.key === 'Enter' && slash && templates[0]) {
      e.preventDefault()
      return applyTemplate(templates[0][1])
    }
    if (e.key === 'Escape') setMenu(null)
    if (e.key === 'Enter' && !e.shiftKey && enterToSend && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  const [modeName] = c.modes[mode]

  return (
    <div className="composer-wrap" ref={boxRef}>
      {showTemplates && (
        <div className="composer-pop templates-pop" role="menu">
          <p className="pop-title">
            <Wand2 /> {c.templates} <small>{c.templatesHint}</small>
          </p>
          {templates.map(([title, text]) => (
            <button key={title} type="button" role="menuitem" onClick={() => applyTemplate(text)}>
              <span>{title}</span>
              <small>{text.replace(/\n|: $/g, ' ').slice(0, 48)}…</small>
            </button>
          ))}
        </div>
      )}
      {menu === 'modes' && (
        <div className="composer-pop modes-pop" role="menu">
          <p className="pop-title">
            <SlidersHorizontal /> {c.mode}
          </p>
          {ALL_MODES.map((id) => {
            const locked = !canUseMode(plan, id)
            return (
              <button
                key={id}
                type="button"
                role="menuitemradio"
                aria-checked={mode === id}
                aria-disabled={locked}
                className={`${mode === id ? 'active' : ''} ${locked ? 'locked' : ''}`}
                onClick={() => {
                  setMenu(null)
                  if (!locked) return onMode(id)
                  showToast(c.modeLocked(c.modes[id][0]))
                  navigate('/pricing')
                }}
              >
                <span>
                  {c.modes[id][0]}{' '}
                  {locked && (
                    <em className="pro-badge">
                      <Lock /> Pro
                    </em>
                  )}
                </span>
                <small>{c.modes[id][1]}</small>
              </button>
            )
          })}
        </div>
      )}

      <form
        className={`composer ${dragging ? 'dragging' : ''} ${listening ? 'listening' : ''}`}
        onSubmit={submit}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          addFiles([...e.dataTransfer.files])
        }}
      >
        {dragging && <div className="drop-hint">{c.dropHere}</div>}

        {files.length > 0 && (
          <div className="composer-files">
            {files.map((f, i) => (
              <span key={f.name + i} className={`file-chip ${f.kind === 'image' ? 'image-chip' : ''}`}>
                {f.kind === 'image' ? <img src={`data:image/jpeg;base64,${f.thumb}`} alt="" /> : <FileText />} {f.name}{' '}
                <em>{Math.max(1, Math.round(f.size / 1024))} KB</em>
                <button type="button" aria-label={c.removeFile} onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                  <X />
                </button>
              </span>
            ))}
          </div>
        )}

        <textarea
          ref={inputRef}
          rows={1}
          value={value}
          autoFocus
          placeholder={listening ? c.listening : t.chat.placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={(e) => {
            if (e.clipboardData.files.length) {
              e.preventDefault()
              addFiles([...e.clipboardData.files])
            }
          }}
        />

        <div className="composer-bar">
          <div className="composer-tools">
            <input
              ref={imageRef}
              type="file"
              multiple
              hidden
              accept="image/*"
              onChange={(e) => addFiles([...e.target.files]).then(() => (e.target.value = ''))}
            />
            <input
              ref={fileRef}
              type="file"
              multiple
              hidden
              accept={ACCEPT_ALL}
              onChange={(e) => addFiles([...e.target.files]).then(() => (e.target.value = ''))}
            />
            <button type="button" className="tool-btn" onClick={() => fileRef.current.click()} title={`${c.attach} — ${c.attachTypes}`} aria-label={c.attach}>
              <Paperclip />
            </button>
            <button type="button" className="tool-btn" onClick={() => imageRef.current.click()} title={c.attachImage} aria-label={c.attachImage}>
              <ImageIcon />
            </button>
            {Recognition && (
              <button
                type="button"
                className={`tool-btn ${listening ? 'on' : ''}`}
                onClick={toggleVoice}
                title={listening ? c.voiceStop : c.voice}
                aria-label={c.voice}
              >
                {listening ? <MicOff /> : <Mic />}
              </button>
            )}
            <button
              type="button"
              className={`tool-btn ${menu === 'templates' ? 'on' : ''}`}
              onClick={() => setMenu(menu === 'templates' ? null : 'templates')}
              title={c.templates}
              aria-label={c.templates}
            >
              <Wand2 />
            </button>
            <button
              type="button"
              className={`mode-chip ${mode !== 'standard' ? 'custom' : ''}`}
              onClick={() => setMenu(menu === 'modes' ? null : 'modes')}
              aria-haspopup="menu"
            >
              <Sparkles /> {modeName}
            </button>
          </div>

          <div className="composer-send">
            {value.length > 500 && <span className={`char-count ${value.length > MAX_CHARS ? 'over' : ''}`}>{c.chars(value.length, MAX_CHARS)}</span>}
            {busy ? (
              <button type="button" className="send-btn stop" onClick={onStop} aria-label={t.chat.stop} title={t.chat.stop}>
                <Square />
              </button>
            ) : (
              <button type="submit" className="send-btn" disabled={!canSend} aria-label={t.chat.send}>
                <Send />
              </button>
            )}
          </div>
        </div>
      </form>
      <p className="chat-hint">
        <span className={`ai-status ${status.live ? 'live' : ''}`}>{status.label}</span>
        {' · '}
        <span className={`usage-meter plan-${plan}`}>
          {limits.messagesPerDay ? c.usage(usage.messages, limits.messagesPerDay) : c.unlimited} · {plan.toUpperCase()}
        </span>
        {' · '}
        {c.enterHint}
      </p>
    </div>
  )
}

export default Composer
