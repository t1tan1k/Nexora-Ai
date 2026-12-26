import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronDown, Crown, Rocket, Users } from 'lucide-react'
import './Pricing.scss'

const PLANS = [
  {
    name: 'Free',
    icon: Rocket,
    price: { monthly: 0, yearly: 0 },
    desc: 'For trying Nexora AI.',
    features: ['50 messages per day', 'Basic AI tools', 'Chat history on your device', 'Community support'],
    cta: 'Get started',
  },
  {
    name: 'Pro',
    icon: Crown,
    popular: true,
    price: { monthly: 12, yearly: 9 },
    desc: 'For creators and students.',
    features: ['Unlimited messages', 'All 12 AI tools', 'Faster responses', 'Saved prompts library', 'Priority support'],
    cta: 'Start Pro',
  },
  {
    name: 'Team',
    icon: Users,
    price: { monthly: 29, yearly: 23 },
    desc: 'For small teams.',
    features: ['Everything in Pro', 'Up to 10 members', 'Shared prompts', 'Admin dashboard', 'Dedicated support'],
    cta: 'Contact us',
  },
]

const FAQ = [
  { q: 'Can I use Nexora AI for free?', a: 'Yes. The Free plan lets you chat and use the basic tools without a card.' },
  { q: 'Which languages are supported?', a: 'You can write in Kyrgyz, Russian and English, and translate between them.' },
  { q: 'Can I cancel at any time?', a: 'Yes. Plans are flexible — you can switch or cancel whenever you want.' },
  { q: 'Where are my chats stored?', a: 'Right now your chats are saved in your browser on this device.' },
]

function Pricing() {
  const [yearly, setYearly] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const period = yearly ? 'yearly' : 'monthly'

  return (
    <div className="pricing">
      <div className="page-head pricing-head">
        <h1>
          Simple, <span className="gradient-text">honest pricing</span>
        </h1>
        <p>Start free and upgrade when you need more.</p>

        <div className={`billing-toggle ${yearly ? 'yearly' : ''}`}>
          <span className="billing-pill" />
          <button className={!yearly ? 'active' : ''} onClick={() => setYearly(false)}>
            Monthly
          </button>
          <button className={yearly ? 'active' : ''} onClick={() => setYearly(true)}>
            Yearly <em>-25%</em>
          </button>
        </div>
      </div>

      <div className="plans stagger">
        {PLANS.map(({ name, icon: Icon, popular, price, desc, features, cta }) => (
          <div key={name} className={`plan glass ${popular ? 'popular gradient-border' : ''}`}>
            {popular && <span className="popular-tag">Most popular</span>}
            <span className="plan-icon">
              <Icon />
            </span>
            <h3>{name}</h3>
            <p className="plan-desc">{desc}</p>
            <div className="plan-price">
              <span className="currency">$</span>
              <strong key={period}>{price[period]}</strong>
              <span className="per">/ month</span>
            </div>
            <p className="billed">{price[period] === 0 ? 'Free forever' : yearly ? 'Billed yearly' : 'Billed monthly'}</p>
            <Link to="/signup" className={`btn ${popular ? 'btn-primary' : 'btn-ghost'} plan-btn`}>
              {cta}
            </Link>
            <ul>
              {features.map((f) => (
                <li key={f}>
                  <Check /> {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="faq">
        <h2>Frequently asked questions</h2>
        {FAQ.map((item, i) => (
          <div key={item.q} className={`faq-item glass ${openFaq === i ? 'open' : ''}`}>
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
