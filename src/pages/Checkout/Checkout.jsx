import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { CheckCircle2, CreditCard, Lock, QrCode, ShieldCheck } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { supabase } from '../../lib/supabase'
import './Checkout.scss'

const PRICES = { pro: { monthly: 12, yearly: 108 }, team: { monthly: 29, yearly: 276 } }
// Published test card numbers: the only ones accepted, so a real card can never be "charged".
const TEST_CARDS = new Set(['4242424242424242', '4000056655665556', '5555555555554444', '2223003122003222'])
const QR_SECONDS = 5 * 60

function brandOf(num) {
  if (/^4/.test(num)) return 'visa'
  if (/^(5[1-5]|2[2-7])/.test(num)) return 'mastercard'
  return ''
}

function luhn(num) {
  let sum = 0
  for (let i = 0; i < num.length; i++) {
    let d = Number(num[num.length - 1 - i])
    if (i % 2) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return num.length >= 13 && sum % 10 === 0
}

function CardPreview({ number, holder, expiry, flipped, brand }) {
  const shown = (number + '•'.repeat(16))
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim()
  return (
    <div className={`card-3d ${flipped ? 'flipped' : ''} ${brand}`}>
      <div className="card-face front">
        <div className="card-top">
          <span className="chip" />
          <span className="brand">{brand === 'visa' ? 'VISA' : brand === 'mastercard' ? '●●' : 'NEXORA'}</span>
        </div>
        <div className="card-number">{shown}</div>
        <div className="card-bottom">
          <span>{holder || 'NAME SURNAME'}</span>
          <span>{expiry || 'MM/YY'}</span>
        </div>
        <span className="test-stamp">TEST</span>
      </div>
      <div className="card-face back">
        <span className="stripe" />
        <span className="cvc-box">•••</span>
      </div>
    </div>
  )
}

function QrPay({ amount, plan, onPaid, busy, c }) {
  const [seed, setSeed] = useState(() => Math.random().toString(36).slice(2, 10).toUpperCase())
  const [src, setSrc] = useState('')
  const [left, setLeft] = useState(QR_SECONDS)

  useEffect(() => {
    let alive = true
    QRCode.toDataURL(`NEXORA-TEST-PAY|${plan}|${amount}USD|${seed}`, { margin: 1, width: 240, color: { dark: '#0b0a18', light: '#ffffff' } }).then(
      (url) => alive && setSrc(url),
    )
    return () => {
      alive = false
    }
  }, [seed, plan, amount])

  useEffect(() => {
    if (left <= 0) return
    const id = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [left])

  const expired = left <= 0
  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
  return (
    <div className="qr-pay">
      <div className={`qr-frame ${expired ? 'expired' : ''}`}>
        {src ? <img src={src} alt="QR" width="220" height="220" /> : <span className="spinner" />}
        <span className="qr-scan" />
      </div>
      <h3>{c.qrTitle}</h3>
      <p>{c.qrText}</p>
      <p className={`qr-timer ${expired ? 'expired' : ''}`}>{expired ? c.qrExpired : c.qrExpires(mm)}</p>
      {expired ? (
        <button
          className="btn btn-ghost"
          onClick={() => {
            setSeed(Math.random().toString(36).slice(2, 10).toUpperCase())
            setLeft(QR_SECONDS)
          }}
        >
          {c.qrRenew}
        </button>
      ) : (
        <button className="btn btn-primary pay-btn" onClick={onPaid} disabled={busy}>
          {busy ? <span className="spinner" /> : c.qrConfirm}
        </button>
      )}
    </div>
  )
}

function Checkout() {
  const { user, loadAccount, showToast, t } = useApp()
  const c = t.checkout
  const [params] = useSearchParams()
  const plan = PRICES[params.get('plan')] ? params.get('plan') : null
  const [period, setPeriod] = useState(params.get('period') === 'yearly' ? 'yearly' : 'monthly')
  const [method, setMethod] = useState('card')
  const [form, setForm] = useState({ number: '', holder: '', expiry: '', cvc: '' })
  const [flipped, setFlipped] = useState(false)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(null)

  const amount = plan ? PRICES[plan][period] : 0
  const money = useMemo(() => new Intl.NumberFormat(t.locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }), [t.locale])
  const planName = plan ? (t.pricing.plans?.[plan]?.name ?? plan) : ''
  const brand = brandOf(form.number)

  if (!plan) {
    return (
      <div className="empty-state glass">
        <CreditCard />
        <h3>{c.errors.plan}</h3>
        <Link to="/pricing" className="btn btn-primary">
          {t.nav.pricing}
        </Link>
      </div>
    )
  }

  function setField(key, raw) {
    let v = raw
    if (key === 'number') v = raw.replace(/\D/g, '').slice(0, 16)
    if (key === 'holder')
      v = raw
        .toUpperCase()
        .replace(/[^A-Z\s'-]/g, '')
        .slice(0, 26)
    if (key === 'cvc') v = raw.replace(/\D/g, '').slice(0, 3)
    if (key === 'expiry') {
      const d = raw.replace(/\D/g, '').slice(0, 4)
      v = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
    }
    setForm((f) => ({ ...f, [key]: v }))
    setErrors((e) => ({ ...e, [key]: null }))
  }

  async function pay(via) {
    setBusy(true)
    // A short pause so the flow feels like a real payment.
    await new Promise((r) => setTimeout(r, 1200))
    const { data, error } = await supabase.rpc('activate_test_plan', { p_plan: plan, p_period: period, p_method: via })
    setBusy(false)
    if (error) return showToast(c.errors.failed)
    await loadAccount()
    setForm({ number: '', holder: '', expiry: '', cvc: '' })
    setDone(data)
  }

  function submitCard(e) {
    e.preventDefault()
    const next = {}
    if (form.number.length < 16 || !luhn(form.number)) next.number = c.errors.numberFormat
    else if (!TEST_CARDS.has(form.number)) next.number = c.errors.number
    if (form.holder.trim().length < 3) next.holder = c.errors.holder
    const [mm, yy] = form.expiry.split('/').map(Number)
    const now = new Date()
    const exp = new Date(2000 + (yy || 0), mm || 0, 1)
    if (!mm || mm > 12 || !yy || exp <= now) next.expiry = c.errors.expiry
    if (form.cvc.length !== 3) next.cvc = c.errors.cvc
    setErrors(next)
    if (Object.keys(next).length) return
    pay('card')
  }

  if (done) {
    const until = new Date(user?.planUntil ?? done.created_at).toLocaleDateString(t.locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    return (
      <div className="checkout-success glass">
        <div className="success-burst">
          <CheckCircle2 />
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </div>
        <h1>{c.successTitle}</h1>
        <p>{c.successText(planName, until)}</p>
        <p className="order-no">
          {c.order}
          {String(done.id).slice(0, 8).toUpperCase()} · {money.format(done.amount)} · {c.testBadge}
        </p>
        <div className="success-actions">
          <Link to="/dashboard" className="btn btn-ghost">
            {c.toDashboard}
          </Link>
          <Link to="/chat" className="btn btn-primary">
            {c.toChat}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout">
      <div className="test-banner">
        <span>{c.testBadge}</span> {c.testNote}
      </div>

      <div className="checkout-grid">
        <section className="checkout-pay glass">
          <h1>{c.title}</h1>
          <div className="method-tabs" role="tablist">
            <button role="tab" aria-selected={method === 'card'} className={method === 'card' ? 'active' : ''} onClick={() => setMethod('card')}>
              <CreditCard /> {c.card}
            </button>
            <button role="tab" aria-selected={method === 'qr'} className={method === 'qr' ? 'active' : ''} onClick={() => setMethod('qr')}>
              <QrCode /> {c.qr}
            </button>
          </div>

          {method === 'card' ? (
            <form className="card-form" onSubmit={submitCard} noValidate autoComplete="off">
              <CardPreview number={form.number} holder={form.holder} expiry={form.expiry} flipped={flipped} brand={brand} />
              <label className={`field ${errors.number ? 'has-error' : ''}`}>
                <span>{c.cardNumber}</span>
                <input
                  className="input mono"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="4242 4242 4242 4242"
                  value={form.number.replace(/(.{4})/g, '$1 ').trim()}
                  onChange={(e) => setField('number', e.target.value)}
                />
                {errors.number && <small className="field-error">{errors.number}</small>}
              </label>
              <label className={`field ${errors.holder ? 'has-error' : ''}`}>
                <span>{c.holder}</span>
                <input className="input" autoComplete="off" placeholder={c.holderPh} value={form.holder} onChange={(e) => setField('holder', e.target.value)} />
                {errors.holder && <small className="field-error">{errors.holder}</small>}
              </label>
              <div className="field-row">
                <label className={`field ${errors.expiry ? 'has-error' : ''}`}>
                  <span>{c.expiry}</span>
                  <input
                    className="input mono"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="MM/YY"
                    value={form.expiry}
                    onChange={(e) => setField('expiry', e.target.value)}
                  />
                  {errors.expiry && <small className="field-error">{errors.expiry}</small>}
                </label>
                <label className={`field ${errors.cvc ? 'has-error' : ''}`}>
                  <span>{c.cvc}</span>
                  <input
                    className="input mono"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="123"
                    value={form.cvc}
                    onFocus={() => setFlipped(true)}
                    onBlur={() => setFlipped(false)}
                    onChange={(e) => setField('cvc', e.target.value)}
                  />
                  {errors.cvc && <small className="field-error">{errors.cvc}</small>}
                </label>
              </div>
              <p className="test-cards">{c.testCards}</p>
              <button type="submit" className="btn btn-primary pay-btn" disabled={busy}>
                {busy ? (
                  <>
                    <span className="spinner" /> {c.processing}
                  </>
                ) : (
                  <>
                    <Lock /> {c.pay(money.format(amount))}
                  </>
                )}
              </button>
            </form>
          ) : (
            <QrPay amount={amount} plan={plan} onPaid={() => pay('qr')} busy={busy} c={c} />
          )}
        </section>

        <aside className="checkout-summary glass">
          <h2>{c.summary}</h2>
          <div className="sum-row">
            <span>{c.plan}</span>
            <b>{planName}</b>
          </div>
          <div className="sum-row">
            <span>{c.period}</span>
            <div className="seg">
              {['monthly', 'yearly'].map((p) => (
                <button key={p} className={period === p ? 'active' : ''} onClick={() => setPeriod(p)}>
                  {c[p]}
                </button>
              ))}
            </div>
          </div>
          {user && (
            <div className="sum-row">
              <span>{c.current}</span>
              <span className={`plan-tag ${user.plan}`}>{user.plan}</span>
            </div>
          )}
          <div className="sum-total">
            <span>{c.total}</span>
            <strong>
              {money.format(amount)}
              <small>{period === 'yearly' ? c.perYear : c.perMonth}</small>
            </strong>
          </div>
          <p className="secure">
            <ShieldCheck /> {c.secure}
          </p>
        </aside>
      </div>
    </div>
  )
}

export default Checkout
