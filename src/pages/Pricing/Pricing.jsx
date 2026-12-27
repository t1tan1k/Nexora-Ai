import { useState } from 'react'
import { shortDate } from '../../utils/helpers'
import { Link } from 'react-router-dom'
import { Check, ChevronDown, Crown, Rocket, Users } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import './Pricing.scss'

const PLANS = [
  { id: 'free', icon: Rocket, price: { monthly: 0, yearly: 0 } },
  { id: 'pro', icon: Crown, popular: true, price: { monthly: 12, yearly: 9 } },
  { id: 'team', icon: Users, price: { monthly: 29, yearly: 23 } },
]

function Pricing() {
  const { t, user, plan: current, cancelPlan, showToast, confirmAction } = useApp()
  const p = t.pricing
  const u = t.planUi
  const [busy, setBusy] = useState(false)

  async function downgrade() {
    if (busy || !(await confirmAction({ message: u.confirmDowngrade, danger: true }))) return
    setBusy(true)
    const { error } = await cancelPlan()
    setBusy(false)
    showToast(error === 'setup' ? u.setupNeeded : error ? u.failed : u.downgraded)
  }
  const [yearly, setYearly] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const period = yearly ? 'yearly' : 'monthly'

  return (
    <div className="pricing">
      <div className="page-head pricing-head">
        <h1>
          {p.title1} <span className="gradient-text">{p.title2}</span>
        </h1>
        <p>{p.sub}</p>

        <div className={`billing-toggle ${yearly ? 'yearly' : ''}`}>
          <span className="billing-pill" />
          <button className={!yearly ? 'active' : ''} onClick={() => setYearly(false)}>
            {p.monthly}
          </button>
          <button className={yearly ? 'active' : ''} onClick={() => setYearly(true)}>
            {p.yearly} <em>-25%</em>
          </button>
        </div>
      </div>

      <div className="plans stagger">
        {PLANS.map(({ id, icon: Icon, popular, price }) => {
          const plan = p.plans[id]
          const isCurrent = Boolean(user) && current === id
          const checkout = `/checkout?plan=${id}&period=${period}`
          let action
          if (isCurrent) {
            action = (
              <button type="button" className="btn btn-ghost plan-btn current" disabled>
                <Check /> {u.current}
              </button>
            )
          } else if (id === 'free') {
            action =
              user && current !== 'free' ? (
                <button type="button" className="btn btn-ghost plan-btn" onClick={downgrade} disabled={busy}>
                  {u.downgrade}
                </button>
              ) : (
                <Link to={user ? '/chat' : '/signup'} className="btn btn-ghost plan-btn">
                  {plan.cta}
                </Link>
              )
          } else {
            action = (
              <Link to={user ? checkout : `/login?next=${encodeURIComponent(checkout)}`} className={`btn ${popular ? 'btn-primary' : 'btn-ghost'} plan-btn`}>
                {user && current !== 'free' ? u.switchTo(plan.name) : plan.cta}
              </Link>
            )
          }
          return (
            <div key={id} className={`plan glass ornate ${popular ? 'popular gradient-border' : ''} ${isCurrent ? 'is-current' : ''}`}>
              <span className="orn-corners" aria-hidden="true" />
              {isCurrent ? <span className="popular-tag current-tag">{u.currentTag}</span> : popular && <span className="popular-tag">{p.popular}</span>}
              <span className="plan-icon">
                <Icon />
              </span>
              <h3>{plan.name}</h3>
              <p className="plan-desc">{plan.desc}</p>
              <div className="plan-price">
                <span className="currency">$</span>
                <strong key={period}>{price[period]}</strong>
                <span className="per">{p.perMonth}</span>
              </div>
              <p className="billed">{price[period] === 0 ? p.freeForever : yearly ? p.billedYearly : p.billedMonthly}</p>
              {isCurrent && user.planUntil && id !== 'free' && <p className="plan-until">{u.until(shortDate(user.planUntil, t.locale))}</p>}
              {action}
              <ul>
                {plan.features.map((f) => (
                  <li key={f}>
                    <Check /> {f}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      <div className="faq">
        <h2>{p.faqTitle}</h2>
        {p.faq.map((item, i) => (
          <div key={i} className={`faq-item glass ${openFaq === i ? 'open' : ''}`}>
            <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
              {item.q}
              <ChevronDown />
            </button>
            <div className="faq-a">
              <div>
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Pricing
